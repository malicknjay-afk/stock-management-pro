"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthSession } from "@/providers/AuthSessionProvider";
import { useStockStore } from "@/providers/StockStoreProvider";
import type { Json } from "@/types/database";
import type {
  GoodsReceipt,
  GoodsReceiptLine,
  PurchaseOrder,
  PurchaseOrderLine,
  PurchaseOrderStatus,
  ReceiptInspectionStatus,
} from "@/types/procurement";

interface ProcurementStoreContextValue {
  orders: PurchaseOrder[];
  receipts: GoodsReceipt[];
  createOrder: (params: {
    fournisseur: string;
    entrepotDestination: string;
    dateLivraisonPrevue: string;
    notes?: string;
    lignes: Array<{
      articleReference: string;
      designation: string;
      unite: string;
      quantiteCommandee: number;
      coutUnitaireFCFA: number;
    }>;
  }) => PurchaseOrder;
  updateOrderStatus: (orderId: string, status: PurchaseOrderStatus) => void;
  createReceiptFromOrder: (params: {
    orderId: string;
    zoneReception: string;
    receptionnaire: string;
  }) => GoodsReceipt | null;
  completeReceiptInspection: (params: {
    receiptId: string;
    mode: "conforme" | "ecart";
    receivedQuantities: Record<string, number>;
    notesByRef?: Record<string, string>;
  }) => void;
}

const ProcurementStoreContext =
  createContext<ProcurementStoreContextValue | null>(null);

function toDbOrderStatus(s: PurchaseOrderStatus): string {
  return s === "partielle" ? "partiellement_recue" : s;
}

function fromDbOrderStatus(s: string): PurchaseOrderStatus {
  if (s === "partiellement_recue") return "partielle";
  return s as PurchaseOrderStatus;
}

function toDbReceiptStatus(s: ReceiptInspectionStatus): string {
  return s === "en_attente_controle" ? "en_attente" : s;
}

function fromDbReceiptStatus(s: string): ReceiptInspectionStatus {
  if (s === "en_attente") return "en_attente_controle";
  return s as ReceiptInspectionStatus;
}

export function ProcurementStoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = useMemo(() => createClient(), []);
  const { organizationId, recordAuditEvent } = useAuthSession();
  const { articles, recordLedgerMovement } = useStockStore();

  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [receipts, setReceipts] = useState<GoodsReceipt[]>([]);
  const [orderSeq, setOrderSeq] = useState(1);
  const [blSeq, setBlSeq] = useState(1);
  const [entSeq, setEntSeq] = useState(1);

  useEffect(() => {
    if (!organizationId) return;
    let active = true;

    const loadProcurement = async () => {
      const [poRes, blRes] = await Promise.all([
        supabase
          .from("purchase_orders")
          .select("*")
          .eq("organization_id", organizationId)
          .order("date_commande", { ascending: false }),
        supabase
          .from("goods_receipts")
          .select("*")
          .eq("organization_id", organizationId)
          .order("date_reception", { ascending: false }),
      ]);

      if (!active) return;

      if (poRes.data) {
        setOrders(
          poRes.data.map((row) => {
            const rawLines = Array.isArray(row.lignes)
              ? (row.lignes as unknown as Array<Record<string, unknown>>)
              : [];
            const lines: PurchaseOrderLine[] = rawLines.map((l) => ({
              articleReference: String(l.articleReference ?? ""),
              designation: String(l.designation ?? ""),
              unite: String(l.unite ?? "unité"),
              quantiteCommandee: Number(l.quantiteCommandee ?? 0),
              quantiteRecue: Number(l.quantiteRecue ?? 0),
              coutUnitaireFCFA: Number(l.coutUnitaireFCFA ?? 0),
            }));
            const total = Number(row.montant_total_fcfa) || 0;
            const ht = Math.round(total / 1.18);
            const tva = total - ht;
            return {
              id: row.id,
              numero: row.numero,
              fournisseur: row.fournisseur,
              villeFournisseur: row.entrepot_destination.includes("Abidjan")
                ? "Abidjan"
                : "Dakar",
              entrepotDestination: row.entrepot_destination,
              dateCommande: row.date_commande,
              dateLivraisonPrevue: row.date_livraison_prevue,
              montantHT: ht,
              tva,
              montantTTC: total,
              statut: fromDbOrderStatus(row.statut),
              lignes: lines,
            };
          })
        );
      }

      if (blRes.data) {
        setReceipts(
          blRes.data.map((row) => {
            const rawLines = Array.isArray(row.lignes)
              ? (row.lignes as unknown as Array<Record<string, unknown>>)
              : [];
            const lines: GoodsReceiptLine[] = rawLines.map((l) => ({
              articleReference: String(l.articleReference ?? ""),
              designation: String(l.designation ?? ""),
              unite: String(l.unite ?? "unité"),
              quantiteAttendue: Number(l.quantiteAttendue ?? 0),
              quantiteRecue: Number(l.quantiteRecue ?? 0),
              statutLigne: fromDbReceiptStatus(
                String(l.statut ?? l.statutLigne ?? "en_attente")
              ),
              noteEcart: l.noteEcart ? String(l.noteEcart) : undefined,
            }));
            return {
              id: row.id,
              numero: row.numero,
              commandeNumero: row.commande_numero,
              fournisseur: row.fournisseur,
              entrepot: row.entrepot,
              zoneReception: "Quai Réception",
              dateReception: row.date_reception,
              receptionnaire: row.controleur ?? "Moussa Fall",
              statutControle: fromDbReceiptStatus(row.statut_controle),
              lignes: lines,
            };
          })
        );
      }
    };

    void loadProcurement();
    return () => {
      active = false;
    };
  }, [organizationId, supabase]);

  const createOrder = useCallback(
    (params: {
      fournisseur: string;
      entrepotDestination: string;
      dateLivraisonPrevue: string;
      notes?: string;
      lignes: Array<{
        articleReference: string;
        designation: string;
        unite: string;
        quantiteCommandee: number;
        coutUnitaireFCFA: number;
      }>;
    }): PurchaseOrder => {
      const today = new Date().toISOString().slice(0, 10);
      const nextNum = orderSeq;
      setOrderSeq((n) => n + 1);

      const lines: PurchaseOrderLine[] = params.lignes.map((l) => ({
        ...l,
        quantiteRecue: 0,
      }));
      const ht = lines.reduce(
        (sum, l) => sum + l.quantiteCommandee * l.coutUnitaireFCFA,
        0
      );
      const tva = Math.round(ht * 0.18);
      const orderId =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `ach-${Date.now()}`;

      const created: PurchaseOrder = {
        id: orderId,
        numero: `ACH-2026-00${nextNum}`,
        fournisseur: params.fournisseur,
        villeFournisseur: params.entrepotDestination.includes("Abidjan")
          ? "Abidjan"
          : params.entrepotDestination.includes("Lomé")
          ? "Lomé"
          : "Dakar",
        entrepotDestination: params.entrepotDestination,
        dateCommande: today,
        dateLivraisonPrevue: params.dateLivraisonPrevue || today,
        montantHT: ht,
        tva,
        montantTTC: ht + tva,
        statut: "envoyee",
        notes: params.notes?.trim() || undefined,
        lignes: lines,
      };

      setOrders((prev) => [created, ...prev]);

      if (organizationId) {
        void (async () => {
          const { data: seqNum } = await supabase.rpc(
            "next_sequence_number",
            { p_org_id: organizationId, p_prefix: "ACH" }
          );
          const finalNumero =
            typeof seqNum === "string" ? seqNum : created.numero;
          await supabase.from("purchase_orders").insert({
            id: orderId,
            organization_id: organizationId,
            numero: finalNumero,
            fournisseur: created.fournisseur,
            entrepot_destination: created.entrepotDestination,
            date_commande: created.dateCommande,
            date_livraison_prevue: created.dateLivraisonPrevue,
            montant_total_fcfa: created.montantTTC,
            statut: "envoyee",
            lignes: created.lignes as unknown as NonNullable<Json>,
          });
          await recordAuditEvent("Commande d'achat", finalNumero);
        })();
      }

      return created;
    },
    [orderSeq, organizationId, recordAuditEvent, supabase]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: PurchaseOrderStatus) => {
      setOrders((prev) =>
        prev.map((ord) =>
          ord.id === orderId ? { ...ord, statut: status } : ord
        )
      );
      if (organizationId) {
        void supabase
          .from("purchase_orders")
          .update({ statut: toDbOrderStatus(status) })
          .eq("id", orderId)
          .eq("organization_id", organizationId);
      }
    },
    [organizationId, supabase]
  );

  const createReceiptFromOrder = useCallback(
    (params: {
      orderId: string;
      zoneReception: string;
      receptionnaire: string;
    }): GoodsReceipt | null => {
      const order = orders.find((o) => o.id === params.orderId);
      if (!order) return null;

      const remainingLines: GoodsReceiptLine[] = order.lignes
        .filter((l) => l.quantiteCommandee > l.quantiteRecue)
        .map((l) => {
          const pending = l.quantiteCommandee - l.quantiteRecue;
          return {
            articleReference: l.articleReference,
            designation: l.designation,
            unite: l.unite,
            quantiteAttendue: pending,
            quantiteRecue: pending,
            statutLigne: "en_attente_controle" as ReceiptInspectionStatus,
          };
        });

      if (remainingLines.length === 0) return null;

      const nextBl = blSeq;
      setBlSeq((n) => n + 1);
      const today = new Date().toISOString().slice(0, 10);
      const blId =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `bl-${Date.now()}`;

      const newReceipt: GoodsReceipt = {
        id: blId,
        numero: `BL-2026-00${nextBl}`,
        commandeNumero: order.numero,
        fournisseur: order.fournisseur,
        entrepot: order.entrepotDestination,
        zoneReception: params.zoneReception.trim() || "Zone Quarantaine",
        dateReception: today,
        receptionnaire: params.receptionnaire.trim() || "Moussa Fall",
        statutControle: "en_attente_controle",
        lignes: remainingLines,
      };

      setReceipts((prev) => [newReceipt, ...prev]);

      if (organizationId) {
        void (async () => {
          const { data: seqNum } = await supabase.rpc(
            "next_sequence_number",
            { p_org_id: organizationId, p_prefix: "BL" }
          );
          const finalNumero =
            typeof seqNum === "string" ? seqNum : newReceipt.numero;
          await supabase.from("goods_receipts").insert({
            id: blId,
            organization_id: organizationId,
            numero: finalNumero,
            commande_numero: newReceipt.commandeNumero,
            fournisseur: newReceipt.fournisseur,
            entrepot: newReceipt.entrepot,
            date_reception: newReceipt.dateReception,
            controleur: newReceipt.receptionnaire,
            statut_controle: "en_attente",
            lignes: newReceipt.lignes as unknown as NonNullable<Json>,
          });
        })();
      }

      return newReceipt;
    },
    [orders, blSeq, organizationId, supabase]
  );

  const completeReceiptInspection = useCallback(
    (params: {
      receiptId: string;
      mode: "conforme" | "ecart";
      receivedQuantities: Record<string, number>;
      notesByRef?: Record<string, string>;
    }) => {
      const target = receipts.find((r) => r.id === params.receiptId);
      if (!target) return;

      const nextEnt = entSeq;
      setEntSeq((n) => n + 1);
      const entNumber = `ENT-2026-0${nextEnt}`;

      const updatedLines: GoodsReceiptLine[] = target.lignes.map((line) => {
        const qty = Math.max(
          0,
          Math.round(
            params.receivedQuantities[line.articleReference] ??
              line.quantiteRecue
          )
        );
        const lineMismatch =
          params.mode === "ecart" || qty !== line.quantiteAttendue;
        return {
          ...line,
          quantiteRecue: qty,
          statutLigne: lineMismatch ? "ecart" : "conforme",
          noteEcart:
            params.notesByRef?.[line.articleReference]?.trim() ||
            line.noteEcart,
        };
      });

      const hasAnyMismatch = updatedLines.some((l) => l.statutLigne === "ecart");
      const finalStatus: ReceiptInspectionStatus =
        params.mode === "ecart" || hasAnyMismatch ? "ecart" : "conforme";

      // Record stock incoming movements into products & stock_movements
      for (const line of updatedLines) {
        if (line.quantiteRecue > 0) {
          const matchingArt = articles.find(
            (a) =>
              a.reference.toUpperCase() ===
              line.articleReference.toUpperCase()
          );
          if (matchingArt) {
            recordLedgerMovement({
              articleId: matchingArt.id,
              type: "entree",
              quantity: line.quantiteRecue,
              entrepotSource: target.entrepot,
              zone: target.zoneReception || "Réception",
              documentLie: target.numero,
              motif: `Réception BL ${target.numero} (${target.fournisseur})`,
            });
          }
        }
      }

      setReceipts((prev) =>
        prev.map((r) =>
          r.id === params.receiptId
            ? {
                ...r,
                statutControle: finalStatus,
                numeroEntreeStock: entNumber,
                lignes: updatedLines,
              }
            : r
        )
      );

      if (organizationId) {
        void supabase
          .from("goods_receipts")
          .update({
            statut_controle: toDbReceiptStatus(finalStatus),
            lignes: updatedLines as unknown as NonNullable<Json>,
          })
          .eq("id", params.receiptId)
          .eq("organization_id", organizationId);
      }

      setOrders((prev) =>
        prev.map((ord) => {
          if (ord.numero !== target.commandeNumero) return ord;
          const nextLines = ord.lignes.map((ol) => {
            const matching = updatedLines.find(
              (rl) => rl.articleReference === ol.articleReference
            );
            if (!matching) return ol;
            return {
              ...ol,
              quantiteRecue: Math.min(
                ol.quantiteCommandee,
                ol.quantiteRecue + matching.quantiteRecue
              ),
            };
          });
          const allReceived = nextLines.every(
            (l) => l.quantiteRecue >= l.quantiteCommandee
          );
          const nextStatus: PurchaseOrderStatus = allReceived
            ? "recue"
            : "partielle";
          if (organizationId) {
            void supabase
              .from("purchase_orders")
              .update({
                statut: toDbOrderStatus(nextStatus),
                lignes: nextLines as unknown as NonNullable<Json>,
              })
              .eq("id", ord.id)
              .eq("organization_id", organizationId);
          }
          return {
            ...ord,
            lignes: nextLines,
            statut: nextStatus,
          };
        })
      );
    },
    [articles, entSeq, organizationId, receipts, recordLedgerMovement, supabase]
  );

  const value = useMemo<ProcurementStoreContextValue>(
    () => ({
      orders,
      receipts,
      createOrder,
      updateOrderStatus,
      createReceiptFromOrder,
      completeReceiptInspection,
    }),
    [
      orders,
      receipts,
      createOrder,
      updateOrderStatus,
      createReceiptFromOrder,
      completeReceiptInspection,
    ]
  );

  return (
    <ProcurementStoreContext.Provider value={value}>
      {children}
    </ProcurementStoreContext.Provider>
  );
}

export function useProcurementStore(): ProcurementStoreContextValue {
  const ctx = useContext(ProcurementStoreContext);
  if (!ctx) {
    throw new Error(
      "useProcurementStore must be used within ProcurementStoreProvider"
    );
  }
  return ctx;
}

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
import type { Json } from "@/types/database";
import type {
  InventoryCountLine,
  InventorySession,
  InventorySessionStatus,
} from "@/types/inventory";
import type { MovementLedgerEntry } from "@/types/movements";
import type {
  ArticleFormValues,
  ExcelParsedArticleData,
  LotStatus,
  StockArticle,
  StockCategory,
  StockLot,
  StockMovementRecord,
  StockMovementType,
} from "@/types/stock";
import type {
  WarehouseOperationalStatus,
  WarehouseRecord,
  WarehouseZone,
  WarehouseZoneType,
} from "@/types/warehouse";

interface StockStoreContextValue {
  loading: boolean;
  articles: StockArticle[];
  lots: StockLot[];
  ledger: MovementLedgerEntry[];
  warehouses: WarehouseRecord[];
  inventorySessions: InventorySession[];
  addArticle: (values: ArticleFormValues, numeroLot?: string) => StockArticle;
  importArticlesBatch: (items: ExcelParsedArticleData[]) => number;
  recordMovement: (params: {
    articleId: string;
    type: StockMovementType;
    quantity: number;
    motif: string;
  }) => void;
  recordLedgerMovement: (params: {
    articleId: string;
    type: StockMovementType;
    quantity: number;
    entrepotSource: string;
    entrepotDestination?: string;
    zone: string;
    documentLie?: string;
    motif: string;
  }) => MovementLedgerEntry | null;
  addLot: (params: {
    numeroLot: string;
    articleReference: string;
    articleDesignation: string;
    entrepot: string;
    zone: string;
    quantiteInitiale: number;
    unite: string;
    datePeremption?: string;
  }) => void;
  addWarehouse: (params: {
    code: string;
    name: string;
    city: string;
    country: string;
    address: string;
    manager: string;
    phone: string;
    capacityUnits: number;
    status: WarehouseOperationalStatus;
  }) => WarehouseRecord;
  updateWarehouseStatus: (
    warehouseId: string,
    status: WarehouseOperationalStatus
  ) => void;
  addZoneToWarehouse: (
    warehouseId: string,
    params: {
      code: string;
      name: string;
      type: WarehouseZoneType;
      capacityUnits: number;
    }
  ) => void;
  createInventorySession: (params: {
    titre: string;
    entrepot: string;
    zone: string;
    responsable: string;
    dateSession: string;
  }) => InventorySession;
  updateInventoryCount: (
    sessionId: string,
    lineId: string,
    stockCompte: number | null
  ) => void;
  updateInventorySessionStatus: (
    sessionId: string,
    status: InventorySessionStatus
  ) => void;
  closeInventorySession: (sessionId: string) => void;
  refreshStockData: () => Promise<void>;
}

const StockStoreContext = createContext<StockStoreContextValue | null>(null);

const PREFIX_BY_TYPE: Record<StockMovementType, string> = {
  entree: "ENT",
  sortie: "SOR",
  transfert: "TRF",
  ajustement: "AJU",
};

function computeLotStatus(
  quantiteRestante: number,
  datePeremption?: string
): LotStatus {
  if (quantiteRestante <= 0) return "epuise";
  if (!datePeremption) return "actif";
  const now = new Date();
  const exp = new Date(datePeremption);
  const diffDays = (exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  if (diffDays < 0) return "expire";
  if (diffDays <= 30) return "proche_expiration";
  return "actif";
}

export function StockStoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = useMemo(() => createClient(), []);
  const { organizationId, user, recordAuditEvent } = useAuthSession();

  const [loading, setLoading] = useState(false);
  const [articles, setArticles] = useState<StockArticle[]>([]);
  const [lots, setLots] = useState<StockLot[]>([]);
  const [ledger, setLedger] = useState<MovementLedgerEntry[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseRecord[]>([]);
  const [inventorySessions, setInventorySessions] = useState<
    InventorySession[]
  >([]);
  const [seqCounter, setSeqCounter] = useState(1);

  const refreshStockData = useCallback(async () => {
    if (!organizationId) {
      setArticles([]);
      setLots([]);
      setLedger([]);
      setWarehouses([]);
      setInventorySessions([]);
      return;
    }

    setLoading(true);
    try {
      const [prodRes, lotRes, movRes, whRes, invSessRes] = await Promise.all([
        supabase
          .from("products")
          .select("*")
          .eq("organization_id", organizationId)
          .order("created_at", { ascending: false }),
        supabase
          .from("stock_lots")
          .select("*")
          .eq("organization_id", organizationId)
          .order("date_reception", { ascending: false }),
        supabase
          .from("stock_movements")
          .select("*")
          .eq("organization_id", organizationId)
          .order("created_at", { ascending: false }),
        supabase
          .from("warehouses")
          .select("*")
          .eq("organization_id", organizationId)
          .order("created_at", { ascending: false }),
        supabase
          .from("inventory_sessions")
          .select("*")
          .eq("organization_id", organizationId)
          .order("date_debut", { ascending: false }),
      ]);

      const movementsByRef = new Map<string, StockMovementRecord[]>();
      const mappedLedger: MovementLedgerEntry[] = [];

      if (movRes.data) {
        for (const m of movRes.data) {
          const list = movementsByRef.get(m.article_reference) ?? [];
          list.push({
            id: m.id,
            numero: m.numero,
            type: m.type as StockMovementType,
            date: m.date_mouvement,
            quantiteDelta: m.quantite_delta,
            stockApres: m.stock_apres,
            motif: m.motif,
            operateur: m.operateur,
            entrepot: m.entrepot_source,
          });
          movementsByRef.set(m.article_reference, list);

          mappedLedger.push({
            id: m.id,
            numero: m.numero,
            type: m.type as StockMovementType,
            date: m.date_mouvement,
            time: m.time_mouvement || "09:00",
            articleReference: m.article_reference,
            articleDesignation: m.article_designation,
            unite: m.unite,
            numeroLot: m.numero_lot ?? undefined,
            entrepotSource: m.entrepot_source,
            entrepotDestination: m.entrepot_destination ?? undefined,
            zone: m.zone,
            quantiteDelta: m.quantite_delta,
            stockApres: m.stock_apres,
            coutUnitaireFCFA: Number(m.cout_unitaire_fcfa),
            valeurFCFA: Number(m.valeur_fcfa),
            documentLie: m.document_lie ?? undefined,
            motif: m.motif,
            operateur: m.operateur,
          });
        }
        setLedger(mappedLedger);
      }

      const mappedArticles: StockArticle[] = (prodRes.data ?? []).map((p) => ({
        id: p.id,
        reference: p.reference,
        designation: p.designation,
        categorie: p.categorie as StockCategory,
        description: p.description,
        unite: p.unite,
        quantiteDisponible: p.quantite_disponible,
        seuilAlerte: p.seuil_alerte,
        prixUnitaireFCFA: Number(p.prix_unitaire_fcfa),
        prixAchatFCFA: Number(p.prix_achat_fcfa),
        prixVenteFCFA: Number(p.prix_vente_fcfa),
        entrepot: p.entrepot,
        emplacement: p.emplacement,
        fournisseur: p.fournisseur,
        numeroLot: p.numero_lot ?? undefined,
        dateMiseAJour: p.date_mise_a_jour,
        mouvements: movementsByRef.get(p.reference) ?? [],
      }));
      setArticles(mappedArticles);

      if (lotRes.data) {
        setLots(
          lotRes.data.map((l) => ({
            id: l.id,
            numeroLot: l.numero_lot,
            articleReference: l.article_reference,
            articleDesignation: l.article_designation,
            entrepot: l.entrepot,
            zone: l.zone,
            quantiteInitiale: l.quantite_initiale,
            quantiteRestante: l.quantite_restante,
            unite: l.unite,
            dateReception: l.date_reception,
            datePeremption: l.date_peremption ?? undefined,
            statut: l.statut as LotStatus,
          }))
        );
      }

      if (whRes.data) {
        setWarehouses(
          whRes.data.map((w) => {
            const whLabel = `${w.code} - ${w.nom}`;
            const whArticles = mappedArticles.filter(
              (a) =>
                a.entrepot === whLabel ||
                a.entrepot.toLowerCase().includes(w.code.toLowerCase()) ||
                a.entrepot.toLowerCase() === w.nom.toLowerCase()
            );
            const liveUnits = whArticles.reduce(
              (sum, a) => sum + a.quantiteDisponible,
              0
            );
            const liveValue = whArticles.reduce(
              (sum, a) => sum + a.quantiteDisponible * a.prixUnitaireFCFA,
              0
            );
            const rawZones = Array.isArray(w.zones)
              ? (w.zones as unknown as Array<Record<string, unknown>>)
              : [];
            const zones: WarehouseZone[] = rawZones.map((z, idx) => ({
              id: String(z.id ?? `z-${idx}`),
              code: String(z.code ?? `Z-${idx + 1}`),
              name: String(z.name ?? z.nom ?? "Zone"),
              type: (z.type as WarehouseZoneType) ?? "stockage",
              capacityUnits: Number(z.capacityUnits ?? z.capacite ?? 1000),
              occupiedUnits: Number(z.occupiedUnits ?? z.occupation ?? 0),
            }));
            return {
              id: w.id,
              code: w.code,
              name: w.nom,
              city: w.ville,
              country: w.pays || "",
              address: w.adresse || "",
              manager: w.responsable,
              phone: w.telephone || "",
              capacityUnits: w.capacite_max,
              occupiedUnits:
                whArticles.length > 0 ? liveUnits : w.stock_actuel,
              stockValueFCFA: liveValue,
              status: w.statut as WarehouseOperationalStatus,
              zones,
            };
          })
        );
      }

      if (invSessRes.data) {
        setInventorySessions(
          invSessRes.data.map((s) => {
            const rawLines = Array.isArray(s.lignes)
              ? (s.lignes as unknown as Array<Record<string, unknown>>)
              : [];
            const lines: InventoryCountLine[] = rawLines.map((l, idx) => ({
              id: String(l.id ?? `line-${idx}`),
              articleReference: String(l.articleReference ?? ""),
              articleDesignation: String(
                l.articleDesignation ?? l.designation ?? ""
              ),
              unite: String(l.unite ?? "unité"),
              emplacement: String(l.emplacement ?? "A-01"),
              numeroLot: l.numeroLot ? String(l.numeroLot) : undefined,
              stockTheorique: Number(l.stockTheorique ?? 0),
              stockCompte:
                l.stockCompte === null || l.stockCompte === undefined
                  ? l.quantiteComptee !== undefined &&
                    l.quantiteComptee !== null
                    ? Number(l.quantiteComptee)
                    : null
                  : Number(l.stockCompte),
              coutUnitaireFCFA: Number(l.coutUnitaireFCFA ?? 0),
            }));
            return {
              id: s.id,
              numero: s.numero,
              titre: s.titre || `${s.entrepot} · ${s.zone}`,
              entrepot: s.entrepot,
              zone: s.zone,
              responsable: s.responsable,
              dateSession: s.date_debut,
              statut: s.statut as InventorySessionStatus,
              numeroAjustement: s.numero_ajustement ?? undefined,
              lignes: lines,
            };
          })
        );
      }
    } finally {
      setLoading(false);
    }
  }, [organizationId, supabase]);

  useEffect(() => {
    void refreshStockData();
  }, [refreshStockData]);

  const addArticle = useCallback(
    (values: ArticleFormValues, numeroLot?: string): StockArticle => {
      const today = new Date().toISOString().slice(0, 10);
      const timeNow = new Date().toTimeString().slice(0, 5);
      const nextSeq = seqCounter + 1;
      setSeqCounter(nextSeq);
      const artId =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `art-${Date.now()}`;
      const movId =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `m-${Date.now()}`;
      const lotId =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `lot-${Date.now()}`;

      const operatorName = user.fullName || user.email || "Administrateur";

      const initialMovements: StockMovementRecord[] =
        values.quantiteDisponible > 0
          ? [
              {
                id: movId,
                numero: `ENT-2026-${String(nextSeq).padStart(4, "0")}`,
                type: "entree",
                date: today,
                quantiteDelta: values.quantiteDisponible,
                stockApres: values.quantiteDisponible,
                motif: "Stock initial catalogue",
                operateur: operatorName,
                entrepot: values.entrepot,
              },
            ]
          : [];

      const created: StockArticle = {
        id: artId,
        ...values,
        numeroLot: numeroLot?.trim() || undefined,
        dateMiseAJour: today,
        mouvements: initialMovements,
      };

      setArticles((prev) => [created, ...prev]);

      if (initialMovements.length > 0) {
        const ledgerEntry: MovementLedgerEntry = {
          id: movId,
          numero: initialMovements[0].numero,
          type: "entree",
          date: today,
          time: timeNow,
          articleReference: values.reference.trim().toUpperCase(),
          articleDesignation: values.designation.trim(),
          unite: values.unite,
          numeroLot: numeroLot?.trim() || undefined,
          entrepotSource: values.entrepot,
          zone: values.emplacement || "Stockage",
          quantiteDelta: values.quantiteDisponible,
          stockApres: values.quantiteDisponible,
          coutUnitaireFCFA: values.prixUnitaireFCFA,
          valeurFCFA: values.quantiteDisponible * values.prixUnitaireFCFA,
          motif: "Stock initial catalogue",
          operateur: operatorName,
        };
        setLedger((prev) => [ledgerEntry, ...prev]);
      }

      let createdLot: StockLot | null = null;
      if (numeroLot?.trim()) {
        createdLot = {
          id: lotId,
          numeroLot: numeroLot.trim(),
          articleReference: values.reference,
          articleDesignation: values.designation,
          entrepot: values.entrepot,
          zone: values.emplacement || "Stockage",
          quantiteInitiale: values.quantiteDisponible,
          quantiteRestante: values.quantiteDisponible,
          unite: values.unite,
          dateReception: today,
          statut: computeLotStatus(values.quantiteDisponible),
        };
        setLots((prev) => [createdLot!, ...prev]);
      }

      if (organizationId) {
        void (async () => {
          const { error: prodErr } = await supabase.from("products").insert({
            id: artId,
            organization_id: organizationId,
            reference: values.reference.trim().toUpperCase(),
            designation: values.designation.trim(),
            categorie: values.categorie,
            description: values.description,
            unite: values.unite,
            quantite_disponible: values.quantiteDisponible,
            seuil_alerte: values.seuilAlerte,
            prix_unitaire_fcfa: values.prixUnitaireFCFA,
            prix_achat_fcfa: values.prixUnitaireFCFA,
            prix_vente_fcfa: values.prixUnitaireFCFA,
            entrepot: values.entrepot,
            emplacement: values.emplacement,
            fournisseur: values.fournisseur,
            numero_lot: numeroLot?.trim() || null,
            date_mise_a_jour: today,
          });

          if (!prodErr && initialMovements.length > 0) {
            const { data: entNum } = await supabase.rpc(
              "next_sequence_number",
              { p_org_id: organizationId, p_prefix: "ENT" }
            );
            const finalNum =
              typeof entNum === "string"
                ? entNum
                : initialMovements[0].numero;
            await supabase.from("stock_movements").insert({
              id: movId,
              organization_id: organizationId,
              product_id: artId,
              numero: finalNum,
              type: "entree",
              date_mouvement: today,
              time_mouvement: timeNow,
              article_reference: values.reference.trim().toUpperCase(),
              article_designation: values.designation.trim(),
              unite: values.unite,
              numero_lot: numeroLot?.trim() || null,
              entrepot_source: values.entrepot,
              zone: values.emplacement || "Stockage",
              quantite_delta: values.quantiteDisponible,
              stock_apres: values.quantiteDisponible,
              cout_unitaire_fcfa: values.prixUnitaireFCFA,
              valeur_fcfa:
                values.quantiteDisponible * values.prixUnitaireFCFA,
              motif: "Stock initial catalogue",
              operateur: operatorName,
            });
          }

          if (!prodErr && createdLot) {
            await supabase.from("stock_lots").insert({
              id: lotId,
              organization_id: organizationId,
              product_id: artId,
              numero_lot: createdLot.numeroLot,
              article_reference: createdLot.articleReference,
              article_designation: createdLot.articleDesignation,
              entrepot: createdLot.entrepot,
              zone: createdLot.zone,
              quantite_initiale: createdLot.quantiteInitiale,
              quantite_restante: createdLot.quantiteRestante,
              unite: createdLot.unite,
              date_reception: today,
              statut: createdLot.statut,
            });
          }

          if (!prodErr) {
            await recordAuditEvent(
              "Article ajouté",
              `${values.reference} · ${values.designation}`
            );
          }
        })();
      }

      return created;
    },
    [
      organizationId,
      recordAuditEvent,
      seqCounter,
      supabase,
      user.email,
      user.fullName,
    ]
  );

  const importArticlesBatch = useCallback(
    (items: ExcelParsedArticleData[]): number => {
      if (items.length === 0) return 0;
      const today = new Date().toISOString().slice(0, 10);

      const snapRefs = new Set(
        articles.map((a) => a.reference.trim().toUpperCase())
      );
      const eligible: StockArticle[] = [];

      items.forEach((item) => {
        const upperRef = item.reference.trim().toUpperCase();
        if (!upperRef || snapRefs.has(upperRef)) return;
        snapRefs.add(upperRef);

        const artId =
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `art-imp-${Date.now()}-${Math.random()}`;

        eligible.push({
          id: artId,
          reference: upperRef,
          designation: item.designation,
          categorie: item.categorie,
          description: item.description,
          unite: item.unite,
          quantiteDisponible: 0,
          seuilAlerte: 10,
          prixUnitaireFCFA: item.prixVente,
          prixAchatFCFA: item.prixAchat,
          prixVenteFCFA: item.prixVente,
          entrepot: item.entrepot,
          emplacement: item.emplacement,
          fournisseur: item.fournisseur,
          dateMiseAJour: today,
          mouvements: [],
        });
      });

      if (eligible.length > 0) {
        setArticles((prev) => {
          const prevRefs = new Set(
            prev.map((a) => a.reference.trim().toUpperCase())
          );
          const uniqueNew = eligible.filter((a) => !prevRefs.has(a.reference));
          return uniqueNew.length > 0 ? [...uniqueNew, ...prev] : prev;
        });

        if (organizationId) {
          void (async () => {
            await supabase.from("products").insert(
              eligible.map((art) => ({
                id: art.id,
                organization_id: organizationId,
                reference: art.reference,
                designation: art.designation,
                categorie: art.categorie,
                description: art.description,
                unite: art.unite,
                quantite_disponible: 0,
                seuil_alerte: 10,
                prix_unitaire_fcfa: art.prixUnitaireFCFA,
                prix_achat_fcfa: art.prixAchatFCFA ?? art.prixUnitaireFCFA,
                prix_vente_fcfa: art.prixVenteFCFA ?? art.prixUnitaireFCFA,
                entrepot: art.entrepot,
                emplacement: art.emplacement,
                fournisseur: art.fournisseur,
                date_mise_a_jour: today,
              }))
            );
            await recordAuditEvent(
              "Import Excel articles",
              `${eligible.length} articles importés`
            );
          })();
        }
      }

      return eligible.length;
    },
    [articles, organizationId, recordAuditEvent, supabase]
  );

  const recordLedgerMovement = useCallback(
    (params: {
      articleId: string;
      type: StockMovementType;
      quantity: number;
      entrepotSource: string;
      entrepotDestination?: string;
      zone: string;
      documentLie?: string;
      motif: string;
    }): MovementLedgerEntry | null => {
      const targetArt = articles.find((a) => a.id === params.articleId);
      if (!targetArt) return null;

      const absQty = Math.abs(Math.round(params.quantity));
      if (absQty === 0) return null;

      const nextSeq = seqCounter + 1;
      setSeqCounter(nextSeq);
      const today = new Date().toISOString().slice(0, 10);
      const timeNow = new Date().toTimeString().slice(0, 5);
      const prefix = PREFIX_BY_TYPE[params.type];
      const delta =
        params.type === "sortie"
          ? -Math.min(absQty, targetArt.quantiteDisponible)
          : params.type === "ajustement"
          ? Math.round(params.quantity)
          : absQty;
      const nextStock =
        params.type === "transfert"
          ? targetArt.quantiteDisponible
          : Math.max(0, targetArt.quantiteDisponible + delta);
      const movId =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `m-${Date.now()}`;
      const operatorName = user.fullName || user.email || "Administrateur";
      const numero = `${prefix}-2026-${String(nextSeq).padStart(4, "0")}`;

      const record: StockMovementRecord = {
        id: movId,
        numero,
        type: params.type,
        date: today,
        quantiteDelta: delta,
        stockApres: nextStock,
        motif: params.motif.trim() || `${prefix} manuel`,
        operateur: operatorName,
        entrepot: params.entrepotSource || targetArt.entrepot,
      };

      const ledgerEntry: MovementLedgerEntry = {
        id: movId,
        numero,
        type: params.type,
        date: today,
        time: timeNow,
        articleReference: targetArt.reference,
        articleDesignation: targetArt.designation,
        unite: targetArt.unite,
        numeroLot: targetArt.numeroLot,
        entrepotSource: params.entrepotSource || targetArt.entrepot,
        entrepotDestination: params.entrepotDestination,
        zone: params.zone || targetArt.emplacement,
        quantiteDelta: delta,
        stockApres: nextStock,
        coutUnitaireFCFA: targetArt.prixUnitaireFCFA,
        valeurFCFA: Math.abs(delta) * targetArt.prixUnitaireFCFA,
        documentLie: params.documentLie,
        motif: record.motif,
        operateur: operatorName,
      };

      setArticles((prev) =>
        prev.map((art) =>
          art.id !== params.articleId
            ? art
            : {
                ...art,
                quantiteDisponible: nextStock,
                entrepot:
                  params.type === "transfert" && params.entrepotDestination
                    ? params.entrepotDestination
                    : art.entrepot,
                dateMiseAJour: today,
                mouvements: [record, ...art.mouvements],
              }
        )
      );
      setLedger((prev) => [ledgerEntry, ...prev]);

      if (organizationId) {
        void (async () => {
          const { data: seqNum } = await supabase.rpc(
            "next_sequence_number",
            { p_org_id: organizationId, p_prefix: prefix }
          );
          const finalNumero =
            typeof seqNum === "string" ? seqNum : ledgerEntry.numero;

          await supabase
            .from("products")
            .update({
              quantite_disponible: nextStock,
              entrepot:
                params.type === "transfert" && params.entrepotDestination
                  ? params.entrepotDestination
                  : targetArt.entrepot,
              date_mise_a_jour: today,
            })
            .eq("id", targetArt.id)
            .eq("organization_id", organizationId);

          await supabase.from("stock_movements").insert({
            id: movId,
            organization_id: organizationId,
            product_id: targetArt.id,
            numero: finalNumero,
            type: params.type,
            date_mouvement: today,
            time_mouvement: timeNow,
            article_reference: targetArt.reference,
            article_designation: targetArt.designation,
            unite: targetArt.unite,
            numero_lot: targetArt.numeroLot ?? null,
            entrepot_source: ledgerEntry.entrepotSource,
            entrepot_destination: params.entrepotDestination ?? null,
            zone: ledgerEntry.zone,
            quantite_delta: delta,
            stock_apres: nextStock,
            cout_unitaire_fcfa: targetArt.prixUnitaireFCFA,
            valeur_fcfa: ledgerEntry.valeurFCFA,
            document_lie: params.documentLie ?? null,
            motif: ledgerEntry.motif,
            operateur: operatorName,
          });
        })();
      }

      return ledgerEntry;
    },
    [articles, organizationId, seqCounter, supabase, user.email, user.fullName]
  );

  const recordMovement = useCallback(
    ({
      articleId,
      type,
      quantity,
      motif,
    }: {
      articleId: string;
      type: StockMovementType;
      quantity: number;
      motif: string;
    }) => {
      const targetArt = articles.find((a) => a.id === articleId);
      if (!targetArt) return;
      recordLedgerMovement({
        articleId,
        type,
        quantity,
        entrepotSource: targetArt.entrepot,
        zone: targetArt.emplacement || "Stockage",
        motif,
      });
    },
    [articles, recordLedgerMovement]
  );

  const addLot = useCallback(
    (params: {
      numeroLot: string;
      articleReference: string;
      articleDesignation: string;
      entrepot: string;
      zone: string;
      quantiteInitiale: number;
      unite: string;
      datePeremption?: string;
    }) => {
      const today = new Date().toISOString().slice(0, 10);
      const qty = Math.max(0, Math.round(params.quantiteInitiale));
      const lotId =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `lot-${Date.now()}`;

      const matchedArt = articles.find(
        (a) =>
          a.reference.toUpperCase() ===
          params.articleReference.trim().toUpperCase()
      );

      const newLot: StockLot = {
        id: lotId,
        numeroLot: params.numeroLot.trim(),
        articleReference: params.articleReference,
        articleDesignation: params.articleDesignation,
        entrepot: params.entrepot,
        zone: params.zone.trim() || "Zone A",
        quantiteInitiale: qty,
        quantiteRestante: qty,
        unite: params.unite,
        dateReception: today,
        datePeremption: params.datePeremption || undefined,
        statut: computeLotStatus(qty, params.datePeremption),
      };
      setLots((prev) => [newLot, ...prev]);

      if (organizationId) {
        void supabase.from("stock_lots").insert({
          id: lotId,
          organization_id: organizationId,
          product_id: matchedArt?.id ?? null,
          numero_lot: newLot.numeroLot,
          article_reference: newLot.articleReference,
          article_designation: newLot.articleDesignation,
          entrepot: newLot.entrepot,
          zone: newLot.zone,
          quantite_initiale: newLot.quantiteInitiale,
          quantite_restante: newLot.quantiteRestante,
          unite: newLot.unite,
          date_reception: today,
          date_peremption: newLot.datePeremption ?? null,
          statut: newLot.statut,
        });
      }
    },
    [articles, organizationId, supabase]
  );

  const addWarehouse = useCallback(
    (params: {
      code: string;
      name: string;
      city: string;
      country: string;
      address: string;
      manager: string;
      phone: string;
      capacityUnits: number;
      status: WarehouseOperationalStatus;
    }): WarehouseRecord => {
      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `wh-${Date.now()}`;
      const defaultZones: WarehouseZone[] = [
        {
          id: `z-${Date.now()}`,
          code: "Z-STOCK",
          name: "Stockage Principal",
          type: "stockage",
          capacityUnits: params.capacityUnits,
          occupiedUnits: 0,
        },
      ];
      const created: WarehouseRecord = {
        id,
        code: params.code.trim().toUpperCase(),
        name: params.name.trim(),
        city: params.city.trim(),
        country: params.country.trim(),
        address: params.address.trim(),
        manager: params.manager.trim(),
        phone: params.phone.trim(),
        capacityUnits: params.capacityUnits,
        occupiedUnits: 0,
        stockValueFCFA: 0,
        status: params.status,
        zones: defaultZones,
      };
      setWarehouses((prev) => [created, ...prev]);

      if (organizationId) {
        void (async () => {
          await supabase.from("warehouses").insert({
            id,
            organization_id: organizationId,
            code: created.code,
            nom: created.name,
            ville: created.city,
            pays: created.country,
            adresse: created.address,
            responsable: created.manager,
            telephone: created.phone,
            capacite_max: created.capacityUnits,
            stock_actuel: 0,
            statut: created.status,
            zones: defaultZones as unknown as NonNullable<Json>,
          });
          await recordAuditEvent(
            "Entrepôt créé",
            `${created.code} · ${created.name}`
          );
        })();
      }
      return created;
    },
    [organizationId, recordAuditEvent, supabase]
  );

  const updateWarehouseStatus = useCallback(
    (warehouseId: string, status: WarehouseOperationalStatus) => {
      setWarehouses((prev) =>
        prev.map((w) => (w.id === warehouseId ? { ...w, status } : w))
      );
      if (organizationId) {
        void supabase
          .from("warehouses")
          .update({ statut: status })
          .eq("id", warehouseId)
          .eq("organization_id", organizationId);
      }
    },
    [organizationId, supabase]
  );

  const addZoneToWarehouse = useCallback(
    (
      warehouseId: string,
      params: {
        code: string;
        name: string;
        type: WarehouseZoneType;
        capacityUnits: number;
      }
    ) => {
      let updatedZones: WarehouseZone[] = [];
      let updatedCap = 0;
      setWarehouses((prev) =>
        prev.map((w) => {
          if (w.id !== warehouseId) return w;
          const nextZone: WarehouseZone = {
            id: `z-${Date.now()}`,
            code: params.code.trim().toUpperCase(),
            name: params.name.trim(),
            type: params.type,
            capacityUnits: params.capacityUnits,
            occupiedUnits: 0,
          };
          updatedZones = [...w.zones, nextZone];
          updatedCap = w.capacityUnits + params.capacityUnits;
          return { ...w, capacityUnits: updatedCap, zones: updatedZones };
        })
      );

      if (organizationId && updatedZones.length > 0) {
        void supabase
          .from("warehouses")
          .update({
            capacite_max: updatedCap,
            zones: updatedZones as unknown as NonNullable<Json>,
          })
          .eq("id", warehouseId)
          .eq("organization_id", organizationId);
      }
    },
    [organizationId, supabase]
  );

  const createInventorySession = useCallback(
    (params: {
      titre: string;
      entrepot: string;
      zone: string;
      responsable: string;
      dateSession: string;
    }): InventorySession => {
      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `inv-sess-${Date.now()}`;
      const num = inventorySessions.length + 1;
      const numero = `INV-2026-${String(num).padStart(4, "0")}`;

      const matchingArticles = articles.filter(
        (a) => a.entrepot === params.entrepot || !params.entrepot
      );
      const sourceArticles =
        matchingArticles.length > 0 ? matchingArticles : articles;

      const lines: InventoryCountLine[] = sourceArticles.map((art, idx) => ({
        id: `inl-${Date.now()}-${idx}`,
        articleReference: art.reference,
        articleDesignation: art.designation,
        unite: art.unite,
        emplacement: art.emplacement || params.zone,
        numeroLot: art.numeroLot,
        stockTheorique: art.quantiteDisponible,
        stockCompte: null,
        coutUnitaireFCFA: art.prixUnitaireFCFA,
      }));

      const created: InventorySession = {
        id,
        numero,
        titre: params.titre.trim() || `Inventaire ${params.entrepot}`,
        entrepot: params.entrepot,
        zone: params.zone.trim() || "Toutes zones",
        responsable:
          params.responsable.trim() || user.fullName || "Administrateur",
        dateSession: params.dateSession,
        statut: "en_cours",
        lignes: lines,
      };

      setInventorySessions((prev) => [created, ...prev]);

      if (organizationId) {
        void (async () => {
          const { data: seqNum } = await supabase.rpc(
            "next_sequence_number",
            { p_org_id: organizationId, p_prefix: "INV" }
          );
          const finalNum = typeof seqNum === "string" ? seqNum : numero;
          await supabase.from("inventory_sessions").insert({
            id,
            organization_id: organizationId,
            numero: finalNum,
            titre: created.titre,
            entrepot: created.entrepot,
            zone: created.zone,
            date_debut: created.dateSession,
            responsable: created.responsable,
            statut: created.statut,
            lignes: created.lignes as unknown as NonNullable<Json>,
          });
        })();
      }

      return created;
    },
    [articles, inventorySessions.length, organizationId, supabase, user.fullName]
  );

  const updateInventoryCount = useCallback(
    (sessionId: string, lineId: string, stockCompte: number | null) => {
      let updatedLines: InventoryCountLine[] = [];
      setInventorySessions((prev) =>
        prev.map((s) => {
          if (s.id !== sessionId) return s;
          updatedLines = s.lignes.map((l) =>
            l.id === lineId ? { ...l, stockCompte } : l
          );
          return { ...s, lignes: updatedLines };
        })
      );
      if (organizationId && updatedLines.length > 0) {
        void supabase
          .from("inventory_sessions")
          .update({ lignes: updatedLines as unknown as NonNullable<Json> })
          .eq("id", sessionId)
          .eq("organization_id", organizationId);
      }
    },
    [organizationId, supabase]
  );

  const updateInventorySessionStatus = useCallback(
    (sessionId: string, status: InventorySessionStatus) => {
      setInventorySessions((prev) =>
        prev.map((s) => (s.id === sessionId ? { ...s, statut: status } : s))
      );
      if (organizationId) {
        void supabase
          .from("inventory_sessions")
          .update({ statut: status })
          .eq("id", sessionId)
          .eq("organization_id", organizationId);
      }
    },
    [organizationId, supabase]
  );

  const closeInventorySession = useCallback(
    (sessionId: string) => {
      const target = inventorySessions.find((s) => s.id === sessionId);
      if (!target) return;

      let ajuNumero = `AJU-2026-${String(seqCounter + 1).padStart(4, "0")}`;
      for (const line of target.lignes) {
        if (
          line.stockCompte !== null &&
          line.stockCompte !== line.stockTheorique
        ) {
          const diff = line.stockCompte - line.stockTheorique;
          const art = articles.find(
            (a) => a.reference === line.articleReference
          );
          if (art) {
            const mov = recordLedgerMovement({
              articleId: art.id,
              type: "ajustement",
              quantity: diff,
              entrepotSource: target.entrepot,
              zone: target.zone,
              documentLie: target.numero,
              motif: `Ajustement clôture ${target.numero}`,
            });
            if (mov) ajuNumero = mov.numero;
          }
        }
      }

      setInventorySessions((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? { ...s, statut: "cloture", numeroAjustement: ajuNumero }
            : s
        )
      );

      if (organizationId) {
        void supabase
          .from("inventory_sessions")
          .update({ statut: "cloture", numero_ajustement: ajuNumero })
          .eq("id", sessionId)
          .eq("organization_id", organizationId);
      }
    },
    [
      articles,
      inventorySessions,
      organizationId,
      recordLedgerMovement,
      seqCounter,
      supabase,
    ]
  );

  const value = useMemo<StockStoreContextValue>(
    () => ({
      loading,
      articles,
      lots,
      ledger,
      warehouses,
      inventorySessions,
      addArticle,
      importArticlesBatch,
      recordMovement,
      recordLedgerMovement,
      addLot,
      addWarehouse,
      updateWarehouseStatus,
      addZoneToWarehouse,
      createInventorySession,
      updateInventoryCount,
      updateInventorySessionStatus,
      closeInventorySession,
      refreshStockData,
    }),
    [
      loading,
      articles,
      lots,
      ledger,
      warehouses,
      inventorySessions,
      addArticle,
      importArticlesBatch,
      recordMovement,
      recordLedgerMovement,
      addLot,
      addWarehouse,
      updateWarehouseStatus,
      addZoneToWarehouse,
      createInventorySession,
      updateInventoryCount,
      updateInventorySessionStatus,
      closeInventorySession,
      refreshStockData,
    ]
  );

  return (
    <StockStoreContext.Provider value={value}>
      {children}
    </StockStoreContext.Provider>
  );
}

export function useStockStore(): StockStoreContextValue {
  const ctx = useContext(StockStoreContext);
  if (!ctx) {
    throw new Error("useStockStore must be used within StockStoreProvider");
  }
  return ctx;
}

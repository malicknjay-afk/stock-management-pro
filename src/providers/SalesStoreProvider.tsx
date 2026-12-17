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
import {
  buildSellerSnapshot,
  useAuthSession,
} from "@/providers/AuthSessionProvider";
import type { Json } from "@/types/database";
import type {
  CustomerSnapshot,
  Invoice,
  InvoiceLineItem,
  InvoiceStatus,
  SellerSnapshot,
} from "@/types/dashboard";
import type {
  CustomerRecord,
  CustomerSegment,
  CustomerStatus,
  SupplierRecord,
  SupplierStatus,
} from "@/types/partners";
import type {
  CustomerOrder,
  CustomerOrderLine,
  CustomerOrderStatus,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
} from "@/types/sales";

interface SalesStoreContextValue {
  loading: boolean;
  invoices: Invoice[];
  payments: PaymentRecord[];
  orders: CustomerOrder[];
  customers: CustomerRecord[];
  suppliers: SupplierRecord[];
  createInvoice: (invoice: Invoice) => Invoice;
  updateInvoiceStatus: (id: string, status: InvoiceStatus) => void;
  recordPayment: (params: {
    invoiceId: string;
    amount: number;
    method: PaymentMethod;
    referenceExterne?: string;
  }) => PaymentRecord | null;
  createCustomerOrder: (params: {
    client: string;
    ville: string;
    telephone: string;
    entrepot: string;
    dateLivraisonSouhaitee: string;
    lignes: Array<{
      articleReference: string;
      designation: string;
      unite: string;
      quantite: number;
      prixUnitaireFCFA: number;
    }>;
  }) => CustomerOrder;
  updateCustomerOrderStatus: (
    orderId: string,
    status: CustomerOrderStatus
  ) => void;
  generateInvoiceFromOrder: (orderId: string) => Invoice | null;
  addCustomer: (params: {
    nom: string;
    segment: CustomerSegment;
    adresse?: string;
    ville: string;
    pays: string;
    telephone: string;
    email: string;
    ninea?: string;
    rccm?: string;
    plafondCreditFCFA: number;
  }) => CustomerRecord;
  addSupplier: (params: {
    nom: string;
    categoriePrincipale: string;
    ville: string;
    pays: string;
    telephone: string;
    email: string;
    delaiMoyenJours: number;
  }) => SupplierRecord;
  refreshSalesData: () => Promise<void>;
}

const SalesStoreContext = createContext<SalesStoreContextValue | null>(null);

export function SalesStoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = useMemo(() => createClient(), []);
  const { organizationId, user, orgSettings, recordAuditEvent } =
    useAuthSession();

  const [loading, setLoading] = useState(false);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);

  const [paySeq, setPaySeq] = useState(1);
  const [cmdSeq, setCmdSeq] = useState(1);
  const [facSeq, setFacSeq] = useState(1);

  const refreshSalesData = useCallback(async () => {
    if (!organizationId) return;
    setLoading(true);
    try {
      const [invRes, payRes, ordRes, custRes, supRes] = await Promise.all([
        supabase
          .from("invoices")
          .select("*, invoice_lines(*)")
          .eq("organization_id", organizationId)
          .order("date_emission", { ascending: false })
          .order("created_at", { ascending: false }),
        supabase
          .from("payments")
          .select("*")
          .eq("organization_id", organizationId)
          .order("date_paiement", { ascending: false })
          .order("created_at", { ascending: false }),
        supabase
          .from("sales_orders")
          .select("*, sales_order_lines(*)")
          .eq("organization_id", organizationId)
          .order("date_commande", { ascending: false })
          .order("created_at", { ascending: false }),
        supabase
          .from("customers")
          .select("*")
          .eq("organization_id", organizationId)
          .order("created_at", { ascending: false }),
        supabase
          .from("suppliers")
          .select("*")
          .eq("organization_id", organizationId)
          .order("created_at", { ascending: false }),
      ]);

      if (invRes.data) {
        const mappedInvoices: Invoice[] = invRes.data.map((row) => ({
          id: row.id,
          numero: row.numero,
          customerId: row.customer_id ?? undefined,
          client: row.client_name,
          ville: row.ville,
          telephone: row.telephone,
          dateEmission: row.date_emission,
          dateEcheance: row.date_echeance,
          montantHT: Number(row.montant_ht),
          tva: Number(row.tva),
          montantTTC: Number(row.montant_ttc),
          montantPaye: Number(row.montant_paye),
          vatRate: Number(row.vat_rate ?? 18),
          taxExempt: Boolean(row.tax_exempt),
          paymentTerms: row.payment_terms || undefined,
          statut: row.statut as InvoiceStatus,
          modePaiement: row.mode_paiement ?? undefined,
          sellerSnapshot:
            row.seller_snapshot && typeof row.seller_snapshot === "object"
              ? (row.seller_snapshot as unknown as SellerSnapshot)
              : undefined,
          customerSnapshot:
            row.customer_snapshot && typeof row.customer_snapshot === "object"
              ? (row.customer_snapshot as unknown as CustomerSnapshot)
              : undefined,
          lignes: Array.isArray(row.invoice_lines)
            ? row.invoice_lines.map(
                (l): InvoiceLineItem => ({
                  reference: l.reference,
                  designation: l.designation,
                  lot: l.lot ?? undefined,
                  quantite: l.quantite,
                  prixUnitaire: Number(l.prix_unitaire),
                })
              )
            : [],
        }));
        setInvoices(mappedInvoices);
        setFacSeq(mappedInvoices.length + 1);
      }

      if (payRes.data) {
        setPayments(
          payRes.data.map((p) => ({
            id: p.id,
            numero: p.numero,
            factureNumero: p.facture_numero,
            client: p.client,
            ville: p.ville,
            datePaiement: p.date_paiement,
            mode: p.mode as PaymentMethod,
            montantFCFA: Number(p.montant_fcfa),
            statut: p.statut as PaymentStatus,
            referenceExterne: p.reference_externe ?? undefined,
          }))
        );
      }

      if (ordRes.data) {
        setOrders(
          ordRes.data.map((o) => ({
            id: o.id,
            numero: o.numero,
            client: o.client,
            ville: o.ville,
            telephone: o.telephone,
            entrepot: o.entrepot,
            dateCommande: o.date_commande,
            dateLivraisonSouhaitee: o.date_livraison_souhaitee,
            montantHT: Number(o.montant_ht),
            tva: Number(o.tva),
            montantTTC: Number(o.montant_ttc),
            statut: o.statut as CustomerOrderStatus,
            stockReserve: o.stock_reserve,
            factureNumero: o.facture_numero ?? undefined,
            lignes: Array.isArray(o.sales_order_lines)
              ? o.sales_order_lines.map(
                  (l): CustomerOrderLine => ({
                    articleReference: l.article_reference,
                    designation: l.designation,
                    unite: l.unite,
                    quantite: l.quantite,
                    prixUnitaireFCFA: Number(l.prix_unitaire_fcfa),
                  })
                )
              : [],
          }))
        );
      }

      if (custRes.data) {
        setCustomers(
          custRes.data.map((c) => ({
            id: c.id,
            code: c.code,
            nom: c.nom,
            segment: c.segment as CustomerSegment,
            adresse: c.adresse || undefined,
            ville: c.ville,
            pays: c.pays,
            telephone: c.telephone,
            email: c.email,
            ninea: c.ninea || undefined,
            rccm: c.rccm || undefined,
            plafondCreditFCFA: Number(c.plafond_credit_fcfa),
            encoursFCFA: Number(c.encours_fcfa),
            totalFactureFCFA: Number(c.total_facture_fcfa),
            facturesEnRetard: c.factures_en_retard,
            statut: c.statut as CustomerStatus,
          }))
        );
      }

      if (supRes.data) {
        setSuppliers(
          supRes.data.map((s) => ({
            id: s.id,
            code: s.code,
            nom: s.nom,
            categoriePrincipale: s.categorie_principale,
            ville: s.ville,
            pays: s.pays,
            telephone: s.telephone,
            email: s.email,
            delaiMoyenJours: s.delai_moyen_jours,
            commandesTotal: s.commandes_total,
            totalAchatsFCFA: Number(s.total_achats_fcfa),
            soldeDuFCFA: Number(s.solde_du_fcfa),
            statut: s.statut as SupplierStatus,
          }))
        );
      }
    } finally {
      setLoading(false);
    }
  }, [organizationId, supabase]);

  useEffect(() => {
    void refreshSalesData();
  }, [refreshSalesData]);

  const createInvoice = useCallback(
    (invoice: Invoice) => {
      const dbId =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : invoice.id;
      const matchedCustomer = customers.find(
        (c) =>
          (invoice.customerId && c.id === invoice.customerId) ||
          c.nom.trim().toLowerCase() === invoice.client.trim().toLowerCase()
      );
      const sellerSnap: SellerSnapshot =
        invoice.sellerSnapshot ?? buildSellerSnapshot(orgSettings);
      const customerSnap: CustomerSnapshot = invoice.customerSnapshot ?? {
        name: matchedCustomer?.nom ?? invoice.client,
        address: matchedCustomer?.adresse || undefined,
        city: matchedCustomer?.ville || invoice.ville,
        country: matchedCustomer?.pays || undefined,
        phone: matchedCustomer?.telephone || invoice.telephone || undefined,
        email: matchedCustomer?.email || invoice.email || undefined,
        ninea: matchedCustomer?.ninea || undefined,
        rccm: matchedCustomer?.rccm || undefined,
      };
      const appliedVatRate =
        invoice.taxExempt === true
          ? 0
          : invoice.vatRate ?? sellerSnap.vatRate ?? 18;
      const appliedPaymentTerms =
        invoice.paymentTerms ?? sellerSnap.paymentTerms ?? invoice.modePaiement ?? "";

      const localInvoice: Invoice = {
        ...invoice,
        id: dbId,
        customerId: matchedCustomer?.id ?? invoice.customerId,
        vatRate: appliedVatRate,
        taxExempt: Boolean(invoice.taxExempt),
        paymentTerms: appliedPaymentTerms || undefined,
        sellerSnapshot: sellerSnap,
        customerSnapshot: customerSnap,
      };

      setInvoices((prev) => [localInvoice, ...prev]);
      setFacSeq((n) => n + 1);

      if (!organizationId) return localInvoice;

      void (async () => {
        const { data: seqNum } = await supabase.rpc("next_sequence_number", {
          p_org_id: organizationId,
          p_prefix: "FAC",
        });
        const finalNumero =
          typeof seqNum === "string" && seqNum.length > 0
            ? seqNum
            : invoice.numero;

        const { error: invErr } = await supabase.from("invoices").insert({
          id: dbId,
          organization_id: organizationId,
          customer_id: matchedCustomer?.id ?? null,
          numero: finalNumero,
          client_name: customerSnap.name,
          ville: customerSnap.city,
          telephone: customerSnap.phone ?? "",
          date_emission: invoice.dateEmission,
          date_echeance: invoice.dateEcheance,
          montant_ht: invoice.montantHT,
          tva: invoice.tva,
          montant_ttc: invoice.montantTTC,
          montant_paye: invoice.montantPaye,
          vat_rate: appliedVatRate,
          tax_exempt: Boolean(invoice.taxExempt),
          payment_terms: appliedPaymentTerms,
          statut: invoice.statut,
          mode_paiement: invoice.modePaiement ?? null,
          seller_snapshot: sellerSnap as unknown as NonNullable<Json>,
          customer_snapshot: customerSnap as unknown as NonNullable<Json>,
          created_by: user.id || null,
        });

        if (!invErr) {
          if (finalNumero !== localInvoice.numero) {
            setInvoices((prev) =>
              prev.map((item) =>
                item.id === dbId ? { ...item, numero: finalNumero } : item
              )
            );
          }

          if (invoice.lignes.length > 0) {
            await supabase.from("invoice_lines").insert(
              invoice.lignes.map((line) => ({
                organization_id: organizationId,
                invoice_id: dbId,
                reference: line.reference,
                designation: line.designation,
                lot: line.lot ?? null,
                quantite: line.quantite,
                prix_unitaire: line.prixUnitaire,
              }))
            );
          }

          if (invoice.statut === "payee" && invoice.montantTTC > 0) {
            const { data: payNum } = await supabase.rpc(
              "next_sequence_number",
              { p_org_id: organizationId, p_prefix: "PAY" }
            );
            const paymentNumero =
              typeof payNum === "string" && payNum.length > 0
                ? payNum
                : `PAY-2026-0${paySeq}`;
            await supabase.from("payments").insert({
              organization_id: organizationId,
              invoice_id: dbId,
              numero: paymentNumero,
              facture_numero: finalNumero,
              client: invoice.client,
              ville: invoice.ville,
              date_paiement: invoice.dateEmission,
              mode: "especes_cod",
              montant_fcfa: invoice.montantTTC,
              statut: "valide",
            });
          }

          if (matchedCustomer) {
            const unpaidDelta = Math.max(
              0,
              invoice.montantTTC - invoice.montantPaye
            );
            const nextTotal =
              matchedCustomer.totalFactureFCFA + invoice.montantTTC;
            const nextEncours = matchedCustomer.encoursFCFA + unpaidDelta;
            await supabase
              .from("customers")
              .update({
                total_facture_fcfa: nextTotal,
                encours_fcfa: nextEncours,
              })
              .eq("id", matchedCustomer.id);

            setCustomers((prev) =>
              prev.map((c) =>
                c.id === matchedCustomer.id
                  ? {
                      ...c,
                      totalFactureFCFA: nextTotal,
                      encoursFCFA: nextEncours,
                    }
                  : c
              )
            );
          }

          await recordAuditEvent(
            "Facture enregistrée",
            `${finalNumero} · ${invoice.client}`
          );
        }
      })();
      return localInvoice;
    },
    [
      customers,
      orgSettings,
      organizationId,
      paySeq,
      recordAuditEvent,
      supabase,
      user.id,
    ]
  );

  const updateInvoiceStatus = useCallback(
    (id: string, status: InvoiceStatus) => {
      const target = invoices.find((inv) => inv.id === id);
      const nextPaid =
        target && status === "payee"
          ? target.montantTTC
          : target?.montantPaye ?? 0;

      setInvoices((prev) =>
        prev.map((inv) =>
          inv.id === id
            ? {
                ...inv,
                statut: status,
                montantPaye: status === "payee" ? inv.montantTTC : inv.montantPaye,
              }
            : inv
        )
      );

      if (organizationId && target) {
        void (async () => {
          await supabase
            .from("invoices")
            .update({ statut: status, montant_paye: nextPaid })
            .eq("id", id)
            .eq("organization_id", organizationId);
          await recordAuditEvent(
            "Statut facture modifié",
            `${target.numero} → ${status}`
          );
        })();
      }
    },
    [invoices, organizationId, recordAuditEvent, supabase]
  );

  const recordPayment = useCallback(
    (params: {
      invoiceId: string;
      amount: number;
      method: PaymentMethod;
      referenceExterne?: string;
    }): PaymentRecord | null => {
      const target = invoices.find((i) => i.id === params.invoiceId);
      if (!target) return null;
      const remaining = Math.max(0, target.montantTTC - target.montantPaye);
      const paid = Math.min(remaining, Math.max(1, Math.round(params.amount)));
      if (paid <= 0) return null;

      const nextPay = paySeq;
      setPaySeq((n) => n + 1);
      const today = new Date().toISOString().slice(0, 10);
      const payId =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `pay-${Date.now()}`;

      const payment: PaymentRecord = {
        id: payId,
        numero: `PAY-2026-00${nextPay}`,
        factureNumero: target.numero,
        client: target.client,
        ville: target.ville,
        datePaiement: today,
        mode: params.method,
        montantFCFA: paid,
        statut: params.method === "especes_cod" ? "a_reverser" : "valide",
        referenceExterne: params.referenceExterne?.trim() || undefined,
      };

      const nextPaidTotal = Math.min(
        target.montantTTC,
        target.montantPaye + paid
      );
      const nextStatus: InvoiceStatus =
        nextPaidTotal >= target.montantTTC
          ? "payee"
          : target.statut === "brouillon"
          ? "envoyee"
          : target.statut;

      setPayments((prev) => [payment, ...prev]);
      setInvoices((prev) =>
        prev.map((inv) =>
          inv.id === target.id
            ? { ...inv, montantPaye: nextPaidTotal, statut: nextStatus }
            : inv
        )
      );

      if (organizationId) {
        void (async () => {
          const { data: payNum } = await supabase.rpc("next_sequence_number", {
            p_org_id: organizationId,
            p_prefix: "PAY",
          });
          const finalPayNum =
            typeof payNum === "string" && payNum.length > 0
              ? payNum
              : payment.numero;

          await supabase.from("payments").insert({
            id: payId,
            organization_id: organizationId,
            invoice_id: target.id,
            numero: finalPayNum,
            facture_numero: target.numero,
            client: target.client,
            ville: target.ville,
            date_paiement: today,
            mode: params.method,
            montant_fcfa: paid,
            statut: payment.statut,
            reference_externe: payment.referenceExterne ?? null,
          });

          await supabase
            .from("invoices")
            .update({ montant_paye: nextPaidTotal, statut: nextStatus })
            .eq("id", target.id);

          await recordAuditEvent(
            "Encaissement enregistré",
            `${finalPayNum} · ${target.numero}`
          );
        })();
      }

      return payment;
    },
    [invoices, organizationId, paySeq, recordAuditEvent, supabase]
  );

  const createCustomerOrder = useCallback(
    (params: {
      client: string;
      ville: string;
      telephone: string;
      entrepot: string;
      dateLivraisonSouhaitee: string;
      lignes: Array<{
        articleReference: string;
        designation: string;
        unite: string;
        quantite: number;
        prixUnitaireFCFA: number;
      }>;
    }): CustomerOrder => {
      const nextCmd = cmdSeq;
      setCmdSeq((n) => n + 1);
      const today = new Date().toISOString().slice(0, 10);
      const ht = params.lignes.reduce(
        (sum, l) => sum + l.quantite * l.prixUnitaireFCFA,
        0
      );
      const tva = Math.round(ht * 0.18);
      const orderId =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `cmd-${Date.now()}`;

      const order: CustomerOrder = {
        id: orderId,
        numero: `CMD-2026-00${nextCmd}`,
        client: params.client,
        ville: params.ville,
        telephone: params.telephone,
        entrepot: params.entrepot,
        dateCommande: today,
        dateLivraisonSouhaitee: params.dateLivraisonSouhaitee || today,
        montantHT: ht,
        tva,
        montantTTC: ht + tva,
        statut: "en_attente",
        stockReserve: false,
        lignes: params.lignes,
      };

      setOrders((prev) => [order, ...prev]);

      if (organizationId) {
        void (async () => {
          const { data: seqNum } = await supabase.rpc(
            "next_sequence_number",
            { p_org_id: organizationId, p_prefix: "CMD" }
          );
          const finalNumero =
            typeof seqNum === "string" && seqNum.length > 0
              ? seqNum
              : order.numero;

          const { error: ordErr } = await supabase.from("sales_orders").insert({
            id: orderId,
            organization_id: organizationId,
            numero: finalNumero,
            client: order.client,
            ville: order.ville,
            telephone: order.telephone,
            entrepot: order.entrepot,
            date_commande: order.dateCommande,
            date_livraison_souhaitee: order.dateLivraisonSouhaitee,
            montant_ht: order.montantHT,
            tva: order.tva,
            montant_ttc: order.montantTTC,
            statut: order.statut,
            stock_reserve: false,
          });

          if (!ordErr && order.lignes.length > 0) {
            await supabase.from("sales_order_lines").insert(
              order.lignes.map((l) => ({
                organization_id: organizationId,
                sales_order_id: orderId,
                article_reference: l.articleReference,
                designation: l.designation,
                unite: l.unite,
                quantite: l.quantite,
                prix_unitaire_fcfa: l.prixUnitaireFCFA,
              }))
            );
          }
        })();
      }

      return order;
    },
    [cmdSeq, organizationId, supabase]
  );

  const updateCustomerOrderStatus = useCallback(
    (orderId: string, status: CustomerOrderStatus) => {
      let nextReserve = false;
      setOrders((prev) =>
        prev.map((ord) => {
          if (ord.id !== orderId) return ord;
          nextReserve =
            status === "confirmee" ||
            status === "en_preparation" ||
            status === "expediee"
              ? true
              : status === "annulee"
              ? false
              : ord.stockReserve;
          return {
            ...ord,
            statut: status,
            stockReserve: nextReserve,
          };
        })
      );

      if (organizationId) {
        void supabase
          .from("sales_orders")
          .update({ statut: status, stock_reserve: nextReserve })
          .eq("id", orderId)
          .eq("organization_id", organizationId);
      }
    },
    [organizationId, supabase]
  );

  const generateInvoiceFromOrder = useCallback(
    (orderId: string): Invoice | null => {
      const order = orders.find((o) => o.id === orderId);
      if (!order) return null;
      if (order.factureNumero) {
        return invoices.find((i) => i.numero === order.factureNumero) ?? null;
      }

      const nextFac = facSeq;
      setFacSeq((n) => n + 1);
      const today = new Date();
      const due = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000);
      const toISO = (d: Date) => d.toISOString().slice(0, 10);
      const facNumber = `FAC-2026-0${nextFac}`;

      const invoice: Invoice = {
        id:
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `inv-${Date.now()}`,
        numero: facNumber,
        client: order.client,
        ville: order.ville,
        telephone: order.telephone,
        dateEmission: toISO(today),
        dateEcheance: toISO(due),
        montantHT: order.montantHT,
        tva: order.tva,
        montantTTC: order.montantTTC,
        montantPaye: 0,
        statut: "envoyee",
        modePaiement: "À échéance 14j",
        lignes: order.lignes.map((l) => ({
          reference: l.articleReference,
          designation: l.designation,
          quantite: l.quantite,
          prixUnitaire: l.prixUnitaireFCFA,
        })),
      };

      createInvoice(invoice);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, factureNumero: facNumber } : o
        )
      );

      if (organizationId) {
        void supabase
          .from("sales_orders")
          .update({ facture_numero: facNumber })
          .eq("id", orderId)
          .eq("organization_id", organizationId);
      }

      return invoice;
    },
    [createInvoice, facSeq, invoices, orders, organizationId, supabase]
  );

  const addCustomer = useCallback(
    (params: {
      nom: string;
      segment: CustomerSegment;
      adresse?: string;
      ville: string;
      pays: string;
      telephone: string;
      email: string;
      ninea?: string;
      rccm?: string;
      plafondCreditFCFA: number;
    }): CustomerRecord => {
      const nextNum = customers.length + 1;
      const code = `CLT-${String(nextNum).padStart(2, "0")}`;
      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `clt-${Date.now()}`;

      const created: CustomerRecord = {
        id,
        code,
        nom: params.nom.trim(),
        segment: params.segment,
        adresse: params.adresse?.trim() || undefined,
        ville: params.ville.trim() || "Dakar",
        pays: params.pays.trim() || "Sénégal",
        telephone: params.telephone.trim(),
        email: params.email.trim(),
        ninea: params.ninea?.trim() || undefined,
        rccm: params.rccm?.trim() || undefined,
        plafondCreditFCFA: Math.max(0, Math.round(params.plafondCreditFCFA)),
        encoursFCFA: 0,
        totalFactureFCFA: 0,
        facturesEnRetard: 0,
        statut: "actif",
      };

      setCustomers((prev) => [created, ...prev]);

      if (organizationId) {
        void (async () => {
          await supabase.from("customers").insert({
            id,
            organization_id: organizationId,
            code: created.code,
            nom: created.nom,
            segment: created.segment,
            adresse: created.adresse ?? "",
            ville: created.ville,
            pays: created.pays,
            telephone: created.telephone,
            email: created.email,
            ninea: created.ninea ?? "",
            rccm: created.rccm ?? "",
            plafond_credit_fcfa: created.plafondCreditFCFA,
            encours_fcfa: 0,
            total_facture_fcfa: 0,
            factures_en_retard: 0,
            statut: "actif",
          });
          await recordAuditEvent("Client enregistré", `${created.code} · ${created.nom}`);
        })();
      }

      return created;
    },
    [customers.length, organizationId, recordAuditEvent, supabase]
  );

  const addSupplier = useCallback(
    (params: {
      nom: string;
      categoriePrincipale: string;
      ville: string;
      pays: string;
      telephone: string;
      email: string;
      delaiMoyenJours: number;
    }): SupplierRecord => {
      const nextNum = suppliers.length + 1;
      const code = `FRN-${String(nextNum).padStart(2, "0")}`;
      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `frn-${Date.now()}`;

      const created: SupplierRecord = {
        id,
        code,
        nom: params.nom.trim(),
        categoriePrincipale: params.categoriePrincipale,
        ville: params.ville.trim() || "Dakar",
        pays: params.pays.trim() || "Sénégal",
        telephone: params.telephone.trim(),
        email: params.email.trim() || "contact@fournisseur.com",
        delaiMoyenJours: Math.max(1, Math.round(params.delaiMoyenJours)),
        commandesTotal: 0,
        totalAchatsFCFA: 0,
        soldeDuFCFA: 0,
        statut: "actif",
      };

      setSuppliers((prev) => [created, ...prev]);

      if (organizationId) {
        void (async () => {
          await supabase.from("suppliers").insert({
            id,
            organization_id: organizationId,
            code: created.code,
            nom: created.nom,
            categorie_principale: created.categoriePrincipale,
            ville: created.ville,
            pays: created.pays,
            telephone: created.telephone,
            email: created.email,
            delai_moyen_jours: created.delaiMoyenJours,
            commandes_total: 0,
            total_achats_fcfa: 0,
            solde_du_fcfa: 0,
            statut: "actif",
          });
          await recordAuditEvent("Fournisseur enregistré", `${created.code} · ${created.nom}`);
        })();
      }

      return created;
    },
    [organizationId, recordAuditEvent, supabase, suppliers.length]
  );

  const value = useMemo<SalesStoreContextValue>(
    () => ({
      loading,
      invoices,
      payments,
      orders,
      customers,
      suppliers,
      createInvoice,
      updateInvoiceStatus,
      recordPayment,
      createCustomerOrder,
      updateCustomerOrderStatus,
      generateInvoiceFromOrder,
      addCustomer,
      addSupplier,
      refreshSalesData,
    }),
    [
      loading,
      invoices,
      payments,
      orders,
      customers,
      suppliers,
      createInvoice,
      updateInvoiceStatus,
      recordPayment,
      createCustomerOrder,
      updateCustomerOrderStatus,
      generateInvoiceFromOrder,
      addCustomer,
      addSupplier,
      refreshSalesData,
    ]
  );

  return (
    <SalesStoreContext.Provider value={value}>
      {children}
    </SalesStoreContext.Provider>
  );
}

export function useSalesStore(): SalesStoreContextValue {
  const ctx = useContext(SalesStoreContext);
  if (!ctx) {
    throw new Error("useSalesStore must be used within SalesStoreProvider");
  }
  return ctx;
}

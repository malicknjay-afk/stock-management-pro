"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  Wallet,
  Truck,
  CheckCircle2,
  Search,
  Eye,
  X,
  Plus,
  Send,
  ClipboardCheck,
  Building2,
  MapPin,
  Calendar,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ProcurementSubNav } from "@/components/procurement/ProcurementSubNav";
import { PurchaseStatusBadge } from "@/components/procurement/ProcurementBadges";
import { StockKpiCard } from "@/components/stocks/StockKpiCard";
import { formatDateFR, formatFCFA, formatNumber } from "@/lib/format";
import type { PurchaseOrderStatus } from "@/types/procurement";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useAuthSession } from "@/providers/AuthSessionProvider";
import { useProcurementStore } from "@/providers/ProcurementStoreProvider";
import { useSalesStore } from "@/providers/SalesStoreProvider";
import { useStockStore } from "@/providers/StockStoreProvider";
import { cn } from "@/lib/utils";

type OrderFilter = "toutes" | PurchaseOrderStatus;

const ORDER_FILTER_KEYS: OrderFilter[] = [
  "toutes",
  "brouillon",
  "envoyee",
  "partielle",
  "recue",
  "annulee",
];

export function PurchaseOrdersView() {
  const router = useRouter();
  const { locale, t } = useAppPreferences();
  const { user } = useAuthSession();
  const { suppliers } = useSalesStore();
  const { articles, warehouses } = useStockStore();
  const {
    orders,
    receipts,
    createOrder,
    updateOrderStatus,
    createReceiptFromOrder,
  } = useProcurementStore();

  const supplierNames = useMemo(
    () => suppliers.map((s) => s.nom),
    [suppliers]
  );

  const warehouseNames = useMemo(() => {
    const names = new Set<string>();
    warehouses.forEach((w) => names.add(w.name));
    articles.forEach((a) => {
      if (a.entrepot) names.add(a.entrepot);
    });
    orders.forEach((o) => {
      if (o.entrepotDestination) names.add(o.entrepotDestination);
    });
    return Array.from(names);
  }, [articles, orders, warehouses]);

  const [search, setSearch] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<OrderFilter>("toutes");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [newOrderOpen, setNewOrderOpen] = useState(false);

  // New Order Modal Form
  const [supplier, setSupplier] = useState("");
  const [warehouse, setWarehouse] = useState("");
  const [expectedDate, setExpectedDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [articleId, setArticleId] = useState("");
  const [qty, setQty] = useState("1");
  const [unitCost, setUnitCost] = useState("0");
  const [notes, setNotes] = useState("");

  const effectiveSupplier = supplier || supplierNames[0] || "";
  const effectiveWarehouse = warehouse || warehouseNames[0] || "";
  const effectiveArticleId = articleId || articles[0]?.id || "";

  const tx = t.procurementModule;
  const pendingQcCount = receipts.filter(
    (r) => r.statutControle === "en_attente_controle"
  ).length;

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) ?? null;

  const stats = useMemo(() => {
    const open = orders.filter(
      (o) =>
        o.statut === "brouillon" ||
        o.statut === "envoyee" ||
        o.statut === "partielle"
    );
    const awaiting = orders.filter(
      (o) => o.statut === "envoyee" || o.statut === "partielle"
    );
    const received = orders.filter((o) => o.statut === "recue");
    const committedTTC = open.reduce((acc, o) => acc + o.montantTTC, 0);

    return {
      openCount: open.length,
      committedTTC,
      awaitingCount: awaiting.length,
      receivedCount: received.length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((ord) => {
      if (statusFilter !== "toutes" && ord.statut !== statusFilter) {
        return false;
      }
      if (
        warehouseFilter !== "all" &&
        ord.entrepotDestination !== warehouseFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        ord.numero.toLowerCase().includes(q) ||
        ord.fournisseur.toLowerCase().includes(q) ||
        ord.entrepotDestination.toLowerCase().includes(q)
      );
    });
  }, [orders, search, warehouseFilter, statusFilter]);

  const handleArticleSelect = (id: string) => {
    setArticleId(id);
    const found = articles.find((a) => a.id === id);
    if (found) {
      setUnitCost(String(Math.round(found.prixUnitaireFCFA * 0.8)));
    }
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const art = articles.find((a) => a.id === effectiveArticleId) ?? articles[0];
    if (!art || !effectiveSupplier.trim()) return;
    const quantity = Math.max(1, Math.round(Number(qty) || 1));
    const cost = Math.max(0, Math.round(Number(unitCost) || art.prixUnitaireFCFA));

    createOrder({
      fournisseur: effectiveSupplier.trim(),
      entrepotDestination: effectiveWarehouse,
      dateLivraisonPrevue: expectedDate,
      notes,
      lignes: [
        {
          articleReference: art.reference,
          designation: art.designation,
          unite: art.unite,
          quantiteCommandee: quantity,
          coutUnitaireFCFA: cost,
        },
      ],
    });
    setNotes("");
    setNewOrderOpen(false);
  };

  const handleCreateReceiptFromDrawer = () => {
    if (!selectedOrder) return;
    const bl = createReceiptFromOrder({
      orderId: selectedOrder.id,
      zoneReception: "Zone Quarantaine · Quai 1",
      receptionnaire: user.fullName || user.email || "Réceptionnaire",
    });
    if (bl) {
      setSelectedOrderId(null);
      router.push("/achats/receptions");
    }
  };

  const modalHT =
    Math.max(1, Math.round(Number(qty) || 0)) *
    Math.max(0, Math.round(Number(unitCost) || 0));
  const modalVAT = Math.round(modalHT * 0.18);
  const modalTTC = modalHT + modalVAT;

  return (
    <AppShell onQuickCreateInvoice={() => setNewOrderOpen(true)}>
      <div className="space-y-5">
        <ProcurementSubNav
          actionLabel={tx.ordersView.newOrderBtn}
          onAction={() => setNewOrderOpen(true)}
          pendingQcCount={pendingQcCount}
        />

        {/* 4 KPI Cards */}
        <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <StockKpiCard
            icon={<ShoppingCart className="h-[18px] w-[18px]" />}
            badgeText={`${orders.length}`}
            label={tx.ordersView.kpis.activeOrders}
            value={formatNumber(stats.openCount, locale)}
            footer={tx.ordersView.kpis.activeOrdersFooter}
            tone="info"
          />
          <StockKpiCard
            icon={<Wallet className="h-[18px] w-[18px]" />}
            badgeText="TTC"
            label={tx.ordersView.kpis.committedValue}
            value={formatFCFA(stats.committedTTC)}
            footer={tx.ordersView.kpis.committedFooter}
            tone="primary"
          />
          <StockKpiCard
            icon={<Truck className="h-[18px] w-[18px]" />}
            badgeText="BL"
            label={tx.ordersView.kpis.awaitingDelivery}
            value={formatNumber(stats.awaitingCount, locale)}
            footer={tx.ordersView.kpis.awaitingFooter}
            tone="warning"
          />
          <StockKpiCard
            icon={<CheckCircle2 className="h-[18px] w-[18px]" />}
            badgeText="OK"
            label={tx.ordersView.kpis.receivedOrders}
            value={formatNumber(stats.receivedCount, locale)}
            footer={tx.ordersView.kpis.receivedFooter}
            tone="primary"
          />
        </section>

        {/* Purchase Orders Table Card */}
        <section className="azee-card overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-border p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex h-10 flex-1 items-center gap-2 rounded-xl border border-border bg-surface-sunken px-3">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tx.ordersView.searchPlaceholder}
                aria-label={tx.ordersView.searchPlaceholder}
                className="min-w-0 w-full bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground/80 focus:outline-none"
              />
            </div>

            <select
              value={warehouseFilter}
              onChange={(e) => setWarehouseFilter(e.target.value)}
              aria-label={tx.ordersView.allWarehouses}
              className="h-10 rounded-xl border border-border bg-surface-sunken px-3 text-xs font-medium text-foreground focus:border-primary/60 focus:outline-none"
            >
              <option value="all">{tx.ordersView.allWarehouses}</option>
              {warehouseNames.map((wh) => (
                <option key={wh} value={wh}>
                  {wh}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Pills */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-border-subtle px-4 py-2.5 sm:px-5">
            {ORDER_FILTER_KEYS.map((key) => {
              const count =
                key === "toutes"
                  ? orders.length
                  : orders.filter((o) => o.statut === key).length;
              const active = statusFilter === key;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStatusFilter(key)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                    active
                      ? "border border-primary/30 bg-primary/15 text-primary"
                      : "border border-transparent text-muted-foreground hover:bg-hover-overlay hover:text-foreground"
                  )}
                >
                  <span>{tx.ordersView.filters[key]}</span>
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.2 text-[10px] tabular-nums",
                      active
                        ? "bg-primary/20 text-primary"
                        : "bg-hover-overlay text-muted-foreground"
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border text-[11.5px] font-medium text-muted-foreground">
                  <th className="py-3 pl-5 pr-3">{tx.ordersView.columns.number}</th>
                  <th className="px-3 py-3">{tx.ordersView.columns.supplier}</th>
                  <th className="px-3 py-3">{tx.ordersView.columns.warehouse}</th>
                  <th className="px-3 py-3">{tx.ordersView.columns.orderDate}</th>
                  <th className="px-3 py-3">
                    {tx.ordersView.columns.expectedDate}
                  </th>
                  <th className="px-3 py-3 text-right">
                    {tx.ordersView.columns.amount}
                  </th>
                  <th className="px-3 py-3">{tx.ordersView.columns.status}</th>
                  <th className="py-3 pl-3 pr-5 text-right">
                    {tx.ordersView.columns.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-[13px]">
                {filteredOrders.map((ord) => (
                  <tr
                    key={ord.id}
                    onClick={() => setSelectedOrderId(ord.id)}
                    className="group cursor-pointer transition-colors hover:bg-surface-raised/80"
                  >
                    <td className="py-3.5 pl-5 pr-3 font-mono text-[12.5px] font-semibold text-foreground group-hover:text-primary transition-colors">
                      {ord.numero}
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-medium text-foreground">
                        {ord.fournisseur}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {ord.villeFournisseur}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 text-xs text-muted-foreground">
                      {ord.entrepotDestination}
                    </td>
                    <td className="px-3 py-3.5 tabular-nums text-muted-foreground">
                      {formatDateFR(ord.dateCommande)}
                    </td>
                    <td className="px-3 py-3.5 tabular-nums text-muted-foreground">
                      {formatDateFR(ord.dateLivraisonPrevue)}
                    </td>
                    <td className="px-3 py-3.5 text-right font-semibold tabular-nums text-foreground whitespace-nowrap">
                      {formatFCFA(ord.montantTTC)}
                    </td>
                    <td className="px-3 py-3.5">
                      <PurchaseStatusBadge status={ord.statut} />
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedOrderId(ord.id);
                        }}
                        aria-label={ord.numero}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-sunken text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredOrders.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-10 text-center text-xs text-muted-foreground"
                    >
                      {tx.ordersView.empty}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="divide-y divide-border md:hidden">
            {filteredOrders.map((ord) => (
              <button
                key={ord.id}
                type="button"
                onClick={() => setSelectedOrderId(ord.id)}
                className="flex w-full flex-col gap-2 p-4 text-left hover:bg-surface-raised"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-primary">
                    {ord.numero}
                  </span>
                  <PurchaseStatusBadge status={ord.statut} compact />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {ord.fournisseur}
                </p>
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="text-muted-foreground">
                    {ord.entrepotDestination} · {formatDateFR(ord.dateCommande)}
                  </span>
                  <span className="shrink-0 whitespace-nowrap font-bold tabular-nums text-foreground">
                    {formatFCFA(ord.montantTTC)}
                  </span>
                </div>
              </button>
            ))}

            {filteredOrders.length === 0 && (
              <div className="py-8 text-center text-xs text-muted-foreground">
                {tx.ordersView.empty}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Purchase Order Detail Drawer */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={selectedOrder.numero}
        >
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setSelectedOrderId(null)}
          />

          <div className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-border-strong bg-surface shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                  {tx.orderDrawer.kicker}
                </p>
                <div className="mt-1 flex items-center gap-2.5">
                  <h3 className="font-mono text-lg font-bold text-foreground">
                    {selectedOrder.numero}
                  </h3>
                  <PurchaseStatusBadge status={selectedOrder.statut} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                aria-label={t.common.close}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-sunken text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-surface-sunken p-4 text-xs sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  <div>
                    <p className="text-muted-foreground">
                      {tx.orderDrawer.supplier}
                    </p>
                    <p className="font-semibold text-foreground">
                      {selectedOrder.fournisseur}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-info" />
                  <div>
                    <p className="text-muted-foreground">
                      {tx.orderDrawer.warehouse}
                    </p>
                    <p className="font-semibold text-foreground">
                      {selectedOrder.entrepotDestination}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground">
                      {tx.orderDrawer.orderDate}
                    </p>
                    <p className="font-medium tabular-nums text-foreground">
                      {formatDateFR(selectedOrder.dateCommande)}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                  <div>
                    <p className="text-muted-foreground">
                      {tx.orderDrawer.expectedDate}
                    </p>
                    <p className="font-medium tabular-nums text-foreground">
                      {formatDateFR(selectedOrder.dateLivraisonPrevue)}
                    </p>
                  </div>
                </div>
              </div>

              {selectedOrder.notes && (
                <p className="rounded-xl border border-border bg-surface-sunken px-4 py-3 text-xs text-muted-foreground">
                  {selectedOrder.notes}
                </p>
              )}

              {/* Lines */}
              <div className="overflow-hidden rounded-xl border border-border bg-surface-sunken">
                <div className="border-b border-border px-4 py-2.5">
                  <p className="text-xs font-semibold text-foreground">
                    {tx.orderDrawer.linesTitle}
                  </p>
                </div>
                <div className="divide-y divide-border-subtle">
                  {selectedOrder.lignes.map((line) => (
                    <div
                      key={line.articleReference}
                      className="flex items-start justify-between gap-3 px-4 py-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-foreground">
                          {line.designation}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          <span className="font-mono">
                            {line.articleReference}
                          </span>{" "}
                          · {tx.orderDrawer.orderedQty} :{" "}
                          {line.quantiteCommandee} · {tx.orderDrawer.receivedQty}{" "}
                          : {line.quantiteRecue} {line.unite}
                        </p>
                      </div>
                      <span className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-foreground">
                        {formatFCFA(
                          line.quantiteCommandee * line.coutUnitaireFCFA
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div className="space-y-2 rounded-xl border border-border bg-surface-sunken p-4 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>{tx.orderDrawer.subtotalHT}</span>
                  <span className="tabular-nums">
                    {formatFCFA(selectedOrder.montantHT)}
                  </span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>{tx.orderDrawer.vat}</span>
                  <span className="tabular-nums">
                    {formatFCFA(selectedOrder.tva)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border pt-2 text-sm font-bold text-foreground">
                  <span>{tx.orderDrawer.totalTTC}</span>
                  <span className="tabular-nums text-primary">
                    {formatFCFA(selectedOrder.montantTTC)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 border-t border-border bg-sidebar p-4">
              {selectedOrder.statut === "brouillon" && (
                <button
                  type="button"
                  onClick={() =>
                    updateOrderStatus(selectedOrder.id, "envoyee")
                  }
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground hover:opacity-90"
                >
                  <Send className="h-4 w-4" />
                  {tx.orderDrawer.sendToSupplierBtn}
                </button>
              )}

              {(selectedOrder.statut === "envoyee" ||
                selectedOrder.statut === "partielle") && (
                <button
                  type="button"
                  onClick={handleCreateReceiptFromDrawer}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground hover:opacity-90"
                >
                  <ClipboardCheck className="h-4 w-4" />
                  {tx.orderDrawer.createReceiptBtn}
                </button>
              )}

              {selectedOrder.statut !== "recue" &&
                selectedOrder.statut !== "annulee" && (
                  <button
                    type="button"
                    onClick={() =>
                      updateOrderStatus(selectedOrder.id, "annulee")
                    }
                    className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs font-semibold text-danger hover:bg-danger/20"
                  >
                    {tx.orderDrawer.cancelOrderBtn}
                  </button>
                )}
            </div>
          </div>
        </div>
      )}

      {/* New Purchase Order Modal */}
      {newOrderOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={tx.newOrderModal.title}
        >
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setNewOrderOpen(false)}
          />

          <form
            onSubmit={handleCreateOrder}
            className="relative z-10 w-full max-w-md rounded-2xl border border-border-strong bg-surface p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                  {tx.newOrderModal.kicker}
                </p>
                <h3 className="mt-0.5 text-lg font-bold text-foreground">
                  {tx.newOrderModal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setNewOrderOpen(false)}
                aria-label={t.common.close}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-raised text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.newOrderModal.supplierLabel}
                </label>
                {supplierNames.length > 0 ? (
                  <select
                    value={effectiveSupplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                  >
                    {supplierNames.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    required
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    placeholder={tx.newOrderModal.supplierLabel}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.newOrderModal.warehouseLabel}
                  </label>
                  {warehouseNames.length > 0 ? (
                    <select
                      value={effectiveWarehouse}
                      onChange={(e) => setWarehouse(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-2.5 py-2 text-xs text-foreground focus:border-primary/60 focus:outline-none"
                    >
                      {warehouseNames.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={warehouse}
                      onChange={(e) => setWarehouse(e.target.value)}
                      placeholder={tx.newOrderModal.warehouseLabel}
                      className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-2.5 py-2 text-xs text-foreground focus:border-primary/60 focus:outline-none"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.newOrderModal.expectedDateLabel}
                  </label>
                  <input
                    type="date"
                    value={expectedDate}
                    onChange={(e) => setExpectedDate(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-2.5 py-2 text-xs text-foreground focus:border-primary/60 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.newOrderModal.articleLabel}
                </label>
                <select
                  value={effectiveArticleId}
                  onChange={(e) => handleArticleSelect(e.target.value)}
                  disabled={articles.length === 0}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none disabled:opacity-60"
                >
                  {articles.length === 0 ? (
                    <option value="">—</option>
                  ) : (
                    articles.map((art) => (
                      <option key={art.id} value={art.id}>
                        {art.reference} — {art.designation}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.newOrderModal.qtyLabel}
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm tabular-nums text-foreground focus:border-primary/60 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.newOrderModal.unitCostLabel}
                  </label>
                  <input
                    type="number"
                    min="100"
                    step="100"
                    required
                    value={unitCost}
                    onChange={(e) => setUnitCost(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm tabular-nums text-foreground focus:border-primary/60 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.newOrderModal.notesLabel}
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={tx.newOrderModal.notesPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div className="space-y-1 rounded-xl border border-border bg-surface-sunken p-3 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>{tx.orderDrawer.vat}</span>
                  <span className="tabular-nums">{formatFCFA(modalVAT)}</span>
                </div>
                <div className="flex justify-between font-bold text-foreground">
                  <span>{tx.orderDrawer.totalTTC}</span>
                  <span className="tabular-nums text-primary">
                    {formatFCFA(modalTTC)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setNewOrderOpen(false)}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
                {tx.newOrderModal.submitBtn}
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}

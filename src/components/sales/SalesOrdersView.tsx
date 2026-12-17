"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ClipboardList,
  Clock,
  Wallet,
  Truck,
  Search,
  Eye,
  X,
  Plus,
  CheckCircle2,
  Receipt,
  MapPin,
  Warehouse,
  Calendar,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { SalesSubNav } from "@/components/sales/SalesSubNav";
import { StockKpiCard } from "@/components/stocks/StockKpiCard";
import { CustomerOrderStatusBadge } from "@/components/sales/SalesBadges";
import { formatDateFR, formatFCFA, formatNumber } from "@/lib/format";
import type { CustomerOrderStatus } from "@/types/sales";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useSalesStore } from "@/providers/SalesStoreProvider";
import { useStockStore } from "@/providers/StockStoreProvider";
import { cn } from "@/lib/utils";

type OrderFilter = "toutes" | CustomerOrderStatus;

const FILTER_KEYS: OrderFilter[] = [
  "toutes",
  "en_attente",
  "confirmee",
  "en_preparation",
  "expediee",
  "annulee",
];

export function SalesOrdersView() {
  const router = useRouter();
  const { locale, t } = useAppPreferences();
  const {
    orders,
    customers,
    createCustomerOrder,
    updateCustomerOrderStatus,
    generateInvoiceFromOrder,
  } = useSalesStore();
  const { articles, warehouses } = useStockStore();

  const warehouseNames = useMemo(() => {
    const names = new Set<string>();
    warehouses.forEach((w) => names.add(w.name));
    articles.forEach((a) => {
      if (a.entrepot) names.add(a.entrepot);
    });
    orders.forEach((o) => {
      if (o.entrepot) names.add(o.entrepot);
    });
    return Array.from(names);
  }, [articles, orders, warehouses]);

  const [search, setSearch] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<OrderFilter>("toutes");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Modal Form State
  const [customerId, setCustomerId] = useState("");
  const [manualClientName, setManualClientName] = useState("");
  const [warehouse, setWarehouse] = useState("");
  const [deliveryDate, setDeliveryDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [articleId, setArticleId] = useState("");
  const [qty, setQty] = useState("1");

  const effectiveCustomerId = customerId || customers[0]?.id || "";
  const effectiveWarehouse = warehouse || warehouseNames[0] || "";
  const effectiveArticleId = articleId || articles[0]?.id || "";

  const tx = t.salesModule.ordersView;
  const selectedOrder = orders.find((o) => o.id === selectedOrderId) ?? null;

  const stats = useMemo(() => {
    const awaiting = orders.filter(
      (o) =>
        o.statut === "en_attente" ||
        o.statut === "confirmee" ||
        o.statut === "en_preparation"
    );
    const dispatched = orders.filter((o) => o.statut === "expediee").length;
    const totalValue = orders
      .filter((o) => o.statut !== "annulee")
      .reduce((acc, o) => acc + o.montantTTC, 0);

    return {
      total: orders.length,
      awaitingCount: awaiting.length,
      totalValue,
      dispatched,
    };
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "toutes" && o.statut !== statusFilter) return false;
      if (warehouseFilter !== "all" && o.entrepot !== warehouseFilter) {
        return false;
      }
      if (!q) return true;
      return (
        o.numero.toLowerCase().includes(q) ||
        o.client.toLowerCase().includes(q) ||
        o.ville.toLowerCase().includes(q) ||
        o.entrepot.toLowerCase().includes(q)
      );
    });
  }, [orders, search, warehouseFilter, statusFilter]);

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find((c) => c.id === effectiveCustomerId) ?? customers[0];
    const art = articles.find((a) => a.id === effectiveArticleId) ?? articles[0];
    const clientName = cust?.nom || manualClientName.trim();
    if (!clientName || !art) return;
    const q = Math.max(1, Math.round(Number(qty) || 1));

    createCustomerOrder({
      client: clientName,
      ville: cust?.ville || "",
      telephone: cust?.telephone || "",
      entrepot: effectiveWarehouse,
      dateLivraisonSouhaitee: deliveryDate,
      lignes: [
        {
          articleReference: art.reference,
          designation: art.designation,
          unite: art.unite,
          quantite: q,
          prixUnitaireFCFA: art.prixUnitaireFCFA,
        },
      ],
    });
    setManualClientName("");
    setModalOpen(false);
  };

  const handleGenerateInvoice = () => {
    if (!selectedOrder) return;
    generateInvoiceFromOrder(selectedOrder.id);
    setSelectedOrderId(null);
    router.push("/ventes/factures");
  };

  return (
    <AppShell onQuickCreateInvoice={() => setModalOpen(true)}>
      <div className="space-y-5">
        <SalesSubNav
          actionLabel={tx.newOrderBtn}
          onAction={() => setModalOpen(true)}
        />

        {/* 4 KPI Cards */}
        <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <StockKpiCard
            icon={<ClipboardList className="h-[18px] w-[18px]" />}
            badgeText={`${stats.total} CMD`}
            label={tx.kpis.totalOrders}
            value={formatNumber(stats.total, locale)}
            footer={tx.kpis.totalFooter}
            tone="info"
          />
          <StockKpiCard
            icon={<Clock className="h-[18px] w-[18px]" />}
            badgeText="Stock"
            label={tx.kpis.awaitingPrep}
            value={formatNumber(stats.awaitingCount, locale)}
            footer={tx.kpis.awaitingFooter}
            tone="warning"
          />
          <StockKpiCard
            icon={<Wallet className="h-[18px] w-[18px]" />}
            badgeText="TTC"
            label={tx.kpis.ordersValue}
            value={formatFCFA(stats.totalValue)}
            footer={tx.kpis.valueFooter}
            tone="primary"
          />
          <StockKpiCard
            icon={<Truck className="h-[18px] w-[18px]" />}
            badgeText="LIV"
            label={tx.kpis.dispatched}
            value={formatNumber(stats.dispatched, locale)}
            footer={tx.kpis.dispatchedFooter}
            tone="primary"
          />
        </section>

        {/* Orders Table Card */}
        <section className="azee-card overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-border p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex h-10 flex-1 items-center gap-2 rounded-xl border border-border bg-surface-sunken px-3">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tx.searchPlaceholder}
                aria-label={tx.searchPlaceholder}
                className="min-w-0 w-full bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground/80 focus:outline-none"
              />
            </div>

            <select
              value={warehouseFilter}
              onChange={(e) => setWarehouseFilter(e.target.value)}
              aria-label={tx.allWarehouses}
              className="h-10 rounded-xl border border-border bg-surface-sunken px-3 text-xs font-medium text-foreground focus:border-primary/60 focus:outline-none"
            >
              <option value="all">{tx.allWarehouses}</option>
              {warehouseNames.map((wh) => (
                <option key={wh} value={wh}>
                  {wh}
                </option>
              ))}
            </select>
          </div>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-border-subtle px-4 py-2.5 sm:px-5">
            {FILTER_KEYS.map((key) => {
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
                  <span>{tx.filters[key]}</span>
                  <span className="rounded-full bg-hover-overlay px-1.5 py-0.2 text-[10px] tabular-nums">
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
                  <th className="py-3 pl-5 pr-3">{tx.columns.number}</th>
                  <th className="px-3 py-3">{tx.columns.client}</th>
                  <th className="px-3 py-3">{tx.columns.warehouse}</th>
                  <th className="px-3 py-3">{tx.columns.date}</th>
                  <th className="px-3 py-3 text-right">{tx.columns.amount}</th>
                  <th className="px-3 py-3">{tx.columns.reservation}</th>
                  <th className="px-3 py-3">{tx.columns.status}</th>
                  <th className="py-3 pl-3 pr-5 text-right">
                    {tx.columns.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-[13px]">
                {filtered.map((o) => (
                  <tr
                    key={o.id}
                    onClick={() => setSelectedOrderId(o.id)}
                    className="group cursor-pointer transition-colors hover:bg-surface-raised/80"
                  >
                    <td className="py-3.5 pl-5 pr-3">
                      <span className="font-mono text-[12.5px] font-semibold text-foreground group-hover:text-primary transition-colors">
                        {o.numero}
                      </span>
                      {o.factureNumero && (
                        <p className="font-mono text-[10.5px] text-primary">
                          {o.factureNumero}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-medium text-foreground">{o.client}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {o.ville}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 text-xs text-muted-foreground">
                      {o.entrepot}
                    </td>
                    <td className="px-3 py-3.5 tabular-nums text-muted-foreground">
                      {formatDateFR(o.dateCommande)}
                    </td>
                    <td className="px-3 py-3.5 text-right font-semibold tabular-nums text-foreground whitespace-nowrap">
                      {formatFCFA(o.montantTTC)}
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={cn(
                          "inline-flex rounded-md border px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap",
                          o.stockReserve
                            ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                            : "border-border bg-surface-sunken text-muted-foreground"
                        )}
                      >
                        {o.stockReserve
                          ? tx.reservedBadge
                          : tx.unreservedBadge}
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      <CustomerOrderStatusBadge status={o.statut} />
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedOrderId(o.id);
                        }}
                        aria-label={o.numero}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-sunken text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-10 text-center text-xs text-muted-foreground"
                    >
                      {tx.empty}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="divide-y divide-border md:hidden">
            {filtered.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setSelectedOrderId(o.id)}
                className="flex w-full flex-col gap-2 p-4 text-left hover:bg-surface-raised"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-primary">
                    {o.numero}
                  </span>
                  <CustomerOrderStatusBadge status={o.statut} compact />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {o.client}
                </p>
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="text-muted-foreground">
                    {o.ville} · {formatDateFR(o.dateCommande)}
                  </span>
                  <span className="shrink-0 whitespace-nowrap font-bold tabular-nums text-foreground">
                    {formatFCFA(o.montantTTC)}
                  </span>
                </div>
              </button>
            ))}

            {filtered.length === 0 && (
              <div className="py-8 text-center text-xs text-muted-foreground">
                {tx.empty}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Customer Order Detail Drawer */}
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
                  {tx.drawer.kicker}
                </p>
                <div className="mt-1 flex items-center gap-2.5">
                  <h3 className="font-mono text-lg font-bold text-foreground">
                    {selectedOrder.numero}
                  </h3>
                  <CustomerOrderStatusBadge status={selectedOrder.statut} />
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
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  <div>
                    <p className="text-muted-foreground">{tx.drawer.client}</p>
                    <p className="font-semibold text-foreground">
                      {selectedOrder.client}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {selectedOrder.ville} · {selectedOrder.telephone}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Warehouse className="mt-0.5 h-3.5 w-3.5 shrink-0 text-info" />
                  <div>
                    <p className="text-muted-foreground">
                      {tx.drawer.warehouse}
                    </p>
                    <p className="font-semibold text-foreground">
                      {selectedOrder.entrepot}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground">
                      {tx.drawer.orderDate}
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
                      {tx.drawer.deliveryDate}
                    </p>
                    <p className="font-medium tabular-nums text-foreground">
                      {formatDateFR(selectedOrder.dateLivraisonSouhaitee)}
                    </p>
                  </div>
                </div>
              </div>

              {selectedOrder.factureNumero && (
                <div className="flex items-center justify-between rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-xs">
                  <span className="font-medium text-foreground">
                    {tx.drawer.linkedInvoice}
                  </span>
                  <span className="font-mono font-bold text-primary">
                    {selectedOrder.factureNumero}
                  </span>
                </div>
              )}

              <div className="overflow-hidden rounded-xl border border-border bg-surface-sunken">
                <div className="border-b border-border px-4 py-2.5">
                  <p className="text-xs font-semibold text-foreground">
                    {tx.drawer.linesTitle}
                  </p>
                </div>
                <div className="divide-y divide-border-subtle">
                  {selectedOrder.lignes.map((l) => (
                    <div
                      key={l.articleReference}
                      className="flex items-start justify-between gap-3 px-4 py-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-foreground">
                          {l.designation}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          <span className="font-mono">
                            {l.articleReference}
                          </span>{" "}
                          · {l.quantite} {l.unite} ×{" "}
                          {formatFCFA(l.prixUnitaireFCFA)}
                        </p>
                      </div>
                      <span className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-foreground">
                        {formatFCFA(l.quantite * l.prixUnitaireFCFA)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-border bg-surface-sunken p-4 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>{t.modals.subtotalHT}</span>
                  <span className="tabular-nums">
                    {formatFCFA(selectedOrder.montantHT)}
                  </span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>{t.modals.vatLabel}</span>
                  <span className="tabular-nums">
                    {formatFCFA(selectedOrder.tva)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border pt-2 text-sm font-bold text-foreground">
                  <span>{t.modals.totalTTC}</span>
                  <span className="tabular-nums text-primary">
                    {formatFCFA(selectedOrder.montantTTC)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 border-t border-border bg-sidebar p-4">
              {selectedOrder.statut === "en_attente" && (
                <button
                  type="button"
                  onClick={() =>
                    updateCustomerOrderStatus(selectedOrder.id, "confirmee")
                  }
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground hover:opacity-90"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {tx.drawer.confirmReserveBtn}
                </button>
              )}

              {selectedOrder.statut === "confirmee" && (
                <button
                  type="button"
                  onClick={() =>
                    updateCustomerOrderStatus(
                      selectedOrder.id,
                      "en_preparation"
                    )
                  }
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground hover:opacity-90"
                >
                  {tx.drawer.prepareBtn}
                </button>
              )}

              {!selectedOrder.factureNumero &&
                selectedOrder.statut !== "annulee" && (
                  <button
                    type="button"
                    onClick={handleGenerateInvoice}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-primary/35 bg-primary/15 px-3.5 py-2.5 text-xs font-semibold text-primary hover:bg-primary/25"
                  >
                    <Receipt className="h-4 w-4" />
                    {tx.drawer.createInvoiceBtn}
                  </button>
                )}

              {selectedOrder.statut !== "expediee" &&
                selectedOrder.statut !== "annulee" && (
                  <button
                    type="button"
                    onClick={() =>
                      updateCustomerOrderStatus(selectedOrder.id, "annulee")
                    }
                    className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs font-semibold text-danger hover:bg-danger/20"
                  >
                    {tx.drawer.cancelBtn}
                  </button>
                )}
            </div>
          </div>
        </div>
      )}

      {/* New Customer Order Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={tx.modal.title}
        >
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setModalOpen(false)}
          />

          <form
            onSubmit={handleCreateOrder}
            className="relative z-10 w-full max-w-md rounded-2xl border border-border-strong bg-surface p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                  {tx.modal.kicker}
                </p>
                <h3 className="mt-0.5 text-lg font-bold text-foreground">
                  {tx.modal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={t.common.close}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-raised text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.clientLabel}
                </label>
                {customers.length > 0 ? (
                  <select
                    value={effectiveCustomerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                  >
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nom} {c.ville ? `(${c.ville})` : ""}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    required
                    value={manualClientName}
                    onChange={(e) => setManualClientName(e.target.value)}
                    placeholder={tx.modal.clientLabel}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.modal.warehouseLabel}
                  </label>
                  {warehouseNames.length > 0 ? (
                    <select
                      value={effectiveWarehouse}
                      onChange={(e) => setWarehouse(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-2.5 py-2 text-xs text-foreground focus:border-primary/60 focus:outline-none"
                    >
                      {warehouseNames.map((wh) => (
                        <option key={wh} value={wh}>
                          {wh}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={warehouse}
                      onChange={(e) => setWarehouse(e.target.value)}
                      placeholder={tx.modal.warehouseLabel}
                      className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-2.5 py-2 text-xs text-foreground focus:border-primary/60 focus:outline-none"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.modal.deliveryDateLabel}
                  </label>
                  <input
                    type="date"
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-2.5 py-2 text-xs text-foreground focus:border-primary/60 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.articleLabel}
                </label>
                <select
                  value={effectiveArticleId}
                  onChange={(e) => setArticleId(e.target.value)}
                  disabled={articles.length === 0}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none disabled:opacity-60"
                >
                  {articles.length === 0 ? (
                    <option value="">—</option>
                  ) : (
                    articles.map((art) => (
                      <option key={art.id} value={art.id}>
                        {art.reference} — {art.designation} (
                        {formatFCFA(art.prixUnitaireFCFA)})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.qtyLabel}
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
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
                {tx.modal.submitBtn}
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}

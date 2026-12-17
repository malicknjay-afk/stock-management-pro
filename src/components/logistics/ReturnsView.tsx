"use client";

import React, { useMemo, useState } from "react";
import {
  RotateCcw,
  Clock,
  CheckCircle2,
  Wallet,
  Search,
  X,
  Plus,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ShippingSubNav } from "@/components/logistics/ShippingSubNav";
import { ReturnStatusBadge } from "@/components/logistics/LogisticsBadges";
import { StockKpiCard } from "@/components/stocks/StockKpiCard";
import { formatDateFR, formatFCFA, formatNumber } from "@/lib/format";
import type { ReturnStatus } from "@/types/logistics";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useLogisticsStore } from "@/providers/LogisticsStoreProvider";
import { useStockStore } from "@/providers/StockStoreProvider";
import { cn } from "@/lib/utils";

type ReturnFilter = "tous" | ReturnStatus;

const FILTER_KEYS: ReturnFilter[] = [
  "tous",
  "en_attente",
  "inspecte",
  "remis_en_stock",
  "rebut",
];

export function ReturnsView() {
  const { locale, t } = useAppPreferences();
  const { deliveries, returns, createReturn, updateReturnStatus } =
    useLogisticsStore();
  const { articles } = useStockStore();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ReturnFilter>("tous");
  const [modalOpen, setModalOpen] = useState(false);

  const [deliveryId, setDeliveryId] = useState("");
  const [articleId, setArticleId] = useState("");
  const [qty, setQty] = useState("1");
  const [reason, setReason] = useState("");

  const effectiveDeliveryId = deliveryId || deliveries[0]?.id || "";
  const effectiveArticleId = articleId || articles[0]?.id || "";

  const tx = t.logisticsModule.returnsView;

  const stats = useMemo(() => {
    const pending = returns.filter(
      (r) => r.statut === "en_attente" || r.statut === "inspecte"
    ).length;
    const restocked = returns.filter(
      (r) => r.statut === "remis_en_stock"
    ).length;
    const totalValue = returns.reduce((acc, r) => acc + r.valeurFCFA, 0);

    return {
      total: returns.length,
      pending,
      restocked,
      totalValue,
    };
  }, [returns]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return returns.filter((r) => {
      if (statusFilter !== "tous" && r.statut !== statusFilter) return false;
      if (!q) return true;
      return (
        r.numero.toLowerCase().includes(q) ||
        r.livraisonNumero.toLowerCase().includes(q) ||
        r.client.toLowerCase().includes(q) ||
        r.articleDesignation.toLowerCase().includes(q)
      );
    });
  }, [returns, search, statusFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const del =
      deliveries.find((d) => d.id === effectiveDeliveryId) ?? deliveries[0];
    const art =
      articles.find((a) => a.id === effectiveArticleId) ?? articles[0];
    if (!art) return;
    const q = Math.max(1, Math.round(Number(qty) || 1));

    createReturn({
      livraisonNumero: del?.numero ?? "",
      commandeNumero: del?.commandeNumero ?? "",
      client: del?.client ?? "",
      articleReference: art.reference,
      articleDesignation: art.designation,
      quantite: q,
      unite: art.unite,
      entrepot: del?.entrepot ?? art.entrepot,
      motif: reason.trim() || "Retour client",
      valeurFCFA: q * art.prixUnitaireFCFA,
    });
    setReason("");
    setModalOpen(false);
  };

  return (
    <AppShell onQuickCreateInvoice={() => setModalOpen(true)}>
      <div className="space-y-5">
        <ShippingSubNav
          actionLabel={tx.newBtn}
          onAction={() => setModalOpen(true)}
        />

        {/* 4 KPI Cards */}
        <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <StockKpiCard
            icon={<RotateCcw className="h-[18px] w-[18px]" />}
            badgeText={`${stats.total} RET`}
            label={tx.kpis.totalReturns}
            value={formatNumber(stats.total, locale)}
            footer={tx.kpis.totalFooter}
            tone="info"
          />
          <StockKpiCard
            icon={<Clock className="h-[18px] w-[18px]" />}
            badgeText={stats.pending > 0 ? `! ${stats.pending}` : "0"}
            label={tx.kpis.pending}
            value={formatNumber(stats.pending, locale)}
            footer={tx.kpis.pendingFooter}
            tone="warning"
          />
          <StockKpiCard
            icon={<CheckCircle2 className="h-[18px] w-[18px]" />}
            badgeText="Stock"
            label={tx.kpis.restocked}
            value={formatNumber(stats.restocked, locale)}
            footer={tx.kpis.restockedFooter}
            tone="primary"
          />
          <StockKpiCard
            icon={<Wallet className="h-[18px] w-[18px]" />}
            badgeText="FCFA"
            label={tx.kpis.totalValue}
            value={formatFCFA(stats.totalValue)}
            footer={tx.kpis.valueFooter}
            tone="danger"
          />
        </section>

        {/* Returns Table Card */}
        <section className="azee-card overflow-hidden">
          <div className="border-b border-border p-4 sm:p-5">
            <div className="flex h-10 max-w-md items-center gap-2 rounded-xl border border-border bg-surface-sunken px-3">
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
          </div>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-border-subtle px-4 py-2.5 sm:px-5">
            {FILTER_KEYS.map((key) => {
              const count =
                key === "tous"
                  ? returns.length
                  : returns.filter((r) => r.statut === key).length;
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

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border text-[11.5px] font-medium text-muted-foreground">
                  <th className="py-3 pl-5 pr-3">{tx.columns.number}</th>
                  <th className="px-3 py-3">{tx.columns.linked}</th>
                  <th className="px-3 py-3">{tx.columns.client}</th>
                  <th className="px-3 py-3">{tx.columns.item}</th>
                  <th className="px-3 py-3">{tx.columns.reason}</th>
                  <th className="px-3 py-3 text-right">{tx.columns.value}</th>
                  <th className="px-3 py-3">{tx.columns.status}</th>
                  <th className="py-3 pl-3 pr-5 text-right">
                    {tx.columns.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-[13px]">
                {filtered.map((r) => (
                  <tr
                    key={r.id}
                    className="transition-colors hover:bg-surface-raised/80"
                  >
                    <td className="py-3.5 pl-5 pr-3 font-mono text-[12.5px] font-semibold text-primary">
                      {r.numero}
                      <p className="text-[10.5px] font-normal text-muted-foreground">
                        {formatDateFR(r.dateRetour)}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 font-mono text-xs text-muted-foreground">
                      <p className="text-foreground">{r.livraisonNumero}</p>
                      <p className="text-[10.5px]">{r.commandeNumero}</p>
                    </td>
                    <td className="px-3 py-3.5 font-medium text-foreground">
                      {r.client}
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-medium text-foreground">
                        {r.articleDesignation}
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {r.articleReference} · {r.quantite} {r.unite}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 max-w-[180px] truncate text-xs text-muted-foreground">
                      {r.motif}
                    </td>
                    <td className="px-3 py-3.5 text-right font-semibold tabular-nums text-foreground whitespace-nowrap">
                      {formatFCFA(r.valeurFCFA)}
                    </td>
                    <td className="px-3 py-3.5">
                      <ReturnStatusBadge status={r.statut} />
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right">
                      {(r.statut === "en_attente" ||
                        r.statut === "inspecte") && (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateReturnStatus(r.id, "remis_en_stock")
                            }
                            className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/25"
                          >
                            {tx.restockBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => updateReturnStatus(r.id, "rebut")}
                            className="rounded-lg border border-danger/30 bg-danger/10 px-2.5 py-1 text-[11px] font-semibold text-danger hover:bg-danger/20"
                          >
                            {tx.scrapBtn}
                          </button>
                        </div>
                      )}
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

          <div className="divide-y divide-border md:hidden">
            {filtered.map((r) => (
              <div key={r.id} className="space-y-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-primary">
                    {r.numero} · {r.livraisonNumero}
                  </span>
                  <ReturnStatusBadge status={r.statut} compact />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {r.articleDesignation} ({r.quantite} {r.unite})
                </p>
                <p className="text-xs text-muted-foreground">{r.motif}</p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-bold tabular-nums text-foreground">
                    {formatFCFA(r.valeurFCFA)}
                  </span>
                  {(r.statut === "en_attente" || r.statut === "inspecte") && (
                    <button
                      type="button"
                      onClick={() =>
                        updateReturnStatus(r.id, "remis_en_stock")
                      }
                      className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400"
                    >
                      {tx.restockBtn}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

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
            onSubmit={handleSubmit}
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
                  {tx.modal.deliveryLabel}
                </label>
                <select
                  value={deliveryId}
                  onChange={(e) => setDeliveryId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                >
                  {deliveries.length === 0 ? (
                    <option value="">—</option>
                  ) : (
                    deliveries.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.numero} — {d.client}
                      </option>
                    ))
                  )}
                </select>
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
                        {art.reference} — {art.designation}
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

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.reasonLabel}
                </label>
                <input
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={tx.modal.reasonPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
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

"use client";

import React, { useMemo, useState } from "react";
import {
  Layers,
  CheckCircle2,
  Clock,
  Box,
  Search,
  X,
  Plus,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { StocksSubNav } from "@/components/stocks/StocksSubNav";
import { StockKpiCard } from "@/components/stocks/StockKpiCard";
import { LotStatusBadge } from "@/components/stocks/StockBadges";
import { formatDateFR, formatNumber } from "@/lib/format";
import type { LotStatus } from "@/types/stock";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useStockStore } from "@/providers/StockStoreProvider";
import { cn } from "@/lib/utils";

type LotFilter = "tous" | LotStatus;

const LOT_FILTER_KEYS: LotFilter[] = [
  "tous",
  "actif",
  "proche_expiration",
  "expire",
  "epuise",
];

export function LotsView() {
  const { locale, t } = useAppPreferences();
  const { articles, lots, warehouses, addLot } = useStockStore();

  const warehouseNames = useMemo(() => {
    const names = new Set<string>();
    warehouses.forEach((w) => names.add(w.name));
    articles.forEach((a) => {
      if (a.entrepot) names.add(a.entrepot);
    });
    return Array.from(names);
  }, [articles, warehouses]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<LotFilter>("tous");
  const [modalOpen, setModalOpen] = useState(false);

  // Modal Form State
  const [numeroLot, setNumeroLot] = useState("");
  const [articleId, setArticleId] = useState("");
  const [entrepot, setEntrepot] = useState("");
  const [zone, setZone] = useState("Stockage A");
  const [quantite, setQuantite] = useState("1");
  const [datePeremption, setDatePeremption] = useState("");

  const effectiveArticleId = articleId || articles[0]?.id || "";
  const effectiveEntrepot = entrepot || warehouseNames[0] || "";

  const stats = useMemo(() => {
    return {
      total: lots.length,
      active: lots.filter((l) => l.statut === "actif").length,
      expiring: lots.filter(
        (l) => l.statut === "proche_expiration" || l.statut === "expire"
      ).length,
      units: lots.reduce((acc, l) => acc + l.quantiteRestante, 0),
    };
  }, [lots]);

  const filteredLots = useMemo(() => {
    const q = search.trim().toLowerCase();
    return lots.filter((lot) => {
      if (statusFilter !== "tous" && lot.statut !== statusFilter) return false;
      if (!q) return true;
      return (
        lot.numeroLot.toLowerCase().includes(q) ||
        lot.articleReference.toLowerCase().includes(q) ||
        lot.articleDesignation.toLowerCase().includes(q) ||
        lot.zone.toLowerCase().includes(q)
      );
    });
  }, [lots, search, statusFilter]);

  const handleCreateLot = (e: React.FormEvent) => {
    e.preventDefault();
    const linked =
      articles.find((a) => a.id === effectiveArticleId) ?? articles[0];
    if (!numeroLot.trim() || !linked) return;

    addLot({
      numeroLot: numeroLot.trim().toUpperCase(),
      articleReference: linked.reference,
      articleDesignation: linked.designation,
      entrepot: effectiveEntrepot || linked.entrepot,
      zone,
      quantiteInitiale: Number(quantite) || 0,
      unite: linked.unite,
      datePeremption: datePeremption || undefined,
    });

    setNumeroLot("");
    setDatePeremption("");
    setModalOpen(false);
  };

  return (
    <AppShell onQuickCreateInvoice={() => setModalOpen(true)}>
      <div className="space-y-5">
        <StocksSubNav
          actionLabel={t.stocksModule.lotsView.newLotBtn}
          onAction={() => setModalOpen(true)}
        />

        {/* 4 Lots KPI Cards */}
        <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <StockKpiCard
            icon={<Layers className="h-[18px] w-[18px]" />}
            badgeText={`${stats.total}`}
            label={t.stocksModule.lotsView.kpis.trackedLots}
            value={formatNumber(stats.total, locale)}
            footer={t.stocksModule.lotsView.title}
            tone="info"
          />
          <StockKpiCard
            icon={<CheckCircle2 className="h-[18px] w-[18px]" />}
            badgeText="OK"
            label={t.stocksModule.lotsView.kpis.activeLots}
            value={formatNumber(stats.active, locale)}
            footer={t.stocksModule.lotsView.statusLabels.actif}
            tone="primary"
          />
          <StockKpiCard
            icon={<Clock className="h-[18px] w-[18px]" />}
            badgeText={stats.expiring > 0 ? `! ${stats.expiring}` : "0"}
            label={t.stocksModule.lotsView.kpis.expiringSoon}
            value={formatNumber(stats.expiring, locale)}
            footer={t.stocksModule.lotsView.statusLabels.proche_expiration}
            tone="warning"
          />
          <StockKpiCard
            icon={<Box className="h-[18px] w-[18px]" />}
            badgeText="Lot"
            label={t.stocksModule.lotsView.kpis.trackedUnits}
            value={formatNumber(stats.units, locale)}
            footer={t.stocksModule.categoriesView.unitsCount}
            tone="primary"
          />
        </section>

        {/* Lots Table Card */}
        <section className="azee-card overflow-hidden">
          <div className="border-b border-border p-4 sm:p-5">
            <div className="flex h-10 max-w-md items-center gap-2 rounded-xl border border-border bg-surface-sunken px-3">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.stocksModule.lotsView.searchPlaceholder}
                aria-label={t.stocksModule.lotsView.searchPlaceholder}
                className="min-w-0 w-full bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground/80 focus:outline-none"
              />
            </div>
          </div>

          {/* Filter Pills */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-border-subtle px-4 py-2.5 sm:px-5">
            {LOT_FILTER_KEYS.map((key) => {
              const count =
                key === "tous"
                  ? lots.length
                  : lots.filter((l) => l.statut === key).length;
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
                  <span>{t.stocksModule.lotsView.filters[key]}</span>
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
                  <th className="py-3 pl-5 pr-3">
                    {t.stocksModule.lotsView.columns.lotNumber}
                  </th>
                  <th className="px-3 py-3">
                    {t.stocksModule.lotsView.columns.item}
                  </th>
                  <th className="px-3 py-3">
                    {t.stocksModule.lotsView.columns.warehouseZone}
                  </th>
                  <th className="px-3 py-3">
                    {t.stocksModule.lotsView.columns.remaining}
                  </th>
                  <th className="px-3 py-3">
                    {t.stocksModule.lotsView.columns.receivedDate}
                  </th>
                  <th className="px-3 py-3">
                    {t.stocksModule.lotsView.columns.expiryDate}
                  </th>
                  <th className="py-3 pl-3 pr-5">
                    {t.stocksModule.lotsView.columns.status}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-[13px]">
                {filteredLots.map((lot) => (
                  <tr
                    key={lot.id}
                    className="transition-colors hover:bg-surface-raised/80"
                  >
                    <td className="py-3.5 pl-5 pr-3 font-mono text-[12.5px] font-semibold text-primary">
                      {lot.numeroLot}
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-medium text-foreground">
                        {lot.articleDesignation}
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {lot.articleReference}
                      </p>
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="text-xs font-medium text-foreground">
                        {lot.entrepot}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {lot.zone}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 tabular-nums">
                      <span className="font-semibold text-foreground">
                        {formatNumber(lot.quantiteRestante, locale)}
                      </span>{" "}
                      <span className="text-xs text-muted-foreground">
                        / {formatNumber(lot.quantiteInitiale, locale)}{" "}
                        {lot.unite}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 tabular-nums text-muted-foreground">
                      {formatDateFR(lot.dateReception)}
                    </td>
                    <td className="px-3 py-3.5 tabular-nums text-muted-foreground">
                      {lot.datePeremption
                        ? formatDateFR(lot.datePeremption)
                        : t.stocksModule.lotsView.noExpiry}
                    </td>
                    <td className="py-3.5 pl-3 pr-5">
                      <LotStatusBadge status={lot.statut} />
                    </td>
                  </tr>
                ))}

                {filteredLots.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-10 text-center text-xs text-muted-foreground"
                    >
                      {t.stocksModule.lotsView.empty}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="divide-y divide-border md:hidden">
            {filteredLots.map((lot) => (
              <div key={lot.id} className="space-y-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-primary">
                    {lot.numeroLot}
                  </span>
                  <LotStatusBadge status={lot.statut} compact />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {lot.articleDesignation}
                </p>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    {lot.entrepot} · {lot.zone}
                  </span>
                  <span className="font-semibold tabular-nums text-foreground">
                    {formatNumber(lot.quantiteRestante, locale)} {lot.unite}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
                  <span>
                    {t.stocksModule.lotsView.columns.receivedDate} :{" "}
                    {formatDateFR(lot.dateReception)}
                  </span>
                  <span>
                    {t.stocksModule.lotsView.columns.expiryDate} :{" "}
                    {lot.datePeremption
                      ? formatDateFR(lot.datePeremption)
                      : t.stocksModule.lotsView.noExpiry}
                  </span>
                </div>
              </div>
            ))}

            {filteredLots.length === 0 && (
              <div className="py-8 text-center text-xs text-muted-foreground">
                {t.stocksModule.lotsView.empty}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* New Lot Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t.stocksModule.lotsView.modalTitle}
        >
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setModalOpen(false)}
          />

          <form
            onSubmit={handleCreateLot}
            className="relative z-10 w-full max-w-md rounded-2xl border border-border-strong bg-surface p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                  {t.stocksModule.lotsView.modalKicker}
                </p>
                <h3 className="mt-0.5 text-lg font-bold text-foreground">
                  {t.stocksModule.lotsView.modalTitle}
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
                  {t.stocksModule.lotsView.lotNumberLabel}
                </label>
                <input
                  type="text"
                  required
                  value={numeroLot}
                  onChange={(e) => setNumeroLot(e.target.value)}
                  placeholder="LOT-2026-Z01"
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 font-mono text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {t.stocksModule.lotsView.articleLabel}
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

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {t.stocksModule.lotsView.warehouseLabel}
                  </label>
                  {warehouseNames.length > 0 ? (
                    <select
                      value={effectiveEntrepot}
                      onChange={(e) => setEntrepot(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-xs text-foreground focus:border-primary/60 focus:outline-none"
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
                      value={entrepot}
                      onChange={(e) => setEntrepot(e.target.value)}
                      placeholder={t.stocksModule.lotsView.warehouseLabel}
                      className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-xs text-foreground focus:border-primary/60 focus:outline-none"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {t.stocksModule.lotsView.zoneLabel}
                  </label>
                  <input
                    type="text"
                    value={zone}
                    onChange={(e) => setZone(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {t.stocksModule.lotsView.initialQtyLabel}
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={quantite}
                    onChange={(e) => setQuantite(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm tabular-nums text-foreground focus:border-primary/60 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {t.stocksModule.lotsView.expiryLabel}
                  </label>
                  <input
                    type="date"
                    value={datePeremption}
                    onChange={(e) => setDatePeremption(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-xs text-foreground focus:border-primary/60 focus:outline-none"
                  />
                </div>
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
                {t.stocksModule.lotsView.createBtn}
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import {
  Box,
  Wallet,
  AlertTriangle,
  OctagonAlert,
  Search,
  Eye,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { StocksSubNav } from "@/components/stocks/StocksSubNav";
import { StockKpiCard } from "@/components/stocks/StockKpiCard";
import { StockStatusBadge } from "@/components/stocks/StockBadges";
import { ArticleDetailDrawer } from "@/components/stocks/ArticleDetailDrawer";
import { ArticleFormModal } from "@/components/stocks/ArticleFormModal";
import { ExcelImportModal } from "@/components/stocks/ExcelImportModal";
import {
  STOCK_CATEGORIES,
  computeStockStatus,
} from "@/lib/stock-helpers";
import { formatFCFA, formatNumber } from "@/lib/format";
import type { StockStatus } from "@/types/stock";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useStockStore } from "@/providers/StockStoreProvider";
import { cn } from "@/lib/utils";

type StatusFilter = "tous" | StockStatus;

const STATUS_KEYS: StatusFilter[] = [
  "tous",
  "disponible",
  "stock_faible",
  "rupture",
];

export function ArticlesView() {
  const { locale, t } = useAppPreferences();
  const { articles, warehouses } = useStockStore();

  const warehouseNames = useMemo(() => {
    const names = new Set<string>();
    warehouses.forEach((w) => names.add(w.name));
    articles.forEach((a) => {
      if (a.entrepot) names.add(a.entrepot);
    });
    return Array.from(names);
  }, [articles, warehouses]);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [warehouseFilter, setWarehouseFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("tous");
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(
    null
  );
  const [createOpen, setCreateOpen] = useState(false);
  const [excelImportOpen, setExcelImportOpen] = useState(false);

  const selectedArticle =
    articles.find((a) => a.id === selectedArticleId) ?? null;

  const stats = useMemo(() => {
    let totalUnits = 0;
    let totalValue = 0;
    let lowCount = 0;
    let outCount = 0;

    for (const art of articles) {
      totalUnits += art.quantiteDisponible;
      totalValue += art.quantiteDisponible * art.prixUnitaireFCFA;
      const st = computeStockStatus(art.quantiteDisponible, art.seuilAlerte);
      if (st === "stock_faible") lowCount += 1;
      if (st === "rupture") outCount += 1;
    }

    return {
      totalArticles: articles.length,
      totalUnits,
      totalValue,
      lowCount,
      outCount,
    };
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((art) => {
      const st = computeStockStatus(art.quantiteDisponible, art.seuilAlerte);
      if (statusFilter !== "tous" && st !== statusFilter) return false;
      if (categoryFilter !== "all" && art.categorie !== categoryFilter) {
        return false;
      }
      if (warehouseFilter !== "all" && art.entrepot !== warehouseFilter) {
        return false;
      }
      if (!q) return true;
      return (
        art.reference.toLowerCase().includes(q) ||
        art.designation.toLowerCase().includes(q) ||
        art.fournisseur.toLowerCase().includes(q) ||
        (art.numeroLot?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [articles, search, categoryFilter, warehouseFilter, statusFilter]);

  return (
    <AppShell onQuickCreateInvoice={() => setCreateOpen(true)}>
      <div className="space-y-5">
        <StocksSubNav
          actionLabel={t.stocksModule.newArticleBtn}
          onAction={() => setCreateOpen(true)}
          secondaryActionLabel={t.stocksModule.excelImport.buttonLabel}
          onSecondaryAction={() => setExcelImportOpen(true)}
        />

        {/* 4 KPI Cards */}
        <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <StockKpiCard
            icon={<Box className="h-[18px] w-[18px]" />}
            badgeText={`${formatNumber(stats.totalUnits, locale)}`}
            label={t.stocksModule.kpis.activeRefs}
            value={formatNumber(stats.totalArticles, locale)}
            footer={`${formatNumber(stats.totalUnits, locale)} ${t.stocksModule.kpis.unitsSuffix}`}
            tone="info"
          />

          <StockKpiCard
            icon={<Wallet className="h-[18px] w-[18px]" />}
            badgeText="CUMP"
            label={t.stocksModule.kpis.stockValue}
            value={formatFCFA(stats.totalValue)}
            footer={t.stocksModule.kpis.valuationBasis}
            tone="primary"
          />

          <StockKpiCard
            icon={<AlertTriangle className="h-[18px] w-[18px]" />}
            badgeText={
              stats.totalArticles > 0
                ? `${Math.round((stats.lowCount / stats.totalArticles) * 100)} %`
                : "0 %"
            }
            label={t.stocksModule.kpis.lowStock}
            value={formatNumber(stats.lowCount, locale)}
            footer={t.stocksModule.kpis.belowThreshold}
            tone="warning"
          />

          <StockKpiCard
            icon={<OctagonAlert className="h-[18px] w-[18px]" />}
            badgeText={
              stats.outCount > 0 ? `! ${stats.outCount}` : "OK"
            }
            label={t.stocksModule.kpis.outOfStock}
            value={formatNumber(stats.outCount, locale)}
            footer={t.stocksModule.kpis.urgentRestock}
            tone="danger"
          />
        </section>

        {/* Catalog Card */}
        <section className="azee-card overflow-hidden">
          {/* Filters Toolbar */}
          <div className="flex flex-col gap-3 border-b border-border p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex h-10 flex-1 items-center gap-2 rounded-xl border border-border bg-surface-sunken px-3">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.stocksModule.searchPlaceholder}
                aria-label={t.stocksModule.searchPlaceholder}
                className="min-w-0 w-full bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground/80 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label={t.stocksModule.allCategories}
                className="h-10 rounded-xl border border-border bg-surface-sunken px-3 text-xs font-medium text-foreground focus:border-primary/60 focus:outline-none"
              >
                <option value="all">{t.stocksModule.allCategories}</option>
                {STOCK_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.stocksModule.categoryNames[cat]}
                  </option>
                ))}
              </select>

              <select
                value={warehouseFilter}
                onChange={(e) => setWarehouseFilter(e.target.value)}
                aria-label={t.stocksModule.allWarehouses}
                className="h-10 rounded-xl border border-border bg-surface-sunken px-3 text-xs font-medium text-foreground focus:border-primary/60 focus:outline-none"
              >
                <option value="all">{t.stocksModule.allWarehouses}</option>
                {warehouseNames.map((wh) => (
                  <option key={wh} value={wh}>
                    {wh}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Status Pills */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-border-subtle px-4 py-2.5 sm:px-5">
            {STATUS_KEYS.map((key) => {
              const count =
                key === "tous"
                  ? articles.length
                  : articles.filter(
                      (a) =>
                        computeStockStatus(
                          a.quantiteDisponible,
                          a.seuilAlerte
                        ) === key
                    ).length;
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
                  <span>{t.stocksModule.statusFilters[key]}</span>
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
                    {t.stocksModule.columns.reference}
                  </th>
                  <th className="px-3 py-3">
                    {t.stocksModule.columns.designation}
                  </th>
                  <th className="px-3 py-3">
                    {t.stocksModule.columns.warehouseLocation}
                  </th>
                  <th className="px-3 py-3">
                    {t.stocksModule.columns.available}
                  </th>
                  <th className="px-3 py-3 text-right">
                    {t.stocksModule.columns.unitPrice}
                  </th>
                  <th className="px-3 py-3 text-right">
                    {t.stocksModule.columns.totalValue}
                  </th>
                  <th className="px-3 py-3">
                    {t.stocksModule.columns.status}
                  </th>
                  <th className="py-3 pl-3 pr-5 text-right">
                    {t.stocksModule.columns.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-[13px]">
                {filteredArticles.map((art) => {
                  const status = computeStockStatus(
                    art.quantiteDisponible,
                    art.seuilAlerte
                  );
                  const totalValue =
                    art.quantiteDisponible * art.prixUnitaireFCFA;
                  const catLabel =
                    t.stocksModule.categoryNames[
                      art.categorie as keyof typeof t.stocksModule.categoryNames
                    ] ?? art.categorie;

                  return (
                    <tr
                      key={art.id}
                      onClick={() => setSelectedArticleId(art.id)}
                      className="group cursor-pointer transition-colors hover:bg-surface-raised/80"
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <span className="font-mono text-[12.5px] font-semibold text-foreground group-hover:text-primary transition-colors">
                          {art.reference}
                        </span>
                      </td>

                      <td className="px-3 py-3.5">
                        <p className="font-medium text-foreground">
                          {art.designation}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {catLabel}
                          {art.numeroLot ? ` · ${art.numeroLot}` : ""}
                        </p>
                      </td>

                      <td className="px-3 py-3.5">
                        <p className="text-xs font-medium text-foreground">
                          {art.entrepot}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {art.emplacement}
                        </p>
                      </td>

                      <td className="px-3 py-3.5">
                        <p className="font-semibold tabular-nums text-foreground">
                          {formatNumber(art.quantiteDisponible, locale)}{" "}
                          <span className="text-[11px] font-normal text-muted-foreground">
                            {art.unite}
                          </span>
                        </p>
                        <p className="text-[10.5px] text-muted-foreground">
                          {t.stocksModule.thresholdShort} : {art.seuilAlerte}
                        </p>
                      </td>

                      <td className="px-3 py-3.5 text-right tabular-nums text-muted-foreground whitespace-nowrap">
                        {formatFCFA(art.prixUnitaireFCFA)}
                      </td>

                      <td className="px-3 py-3.5 text-right font-semibold tabular-nums text-foreground whitespace-nowrap">
                        {formatFCFA(totalValue)}
                      </td>

                      <td className="px-3 py-3.5">
                        <StockStatusBadge status={status} />
                      </td>

                      <td className="py-3.5 pl-3 pr-5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedArticleId(art.id);
                          }}
                          aria-label={`${t.stocksModule.viewDetails} ${art.reference}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-sunken text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {filteredArticles.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-12 text-center">
                      <p className="text-sm font-semibold text-foreground">
                        {t.stocksModule.emptyTitle}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {t.stocksModule.emptySubtitle}
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="divide-y divide-border md:hidden">
            {filteredArticles.map((art) => {
              const status = computeStockStatus(
                art.quantiteDisponible,
                art.seuilAlerte
              );
              const totalValue = art.quantiteDisponible * art.prixUnitaireFCFA;
              const catLabel =
                t.stocksModule.categoryNames[
                  art.categorie as keyof typeof t.stocksModule.categoryNames
                ] ?? art.categorie;

              return (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => setSelectedArticleId(art.id)}
                  className="flex w-full flex-col gap-2.5 p-4 text-left transition-colors hover:bg-surface-raised"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-primary">
                      {art.reference}
                    </span>
                    <StockStatusBadge status={status} compact />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {art.designation}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {catLabel} · {art.entrepot}
                    </p>
                  </div>

                  <div className="flex items-baseline justify-between gap-3 pt-1">
                    <span className="text-xs font-medium tabular-nums text-muted-foreground">
                      {formatNumber(art.quantiteDisponible, locale)} {art.unite}{" "}
                      ({t.stocksModule.thresholdShort} {art.seuilAlerte})
                    </span>
                    <span className="shrink-0 whitespace-nowrap text-sm font-bold tabular-nums text-foreground">
                      {formatFCFA(totalValue)}
                    </span>
                  </div>
                </button>
              );
            })}

            {filteredArticles.length === 0 && (
              <div className="p-8 text-center">
                <p className="text-sm font-semibold text-foreground">
                  {t.stocksModule.emptyTitle}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {t.stocksModule.emptySubtitle}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      <ArticleDetailDrawer
        article={selectedArticle}
        onClose={() => setSelectedArticleId(null)}
      />

      <ArticleFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />

      <ExcelImportModal
        open={excelImportOpen}
        onClose={() => setExcelImportOpen(false)}
      />
    </AppShell>
  );
}

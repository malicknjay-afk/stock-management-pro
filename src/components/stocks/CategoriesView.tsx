"use client";

import React, { useMemo, useState } from "react";
import { Tags, ArrowRight, Eye } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { StocksSubNav } from "@/components/stocks/StocksSubNav";
import { StockStatusBadge } from "@/components/stocks/StockBadges";
import { ArticleDetailDrawer } from "@/components/stocks/ArticleDetailDrawer";
import { ArticleFormModal } from "@/components/stocks/ArticleFormModal";
import { ExcelImportModal } from "@/components/stocks/ExcelImportModal";
import { STOCK_CATEGORIES, computeStockStatus } from "@/lib/stock-helpers";
import { formatFCFA, formatNumber } from "@/lib/format";
import type { StockCategory } from "@/types/stock";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useStockStore } from "@/providers/StockStoreProvider";
import { cn } from "@/lib/utils";

const CATEGORY_COLORS: Record<StockCategory, string> = {
  Électronique: "bg-emerald-500",
  "Pièces mécaniques": "bg-info",
  Consommables: "bg-warning",
  "Matériel industriel": "bg-violet",
  "Énergie solaire": "bg-amber-400",
  Autres: "bg-slate-400",
};

export function CategoriesView() {
  const { locale, t } = useAppPreferences();
  const { articles } = useStockStore();

  const [activeCategory, setActiveCategory] = useState<StockCategory | null>(
    null
  );
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(
    null
  );
  const [createOpen, setCreateOpen] = useState(false);
  const [excelImportOpen, setExcelImportOpen] = useState(false);

  const selectedArticle =
    articles.find((a) => a.id === selectedArticleId) ?? null;

  const { totalPortfolioValue, summaries } = useMemo(() => {
    const total = articles.reduce(
      (sum, art) => sum + art.quantiteDisponible * art.prixUnitaireFCFA,
      0
    );

    const list = STOCK_CATEGORIES.map((category) => {
      const items = articles.filter((a) => a.categorie === category);
      const units = items.reduce((acc, a) => acc + a.quantiteDisponible, 0);
      const value = items.reduce(
        (acc, a) => acc + a.quantiteDisponible * a.prixUnitaireFCFA,
        0
      );
      const alerts = items.filter(
        (a) =>
          computeStockStatus(a.quantiteDisponible, a.seuilAlerte) !==
          "disponible"
      ).length;
      const share = total > 0 ? Math.round((value / total) * 100) : 0;

      return { category, count: items.length, units, value, alerts, share };
    });

    return { totalPortfolioValue: total, summaries: list };
  }, [articles]);

  const displayedArticles = activeCategory
    ? articles.filter((a) => a.categorie === activeCategory)
    : articles;

  return (
    <AppShell onQuickCreateInvoice={() => setCreateOpen(true)}>
      <div className="space-y-5">
        <StocksSubNav
          actionLabel={t.stocksModule.newArticleBtn}
          onAction={() => setCreateOpen(true)}
          secondaryActionLabel={t.stocksModule.excelImport.buttonLabel}
          onSecondaryAction={() => setExcelImportOpen(true)}
        />

        {/* Category Cards Grid */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-semibold text-foreground">
                {t.stocksModule.categoriesView.title}
              </h2>
              <p className="text-xs text-muted-foreground">
                {t.stocksModule.categoriesView.subtitle} ·{" "}
                <span className="font-semibold text-foreground tabular-nums">
                  {formatFCFA(totalPortfolioValue)}
                </span>
              </p>
            </div>

            {activeCategory && (
              <button
                type="button"
                onClick={() => setActiveCategory(null)}
                className="rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-surface-raised hover:text-foreground"
              >
                {t.stocksModule.categoriesView.clearFilter}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {summaries.map((item) => {
              const selected = activeCategory === item.category;
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() =>
                    setActiveCategory(selected ? null : item.category)
                  }
                  className={cn(
                    "azee-card azee-card-hover flex flex-col justify-between p-5 text-left transition-all",
                    selected && "border-primary/50 ring-2 ring-primary/15"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "h-3 w-3 rounded-full",
                            CATEGORY_COLORS[item.category]
                          )}
                        />
                        <h3 className="text-[14.5px] font-bold text-foreground">
                          {t.stocksModule.categoryNames[item.category]}
                        </h3>
                      </div>

                      <span className="rounded-full border border-border bg-surface-sunken px-2 py-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground">
                        {item.count} {t.stocksModule.categoriesView.articlesCount}
                      </span>
                    </div>

                    <p className="mt-3 whitespace-nowrap text-lg font-bold tabular-nums text-foreground">
                      {formatFCFA(item.value)}
                    </p>

                    <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-muted-foreground">
                      <span className="tabular-nums">
                        {formatNumber(item.units, locale)}{" "}
                        {t.stocksModule.categoriesView.unitsCount}
                      </span>
                      {item.alerts > 0 && (
                        <span className="font-semibold text-warning tabular-nums">
                          {item.alerts} {t.stocksModule.categoriesView.alertsLabel}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Value Share Bar */}
                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>{t.stocksModule.categoriesView.shareLabel}</span>
                      <span className="font-semibold tabular-nums text-foreground">
                        {item.share} %
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          CATEGORY_COLORS[item.category]
                        )}
                        style={{ width: `${Math.max(item.share, 4)}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Filtered Articles Preview Table */}
        <section className="azee-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div className="flex items-center gap-2">
              <Tags className="h-4 w-4 text-primary" />
              <h2 className="text-[14.5px] font-semibold text-foreground">
                {activeCategory
                  ? `${t.stocksModule.categoriesView.filteredHeading} : ${t.stocksModule.categoryNames[activeCategory]}`
                  : t.stocksModule.tabs.articles}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
              {displayedArticles.length}{" "}
              {t.stocksModule.categoriesView.articlesCount}
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>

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
                    {t.stocksModule.columns.available}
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
                {displayedArticles.map((art) => {
                  const status = computeStockStatus(
                    art.quantiteDisponible,
                    art.seuilAlerte
                  );
                  return (
                    <tr
                      key={art.id}
                      onClick={() => setSelectedArticleId(art.id)}
                      className="cursor-pointer transition-colors hover:bg-surface-raised/80"
                    >
                      <td className="py-3 pl-5 pr-3 font-mono text-xs font-semibold text-foreground">
                        {art.reference}
                      </td>
                      <td className="px-3 py-3 font-medium text-foreground">
                        {art.designation}
                      </td>
                      <td className="px-3 py-3 tabular-nums text-muted-foreground">
                        {formatNumber(art.quantiteDisponible, locale)}{" "}
                        {art.unite}
                      </td>
                      <td className="px-3 py-3 text-right font-semibold tabular-nums text-foreground whitespace-nowrap">
                        {formatFCFA(
                          art.quantiteDisponible * art.prixUnitaireFCFA
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <StockStatusBadge status={status} />
                      </td>
                      <td className="py-3 pl-3 pr-5 text-right">
                        <Eye className="inline h-4 w-4 text-muted-foreground" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-border md:hidden">
            {displayedArticles.map((art) => {
              const status = computeStockStatus(
                art.quantiteDisponible,
                art.seuilAlerte
              );
              return (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => setSelectedArticleId(art.id)}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-surface-raised"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-bold text-primary">
                      {art.reference}
                    </p>
                    <p className="truncate text-sm font-medium text-foreground">
                      {art.designation}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <StockStatusBadge status={status} compact />
                    <p className="mt-1 whitespace-nowrap text-xs font-bold tabular-nums text-foreground">
                      {formatFCFA(
                        art.quantiteDisponible * art.prixUnitaireFCFA
                      )}
                    </p>
                  </div>
                </button>
              );
            })}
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

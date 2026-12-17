"use client";

import React, { useMemo, useState } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { PieChart as PieIcon } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useSalesStore } from "@/providers/SalesStoreProvider";
import { useStockStore } from "@/providers/StockStoreProvider";

const STOCK_PALETTE = ["#22C55E", "#3B82F6", "#F59E0B", "#8B5CF6", "#64748B"];

export function DistributionDonutChart() {
  const { locale, t } = useAppPreferences();
  const { invoices } = useSalesStore();
  const { articles } = useStockStore();
  const [mode, setMode] = useState<"factures" | "stocks">("factures");

  const { data, totalCount } = useMemo(() => {
    if (mode === "factures") {
      const total = invoices.length;
      if (total === 0) {
        return { data: [], totalCount: 0 };
      }

      const buckets: Array<{
        key: "Payées" | "Envoyées" | "Brouillons" | "En retard";
        statut: "payee" | "envoyee" | "brouillon" | "en_retard";
        color: string;
      }> = [
        { key: "Payées", statut: "payee", color: "#22C55E" },
        { key: "Envoyées", statut: "envoyee", color: "#F59E0B" },
        { key: "Brouillons", statut: "brouillon", color: "#64748B" },
        { key: "En retard", statut: "en_retard", color: "#EF4444" },
      ];

      const slices = buckets
        .map((b) => {
          const count = invoices.filter((i) => i.statut === b.statut).length;
          return {
            name: b.key,
            displayName: t.charts.invoiceLabels[b.key] ?? b.key,
            percentage: Math.round((count / total) * 100),
            count,
            color: b.color,
          };
        })
        .filter((s) => s.count > 0);

      return { data: slices, totalCount: total };
    }

    const totalUnits = articles.reduce(
      (sum, art) => sum + Math.max(0, art.quantiteDisponible),
      0
    );
    if (totalUnits === 0) {
      return { data: [], totalCount: 0 };
    }

    const byCat = new Map<string, number>();
    for (const art of articles) {
      const qty = Math.max(0, art.quantiteDisponible);
      if (qty > 0) {
        byCat.set(art.categorie, (byCat.get(art.categorie) ?? 0) + qty);
      }
    }

    const slices = Array.from(byCat.entries()).map(([cat, qty], idx) => ({
      name: cat,
      displayName:
        t.charts.stockLabels[cat as keyof typeof t.charts.stockLabels] ?? cat,
      percentage: Math.round((qty / totalUnits) * 100),
      count: qty,
      color: STOCK_PALETTE[idx % STOCK_PALETTE.length],
    }));

    return { data: slices, totalCount: totalUnits };
  }, [articles, invoices, mode, t]);

  const chartData =
    data.length > 0
      ? data
      : [{ name: "empty", displayName: "—", percentage: 100, count: 0, color: "var(--chart-grid)" }];

  const centerPrimary = formatNumber(totalCount, locale);
  const centerSecondary =
    mode === "factures" ? t.charts.unitInvoices : t.charts.unitItems;

  return (
    <section className="azee-card flex flex-col justify-between p-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PieIcon className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-[14.5px] font-semibold text-foreground">
            {mode === "factures"
              ? t.charts.donutInvoicesTitle
              : t.charts.donutStockTitle}
          </h2>
        </div>

        {/* Clean Toggle Pill */}
        <div className="inline-flex rounded-lg border border-border bg-surface-sunken p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setMode("factures")}
            className={cn(
              "rounded-md px-2 py-1 font-medium transition-colors",
              mode === "factures"
                ? "bg-primary/20 text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t.charts.tabInvoices}
          </button>
          <button
            type="button"
            onClick={() => setMode("stocks")}
            className={cn(
              "rounded-md px-2 py-1 font-medium transition-colors",
              mode === "stocks"
                ? "bg-primary/20 text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t.charts.tabStock}
          </button>
        </div>
      </div>

      {/* Body: Donut + Legend */}
      <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row sm:justify-between">
        <div className="relative h-[180px] w-[180px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="percentage"
                nameKey="displayName"
                cx="50%"
                cy="50%"
                innerRadius={56}
                outerRadius={80}
                paddingAngle={data.length > 1 ? 2 : 0}
                stroke="none"
              >
                {chartData.map((slice) => (
                  <Cell key={slice.name} fill={slice.color} />
                ))}
              </Pie>
              {data.length > 0 && (
                <Tooltip
                  formatter={(value: number) => [
                    `${value}%`,
                    t.charts.shareLabel,
                  ]}
                  contentStyle={{
                    backgroundColor: "hsl(var(--surface))",
                    borderColor: "hsl(var(--border-strong))",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "hsl(var(--foreground))",
                  }}
                />
              )}
            </PieChart>
          </ResponsiveContainer>

          {/* Center Metric */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xl font-bold tracking-tight tabular-nums text-foreground">
              {centerPrimary}
            </span>
            <span className="text-[11px] text-muted-foreground">
              {centerSecondary}
            </span>
          </div>
        </div>

        {/* Custom Right Legend */}
        <div className="w-full flex-1 space-y-2.5">
          {data.length === 0 ? (
            <p className="text-center text-xs text-muted-foreground sm:text-left">
              {t.invoices.empty}
            </p>
          ) : (
            data.map((slice) => (
              <div
                key={slice.name}
                className="flex items-center justify-between gap-3 text-xs"
              >
                <span className="flex items-center gap-2 text-muted-foreground">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: slice.color }}
                  />
                  <span className="truncate">{slice.displayName}</span>
                </span>
                <span className="font-semibold tabular-nums text-foreground">
                  {slice.percentage}%
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

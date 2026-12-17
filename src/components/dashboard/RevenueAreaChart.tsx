"use client";

import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { BarChart2 } from "lucide-react";
import { formatFCFA } from "@/lib/format";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useSalesStore } from "@/providers/SalesStoreProvider";

interface TooltipPayloadItem {
  name: string;
  value: number;
  color: string;
}

function CustomTooltip({
  active,
  payload,
  label,
  datePrefix,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  datePrefix: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-border-strong bg-surface px-3.5 py-2.5 text-xs shadow-2xl">
      <p className="mb-1.5 font-semibold text-foreground">
        {datePrefix} : {label}
      </p>
      {payload.map((item) => (
        <div
          key={item.name}
          className="flex items-center justify-between gap-4 py-0.5"
        >
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            {item.name}
          </span>
          <span className="font-semibold tabular-nums text-foreground">
            {formatFCFA(item.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export function RevenueAreaChart() {
  const { locale, t } = useAppPreferences();
  const { invoices, payments } = useSalesStore();

  const series = useMemo(() => {
    const now = new Date();
    const months: Array<{ key: string; periode: string; facture: number; encaisse: number }> = [];
    const formatter = new Intl.DateTimeFormat(
      locale === "en" ? "en-US" : "fr-FR",
      { month: "short", year: "2-digit" }
    );

    for (let offset = 5; offset >= 0; offset -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      months.push({
        key: `${y}-${m}`,
        periode: formatter.format(d),
        facture: 0,
        encaisse: 0,
      });
    }

    const byKey = new Map(months.map((m) => [m.key, m]));

    for (const inv of invoices) {
      const monthKey = inv.dateEmission?.slice(0, 7);
      const bucket = monthKey ? byKey.get(monthKey) : undefined;
      if (bucket) {
        bucket.facture += inv.montantTTC;
        if (payments.length === 0 && inv.montantPaye > 0) {
          bucket.encaisse += inv.montantPaye;
        }
      }
    }

    for (const pay of payments) {
      const monthKey = pay.datePaiement?.slice(0, 7);
      const bucket = monthKey ? byKey.get(monthKey) : undefined;
      if (bucket) {
        bucket.encaisse += pay.montantFCFA;
      }
    }

    return months;
  }, [invoices, locale, payments]);

  return (
    <section className="azee-card flex flex-col justify-between p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart2 className="h-4 w-4 text-primary" />
          <h2 className="text-[14.5px] font-semibold text-foreground">
            {t.charts.areaTitle}
          </h2>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="h-2.5 w-2.5 rounded-full bg-primary" />
            {t.charts.billed}
          </span>
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="h-2.5 w-2.5 rounded-full bg-info" />
            {t.charts.collected}
          </span>
        </div>
      </div>

      <div className="mt-4 h-[230px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={series}
            margin={{ top: 10, right: 10, left: -12, bottom: 0 }}
          >
            <defs>
              <linearGradient id="azeeFactureFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22C55E" stopOpacity={0.32} />
                <stop offset="100%" stopColor="#22C55E" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="azeeEncaisseFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              stroke="var(--chart-grid)"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="periode"
              tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(val: number) =>
                val >= 1000000
                  ? `${(val / 1000000).toFixed(1)}M`
                  : val >= 1000
                  ? `${Math.round(val / 1000)}k`
                  : `${val}`
              }
            />
            <Tooltip
              content={<CustomTooltip datePrefix={t.charts.datePrefix} />}
            />
            <Area
              type="monotone"
              dataKey="facture"
              name={t.charts.billed}
              stroke="#22C55E"
              strokeWidth={2.2}
              fill="url(#azeeFactureFill)"
              dot={{ r: 3, fill: "#22C55E", strokeWidth: 0 }}
              activeDot={{ r: 5, fill: "#22C55E", stroke: "#07111F", strokeWidth: 2 }}
            />
            <Area
              type="monotone"
              dataKey="encaisse"
              name={t.charts.collected}
              stroke="#3B82F6"
              strokeWidth={2.2}
              fill="url(#azeeEncaisseFill)"
              dot={{ r: 3, fill: "#3B82F6", strokeWidth: 0 }}
              activeDot={{ r: 5, fill: "#3B82F6", stroke: "#07111F", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

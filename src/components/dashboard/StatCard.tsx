"use client";

import React from "react";
import {
  Wallet,
  Clock,
  Package,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import type { KpiStat } from "@/types/dashboard";
import { formatPercentDelta } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

interface StatCardProps {
  stat: KpiStat;
}

const TONE_MAP = {
  primary: {
    iconWrap: "bg-primary/15 border-primary/30 text-primary",
    glow: "from-primary/[0.07] to-transparent",
  },
  info: {
    iconWrap: "bg-info/15 border-info/30 text-info",
    glow: "from-info/[0.07] to-transparent",
  },
  warning: {
    iconWrap: "bg-warning/15 border-warning/30 text-warning",
    glow: "from-warning/[0.07] to-transparent",
  },
  danger: {
    iconWrap: "bg-danger/15 border-danger/30 text-danger",
    glow: "from-danger/[0.07] to-transparent",
  },
};

function StatIcon({ name }: { name: KpiStat["iconName"] }) {
  switch (name) {
    case "wallet":
      return <Wallet className="h-[18px] w-[18px]" />;
    case "clock":
      return <Clock className="h-[18px] w-[18px]" />;
    case "package":
      return <Package className="h-[18px] w-[18px]" />;
    case "alert":
      return <AlertTriangle className="h-[18px] w-[18px]" />;
  }
}

export function StatCard({ stat }: StatCardProps) {
  const { locale, t } = useAppPreferences();
  const tone = TONE_MAP[stat.tone];
  const isDeltaUp = stat.delta >= 0;
  const isGoodTrend = stat.positiveIsGood ? isDeltaUp : !isDeltaUp;

  const localized = t.kpi[stat.id as keyof typeof t.kpi];
  const label = stat.useDynamicText ? stat.label : localized?.label ?? stat.label;
  const comparison = stat.useDynamicText
    ? stat.comparisonLabel
    : localized?.comparison ?? stat.comparisonLabel;

  const hasFcfa = stat.value.endsWith(" FCFA");
  const numericPart = hasFcfa
    ? stat.value.slice(0, -" FCFA".length)
    : stat.value;

  return (
    <article className="azee-card azee-card-hover relative flex flex-col justify-between overflow-hidden p-4 sm:p-[18px]">
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b",
          tone.glow
        )}
      />

      <div className="relative z-10 flex flex-col">
        {/* Top Row: Icon Badge + Delta Pill */}
        <div className="flex items-center justify-between gap-2">
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border",
              tone.iconWrap
            )}
          >
            <StatIcon name={stat.iconName} />
          </div>

          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold tabular-nums whitespace-nowrap",
              isGoodTrend
                ? "border-primary/25 bg-primary/10 text-primary"
                : "border-danger/25 bg-danger/10 text-danger"
            )}
          >
            {isDeltaUp ? (
              <TrendingUp className="h-3 w-3 shrink-0" />
            ) : (
              <TrendingDown className="h-3 w-3 shrink-0" />
            )}
            {formatPercentDelta(stat.delta, locale)}
          </span>
        </div>

        {/* Label */}
        <p className="mt-3.5 truncate text-[12.5px] font-medium text-muted-foreground">
          {label}
        </p>

        {/* Single-line Amount Display */}
        <div className="mt-1 flex items-baseline gap-1.5 whitespace-nowrap overflow-hidden">
          <span className="text-[17px] font-bold tracking-tight text-foreground tabular-nums sm:text-[18px] xl:text-[16px] 2xl:text-[18.5px]">
            {numericPart}
          </span>
          {hasFcfa && (
            <span className="text-[11px] font-semibold tracking-wide text-muted-foreground">
              FCFA
            </span>
          )}
        </div>

        {/* Comparison Footer */}
        <p className="mt-2 truncate text-[11px] text-muted-foreground/85">
          {comparison}
        </p>
      </div>
    </article>
  );
}

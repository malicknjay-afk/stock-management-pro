"use client";

import React from "react";
import type { LotStatus, StockStatus } from "@/types/stock";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

const STOCK_STATUS_STYLES: Record<
  StockStatus,
  { badgeClass: string; dotClass: string }
> = {
  disponible: {
    badgeClass:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    dotClass: "bg-emerald-500 dark:bg-emerald-400",
  },
  stock_faible: {
    badgeClass:
      "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30",
    dotClass: "bg-orange-500 dark:bg-orange-400",
  },
  rupture: {
    badgeClass:
      "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
    dotClass: "bg-red-500 dark:bg-red-400",
  },
};

export function StockStatusBadge({
  status,
  compact = false,
}: {
  status: StockStatus;
  compact?: boolean;
}) {
  const { t } = useAppPreferences();
  const style = STOCK_STATUS_STYLES[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap",
        compact ? "px-2 py-0.5 text-[10.5px]" : "px-2.5 py-1 text-[11.5px]",
        style.badgeClass
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", style.dotClass)} />
      {t.stocksModule.statusLabels[status]}
    </span>
  );
}

const LOT_STATUS_STYLES: Record<
  LotStatus,
  { badgeClass: string; dotClass: string }
> = {
  actif: {
    badgeClass:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    dotClass: "bg-emerald-500 dark:bg-emerald-400",
  },
  proche_expiration: {
    badgeClass:
      "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30",
    dotClass: "bg-orange-500 dark:bg-orange-400",
  },
  expire: {
    badgeClass:
      "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
    dotClass: "bg-red-500 dark:bg-red-400",
  },
  epuise: {
    badgeClass:
      "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/25",
    dotClass: "bg-slate-500 dark:bg-slate-400",
  },
};

export function LotStatusBadge({
  status,
  compact = false,
}: {
  status: LotStatus;
  compact?: boolean;
}) {
  const { t } = useAppPreferences();
  const style = LOT_STATUS_STYLES[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap",
        compact ? "px-2 py-0.5 text-[10.5px]" : "px-2.5 py-1 text-[11.5px]",
        style.badgeClass
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", style.dotClass)} />
      {t.stocksModule.lotsView.statusLabels[status]}
    </span>
  );
}

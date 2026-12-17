"use client";

import React from "react";
import type { InventorySessionStatus } from "@/types/inventory";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

const STATUS_STYLES: Record<
  InventorySessionStatus,
  { badgeClass: string; dotClass: string }
> = {
  planifie: {
    badgeClass:
      "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/25",
    dotClass: "bg-slate-500 dark:bg-slate-400",
  },
  en_cours: {
    badgeClass:
      "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
    dotClass: "bg-blue-500 dark:bg-blue-400",
  },
  a_valider: {
    badgeClass:
      "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30",
    dotClass: "bg-orange-500 dark:bg-orange-400",
  },
  cloture: {
    badgeClass:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    dotClass: "bg-emerald-500 dark:bg-emerald-400",
  },
};

export function InventoryStatusBadge({
  status,
  compact = false,
}: {
  status: InventorySessionStatus;
  compact?: boolean;
}) {
  const { t } = useAppPreferences();
  const style = STATUS_STYLES[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap",
        compact ? "px-2 py-0.5 text-[10.5px]" : "px-2.5 py-1 text-[11.5px]",
        style.badgeClass
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", style.dotClass)} />
      {t.inventoriesModule.statusLabels[status]}
    </span>
  );
}

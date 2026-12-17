"use client";

import React from "react";
import {
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  SlidersHorizontal,
} from "lucide-react";
import type { StockMovementType } from "@/types/stock";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

const TYPE_STYLES: Record<StockMovementType, string> = {
  entree:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  sortie:
    "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
  transfert:
    "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
  ajustement:
    "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30",
};

export function MovementTypeBadge({
  type,
  compact = false,
}: {
  type: StockMovementType;
  compact?: boolean;
}) {
  const { t } = useAppPreferences();

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap",
        compact ? "px-2 py-0.5 text-[10.5px]" : "px-2.5 py-1 text-[11.5px]",
        TYPE_STYLES[type]
      )}
    >
      {type === "entree" && <ArrowUpRight className="h-3 w-3 shrink-0" />}
      {type === "sortie" && <ArrowDownRight className="h-3 w-3 shrink-0" />}
      {type === "transfert" && <ArrowLeftRight className="h-3 w-3 shrink-0" />}
      {type === "ajustement" && (
        <SlidersHorizontal className="h-3 w-3 shrink-0" />
      )}
      {t.movementsModule.typeLabels[type]}
    </span>
  );
}

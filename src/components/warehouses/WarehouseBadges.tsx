"use client";

import React from "react";
import type {
  WarehouseOperationalStatus,
  WarehouseZoneType,
} from "@/types/warehouse";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

const STATUS_STYLES: Record<
  WarehouseOperationalStatus,
  { badgeClass: string; dotClass: string }
> = {
  operationnel: {
    badgeClass:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    dotClass: "bg-emerald-500 dark:bg-emerald-400",
  },
  maintenance: {
    badgeClass:
      "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30",
    dotClass: "bg-orange-500 dark:bg-orange-400",
  },
  ferme: {
    badgeClass:
      "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
    dotClass: "bg-red-500 dark:bg-red-400",
  },
};

export function WarehouseStatusBadge({
  status,
  compact = false,
}: {
  status: WarehouseOperationalStatus;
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
      {t.warehousesModule.statusLabels[status]}
    </span>
  );
}

const ZONE_TYPE_STYLES: Record<WarehouseZoneType, string> = {
  stockage:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  reception:
    "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
  transit:
    "bg-violet/15 text-purple-700 dark:text-purple-300 border-purple-500/30",
  quarantaine:
    "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30",
  endommage:
    "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
};

export function ZoneTypeBadge({ type }: { type: WarehouseZoneType }) {
  const { t } = useAppPreferences();

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap",
        ZONE_TYPE_STYLES[type]
      )}
    >
      {t.warehousesModule.zoneTypes[type]}
    </span>
  );
}

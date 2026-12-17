"use client";

import React from "react";
import type {
  DeliveryStatus,
  DriverAvailability,
  ReturnStatus,
  RouteStatus,
} from "@/types/logistics";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

const DELIVERY_STYLES: Record<DeliveryStatus, string> = {
  planifiee:
    "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/25",
  en_preparation:
    "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
  prete: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border-cyan-500/30",
  en_cours:
    "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30",
  livree:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  livree_partiellement:
    "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  echec: "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
  reprogrammee:
    "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30",
};

export function DeliveryStatusBadge({
  status,
  compact = false,
}: {
  status: DeliveryStatus;
  compact?: boolean;
}) {
  const { t } = useAppPreferences();
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border font-medium whitespace-nowrap",
        compact ? "px-2 py-0.5 text-[10.5px]" : "px-2.5 py-1 text-[11.5px]",
        DELIVERY_STYLES[status]
      )}
    >
      {t.logisticsModule.deliveriesView.statusLabels[status]}
    </span>
  );
}

const ROUTE_STYLES: Record<RouteStatus, string> = {
  planifiee:
    "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/25",
  en_cours:
    "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
  terminee:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
};

export function RouteStatusBadge({ status }: { status: RouteStatus }) {
  const { t } = useAppPreferences();
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap",
        ROUTE_STYLES[status]
      )}
    >
      {t.logisticsModule.routesView.statusLabels[status]}
    </span>
  );
}

const DRIVER_STYLES: Record<DriverAvailability, string> = {
  en_tournee:
    "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
  disponible:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  hors_service:
    "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/25",
};

export function DriverStatusBadge({ status }: { status: DriverAvailability }) {
  const { t } = useAppPreferences();
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
        DRIVER_STYLES[status]
      )}
    >
      {t.logisticsModule.driversView.statusLabels[status]}
    </span>
  );
}

const RETURN_STYLES: Record<ReturnStatus, string> = {
  en_attente:
    "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30",
  inspecte:
    "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
  remis_en_stock:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  rebut: "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
};

export function ReturnStatusBadge({
  status,
  compact = false,
}: {
  status: ReturnStatus;
  compact?: boolean;
}) {
  const { t } = useAppPreferences();
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border font-medium whitespace-nowrap",
        compact ? "px-2 py-0.5 text-[10.5px]" : "px-2.5 py-1 text-[11.5px]",
        RETURN_STYLES[status]
      )}
    >
      {t.logisticsModule.returnsView.statusLabels[status]}
    </span>
  );
}

"use client";

import React from "react";
import type {
  PurchaseOrderStatus,
  ReceiptInspectionStatus,
} from "@/types/procurement";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

const ORDER_STATUS_STYLES: Record<
  PurchaseOrderStatus,
  { badgeClass: string; dotClass: string }
> = {
  brouillon: {
    badgeClass:
      "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/25",
    dotClass: "bg-slate-500 dark:bg-slate-400",
  },
  envoyee: {
    badgeClass:
      "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
    dotClass: "bg-blue-500 dark:bg-blue-400",
  },
  partielle: {
    badgeClass:
      "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30",
    dotClass: "bg-orange-500 dark:bg-orange-400",
  },
  recue: {
    badgeClass:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    dotClass: "bg-emerald-500 dark:bg-emerald-400",
  },
  annulee: {
    badgeClass:
      "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
    dotClass: "bg-red-500 dark:bg-red-400",
  },
};

export function PurchaseStatusBadge({
  status,
  compact = false,
}: {
  status: PurchaseOrderStatus;
  compact?: boolean;
}) {
  const { t } = useAppPreferences();
  const style = ORDER_STATUS_STYLES[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap",
        compact ? "px-2 py-0.5 text-[10.5px]" : "px-2.5 py-1 text-[11.5px]",
        style.badgeClass
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", style.dotClass)} />
      {t.procurementModule.ordersView.statusLabels[status]}
    </span>
  );
}

const RECEIPT_STATUS_STYLES: Record<
  ReceiptInspectionStatus,
  { badgeClass: string; dotClass: string }
> = {
  en_attente_controle: {
    badgeClass:
      "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30",
    dotClass: "bg-orange-500 dark:bg-orange-400",
  },
  conforme: {
    badgeClass:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    dotClass: "bg-emerald-500 dark:bg-emerald-400",
  },
  ecart: {
    badgeClass:
      "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
    dotClass: "bg-red-500 dark:bg-red-400",
  },
};

export function ReceiptStatusBadge({
  status,
  compact = false,
}: {
  status: ReceiptInspectionStatus;
  compact?: boolean;
}) {
  const { t } = useAppPreferences();
  const style = RECEIPT_STATUS_STYLES[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap",
        compact ? "px-2 py-0.5 text-[10.5px]" : "px-2.5 py-1 text-[11.5px]",
        style.badgeClass
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", style.dotClass)} />
      {t.procurementModule.receiptsView.statusLabels[status]}
    </span>
  );
}

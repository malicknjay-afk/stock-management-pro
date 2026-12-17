"use client";

import React from "react";
import type { InvoiceStatus } from "@/types/dashboard";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

interface InvoiceStatusBadgeProps {
  status: InvoiceStatus;
  compact?: boolean;
}

const STATUS_STYLES: Record<
  InvoiceStatus,
  { badgeClass: string; dotClass: string }
> = {
  payee: {
    badgeClass:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    dotClass:
      "bg-emerald-500 dark:bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]",
  },
  envoyee: {
    badgeClass:
      "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30",
    dotClass:
      "bg-orange-500 dark:bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.7)]",
  },
  brouillon: {
    badgeClass:
      "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/25",
    dotClass: "bg-slate-500 dark:bg-slate-400",
  },
  en_retard: {
    badgeClass:
      "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
    dotClass:
      "bg-red-500 dark:bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.7)]",
  },
};

export function InvoiceStatusBadge({
  status,
  compact = false,
}: InvoiceStatusBadgeProps) {
  const { t } = useAppPreferences();
  const cfg = STATUS_STYLES[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap",
        compact ? "px-2 py-0.5 text-[10.5px]" : "px-2.5 py-1 text-[11.5px]",
        cfg.badgeClass
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", cfg.dotClass)} />
      {t.invoices.statusLabels[status]}
    </span>
  );
}

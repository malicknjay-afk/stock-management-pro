"use client";

import React from "react";
import type {
  CustomerOrderStatus,
  PaymentMethod,
  PaymentStatus,
} from "@/types/sales";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

const METHOD_STYLES: Record<PaymentMethod, string> = {
  wave: "bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30",
  orange_money:
    "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30",
  especes_cod:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  virement:
    "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
  cheque:
    "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30",
};

export function PaymentMethodBadge({ method }: { method: PaymentMethod }) {
  const { t } = useAppPreferences();
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap",
        METHOD_STYLES[method]
      )}
    >
      {t.salesModule.paymentsView.methodLabels[method]}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const { t } = useAppPreferences();
  const isCleared = status === "valide";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
        isCleared
          ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
          : "border-orange-500/30 bg-orange-500/15 text-orange-700 dark:text-orange-400"
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          isCleared
            ? "bg-emerald-500 dark:bg-emerald-400"
            : "bg-orange-500 dark:bg-orange-400"
        )}
      />
      {t.salesModule.paymentsView.statusLabels[status]}
    </span>
  );
}

const ORDER_STATUS_STYLES: Record<
  CustomerOrderStatus,
  { badgeClass: string; dotClass: string }
> = {
  en_attente: {
    badgeClass:
      "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/25",
    dotClass: "bg-slate-500 dark:bg-slate-400",
  },
  confirmee: {
    badgeClass:
      "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
    dotClass: "bg-blue-500 dark:bg-blue-400",
  },
  en_preparation: {
    badgeClass:
      "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30",
    dotClass: "bg-orange-500 dark:bg-orange-400",
  },
  expediee: {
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

export function CustomerOrderStatusBadge({
  status,
  compact = false,
}: {
  status: CustomerOrderStatus;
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
      {t.salesModule.ordersView.statusLabels[status]}
    </span>
  );
}

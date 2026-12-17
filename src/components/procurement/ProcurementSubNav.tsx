"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingCart, ClipboardCheck, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

interface ProcurementSubNavProps {
  actionLabel?: string;
  onAction?: () => void;
  pendingQcCount?: number;
}

export function ProcurementSubNav({
  actionLabel,
  onAction,
  pendingQcCount = 0,
}: ProcurementSubNavProps) {
  const pathname = usePathname();
  const { t } = useAppPreferences();

  const tabs = [
    {
      href: "/achats/commandes",
      label: t.procurementModule.tabs.orders,
      icon: ShoppingCart,
      active:
        pathname === "/achats" || pathname.startsWith("/achats/commandes"),
      badge: undefined,
    },
    {
      href: "/achats/receptions",
      label: t.procurementModule.tabs.receipts,
      icon: ClipboardCheck,
      active: pathname.startsWith("/achats/receptions"),
      badge: pendingQcCount > 0 ? String(pendingQcCount) : undefined,
    },
  ];

  return (
    <section className="azee-card p-5 sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
            {t.procurementModule.kicker}
          </p>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {t.procurementModule.title}
          </h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {t.procurementModule.subtitle}
          </p>
        </div>

        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-glow transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            {actionLabel}
          </button>
        )}
      </div>

      {/* Sub-navigation Tabs */}
      <div className="no-scrollbar mt-5 flex items-center gap-2 overflow-x-auto border-t border-border-subtle pt-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all",
                tab.active
                  ? "border-primary/30 bg-primary/15 text-primary shadow-sm"
                  : "border-border bg-surface-sunken text-muted-foreground hover:bg-surface-raised hover:text-foreground"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="inline-flex h-4 min-w-[18px] items-center justify-center rounded-full bg-warning/20 px-1.5 text-[10px] font-bold text-warning">
                  {tab.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}

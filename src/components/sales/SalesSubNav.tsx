"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Receipt, Wallet, ClipboardList, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

interface SalesSubNavProps {
  actionLabel?: string;
  onAction?: () => void;
}

export function SalesSubNav({ actionLabel, onAction }: SalesSubNavProps) {
  const pathname = usePathname();
  const { t } = useAppPreferences();

  const tabs = [
    {
      href: "/ventes/factures",
      label: t.salesModule.tabs.invoices,
      icon: Receipt,
      active:
        pathname === "/ventes" || pathname.startsWith("/ventes/factures"),
    },
    {
      href: "/ventes/paiements",
      label: t.salesModule.tabs.payments,
      icon: Wallet,
      active: pathname.startsWith("/ventes/paiements"),
    },
    {
      href: "/commandes",
      label: t.salesModule.tabs.orders,
      icon: ClipboardList,
      active: pathname === "/commandes",
    },
  ];

  return (
    <section className="azee-card p-5 sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
            {t.salesModule.kicker}
          </p>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {t.salesModule.title}
          </h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {t.salesModule.subtitle}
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
            </Link>
          );
        })}
      </div>
    </section>
  );
}

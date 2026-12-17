"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, Tags, Layers, Plus, FileSpreadsheet } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

interface StocksSubNavProps {
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

export function StocksSubNav({
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
}: StocksSubNavProps) {
  const pathname = usePathname();
  const { t } = useAppPreferences();

  const tabs = [
    {
      href: "/stocks/articles",
      label: t.stocksModule.tabs.articles,
      icon: Box,
      active: pathname === "/stocks" || pathname.startsWith("/stocks/articles"),
    },
    {
      href: "/stocks/categories",
      label: t.stocksModule.tabs.categories,
      icon: Tags,
      active: pathname.startsWith("/stocks/categories"),
    },
    {
      href: "/stocks/lots",
      label: t.stocksModule.tabs.lots,
      icon: Layers,
      active: pathname.startsWith("/stocks/lots"),
    },
  ];

  return (
    <section className="azee-card p-5 sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
            {t.stocksModule.kicker}
          </p>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {t.stocksModule.title}
          </h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {t.stocksModule.subtitle}
          </p>
        </div>

        {(secondaryActionLabel || actionLabel) && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {secondaryActionLabel && onSecondaryAction && (
              <button
                type="button"
                onClick={onSecondaryAction}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface-sunken px-3.5 py-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface-raised"
              >
                <FileSpreadsheet className="h-4 w-4 text-primary" />
                {secondaryActionLabel}
              </button>
            )}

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
              {tab.label}
            </Link>
          );
        })}
      </div>
    </section>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Receipt, Plus, Box, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

interface MobileBottomNavProps {
  onOpenMore: () => void;
  onQuickAction?: () => void;
}

export function MobileBottomNav({
  onOpenMore,
  onQuickAction,
}: MobileBottomNavProps) {
  const pathname = usePathname();
  const { t } = useAppPreferences();
  const isHome = pathname === "/" || pathname === "/dashboard";

  return (
    <nav
      aria-label={t.nav.mobileMenu}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-sidebar/95 backdrop-blur-xl transition-colors duration-200 lg:hidden pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto flex h-16 max-w-md items-center justify-around px-2">
        <Link
          href="/dashboard"
          className={cn(
            "flex min-w-[56px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[10.5px] font-medium transition-colors",
            isHome
              ? "text-primary"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <LayoutGrid className="h-5 w-5" />
          <span>{t.nav.mobileHome}</span>
        </Link>

        <Link
          href="/ventes/factures"
          className={cn(
            "flex min-w-[56px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[10.5px] font-medium transition-colors",
            pathname.startsWith("/ventes")
              ? "text-primary"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Receipt className="h-5 w-5" />
          <span>{t.nav.mobileInvoices}</span>
        </Link>

        {/* Center Emerald Quick Action Button */}
        <button
          type="button"
          onClick={onQuickAction}
          aria-label={t.nav.mobileQuickCreate}
          className="flex h-12 w-12 -translate-y-3 items-center justify-center rounded-2xl bg-primary text-primary-foreground ring-4 ring-background shadow-[0_6px_22px_rgba(34,197,94,0.45)] transition-transform active:scale-95"
        >
          <Plus className="h-5 w-5 stroke-[2.5]" />
        </button>

        <Link
          href="/stocks/articles"
          className={cn(
            "flex min-w-[56px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[10.5px] font-medium transition-colors",
            pathname.startsWith("/stocks")
              ? "text-primary"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Box className="h-5 w-5" />
          <span>{t.nav.mobileStocks}</span>
        </Link>

        <button
          type="button"
          onClick={onOpenMore}
          className="flex min-w-[56px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[10.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <Menu className="h-5 w-5" />
          <span>{t.nav.mobileMenu}</span>
        </button>
      </div>
    </nav>
  );
}

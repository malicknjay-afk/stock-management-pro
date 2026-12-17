"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useAuthSession } from "@/providers/AuthSessionProvider";

interface AppShellProps {
  children: React.ReactNode;
  onSelectInvoiceId?: (id: string) => void;
  onQuickCreateInvoice?: () => void;
}

export function AppShell({
  children,
  onSelectInvoiceId,
  onQuickCreateInvoice,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useAppPreferences();
  const { hydrated, isAuthenticated } = useAuthSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace("/connexion");
    }
  }, [hydrated, isAuthenticated, router]);

  if (hydrated && !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4 text-sm font-medium text-muted-foreground">
        {t.authModule.redirecting}
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground transition-colors duration-200">
      {/* Subtle bottom-right emerald wave accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-0 z-0 h-64 w-64 rounded-full bg-primary/[0.06] blur-3xl"
      />

      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="relative z-10 flex min-h-screen flex-col lg:pl-[244px] xl:pl-[252px]">
        <Topbar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSelectInvoiceId={onSelectInvoiceId}
        />

        <main className="flex-1 px-3.5 py-4 pb-24 sm:px-6 lg:px-6 lg:py-6 lg:pb-8">
          <div
            key={pathname}
            className="azee-page-transition mx-auto max-w-[1440px]"
          >
            {children}
          </div>
        </main>
      </div>

      <MobileBottomNav
        onOpenMore={() => setMobileMenuOpen(true)}
        onQuickAction={onQuickCreateInvoice}
      />
    </div>
  );
}

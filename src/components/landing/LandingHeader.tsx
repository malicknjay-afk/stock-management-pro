"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Languages,
  LayoutDashboard,
  Menu,
  Moon,
  Sun,
  X,
} from "lucide-react";
import { AzeeLogo } from "@/components/layout/AzeeLogo";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useAuthSession } from "@/providers/AuthSessionProvider";

interface LandingHeaderProps {
  onHomePage?: boolean;
}

export function LandingHeader({ onHomePage = true }: LandingHeaderProps) {
  const { locale, setLocale, theme, toggleTheme, t } = useAppPreferences();
  const { isAuthenticated } = useAuthSession();
  const lh = t.landing.header;

  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState<string>("");

  const navLinks = [
    {
      id: "fonctionnalites",
      href: onHomePage ? "#fonctionnalites" : "/#fonctionnalites",
      label: lh.features,
    },
    {
      id: "en-action",
      href: onHomePage ? "#en-action" : "/#en-action",
      label: lh.showcase,
    },
    {
      id: "benefices",
      href: onHomePage ? "#benefices" : "/#benefices",
      label: lh.benefits,
    },
    {
      id: "contact",
      href: onHomePage ? "#contact" : "/#contact",
      label: lh.contact,
    },
  ];

  useEffect(() => {
    if (!onHomePage) return;

    const handleScroll = () => {
      const ids = ["fonctionnalites", "en-action", "benefices", "contact"];
      let current = "";
      for (const id of ids) {
        const section = document.getElementById(id);
        if (!section) continue;
        const rect = section.getBoundingClientRect();
        if (rect.top <= 140) {
          current = id;
        }
      }
      setActiveHash(current);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [onHomePage]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-xl transition-colors duration-200">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="min-w-0 shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <AzeeLogo />
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Navigation principale"
          className="hidden items-center gap-1 lg:flex"
        >
          {navLinks.map((item) => {
            const isActive = activeHash === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "rounded-xl px-3.5 py-2 text-[13px] font-medium transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-hover-overlay hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* FR / EN switch */}
          <div
            role="group"
            aria-label={t.topbar.languageSwitch}
            className="inline-flex h-9 items-center rounded-xl border border-border bg-surface p-0.5 text-[11px] font-semibold"
          >
            <Languages className="ml-1.5 mr-1 hidden h-3.5 w-3.5 text-muted-foreground sm:block" />
            <button
              type="button"
              onClick={() => setLocale("fr")}
              className={cn(
                "rounded-lg px-2 py-1 transition-colors",
                locale === "fr"
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              FR
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={cn(
                "rounded-lg px-2 py-1 transition-colors",
                locale === "en"
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              EN
            </button>
          </div>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? t.topbar.switchToLight : t.topbar.switchToDark
            }
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground transition-colors hover:bg-surface-raised hover:text-foreground"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-warning" />
            ) : (
              <Moon className="h-4 w-4 text-info" />
            )}
          </button>

          {/* Desktop Auth CTAs */}
          <div className="hidden items-center gap-2 sm:flex">
            <Link
              href="/connexion"
              className="inline-flex h-9 items-center rounded-xl border border-border bg-surface px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-surface-raised"
            >
              {lh.signIn}
            </Link>

            <Link
              href={isAuthenticated ? "/dashboard" : "/connexion"}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-4 text-[13px] font-semibold text-primary-foreground shadow-glow transition-opacity hover:opacity-90"
            >
              {isAuthenticated ? (
                <>
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>{lh.goToDashboard}</span>
                </>
              ) : (
                <>
                  <span>{lh.getStarted}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </Link>
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? lh.closeMenu : lh.openMenu}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors hover:bg-surface-raised lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-border bg-background/95 px-4 py-4 backdrop-blur-xl lg:hidden">
          <nav
            aria-label="Navigation mobile"
            className="flex flex-col space-y-1"
          >
            {navLinks.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-hover-overlay"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-border pt-4 sm:hidden">
            <Link
              href="/connexion"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center justify-center rounded-xl border border-border bg-surface px-4 text-sm font-medium text-foreground"
            >
              {lh.signIn}
            </Link>
            <Link
              href={isAuthenticated ? "/dashboard" : "/connexion"}
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-glow"
            >
              <span>{isAuthenticated ? lh.goToDashboard : lh.getStarted}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

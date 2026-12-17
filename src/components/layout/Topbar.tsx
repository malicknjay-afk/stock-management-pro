"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Bell,
  HelpCircle,
  ChevronDown,
  Menu,
  AlertTriangle,
  Clock,
  FileText,
  Box,
  LogOut,
  User,
  Building2,
  Sun,
  Moon,
  Languages,
} from "lucide-react";
import { formatDateFR, formatFCFA } from "@/lib/format";
import { cn } from "@/lib/utils";
import { InvoiceStatusBadge } from "@/components/dashboard/InvoiceStatusBadge";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useAuthSession } from "@/providers/AuthSessionProvider";
import { useProcurementStore } from "@/providers/ProcurementStoreProvider";
import { useSalesStore } from "@/providers/SalesStoreProvider";
import { useStockStore } from "@/providers/StockStoreProvider";

interface TopbarProps {
  onOpenMobileMenu: () => void;
  onSelectInvoiceId?: (id: string) => void;
}

export function Topbar({ onOpenMobileMenu, onSelectInvoiceId }: TopbarProps) {
  const router = useRouter();
  const { locale, setLocale, theme, toggleTheme, t } = useAppPreferences();
  const { user, orgSettings, signOut } = useAuthSession();
  const { invoices } = useSalesStore();
  const { articles } = useStockStore();
  const { receipts } = useProcurementStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      }
      if (e.key === "Escape") {
        setSearchFocused(false);
        setNotifOpen(false);
        setUserMenuOpen(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Click outside to close popovers
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const trimmed = searchQuery.trim().toLowerCase();
  const matchedInvoices = trimmed
    ? invoices.filter(
        (inv) =>
          inv.numero.toLowerCase().includes(trimmed) ||
          inv.client.toLowerCase().includes(trimmed) ||
          inv.ville.toLowerCase().includes(trimmed)
      ).slice(0, 4)
    : [];

  const matchedProducts = trimmed
    ? articles
        .filter(
          (a) =>
            a.designation.toLowerCase().includes(trimmed) ||
            a.reference.toLowerCase().includes(trimmed) ||
            (a.numeroLot?.toLowerCase().includes(trimmed) ?? false)
        )
        .slice(0, 3)
    : [];

  const liveAlerts = [
    ...invoices
      .filter((inv) => inv.statut === "en_retard")
      .map((inv) => ({
        id: `inv-${inv.id}`,
        severity: "danger" as const,
        title:
          locale === "en"
            ? `Overdue invoice — ${inv.client}`
            : `Facture en retard — ${inv.client}`,
        subtitle: `${inv.numero} · ${formatFCFA(
          Math.max(0, inv.montantTTC - inv.montantPaye)
        )}`,
        time: formatDateFR(inv.dateEcheance),
      })),
    ...receipts
      .filter((bl) => bl.statutControle === "en_attente_controle")
      .map((bl) => ({
        id: `bl-${bl.id}`,
        severity: "warning" as const,
        title:
          locale === "en"
            ? "Receipt awaiting inspection"
            : "Réception en attente de contrôle",
        subtitle: `${bl.numero} · ${bl.fournisseur}`,
        time: formatDateFR(bl.dateReception),
      })),
    ...articles
      .filter((art) => art.quantiteDisponible <= art.seuilAlerte)
      .map((art) => ({
        id: `art-${art.id}`,
        severity: (art.quantiteDisponible === 0 ? "danger" : "warning") as
          | "danger"
          | "warning",
        title:
          art.quantiteDisponible === 0
            ? locale === "en"
              ? `Out of stock — ${art.designation}`
              : `Rupture — ${art.designation}`
            : locale === "en"
            ? `Low stock — ${art.designation}`
            : `Stock faible — ${art.designation}`,
        subtitle: `${art.reference} · ${art.quantiteDisponible} ${art.unite}`,
        time: formatDateFR(art.dateMiseAJour),
      })),
  ].slice(0, 5);

  const showSearchDropdown = searchFocused && trimmed.length > 0;

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-2.5 border-b border-border bg-background/90 px-3.5 backdrop-blur-xl transition-colors duration-200 sm:gap-3 sm:px-6 lg:px-6">
      {/* Left: Hamburger (mobile) + Search */}
      <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label={t.nav.openMenu}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors hover:bg-surface-raised lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Global Search */}
        <div
          ref={searchContainerRef}
          className="relative min-w-0 w-full max-w-[420px]"
        >
          <div
            className={cn(
              "flex h-10 items-center gap-2 rounded-xl border bg-surface-sunken px-3 transition-all sm:gap-2.5 sm:px-3.5",
              searchFocused
                ? "border-primary/50 ring-2 ring-primary/15"
                : "border-border hover:border-border-strong"
            )}
          >
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              placeholder={t.topbar.searchPlaceholder}
              aria-label={t.topbar.searchLabel}
              className="min-w-0 w-full bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground/80 focus:outline-none"
            />
            <kbd className="hidden shrink-0 items-center gap-0.5 rounded-md border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline-flex">
              Ctrl K
            </kbd>
          </div>

          {/* Search Quick Results Popover */}
          {showSearchDropdown && (
            <div className="absolute left-0 right-0 top-12 z-40 overflow-hidden rounded-2xl border border-border-strong bg-surface p-2 shadow-2xl">
              {matchedInvoices.length === 0 && matchedProducts.length === 0 ? (
                <div className="px-3 py-5 text-center text-xs text-muted-foreground">
                  {t.topbar.noResults} « {searchQuery} »
                </div>
              ) : (
                <div className="space-y-2">
                  {matchedInvoices.length > 0 && (
                    <div>
                      <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary">
                        {t.topbar.groupInvoices}
                      </p>
                      {matchedInvoices.map((inv) => (
                        <button
                          key={inv.id}
                          type="button"
                          onClick={() => {
                            onSelectInvoiceId?.(inv.id);
                            setSearchFocused(false);
                          }}
                          className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-surface-raised"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText className="h-4 w-4 shrink-0 text-info" />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-foreground">
                                {inv.numero} · {inv.client}
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                {inv.ville}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-xs font-semibold tabular-nums text-foreground">
                              {formatFCFA(inv.montantTTC)}
                            </span>
                            <InvoiceStatusBadge status={inv.statut} compact />
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {matchedProducts.length > 0 && (
                    <div>
                      <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary">
                        {t.topbar.groupItems}
                      </p>
                      {matchedProducts.map((prod) => (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            router.push("/stocks/articles");
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left hover:bg-surface-raised"
                        >
                          <div className="flex items-center gap-2.5">
                            <Box className="h-4 w-4 text-primary" />
                            <div>
                              <p className="text-xs font-medium text-foreground">
                                {prod.designation}
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                {t.topbar.refPrefix} {prod.reference}
                              </p>
                            </div>
                          </div>
                          <span className="text-[11px] tabular-nums text-muted-foreground">
                            {prod.quantiteDisponible} {prod.unite}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Language Selector, Theme Toggle, Bell, Help, User Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2.5">
        {/* Language Selector FR | EN */}
        <div
          role="group"
          aria-label={t.topbar.languageSwitch}
          className="inline-flex h-9 items-center rounded-xl border border-border bg-surface p-0.5 text-[11px] font-semibold"
        >
          <Languages className="ml-1.5 mr-1 hidden h-3.5 w-3.5 text-muted-foreground sm:block" />
          <button
            type="button"
            onClick={() => setLocale("fr")}
            aria-pressed={locale === "fr"}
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
            aria-pressed={locale === "en"}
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

        {/* Theme Switcher Light / Dark */}
        <button
          type="button"
          onClick={toggleTheme}
          title={
            theme === "dark" ? t.topbar.switchToLight : t.topbar.switchToDark
          }
          aria-label={
            theme === "dark" ? t.topbar.switchToLight : t.topbar.switchToDark
          }
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground transition-colors hover:bg-surface-raised hover:text-foreground"
        >
          {theme === "dark" ? (
            <Sun className="h-[17px] w-[17px] text-amber-400" />
          ) : (
            <Moon className="h-[17px] w-[17px] text-slate-700" />
          )}
        </button>

        {/* Notifications Bell */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setUserMenuOpen(false);
            }}
            aria-label={t.topbar.notificationsTitle}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground transition-colors hover:bg-surface-raised hover:text-foreground"
          >
            <Bell className="h-[18px] w-[18px]" />
            {liveAlerts.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white shadow-sm">
                {liveAlerts.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="fixed right-3 left-3 top-[70px] z-40 overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-2xl sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:w-[350px]">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <span className="text-xs font-semibold text-foreground">
                  {t.topbar.notificationsTitle}
                </span>
                <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                  {liveAlerts.length} {t.topbar.newBadgeSuffix}
                </span>
              </div>
              <div className="divide-y divide-border-subtle">
                {liveAlerts.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-muted-foreground">
                    {locale === "en"
                      ? "No notifications."
                      : "Aucune notification récente."}
                  </div>
                ) : (
                  liveAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-surface-raised"
                    >
                      <div
                        className={cn(
                          "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                          alert.severity === "danger" &&
                            "bg-danger/15 text-danger",
                          alert.severity === "warning" &&
                            "bg-warning/15 text-warning"
                        )}
                      >
                        {alert.severity === "danger" && (
                          <AlertTriangle className="h-3.5 w-3.5" />
                        )}
                        {alert.severity === "warning" && (
                          <Clock className="h-3.5 w-3.5" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-foreground">
                          {alert.title}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                          {alert.subtitle}
                        </p>
                      </div>
                      <span className="shrink-0 text-[10px] text-muted-foreground">
                        {alert.time}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Help Button */}
        <button
          type="button"
          title={t.topbar.helpLabel}
          aria-label={t.topbar.helpLabel}
          className="hidden h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground transition-colors hover:bg-surface-raised hover:text-foreground sm:flex"
        >
          <HelpCircle className="h-[18px] w-[18px]" />
        </button>

        {/* Divider */}
        <div className="hidden h-6 w-px bg-border sm:block" />

        {/* User Profile Dropdown */}
        <div ref={userMenuRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setUserMenuOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 rounded-xl px-1.5 py-1 transition-colors hover:bg-hover-overlay"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-strong bg-surface-raised text-xs font-bold text-foreground">
              {user.initials}
            </div>
            <div className="hidden text-left md:block">
              <p className="text-[13px] font-semibold leading-tight text-foreground">
                {user.fullName}
              </p>
              <p className="text-[11px] leading-tight text-muted-foreground">
                {user.role === "Administrateur" ? t.common.userRole : user.role}
              </p>
            </div>
            <ChevronDown className="hidden h-4 w-4 text-muted-foreground md:block" />
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 top-12 z-40 w-56 overflow-hidden rounded-2xl border border-border-strong bg-surface p-1.5 shadow-2xl">
              <div className="border-b border-border px-3 py-2">
                <p className="text-xs font-semibold text-foreground">
                  {user.fullName}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {orgSettings.companyName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen(false);
                  router.push("/profil");
                }}
                className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-muted-foreground hover:bg-surface-raised hover:text-foreground"
              >
                <User className="h-3.5 w-3.5" />
                {t.topbar.myProfile}
              </button>
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen(false);
                  router.push("/parametres");
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-muted-foreground hover:bg-surface-raised hover:text-foreground"
              >
                <Building2 className="h-3.5 w-3.5" />
                {t.topbar.orgSettings}
              </button>
              <div className="my-1 border-t border-border" />
              <button
                type="button"
                onClick={async () => {
                  setUserMenuOpen(false);
                  await signOut();
                  router.push("/connexion");
                  router.refresh();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-danger hover:bg-danger/10"
              >
                <LogOut className="h-3.5 w-3.5" />
                {t.topbar.signOut}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

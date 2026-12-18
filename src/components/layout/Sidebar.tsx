"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  LineChart,
  Box,
  ArrowLeftRight,
  ShoppingCart,
  Receipt,
  Warehouse,
  ClipboardList,
  Truck,
  ClipboardCheck,
  Users,
  BarChart3,
  UserCog,
  Settings,
  ChevronDown,
  Zap,
  X,
} from "lucide-react";
import {
  SIDEBAR_NAV_SECTIONS,
  type NavIconType,
  type NavItem,
} from "@/config/navigation";
import { AzeeLogo } from "@/components/layout/AzeeLogo";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { cn } from "@/lib/utils";

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function NavIcon({
  icon,
  active,
}: {
  icon: NavIconType;
  active: boolean;
}) {
  const className = cn(
    "h-[18px] w-[18px] transition-colors",
    active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
  );

  switch (icon) {
    case "dashboard":
      return <LayoutGrid className={className} />;
    case "analytics":
      return <LineChart className={className} />;
    case "stocks":
      return <Box className={className} />;
    case "movements":
      return <ArrowLeftRight className={className} />;
    case "purchases":
      return <ShoppingCart className={className} />;
    case "sales":
      return <Receipt className={className} />;
    case "warehouses":
      return <Warehouse className={className} />;
    case "orders":
      return <ClipboardList className={className} />;
    case "shipping":
      return <Truck className={className} />;
    case "inventories":
      return <ClipboardCheck className={className} />;
    case "tiers":
      return <Users className={className} />;
    case "reports":
      return <BarChart3 className={className} />;
    case "users":
      return <UserCog className={className} />;
    case "settings":
      return <Settings className={className} />;
  }
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const { t } = useAppPreferences();

  // Accordéon strict : un seul sous-menu ouvert à la fois
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Ferme le sous-menu ouvert dès que la route change
  useEffect(() => {
    setOpenMenuId(null);
  }, [pathname]);

  // Verrouillage du scroll + Échap lorsque le tiroir mobile est ouvert
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [mobileOpen, onCloseMobile]);

  const toggleMenu = (id: string) => {
    setOpenMenuId((prev) => (prev === id ? null : id));
  };

  const isItemActive = (item: NavItem) => {
    if (item.upcoming) return false;
    if (item.href === "/" || item.href === "/dashboard") {
      return pathname === "/" || pathname === "/dashboard";
    }
    if (
      item.href &&
      (pathname === item.href || pathname.startsWith(`${item.href}/`))
    ) {
      return true;
    }
    return (
      item.subItems?.some(
        (sub) =>
          !sub.upcoming &&
          sub.href &&
          (pathname === sub.href ||
            (sub.href !== "/commandes" && pathname.startsWith(`${sub.href}/`)))
      ) ?? false
    );
  };

  const handleSubItemClick = () => {
    setOpenMenuId(null);
    onCloseMobile();
  };

  const handleLeafItemClick = () => {
    setOpenMenuId(null);
    onCloseMobile();
  };

  const renderSidebarContent = (isMobileDrawer: boolean) => (
    <div className="relative flex h-full flex-col overflow-hidden bg-sidebar border-r border-border transition-colors duration-200">
      {/* Subtle emerald ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -left-16 h-52 w-52 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-primary/10 blur-3xl"
      />

      {/* Brand Header */}
      <div className="relative z-10 flex h-16 shrink-0 items-center justify-between border-b border-border-subtle px-5 lg:border-b-0">
        <Link
          href="/dashboard"
          onClick={handleLeafItemClick}
          className="focus:outline-none"
        >
          <AzeeLogo />
        </Link>

        {isMobileDrawer && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label={t.nav.closeMenu}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation Sections */}
      <nav
        aria-label={t.nav.dashboard}
        className="relative z-10 flex-1 space-y-4 overflow-y-auto px-3 py-2.5"
      >
        {SIDEBAR_NAV_SECTIONS.map((section, sectionIdx) => (
          <div
            key={section.id}
            className={cn(
              "space-y-1",
              sectionIdx > 0 && "border-t border-border-subtle pt-3"
            )}
          >
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground/75">
              {t.navSections[section.titleKey]}
            </p>

            {section.items.map((item) => {
              const active = isItemActive(item);
              const hasSub = Boolean(item.subItems && item.subItems.length > 0);
              const isExpanded = hasSub && openMenuId === item.id;
              const label = t.nav[item.labelKey];

              if (item.upcoming) {
                return (
                  <div
                    key={item.id}
                    aria-disabled="true"
                    className="flex min-h-[42px] lg:min-h-[38px] cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium text-muted-foreground/55 select-none"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg opacity-65">
                      <NavIcon icon={item.icon} active={false} />
                    </span>
                    <span className="flex-1 truncate">{label}</span>
                    <span className="rounded-md border border-border bg-surface-sunken px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                      {t.nav.soonBadge}
                    </span>
                  </div>
                );
              }

              return (
                <div key={item.id} className="space-y-1">
                  {hasSub ? (
                    <button
                      type="button"
                      onClick={() => toggleMenu(item.id)}
                      aria-expanded={isExpanded}
                      className={cn(
                        "group relative flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition-all duration-200 min-h-[44px] lg:min-h-[38px]",
                        active
                          ? "bg-gradient-to-r from-primary/20 via-primary/10 to-transparent text-foreground border border-primary/25 shadow-[0_6px_18px_-8px_rgba(34,197,94,0.35)]"
                          : "text-muted-foreground border border-transparent hover:bg-hover-overlay hover:text-foreground"
                      )}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-primary shadow-[0_0_10px_#22C55E]"
                        />
                      )}

                      <span
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors",
                          active
                            ? "bg-primary/20 ring-1 ring-primary/40"
                            : "bg-transparent group-hover:bg-hover-overlay"
                        )}
                      >
                        <NavIcon icon={item.icon} active={active} />
                      </span>

                      <span className="flex-1 truncate">{label}</span>

                      {item.badge && (
                        <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary/15 px-1.5 text-[11px] font-semibold text-primary">
                          {item.badge}
                        </span>
                      )}

                      <ChevronDown
                        className={cn(
                          "h-4 w-4 shrink-0 text-muted-foreground/75 transition-transform duration-200 ease-out",
                          isExpanded && "rotate-180 text-primary"
                        )}
                      />
                    </button>
                  ) : (
                    <Link
                      href={item.href ?? "/dashboard"}
                      onClick={handleLeafItemClick}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-all duration-200 min-h-[44px] lg:min-h-[38px]",
                        active
                          ? "bg-gradient-to-r from-primary/20 via-primary/10 to-transparent text-foreground border border-primary/25 shadow-[0_6px_18px_-8px_rgba(34,197,94,0.35)]"
                          : "text-muted-foreground border border-transparent hover:bg-hover-overlay hover:text-foreground"
                      )}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-primary shadow-[0_0_10px_#22C55E]"
                        />
                      )}

                      <span
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors",
                          active
                            ? "bg-primary/20 ring-1 ring-primary/40"
                            : "bg-transparent group-hover:bg-hover-overlay"
                        )}
                      >
                        <NavIcon icon={item.icon} active={active} />
                      </span>

                      <span className="flex-1 truncate">{label}</span>
                    </Link>
                  )}

                  {/* Smooth Accordion Submenu via CSS Grid row transition */}
                  {hasSub && (
                    <div
                      className={cn(
                        "grid transition-all duration-200 ease-out",
                        isExpanded
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0 pointer-events-none"
                      )}
                    >
                      <div className="overflow-hidden">
                        <div className="ml-6 space-y-0.5 border-l border-border-strong pl-3 py-1">
                          {item.subItems!.map((sub) => {
                            if (sub.upcoming || !sub.href) {
                              return (
                                <div
                                  key={sub.labelKey}
                                  aria-disabled="true"
                                  className="flex min-h-[36px] cursor-not-allowed items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[12px] text-muted-foreground/55 select-none"
                                >
                                  <span className="truncate">
                                    {t.nav[sub.labelKey]}
                                  </span>
                                  <span className="rounded border border-border bg-surface-sunken px-1.5 py-0.2 text-[9px] font-semibold uppercase text-muted-foreground">
                                    {t.nav.soonBadge}
                                  </span>
                                </div>
                              );
                            }

                            const subActive = pathname === sub.href;
                            return (
                              <Link
                                key={sub.href}
                                href={sub.href}
                                tabIndex={isExpanded ? 0 : -1}
                                onClick={handleSubItemClick}
                                className={cn(
                                  "flex min-h-[36px] items-center rounded-lg px-2.5 py-1.5 text-[12.5px] transition-colors",
                                  subActive
                                    ? "bg-primary/15 font-semibold text-primary"
                                    : "text-muted-foreground hover:bg-hover-overlay hover:text-foreground"
                                )}
                              >
                                {t.nav[sub.labelKey]}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Brand Highlight Card (desktop only) */}
      <div className="relative z-10 hidden lg:block p-3.5">
        <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-emerald-500/10 via-surface to-surface-sunken p-4 dark:from-[#0D2528] dark:via-[#0B1E2B] dark:to-[#081523]">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 ring-1 ring-primary/40">
              <Zap className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-[13px] font-semibold leading-snug text-foreground">
                {t.common.promoTitleLine1}
                <br />
                {t.common.promoTitleLine2}
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                {t.common.promoSubtitle}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-[244px] xl:w-[252px]">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile & Tablet Drawer Backdrop & Panel */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.openMenu}
        >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full w-[285px] max-w-[84vw] shadow-2xl">
            {renderSidebarContent(true)}
          </div>
        </div>
      )}
    </>
  );
}

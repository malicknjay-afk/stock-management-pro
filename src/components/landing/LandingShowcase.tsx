"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  ArrowLeftRight,
  Boxes,
  LayoutDashboard,
  Maximize2,
  Warehouse,
  X,
} from "lucide-react";
import { LandingReveal } from "@/components/landing/LandingReveal";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

type ShowcaseTab =
  | "dashboard"
  | "stocks"
  | "warehouses"
  | "movementsInvoicing";

export function LandingShowcase() {
  const { theme, t } = useAppPreferences();
  const sc = t.landing.showcase;
  const [activeTab, setActiveTab] = useState<ShowcaseTab>("dashboard");
  const [zoomedItem, setZoomedItem] = useState<{
    src: string;
    alt: string;
    title: string;
  } | null>(null);

  useEffect(() => {
    if (!zoomedItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomedItem(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomedItem]);

  const dashboardSrc =
    theme === "light"
      ? "/images/landing/dashboard-light.png"
      : "/images/landing/dashboard-dark.png";

  const tabs: { id: ShowcaseTab; label: string; icon: React.ReactNode }[] = [
    {
      id: "dashboard",
      label: sc.tabs.dashboard.tabLabel,
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: "stocks",
      label: sc.tabs.stocks.tabLabel,
      icon: <Boxes className="h-4 w-4" />,
    },
    {
      id: "warehouses",
      label: sc.tabs.warehouses.tabLabel,
      icon: <Warehouse className="h-4 w-4" />,
    },
    {
      id: "movementsInvoicing",
      label: sc.tabs.movementsInvoicing.tabLabel,
      icon: <ArrowLeftRight className="h-4 w-4" />,
    },
  ];

  const activeMeta =
    activeTab === "dashboard"
      ? sc.tabs.dashboard
      : activeTab === "stocks"
        ? sc.tabs.stocks
        : activeTab === "warehouses"
          ? sc.tabs.warehouses
          : sc.tabs.movementsInvoicing;

  return (
    <section
      id="en-action"
      className="scroll-mt-20 border-t border-border-subtle bg-surface-sunken/40 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <LandingReveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                {sc.kicker}
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {sc.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {sc.subtitle}
              </p>
            </div>

            <div
              role="tablist"
              aria-label={sc.kicker}
              className="flex flex-wrap gap-2"
            >
              {tabs.map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors sm:text-[13px]",
                      selected
                        ? "border-primary/40 bg-primary/15 text-primary"
                        : "border-border bg-surface text-muted-foreground hover:bg-surface-raised hover:text-foreground"
                    )}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </LandingReveal>

        <LandingReveal className="mt-8">
          <div className="azee-card overflow-hidden border-border-strong p-3 sm:p-4">
            <div className="mb-3 flex flex-col gap-1 px-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-base font-semibold text-foreground">
                  {activeMeta.title}
                </h3>
                <p className="text-xs text-muted-foreground sm:text-[13px]">
                  {activeMeta.caption}
                </p>
              </div>
            </div>

            {activeTab === "movementsInvoicing" ? (
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                <div className="group relative overflow-hidden rounded-xl border border-border bg-surface-sunken">
                  <div className="flex items-center justify-between border-b border-border-subtle bg-surface px-3 py-2">
                    <span className="text-xs font-semibold text-foreground">
                      {sc.tabs.movementsInvoicing.movementsLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setZoomedItem({
                          src: "/images/landing/movements.png",
                          alt: sc.tabs.movementsInvoicing.movementsAlt,
                          title: sc.tabs.movementsInvoicing.movementsLabel,
                        })
                      }
                      aria-label={`${sc.zoomHint} — ${sc.tabs.movementsInvoicing.movementsLabel}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface-raised px-2 py-1 text-[11px] font-medium text-foreground transition-colors hover:border-border-strong"
                    >
                      <Maximize2 className="h-3 w-3 text-primary" />
                      <span>{sc.zoomHint}</span>
                    </button>
                  </div>
                  <Image
                    src="/images/landing/movements.png"
                    alt={sc.tabs.movementsInvoicing.movementsAlt}
                    width={1440}
                    height={920}
                    className="h-auto w-full object-cover object-top"
                  />
                </div>

                <div className="group relative overflow-hidden rounded-xl border border-border bg-surface-sunken">
                  <div className="flex items-center justify-between border-b border-border-subtle bg-surface px-3 py-2">
                    <span className="text-xs font-semibold text-foreground">
                      {sc.tabs.movementsInvoicing.invoicesLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setZoomedItem({
                          src: "/images/landing/invoices.png",
                          alt: sc.tabs.movementsInvoicing.invoicesAlt,
                          title: sc.tabs.movementsInvoicing.invoicesLabel,
                        })
                      }
                      aria-label={`${sc.zoomHint} — ${sc.tabs.movementsInvoicing.invoicesLabel}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface-raised px-2 py-1 text-[11px] font-medium text-foreground transition-colors hover:border-border-strong"
                    >
                      <Maximize2 className="h-3 w-3 text-primary" />
                      <span>{sc.zoomHint}</span>
                    </button>
                  </div>
                  <Image
                    src="/images/landing/invoices.png"
                    alt={sc.tabs.movementsInvoicing.invoicesAlt}
                    width={1440}
                    height={920}
                    className="h-auto w-full object-cover object-top"
                  />
                </div>
              </div>
            ) : (
              (() => {
                const currentImage =
                  activeTab === "dashboard"
                    ? {
                        src: dashboardSrc,
                        alt: sc.tabs.dashboard.imageAlt,
                        title: sc.tabs.dashboard.title,
                      }
                    : activeTab === "stocks"
                      ? {
                          src: "/images/landing/stocks.png",
                          alt: sc.tabs.stocks.imageAlt,
                          title: sc.tabs.stocks.title,
                        }
                      : {
                          src: "/images/landing/warehouses.png",
                          alt: sc.tabs.warehouses.imageAlt,
                          title: sc.tabs.warehouses.title,
                        };

                return (
                  <div className="group relative overflow-hidden rounded-xl border border-border bg-surface-sunken">
                    <Image
                      src={currentImage.src}
                      alt={currentImage.alt}
                      width={1440}
                      height={920}
                      className="h-auto w-full object-cover object-top"
                    />
                    <button
                      type="button"
                      onClick={() => setZoomedItem(currentImage)}
                      aria-label={`${sc.zoomHint} — ${currentImage.title}`}
                      className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl border border-border-strong bg-surface/90 px-3 py-1.5 text-xs font-medium text-foreground shadow-card backdrop-blur-md transition-colors hover:bg-surface-raised"
                    >
                      <Maximize2 className="h-3.5 w-3.5 text-primary" />
                      <span className="hidden sm:inline">{sc.zoomHint}</span>
                    </button>
                  </div>
                );
              })()
            )}
          </div>
        </LandingReveal>
      </div>

      {/* Lightbox preview modal */}
      {zoomedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={zoomedItem.title}
        >
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setZoomedItem(null)}
          />
          <div className="relative z-10 w-full max-w-6xl overflow-hidden rounded-2xl border border-border-strong bg-surface p-3 shadow-2xl">
            <div className="mb-2.5 flex items-center justify-between px-2">
              <p className="text-sm font-semibold text-foreground">
                {zoomedItem.title}
              </p>
              <button
                type="button"
                onClick={() => setZoomedItem(null)}
                aria-label={sc.closeModal}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-raised text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-hidden rounded-xl border border-border">
              <Image
                src={zoomedItem.src}
                alt={zoomedItem.alt}
                width={1440}
                height={920}
                className="h-auto w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

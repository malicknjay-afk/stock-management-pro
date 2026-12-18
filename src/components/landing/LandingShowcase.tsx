"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Check, Maximize2, X } from "lucide-react";
import { LandingReveal } from "@/components/landing/LandingReveal";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

export function LandingShowcase() {
  const { theme, t } = useAppPreferences();
  const sc = t.landing.showcase;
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

  const items = [
    {
      key: "dashboard",
      src:
        theme === "light"
          ? "/images/landing/dashboard-light.png"
          : "/images/landing/dashboard-dark.png",
      data: sc.items.dashboard,
    },
    {
      key: "stocks",
      src: "/images/landing/stocks.png",
      data: sc.items.stocks,
    },
    {
      key: "warehouses",
      src: "/images/landing/warehouses.png",
      data: sc.items.warehouses,
    },
    {
      key: "movements",
      src: "/images/landing/movements.png",
      data: sc.items.movements,
    },
    {
      key: "inventories",
      src: "/images/landing/inventories.png",
      data: sc.items.inventories,
    },
    {
      key: "invoicing",
      src: "/images/landing/invoices.png",
      data: sc.items.invoicing,
    },
  ];

  return (
    <section
      id="azee-en-action"
      className="scroll-mt-20 border-t border-border-subtle bg-surface-sunken/40 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <LandingReveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
              {sc.kicker}
            </p>
            <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
              {sc.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {sc.subtitle}
            </p>
          </div>
        </LandingReveal>

        <div className="mt-14 space-y-16 lg:space-y-24">
          {items.map((item, idx) => {
            const reverse = idx % 2 === 1;
            return (
              <LandingReveal key={item.key}>
                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                  {/* Editorial Copy */}
                  <div
                    className={cn(
                      "lg:col-span-5",
                      reverse ? "lg:order-2" : "lg:order-1"
                    )}
                  >
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                      {item.data.kicker}
                    </p>
                    <h3 className="mt-2 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                      {item.data.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                      {item.data.description}
                    </p>

                    <ul className="mt-5 space-y-2.5">
                      {item.data.highlights.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-[13px] text-foreground/90"
                        >
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/15 text-primary">
                            <Check className="h-3 w-3 stroke-[2.5]" />
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Real Product Screenshot */}
                  <div
                    className={cn(
                      "lg:col-span-7",
                      reverse ? "lg:order-1" : "lg:order-2"
                    )}
                  >
                    <div className="azee-card group relative overflow-hidden border-border-strong p-2">
                      <div className="relative overflow-hidden rounded-xl border border-border bg-surface-sunken">
                        <Image
                          src={item.src}
                          alt={item.data.imageAlt}
                          width={1440}
                          height={920}
                          className="h-auto w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.01] motion-reduce:transform-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setZoomedItem({
                              src: item.src,
                              alt: item.data.imageAlt,
                              title: item.data.title,
                            })
                          }
                          aria-label={`${sc.zoomHint} — ${item.data.title}`}
                          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl border border-border-strong bg-surface/90 px-3 py-1.5 text-xs font-medium text-foreground shadow-card backdrop-blur-md transition-colors hover:bg-surface-raised"
                        >
                          <Maximize2 className="h-3.5 w-3.5 text-primary" />
                          <span className="hidden sm:inline">{sc.zoomHint}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </LandingReveal>
            );
          })}
        </div>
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

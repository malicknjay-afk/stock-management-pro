"use client";

import React from "react";
import {
  ArrowLeftRight,
  BarChart3,
  Boxes,
  ClipboardCheck,
  Receipt,
  ShoppingBag,
  ShoppingCart,
  Warehouse,
} from "lucide-react";
import { LandingReveal } from "@/components/landing/LandingReveal";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

export function LandingFeatures() {
  const { t } = useAppPreferences();
  const f = t.landing.features;

  const cards = [
    {
      key: "stocks",
      icon: <Boxes className="h-5 w-5" />,
      tone: "border-primary/25 bg-primary/10 text-primary",
      data: f.items.stocks,
      upcoming: false,
    },
    {
      key: "procurement",
      icon: <ShoppingCart className="h-5 w-5" />,
      tone: "border-info/25 bg-info/10 text-info",
      data: f.items.procurement,
      upcoming: false,
    },
    {
      key: "warehouses",
      icon: <Warehouse className="h-5 w-5" />,
      tone: "border-primary/25 bg-primary/10 text-primary",
      data: f.items.warehouses,
      upcoming: false,
    },
    {
      key: "movements",
      icon: <ArrowLeftRight className="h-5 w-5" />,
      tone: "border-warning/25 bg-warning/10 text-warning",
      data: f.items.movements,
      upcoming: false,
    },
    {
      key: "inventories",
      icon: <ClipboardCheck className="h-5 w-5" />,
      tone: "border-info/25 bg-info/10 text-info",
      data: f.items.inventories,
      upcoming: false,
    },
    {
      key: "orders",
      icon: <ShoppingBag className="h-5 w-5" />,
      tone: "border-violet/25 bg-violet/10 text-violet",
      data: f.items.orders,
      upcoming: false,
    },
    {
      key: "invoicing",
      icon: <Receipt className="h-5 w-5" />,
      tone: "border-primary/25 bg-primary/10 text-primary",
      data: f.items.invoicing,
      upcoming: false,
    },
    {
      key: "analytics",
      icon: <BarChart3 className="h-5 w-5" />,
      tone: "border-border bg-surface-sunken text-muted-foreground",
      data: f.items.analytics,
      upcoming: true,
    },
  ];

  return (
    <section
      id="fonctionnalites"
      className="scroll-mt-20 border-t border-border-subtle py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <LandingReveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
              {f.kicker}
            </p>
            <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
              {f.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {f.subtitle}
            </p>
          </div>
        </LandingReveal>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card, idx) => (
            <LandingReveal key={card.key} delayMs={idx * 40}>
              <article
                className={cn(
                  "azee-card flex h-full flex-col justify-between p-5",
                  !card.upcoming && "azee-card-hover"
                )}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl border",
                        card.tone
                      )}
                    >
                      {card.icon}
                    </div>

                    {card.upcoming ? (
                      <span className="rounded-full border border-border-strong bg-surface-sunken px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        {f.soonBadge}
                      </span>
                    ) : (
                      <span className="rounded-full border border-border bg-surface-sunken px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                        {card.data.tag}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 text-[15px] font-semibold text-foreground">
                    {card.data.title}
                  </h3>

                  <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                    {card.data.description}
                  </p>
                </div>
              </article>
            </LandingReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

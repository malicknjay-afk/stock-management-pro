"use client";

import React from "react";
import {
  ArrowLeftRight,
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
    },
    {
      key: "procurement",
      icon: <ShoppingCart className="h-5 w-5" />,
      tone: "border-info/25 bg-info/10 text-info",
      data: f.items.procurement,
    },
    {
      key: "warehouses",
      icon: <Warehouse className="h-5 w-5" />,
      tone: "border-primary/25 bg-primary/10 text-primary",
      data: f.items.warehouses,
    },
    {
      key: "movements",
      icon: <ArrowLeftRight className="h-5 w-5" />,
      tone: "border-warning/25 bg-warning/10 text-warning",
      data: f.items.movements,
    },
    {
      key: "inventories",
      icon: <ClipboardCheck className="h-5 w-5" />,
      tone: "border-info/25 bg-info/10 text-info",
      data: f.items.inventories,
    },
    {
      key: "orders",
      icon: <ShoppingBag className="h-5 w-5" />,
      tone: "border-violet/25 bg-violet/10 text-violet",
      data: f.items.orders,
    },
    {
      key: "invoicing",
      icon: <Receipt className="h-5 w-5" />,
      tone: "border-primary/25 bg-primary/10 text-primary",
      data: f.items.invoicing,
    },
  ];

  return (
    <section
      id="fonctionnalites"
      className="scroll-mt-20 border-t border-border-subtle py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <LandingReveal>
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
              {f.kicker}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {f.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {f.subtitle}
            </p>
          </div>
        </LandingReveal>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
          {cards.map((card, idx) => (
            <LandingReveal
              key={card.key}
              delayMs={idx * 35}
              className={cn(
                idx < 4 ? "lg:col-span-3" : "lg:col-span-4",
                idx === 6 && "sm:col-span-2 lg:col-span-4"
              )}
            >
              <article className="azee-card azee-card-hover flex h-full flex-col p-5">
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-xl border",
                    card.tone
                  )}
                >
                  {card.icon}
                </div>

                <h3 className="mt-4 text-[15px] font-semibold text-foreground">
                  {card.data.title}
                </h3>

                <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                  {card.data.description}
                </p>
              </article>
            </LandingReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

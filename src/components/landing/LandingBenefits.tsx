"use client";

import React from "react";
import { Eye, Gauge, History, ShieldCheck } from "lucide-react";
import { LandingReveal } from "@/components/landing/LandingReveal";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

export function LandingBenefits() {
  const { t } = useAppPreferences();
  const b = t.landing.benefits;

  const items = [
    {
      key: "visibility",
      icon: <Eye className="h-5 w-5 text-primary" />,
      data: b.items.visibility,
    },
    {
      key: "control",
      icon: <ShieldCheck className="h-5 w-5 text-primary" />,
      data: b.items.control,
    },
    {
      key: "traceability",
      icon: <History className="h-5 w-5 text-primary" />,
      data: b.items.traceability,
    },
    {
      key: "performance",
      icon: <Gauge className="h-5 w-5 text-primary" />,
      data: b.items.performance,
    },
  ];

  return (
    <section
      id="benefices"
      className="scroll-mt-20 border-t border-border-subtle py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <LandingReveal>
          <div className="max-w-xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
              {b.kicker}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {b.title}
            </h2>
          </div>
        </LandingReveal>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, idx) => (
            <LandingReveal key={item.key} delayMs={idx * 40}>
              <article className="azee-card flex h-full flex-col p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/25 bg-primary/10">
                  {item.icon}
                </div>
                <h3 className="mt-4 text-[15px] font-semibold text-foreground">
                  {item.data.title}
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                  {item.data.description}
                </p>
              </article>
            </LandingReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

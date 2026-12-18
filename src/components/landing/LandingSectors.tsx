"use client";

import React from "react";
import {
  Briefcase,
  Cog,
  Factory,
  Store,
  Truck,
} from "lucide-react";
import { LandingReveal } from "@/components/landing/LandingReveal";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

export function LandingSectors() {
  const { t } = useAppPreferences();
  const sec = t.landing.sectors;

  const items = [
    {
      key: "industry",
      icon: <Factory className="h-6 w-6" />,
      tone: "border-primary/30 bg-primary/10 text-primary",
      accentBar: "bg-primary",
      data: sec.items.industry,
    },
    {
      key: "commerce",
      icon: <Store className="h-6 w-6" />,
      tone: "border-info/30 bg-info/10 text-info",
      accentBar: "bg-info",
      data: sec.items.commerce,
    },
    {
      key: "logistics",
      icon: <Truck className="h-6 w-6" />,
      tone: "border-primary/30 bg-primary/10 text-primary",
      accentBar: "bg-primary",
      data: sec.items.logistics,
    },
    {
      key: "spareParts",
      icon: <Cog className="h-6 w-6" />,
      tone: "border-warning/30 bg-warning/10 text-warning",
      accentBar: "bg-warning",
      data: sec.items.spareParts,
    },
    {
      key: "services",
      icon: <Briefcase className="h-6 w-6" />,
      tone: "border-violet/30 bg-violet/10 text-violet",
      accentBar: "bg-violet",
      data: sec.items.services,
    },
  ];

  return (
    <section
      id="solutions"
      className="scroll-mt-20 border-t border-border-subtle py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <LandingReveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
              {sec.kicker}
            </p>
            <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
              {sec.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {sec.subtitle}
            </p>
          </div>
        </LandingReveal>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <LandingReveal
              key={item.key}
              delayMs={idx * 50}
              className={idx === 3 ? "lg:col-span-1" : undefined}
            >
              <article className="azee-card azee-card-hover flex h-full flex-col overflow-hidden">
                {/* Clean architectural blueprint header */}
                <div className="relative flex h-28 items-center justify-between overflow-hidden border-b border-border-subtle bg-surface-sunken px-5">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-40"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle at 1px 1px, var(--border-strong) 1px, transparent 0)",
                      backgroundSize: "18px 18px",
                    }}
                  />
                  <div
                    className={cn(
                      "relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl border shadow-sm",
                      item.tone
                    )}
                  >
                    {item.icon}
                  </div>

                  {/* Minimal operational bar graphic */}
                  <div
                    aria-hidden="true"
                    className="relative z-10 flex items-end gap-1.5"
                  >
                    <span className="h-5 w-2 rounded-full bg-border-strong" />
                    <span className="h-9 w-2 rounded-full bg-border-strong" />
                    <span
                      className={cn("h-12 w-2 rounded-full opacity-80", item.accentBar)}
                    />
                    <span className="h-7 w-2 rounded-full bg-border-strong" />
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="text-base font-semibold text-foreground">
                      {item.data.title}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                      {item.data.description}
                    </p>
                  </div>

                  <p className="mt-4 border-t border-border-subtle pt-3 font-mono text-[11px] font-medium text-primary">
                    {item.data.focus}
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

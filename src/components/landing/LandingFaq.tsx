"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { LandingReveal } from "@/components/landing/LandingReveal";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

export function LandingFaq() {
  const { t } = useAppPreferences();
  const faq = t.landing.faq;
  const [openKey, setOpenKey] = useState<string | null>("q1");

  const entries = [
    { key: "q1", ...faq.items.q1 },
    { key: "q2", ...faq.items.q2 },
    { key: "q3", ...faq.items.q3 },
    { key: "q4", ...faq.items.q4 },
    { key: "q5", ...faq.items.q5 },
    { key: "q6", ...faq.items.q6 },
    { key: "q7", ...faq.items.q7 },
    { key: "q8", ...faq.items.q8 },
  ];

  return (
    <section
      id="faq"
      className="scroll-mt-20 border-t border-border-subtle py-16 sm:py-24"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <LandingReveal>
          <div className="text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
              {faq.kicker}
            </p>
            <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
              {faq.title}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {faq.subtitle}
            </p>
          </div>
        </LandingReveal>

        <div className="mt-10 space-y-3">
          {entries.map((entry) => {
            const isOpen = openKey === entry.key;
            const panelId = `faq-panel-${entry.key}`;
            return (
              <div
                key={entry.key}
                className={cn(
                  "azee-card overflow-hidden transition-colors",
                  isOpen && "border-primary/35"
                )}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() =>
                    setOpenKey((prev) => (prev === entry.key ? null : entry.key))
                  }
                  className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-hover-overlay"
                >
                  <span className="text-sm font-semibold text-foreground sm:text-[15px]">
                    {entry.question}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-out",
                      isOpen && "rotate-180 text-primary"
                    )}
                  />
                </button>

                <div
                  id={panelId}
                  className={cn(
                    "grid transition-[grid-template-rows,opacity] duration-200 ease-out",
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="border-t border-border-subtle px-5 pb-5 pt-3.5 text-[13.5px] leading-relaxed text-muted-foreground">
                      {entry.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Check, Info } from "lucide-react";
import { LandingReveal } from "@/components/landing/LandingReveal";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useAuthSession } from "@/providers/AuthSessionProvider";

export function LandingPricing() {
  const { t } = useAppPreferences();
  const { isAuthenticated } = useAuthSession();
  const pr = t.landing.pricing;

  const plans = [
    {
      key: "essential",
      featured: false,
      data: pr.plans.essential,
    },
    {
      key: "growth",
      featured: true,
      data: pr.plans.growth,
    },
    {
      key: "enterprise",
      featured: false,
      data: pr.plans.enterprise,
    },
  ];

  return (
    <section
      id="tarifs"
      className="scroll-mt-20 border-t border-border-subtle bg-surface-sunken/40 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <LandingReveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
              {pr.kicker}
            </p>
            <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
              {pr.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {pr.subtitle}
            </p>

            <div className="mt-6 inline-flex max-w-xl items-start gap-2.5 rounded-2xl border border-info/25 bg-info/10 px-4 py-3 text-left text-xs text-foreground">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-info" />
              <div>
                <p className="font-semibold text-info">{pr.noticeBadge}</p>
                <p className="mt-0.5 text-muted-foreground">{pr.noticeText}</p>
              </div>
            </div>
          </div>
        </LandingReveal>

        <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {plans.map((plan, idx) => (
            <LandingReveal key={plan.key} delayMs={idx * 60}>
              <article
                className={cn(
                  "azee-card flex h-full flex-col justify-between p-6",
                  plan.featured
                    ? "border-primary/40 shadow-glow"
                    : "azee-card-hover"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-foreground">
                      {plan.data.name}
                    </h3>
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                        plan.featured
                          ? "border-primary/30 bg-primary/15 text-primary"
                          : "border-border bg-surface-sunken text-muted-foreground"
                      )}
                    >
                      {plan.data.badge}
                    </span>
                  </div>

                  <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
                    {plan.data.description}
                  </p>

                  <div className="mt-5 border-y border-border-subtle py-4">
                    <p className="text-2xl font-bold tracking-tight text-foreground">
                      {plan.data.priceLabel}
                    </p>
                  </div>

                  <ul className="mt-5 space-y-2.5">
                    {plan.data.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-[13px] text-foreground/90"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 flex flex-col gap-2">
                  <Link
                    href="#contact"
                    className={cn(
                      "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all",
                      plan.featured
                        ? "bg-primary text-primary-foreground shadow-glow hover:opacity-90"
                        : "border border-border-strong bg-surface-sunken text-foreground hover:bg-hover-overlay"
                    )}
                  >
                    <span>{pr.ctaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={isAuthenticated ? "/dashboard" : "/connexion"}
                    className="inline-flex min-h-[38px] items-center justify-center rounded-xl text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
                  >
                    {pr.startLabel}
                  </Link>
                </div>
              </article>
            </LandingReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, LayoutDashboard } from "lucide-react";
import { LandingReveal } from "@/components/landing/LandingReveal";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useAuthSession } from "@/providers/AuthSessionProvider";

export function LandingCta() {
  const { t } = useAppPreferences();
  const { isAuthenticated } = useAuthSession();
  const cta = t.landing.cta;

  return (
    <section
      id="contact"
      className="scroll-mt-20 border-t border-border-subtle bg-surface-sunken/40 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <LandingReveal>
          <div className="azee-card flex flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {cta.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {cta.description}
              </p>
            </div>

            <Link
              href={isAuthenticated ? "/dashboard" : "/connexion"}
              className="inline-flex min-h-[46px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-opacity hover:opacity-90 sm:w-auto"
            >
              {isAuthenticated ? (
                <>
                  <LayoutDashboard className="h-4 w-4" />
                  <span>{cta.dashboardBtn}</span>
                </>
              ) : (
                <>
                  <span>{cta.primaryBtn}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Link>
          </div>
        </LandingReveal>
      </div>
    </section>
  );
}

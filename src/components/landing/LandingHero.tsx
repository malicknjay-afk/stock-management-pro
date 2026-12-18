"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  LayoutDashboard,
  Moon,
  Sun,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useAuthSession } from "@/providers/AuthSessionProvider";

export function LandingHero() {
  const { theme, t } = useAppPreferences();
  const { isAuthenticated } = useAuthSession();
  const hero = t.landing.hero;
  const [previewOverride, setPreviewOverride] = useState<
    "dark" | "light" | null
  >(null);

  const activePreviewTheme = previewOverride ?? theme;
  const dashboardSrc =
    activePreviewTheme === "light"
      ? "/images/landing/dashboard-light.png"
      : "/images/landing/dashboard-dark.png";

  const badges = [
    hero.badges.multiWarehouse,
    hero.badges.cump,
    hero.badges.pdfWhatsapp,
    hero.badges.bilingual,
  ];

  return (
    <section className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-24 lg:pt-20">
      {/* Subtle AZEE ambient accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[360px] w-[720px] -translate-x-1/2 rounded-full bg-primary/[0.06] blur-3xl"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-block max-w-full rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1 text-[10.5px] font-bold uppercase leading-relaxed tracking-[0.12em] text-primary sm:text-[11px] sm:tracking-[0.18em]">
            {hero.kicker}
          </p>

          <h1 className="mt-5 text-[28px] font-bold leading-[1.15] tracking-tight text-foreground sm:text-5xl sm:leading-[1.12]">
            {hero.title}
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {hero.subtitle}
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="#azee-en-action"
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-opacity hover:opacity-90 sm:w-auto"
            >
              <span>{hero.primaryCta}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/connexion"
              className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl border border-border-strong bg-surface px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-raised sm:w-auto"
            >
              {hero.secondaryCta}
            </Link>

            {isAuthenticated && (
              <Link
                href="/dashboard"
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/15 sm:w-auto"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>{hero.dashboardCta}</span>
              </Link>
            )}
          </div>

          <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-xs font-medium text-muted-foreground">
            {badges.map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Real Dashboard Visual Capture */}
        <div className="mx-auto mt-12 max-w-6xl">
          <div className="azee-card overflow-hidden border-border-strong p-2 sm:p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle px-2 pb-2.5 pt-1 sm:px-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
                <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
                <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
                <span className="ml-2 hidden font-mono text-[11px] text-muted-foreground sm:inline">
                  {hero.previewCaption}
                </span>
              </div>

              <div className="inline-flex items-center rounded-lg border border-border bg-surface-sunken p-0.5 text-[11px] font-medium">
                <button
                  type="button"
                  onClick={() => setPreviewOverride("dark")}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors",
                    activePreviewTheme === "dark"
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Moon className="h-3 w-3" />
                  <span>{hero.darkLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewOverride("light")}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors",
                    activePreviewTheme === "light"
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Sun className="h-3 w-3" />
                  <span>{hero.lightLabel}</span>
                </button>
              </div>
            </div>

            <div className="relative mt-2 overflow-hidden rounded-xl border border-border bg-surface-sunken">
              <Image
                src={dashboardSrc}
                alt={t.landing.showcase.items.dashboard.imageAlt}
                width={1440}
                height={920}
                priority
                className="h-auto w-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

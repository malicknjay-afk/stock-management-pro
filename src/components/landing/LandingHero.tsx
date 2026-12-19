"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, LayoutDashboard, Moon, Sun } from "lucide-react";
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

  return (
    <section className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: clear editorial message & primary CTAs */}
          <div className="lg:col-span-5">
            <h1 className="text-3xl font-bold leading-[1.12] tracking-tight text-foreground sm:text-4xl lg:text-[42px] lg:leading-[1.1]">
              {hero.title}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground lg:line-clamp-2">
              {hero.subtitle}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="#en-action"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow transition-opacity hover:opacity-90 sm:w-auto"
              >
                <span>{hero.primaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href={isAuthenticated ? "/dashboard" : "/connexion"}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-raised sm:w-auto"
              >
                {isAuthenticated ? (
                  <>
                    <LayoutDashboard className="h-4 w-4 text-primary" />
                    <span>{hero.dashboardCta}</span>
                  </>
                ) : (
                  <span>{hero.secondaryCta}</span>
                )}
              </Link>
            </div>
          </div>

          {/* Right column: real AZEE dashboard capture */}
          <div className="lg:col-span-7">
            <div className="azee-card overflow-hidden border-border-strong p-2 sm:p-2.5">
              <div className="flex items-center justify-between gap-2 px-1.5 pb-2 pt-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-border-strong" />
                  <span className="h-2 w-2 rounded-full bg-border-strong" />
                  <span className="h-2 w-2 rounded-full bg-border-strong" />
                </div>

                <div className="inline-flex items-center rounded-lg border border-border bg-surface-sunken p-0.5 text-[11px] font-medium">
                  <button
                    type="button"
                    onClick={() => setPreviewOverride("dark")}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md px-2 py-0.5 transition-colors",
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
                      "inline-flex items-center gap-1 rounded-md px-2 py-0.5 transition-colors",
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

              <div className="overflow-hidden rounded-xl border border-border bg-surface-sunken">
                <Image
                  src={dashboardSrc}
                  alt={hero.previewAlt}
                  width={1440}
                  height={920}
                  priority
                  className="h-auto w-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

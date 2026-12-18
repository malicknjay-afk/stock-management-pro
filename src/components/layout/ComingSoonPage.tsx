"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Layers } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import type { AppDictionary } from "@/lib/i18n/dictionaries";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

export type ModuleKey = keyof AppDictionary["modules"];

interface ComingSoonPageProps {
  moduleKey: ModuleKey;
}

export function ComingSoonPage({ moduleKey }: ComingSoonPageProps) {
  const { t } = useAppPreferences();
  const info = t.modules[moduleKey];

  return (
    <AppShell>
      <div className="azee-card relative overflow-hidden p-8 sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-primary/10 blur-3xl"
        />
        <div className="relative z-10 max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
            <Layers className="h-3.5 w-3.5" />
            {info.section}
          </span>
          <h1 className="mt-4 text-2xl font-bold text-foreground sm:text-3xl">
            {info.title}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
            {info.description}
          </p>
          <div className="mt-6">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-glow transition-opacity hover:opacity-90"
            >
              <ArrowLeft className="h-4 w-4" />
              {t.common.backToDashboard}
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

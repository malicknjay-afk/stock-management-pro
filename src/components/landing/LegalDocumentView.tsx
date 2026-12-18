"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

export type LegalDocType = "legalNotice" | "privacy" | "terms";

export function LegalDocumentView({ docType }: { docType: LegalDocType }) {
  const { t } = useAppPreferences();
  const legal = t.landing.legal;
  const doc = legal[docType];

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-background text-foreground transition-colors duration-200">
      <LandingHeader onHomePage={false} />

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{legal.backToHome}</span>
          </Link>

          <div className="azee-card mt-5 p-6 sm:p-10">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
              AZEE MANAGEMENT
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {doc.title}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">{doc.subtitle}</p>
            <p className="mt-1 font-mono text-[11px] text-muted-foreground">
              {legal.lastUpdated}
            </p>

            <div className="mt-8 space-y-6 border-t border-border-subtle pt-6">
              {doc.sections.map((section) => (
                <section key={section.heading} className="space-y-2">
                  <h2 className="text-base font-semibold text-foreground">
                    {section.heading}
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {section.body}
                  </p>
                </section>
              ))}
            </div>
          </div>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}

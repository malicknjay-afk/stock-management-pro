"use client";

import React from "react";
import Link from "next/link";
import { AzeeLogo } from "@/components/layout/AzeeLogo";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

export function LandingFooter() {
  const { t } = useAppPreferences();
  const ft = t.landing.footer;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-sidebar">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <Link href="/" className="inline-block">
              <AzeeLogo />
            </Link>
            <p className="mt-2 text-xs text-muted-foreground">{ft.tagline}</p>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-muted-foreground"
          >
            <Link
              href="/#fonctionnalites"
              className="transition-colors hover:text-primary"
            >
              {ft.links.features}
            </Link>
            <Link
              href="/#en-action"
              className="transition-colors hover:text-primary"
            >
              {ft.links.showcase}
            </Link>
            <Link
              href="/#benefices"
              className="transition-colors hover:text-primary"
            >
              {ft.links.benefits}
            </Link>
            <Link
              href="/connexion"
              className="transition-colors hover:text-primary"
            >
              {ft.links.signIn}
            </Link>
            <Link
              href="/#contact"
              className="transition-colors hover:text-primary"
            >
              {ft.links.contact}
            </Link>
            <Link
              href="/mentions-legales"
              className="transition-colors hover:text-primary"
            >
              {ft.links.legalNotice}
            </Link>
            <Link
              href="/confidentialite"
              className="transition-colors hover:text-primary"
            >
              {ft.links.privacy}
            </Link>
          </nav>
        </div>

        <div className="mt-6 border-t border-border-subtle pt-5 text-xs text-muted-foreground">
          © {year} AZEE Management. {ft.rightsReserved}
        </div>
      </div>
    </footer>
  );
}

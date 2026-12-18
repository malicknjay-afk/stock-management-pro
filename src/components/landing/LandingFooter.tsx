"use client";

import React from "react";
import Link from "next/link";
import { AzeeLogo } from "@/components/layout/AzeeLogo";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

export function LandingFooter() {
  const { t } = useAppPreferences();
  const ft = t.landing.footer;
  const lh = t.landing.header;
  const f = t.landing.features.items;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-sidebar">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" className="inline-block">
              <AzeeLogo />
            </Link>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-muted-foreground">
              {ft.description}
            </p>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              {ft.navTitle}
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
              <li>
                <Link
                  href="/#fonctionnalites"
                  className="transition-colors hover:text-primary"
                >
                  {lh.features}
                </Link>
              </li>
              <li>
                <Link
                  href="/#azee-en-action"
                  className="transition-colors hover:text-primary"
                >
                  {t.landing.showcase.kicker}
                </Link>
              </li>
              <li>
                <Link
                  href="/#solutions"
                  className="transition-colors hover:text-primary"
                >
                  {lh.solutions}
                </Link>
              </li>
              <li>
                <Link
                  href="/#tarifs"
                  className="transition-colors hover:text-primary"
                >
                  {lh.pricing}
                </Link>
              </li>
              <li>
                <Link
                  href="/#faq"
                  className="transition-colors hover:text-primary"
                >
                  FAQ
                </Link>
              </li>
              <li>
                <Link
                  href="/#contact"
                  className="transition-colors hover:text-primary"
                >
                  {lh.contact}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              {ft.modulesTitle}
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
              <li>{f.stocks.title}</li>
              <li>{f.procurement.title}</li>
              <li>{f.warehouses.title}</li>
              <li>{f.movements.title}</li>
              <li>{f.inventories.title}</li>
              <li>{f.invoicing.title}</li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              {ft.legalTitle}
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
              <li>
                <Link
                  href="/mentions-legales"
                  className="transition-colors hover:text-primary"
                >
                  {ft.legalLinks.legalNotice}
                </Link>
              </li>
              <li>
                <Link
                  href="/confidentialite"
                  className="transition-colors hover:text-primary"
                >
                  {ft.legalLinks.privacy}
                </Link>
              </li>
              <li>
                <Link
                  href="/cgu"
                  className="transition-colors hover:text-primary"
                >
                  {ft.legalLinks.terms}
                </Link>
              </li>
              <li className="pt-1">
                <Link
                  href="/connexion"
                  className="font-semibold text-primary hover:underline"
                >
                  {lh.signIn} →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-border-subtle pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>
            © {year} AZEE Management. {ft.rightsReserved}
          </p>
          <p className="font-mono text-[11px]">
            AZEE Management · WMS &amp; Billing SaaS
          </p>
        </div>
      </div>
    </footer>
  );
}

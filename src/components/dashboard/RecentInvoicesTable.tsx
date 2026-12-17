"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Receipt,
  Plus,
  Eye,
  ChevronRight,
  Calendar,
  X,
  Download,
} from "lucide-react";
import type { Invoice, InvoiceStatus } from "@/types/dashboard";
import { formatDateFR, formatFCFA } from "@/lib/format";
import { downloadInvoicePdf } from "@/lib/pdf/invoice-pdf";
import { InvoiceStatusBadge } from "@/components/dashboard/InvoiceStatusBadge";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useAuthSession } from "@/providers/AuthSessionProvider";

interface RecentInvoicesTableProps {
  invoices: Invoice[];
  onSelectInvoice: (invoice: Invoice) => void;
  onNewInvoice: () => void;
  selectedDate?: string | null;
  onResetDate?: () => void;
}

type FilterOption = "toutes" | InvoiceStatus;

const FILTER_KEYS: FilterOption[] = [
  "toutes",
  "payee",
  "envoyee",
  "brouillon",
  "en_retard",
];

export function RecentInvoicesTable({
  invoices,
  onSelectInvoice,
  onNewInvoice,
  selectedDate = null,
  onResetDate,
}: RecentInvoicesTableProps) {
  const { locale, t } = useAppPreferences();
  const { orgSettings } = useAuthSession();
  const [filter, setFilter] = useState<FilterOption>("toutes");

  const filtered =
    filter === "toutes"
      ? invoices
      : invoices.filter((inv) => inv.statut === filter);

  return (
    <section className="azee-card overflow-hidden">
      {/* Header */}
      <div className="flex flex-col gap-3.5 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary border border-primary/25">
            <Receipt className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[15px] font-semibold text-foreground">
                {t.invoices.title}
              </h2>
              {selectedDate && (
                <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-primary">
                  <Calendar className="h-3 w-3" />
                  {formatDateFR(selectedDate)}
                  {onResetDate && (
                    <button
                      type="button"
                      onClick={onResetDate}
                      aria-label={t.hero.resetDateFilter}
                      className="ml-0.5 hover:text-foreground"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  )}
                </span>
              )}
            </div>
            <p className="text-[11.5px] text-muted-foreground">
              {t.invoices.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onNewInvoice}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-glow transition-opacity hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            {t.invoices.newButton}
          </button>
          <Link
            href="/ventes/factures"
            className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface-sunken px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-raised hover:text-foreground"
          >
            {t.common.viewAll}
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-border-subtle px-4 py-2.5 sm:px-5">
        {FILTER_KEYS.map((key) => {
          const count =
            key === "toutes"
              ? invoices.length
              : invoices.filter((i) => i.statut === key).length;
          const active = filter === key;

          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                active
                  ? "bg-primary/15 text-primary border border-primary/30"
                  : "text-muted-foreground border border-transparent hover:bg-hover-overlay hover:text-foreground"
              )}
            >
              <span>{t.invoices.filters[key]}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.2 text-[10px] tabular-nums",
                  active
                    ? "bg-primary/20 text-primary"
                    : "bg-hover-overlay text-muted-foreground"
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-border text-[11.5px] font-medium text-muted-foreground">
              <th className="py-3 pl-5 pr-3">{t.invoices.columns.number}</th>
              <th className="px-3 py-3">{t.invoices.columns.client}</th>
              <th className="px-3 py-3">{t.invoices.columns.date}</th>
              <th className="px-3 py-3">{t.invoices.columns.dueDate}</th>
              <th className="px-3 py-3 text-right">
                {t.invoices.columns.amount}
              </th>
              <th className="px-3 py-3">{t.invoices.columns.status}</th>
              <th className="py-3 pl-3 pr-5 text-right">
                {t.invoices.columns.action}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle text-[13px]">
            {filtered.map((inv) => {
              const initials = inv.client
                .split(" ")
                .slice(0, 2)
                .map((w) => w[0])
                .join("")
                .toUpperCase();

              return (
                <tr
                  key={inv.id}
                  onClick={() => onSelectInvoice(inv)}
                  className="group cursor-pointer transition-colors hover:bg-surface-raised/80"
                >
                  <td className="py-3.5 pl-5 pr-3">
                    <span className="font-mono text-[12.5px] font-semibold text-foreground group-hover:text-primary transition-colors">
                      {inv.numero}
                    </span>
                  </td>

                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-raised text-[11px] font-bold text-foreground/90">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                          {inv.client}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {inv.ville}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-3 py-3.5 tabular-nums text-muted-foreground">
                    {formatDateFR(inv.dateEmission)}
                  </td>

                  <td className="px-3 py-3.5 tabular-nums text-muted-foreground">
                    {formatDateFR(inv.dateEcheance)}
                  </td>

                  <td className="px-3 py-3.5 text-right font-semibold tabular-nums text-foreground">
                    {formatFCFA(inv.montantTTC)}
                  </td>

                  <td className="px-3 py-3.5">
                    <InvoiceStatusBadge status={inv.statut} />
                  </td>

                  <td className="py-3.5 pl-3 pr-5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          downloadInvoicePdf({
                            invoice: inv,
                            org: orgSettings,
                            locale,
                          });
                        }}
                        title={`${t.modals.downloadPdf} ${inv.numero}`}
                        aria-label={`${t.modals.downloadPdf} ${inv.numero}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-sunken text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectInvoice(inv);
                        }}
                        aria-label={`${t.invoices.viewInvoiceAria} ${inv.numero}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-sunken text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="py-10 text-center text-xs text-muted-foreground"
                >
                  <p>{t.invoices.empty}</p>
                  {selectedDate && onResetDate && (
                    <button
                      type="button"
                      onClick={onResetDate}
                      className="mt-2 inline-flex items-center gap-1 rounded-lg border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/20"
                    >
                      {t.hero.resetDateFilter}
                    </button>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards View (responsive adaptation < md) */}
      <div className="divide-y divide-border md:hidden">
        {filtered.map((inv) => (
          <button
            key={inv.id}
            type="button"
            onClick={() => onSelectInvoice(inv)}
            className="flex w-full flex-col gap-2.5 p-4 text-left transition-colors hover:bg-surface-raised"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold text-primary">
                {inv.numero}
              </span>
              <InvoiceStatusBadge status={inv.statut} compact />
            </div>

            <div className="flex items-baseline justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {inv.client}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {inv.ville} · {formatDateFR(inv.dateEmission)}
                </p>
              </div>
              <p className="shrink-0 whitespace-nowrap text-sm font-bold tabular-nums text-foreground">
                {formatFCFA(inv.montantTTC)}
              </p>
            </div>
          </button>
        ))}

        {filtered.length === 0 && (
          <div className="py-8 text-center text-xs text-muted-foreground">
            <p>{t.invoices.empty}</p>
            {selectedDate && onResetDate && (
              <button
                type="button"
                onClick={onResetDate}
                className="mt-2 inline-flex items-center gap-1 rounded-lg border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/20"
              >
                {t.hero.resetDateFilter}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

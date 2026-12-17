"use client";

import React, { useMemo, useState } from "react";
import {
  Receipt,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  Eye,
  Download,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { SalesSubNav } from "@/components/sales/SalesSubNav";
import { StockKpiCard } from "@/components/stocks/StockKpiCard";
import { InvoiceStatusBadge } from "@/components/dashboard/InvoiceStatusBadge";
import { InvoiceDetailModal } from "@/components/dashboard/InvoiceDetailModal";
import { NewInvoiceModal } from "@/components/dashboard/NewInvoiceModal";
import { formatDateFR, formatFCFA, formatNumber } from "@/lib/format";
import { downloadInvoicePdf } from "@/lib/pdf/invoice-pdf";
import type { InvoiceStatus } from "@/types/dashboard";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useAuthSession } from "@/providers/AuthSessionProvider";
import { useSalesStore } from "@/providers/SalesStoreProvider";
import { cn } from "@/lib/utils";

type FilterOption = "toutes" | InvoiceStatus;

const FILTER_KEYS: FilterOption[] = [
  "toutes",
  "payee",
  "envoyee",
  "brouillon",
  "en_retard",
];

export function InvoicesView() {
  const { locale, t } = useAppPreferences();
  const { orgSettings } = useAuthSession();
  const { invoices, createInvoice, updateInvoiceStatus } = useSalesStore();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterOption>("toutes");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);

  const selectedInvoice =
    invoices.find((inv) => inv.id === selectedId) ?? null;

  const stats = useMemo(() => {
    let totalBilled = 0;
    let totalCollected = 0;
    let pendingBalance = 0;
    let overdueCount = 0;
    let overdueBalance = 0;

    for (const inv of invoices) {
      totalBilled += inv.montantTTC;
      totalCollected += inv.montantPaye;
      if (inv.statut === "envoyee" || inv.statut === "en_retard") {
        pendingBalance += Math.max(0, inv.montantTTC - inv.montantPaye);
      }
      if (inv.statut === "en_retard") {
        overdueCount += 1;
        overdueBalance += Math.max(0, inv.montantTTC - inv.montantPaye);
      }
    }

    return {
      totalBilled,
      totalCollected,
      pendingBalance,
      overdueCount,
      overdueBalance,
    };
  }, [invoices]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (filter !== "toutes" && inv.statut !== filter) return false;
      if (!q) return true;
      return (
        inv.numero.toLowerCase().includes(q) ||
        inv.client.toLowerCase().includes(q) ||
        inv.ville.toLowerCase().includes(q)
      );
    });
  }, [invoices, search, filter]);

  const tx = t.salesModule.invoicesView;

  return (
    <AppShell
      onSelectInvoiceId={(id) => setSelectedId(id)}
      onQuickCreateInvoice={() => setNewOpen(true)}
    >
      <div className="space-y-5">
        <SalesSubNav
          actionLabel={t.invoices.newButton}
          onAction={() => setNewOpen(true)}
        />

        {/* 4 KPI Cards */}
        <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <StockKpiCard
            icon={<Receipt className="h-[18px] w-[18px]" />}
            badgeText={`${invoices.length} FAC`}
            label={tx.kpis.totalBilled}
            value={formatFCFA(stats.totalBilled)}
            footer={tx.kpis.billedFooter}
            tone="info"
          />
          <StockKpiCard
            icon={<CheckCircle2 className="h-[18px] w-[18px]" />}
            badgeText={
              stats.totalBilled > 0
                ? `${Math.round((stats.totalCollected / stats.totalBilled) * 100)} %`
                : "0 %"
            }
            label={tx.kpis.totalCollected}
            value={formatFCFA(stats.totalCollected)}
            footer={tx.kpis.collectedFooter}
            tone="primary"
          />
          <StockKpiCard
            icon={<Clock className="h-[18px] w-[18px]" />}
            badgeText="Due"
            label={tx.kpis.pendingBalance}
            value={formatFCFA(stats.pendingBalance)}
            footer={tx.kpis.pendingFooter}
            tone="warning"
          />
          <StockKpiCard
            icon={<AlertTriangle className="h-[18px] w-[18px]" />}
            badgeText={
              stats.overdueCount > 0 ? `! ${stats.overdueCount}` : "0"
            }
            label={tx.kpis.overdueCount}
            value={formatFCFA(stats.overdueBalance)}
            footer={`${formatNumber(stats.overdueCount, locale)} · ${tx.kpis.overdueFooter}`}
            tone="danger"
          />
        </section>

        {/* Invoices Table Card */}
        <section className="azee-card overflow-hidden">
          <div className="border-b border-border p-4 sm:p-5">
            <div className="flex h-10 max-w-md items-center gap-2 rounded-xl border border-border bg-surface-sunken px-3">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tx.searchPlaceholder}
                aria-label={tx.searchPlaceholder}
                className="min-w-0 w-full bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground/80 focus:outline-none"
              />
            </div>
          </div>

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
                      ? "border border-primary/30 bg-primary/15 text-primary"
                      : "border border-transparent text-muted-foreground hover:bg-hover-overlay hover:text-foreground"
                  )}
                >
                  <span>{t.invoices.filters[key]}</span>
                  <span className="rounded-full bg-hover-overlay px-1.5 py-0.2 text-[10px] tabular-nums">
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
                  <th className="px-3 py-3">{tx.paidProgress}</th>
                  <th className="px-3 py-3">{t.invoices.columns.status}</th>
                  <th className="py-3 pl-3 pr-5 text-right">
                    {t.invoices.columns.action}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-[13px]">
                {filtered.map((inv) => {
                  const paidPct =
                    inv.montantTTC > 0
                      ? Math.min(
                          100,
                          Math.round((inv.montantPaye / inv.montantTTC) * 100)
                        )
                      : 0;
                  return (
                    <tr
                      key={inv.id}
                      onClick={() => setSelectedId(inv.id)}
                      className="group cursor-pointer transition-colors hover:bg-surface-raised/80"
                    >
                      <td className="py-3.5 pl-5 pr-3 font-mono text-[12.5px] font-semibold text-foreground group-hover:text-primary transition-colors">
                        {inv.numero}
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="font-medium text-foreground">
                          {inv.client}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {inv.ville}
                        </p>
                      </td>
                      <td className="px-3 py-3.5 tabular-nums text-muted-foreground">
                        {formatDateFR(inv.dateEmission)}
                      </td>
                      <td className="px-3 py-3.5 tabular-nums text-muted-foreground">
                        {formatDateFR(inv.dateEcheance)}
                      </td>
                      <td className="px-3 py-3.5 text-right font-semibold tabular-nums text-foreground whitespace-nowrap">
                        {formatFCFA(inv.montantTTC)}
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="w-8 text-xs tabular-nums text-muted-foreground">
                            {paidPct}%
                          </span>
                          <div className="h-1.5 w-14 overflow-hidden rounded-full bg-border">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${paidPct}%` }}
                            />
                          </div>
                        </div>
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
                              setSelectedId(inv.id);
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
                      colSpan={8}
                      className="py-10 text-center text-xs text-muted-foreground"
                    >
                      {t.invoices.empty}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="divide-y divide-border md:hidden">
            {filtered.map((inv) => (
              <button
                key={inv.id}
                type="button"
                onClick={() => setSelectedId(inv.id)}
                className="flex w-full flex-col gap-2 p-4 text-left hover:bg-surface-raised"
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
                {t.invoices.empty}
              </div>
            )}
          </div>
        </section>
      </div>

      <InvoiceDetailModal
        invoice={selectedInvoice}
        onClose={() => setSelectedId(null)}
        onUpdateStatus={updateInvoiceStatus}
      />

      <NewInvoiceModal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        onCreate={(inv) => {
          const created = createInvoice(inv);
          setSelectedId(created.id);
        }}
        nextNumberIndex={invoices.length + 1}
      />
    </AppShell>
  );
}

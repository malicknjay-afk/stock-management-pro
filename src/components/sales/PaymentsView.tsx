"use client";

import React, { useMemo, useState } from "react";
import {
  Wallet,
  Smartphone,
  Banknote,
  Landmark,
  Search,
  X,
  Plus,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { SalesSubNav } from "@/components/sales/SalesSubNav";
import { StockKpiCard } from "@/components/stocks/StockKpiCard";
import {
  PaymentMethodBadge,
  PaymentStatusBadge,
} from "@/components/sales/SalesBadges";
import { formatDateFR, formatFCFA } from "@/lib/format";
import type { PaymentMethod } from "@/types/sales";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useSalesStore } from "@/providers/SalesStoreProvider";
import { cn } from "@/lib/utils";

type MethodFilter = "tous" | PaymentMethod;

const METHOD_FILTERS: MethodFilter[] = [
  "tous",
  "wave",
  "orange_money",
  "especes_cod",
  "virement",
  "cheque",
];

const PAYMENT_METHODS: PaymentMethod[] = [
  "wave",
  "orange_money",
  "especes_cod",
  "virement",
  "cheque",
];

export function PaymentsView() {
  const { t } = useAppPreferences();
  const { invoices, payments, recordPayment } = useSalesStore();

  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState<MethodFilter>("tous");
  const [modalOpen, setModalOpen] = useState(false);

  const unpaidInvoices = useMemo(
    () => invoices.filter((inv) => inv.montantTTC > inv.montantPaye),
    [invoices]
  );

  const [selectedInvoiceId, setSelectedInvoiceId] = useState(
    unpaidInvoices[0]?.id ?? ""
  );
  const [amount, setAmount] = useState(
    unpaidInvoices[0]
      ? String(unpaidInvoices[0].montantTTC - unpaidInvoices[0].montantPaye)
      : "100000"
  );
  const [method, setMethod] = useState<PaymentMethod>("wave");
  const [extRef, setExtRef] = useState("");

  const tx = t.salesModule.paymentsView;

  const stats = useMemo(() => {
    let total = 0;
    let mobile = 0;
    let cash = 0;
    let bank = 0;

    for (const p of payments) {
      total += p.montantFCFA;
      if (p.mode === "wave" || p.mode === "orange_money") {
        mobile += p.montantFCFA;
      } else if (p.mode === "especes_cod") {
        cash += p.montantFCFA;
      } else {
        bank += p.montantFCFA;
      }
    }
    return { total, mobile, cash, bank };
  }, [payments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      if (methodFilter !== "tous" && p.mode !== methodFilter) return false;
      if (!q) return true;
      return (
        p.numero.toLowerCase().includes(q) ||
        p.factureNumero.toLowerCase().includes(q) ||
        p.client.toLowerCase().includes(q)
      );
    });
  }, [payments, search, methodFilter]);

  const openNewPaymentModal = () => {
    const first = unpaidInvoices[0];
    if (first) {
      setSelectedInvoiceId(first.id);
      setAmount(String(first.montantTTC - first.montantPaye));
    }
    setModalOpen(true);
  };

  const handleInvoiceChange = (invId: string) => {
    setSelectedInvoiceId(invId);
    const found = unpaidInvoices.find((i) => i.id === invId);
    if (found) {
      setAmount(String(found.montantTTC - found.montantPaye));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = selectedInvoiceId || unpaidInvoices[0]?.id;
    const val = Number(amount);
    if (!targetId || !Number.isFinite(val) || val <= 0) return;

    recordPayment({
      invoiceId: targetId,
      amount: val,
      method,
      referenceExterne: extRef,
    });
    setExtRef("");
    setModalOpen(false);
  };

  return (
    <AppShell onQuickCreateInvoice={openNewPaymentModal}>
      <div className="space-y-5">
        <SalesSubNav
          actionLabel={tx.newPaymentBtn}
          onAction={openNewPaymentModal}
        />

        {/* 4 KPI Cards */}
        <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <StockKpiCard
            icon={<Wallet className="h-[18px] w-[18px]" />}
            badgeText={`${payments.length} PAY`}
            label={tx.kpis.totalPayments}
            value={formatFCFA(stats.total)}
            footer={tx.kpis.totalFooter}
            tone="primary"
          />
          <StockKpiCard
            icon={<Smartphone className="h-[18px] w-[18px]" />}
            badgeText="Wave / OM"
            label={tx.kpis.mobileMoney}
            value={formatFCFA(stats.mobile)}
            footer={tx.kpis.mobileFooter}
            tone="info"
          />
          <StockKpiCard
            icon={<Banknote className="h-[18px] w-[18px]" />}
            badgeText="COD"
            label={tx.kpis.cashCod}
            value={formatFCFA(stats.cash)}
            footer={tx.kpis.cashFooter}
            tone="warning"
          />
          <StockKpiCard
            icon={<Landmark className="h-[18px] w-[18px]" />}
            badgeText="Bank"
            label={tx.kpis.bankChecks}
            value={formatFCFA(stats.bank)}
            footer={tx.kpis.bankFooter}
            tone="primary"
          />
        </section>

        {/* Payments Table Card */}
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
            {METHOD_FILTERS.map((key) => {
              const count =
                key === "tous"
                  ? payments.length
                  : payments.filter((p) => p.mode === key).length;
              const active = methodFilter === key;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMethodFilter(key)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                    active
                      ? "border border-primary/30 bg-primary/15 text-primary"
                      : "border border-transparent text-muted-foreground hover:bg-hover-overlay hover:text-foreground"
                  )}
                >
                  <span>{tx.filters[key]}</span>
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
                  <th className="py-3 pl-5 pr-3">{tx.columns.number}</th>
                  <th className="px-3 py-3">{tx.columns.invoice}</th>
                  <th className="px-3 py-3">{tx.columns.client}</th>
                  <th className="px-3 py-3">{tx.columns.date}</th>
                  <th className="px-3 py-3">{tx.columns.method}</th>
                  <th className="px-3 py-3 text-right">{tx.columns.amount}</th>
                  <th className="py-3 pl-3 pr-5">{tx.columns.status}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-[13px]">
                {filtered.map((p) => (
                  <tr
                    key={p.id}
                    className="transition-colors hover:bg-surface-raised/80"
                  >
                    <td className="py-3.5 pl-5 pr-3">
                      <span className="font-mono text-[12.5px] font-semibold text-foreground">
                        {p.numero}
                      </span>
                      {p.referenceExterne && (
                        <p className="font-mono text-[10.5px] text-muted-foreground">
                          {p.referenceExterne}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-3.5 font-mono text-xs font-semibold text-primary">
                      {p.factureNumero}
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-medium text-foreground">{p.client}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {p.ville}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 tabular-nums text-muted-foreground">
                      {formatDateFR(p.datePaiement)}
                    </td>
                    <td className="px-3 py-3.5">
                      <PaymentMethodBadge method={p.mode} />
                    </td>
                    <td className="px-3 py-3.5 text-right font-semibold tabular-nums text-foreground whitespace-nowrap">
                      {formatFCFA(p.montantFCFA)}
                    </td>
                    <td className="py-3.5 pl-3 pr-5">
                      <PaymentStatusBadge status={p.statut} />
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-10 text-center text-xs text-muted-foreground"
                    >
                      {tx.empty}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="divide-y divide-border md:hidden">
            {filtered.map((p) => (
              <div key={p.id} className="space-y-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-primary">
                    {p.numero} · {p.factureNumero}
                  </span>
                  <PaymentStatusBadge status={p.statut} />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {p.client}
                </p>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <PaymentMethodBadge method={p.mode} />
                  <span className="whitespace-nowrap text-sm font-bold tabular-nums text-foreground">
                    {formatFCFA(p.montantFCFA)}
                  </span>
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="py-8 text-center text-xs text-muted-foreground">
                {tx.empty}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Record Payment Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={tx.modal.title}
        >
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setModalOpen(false)}
          />

          <form
            onSubmit={handleSubmit}
            className="relative z-10 w-full max-w-md rounded-2xl border border-border-strong bg-surface p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                  {tx.modal.kicker}
                </p>
                <h3 className="mt-0.5 text-lg font-bold text-foreground">
                  {tx.modal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={t.common.close}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-raised text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3.5">
              {unpaidInvoices.length === 0 ? (
                <p className="rounded-xl border border-border bg-surface-sunken p-4 text-xs text-muted-foreground">
                  {tx.modal.noUnpaidInvoices}
                </p>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground">
                      {tx.modal.invoiceLabel}
                    </label>
                    <select
                      value={selectedInvoiceId || unpaidInvoices[0]?.id}
                      onChange={(e) => handleInvoiceChange(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                    >
                      {unpaidInvoices.map((inv) => (
                        <option key={inv.id} value={inv.id}>
                          {inv.numero} — {inv.client} (
                          {formatFCFA(inv.montantTTC - inv.montantPaye)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground">
                        {tx.modal.amountLabel}
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm tabular-nums text-foreground focus:border-primary/60 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-muted-foreground">
                        {tx.modal.methodLabel}
                      </label>
                      <select
                        value={method}
                        onChange={(e) =>
                          setMethod(e.target.value as PaymentMethod)
                        }
                        className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-2.5 py-2 text-xs text-foreground focus:border-primary/60 focus:outline-none"
                      >
                        {PAYMENT_METHODS.map((m) => (
                          <option key={m} value={m}>
                            {tx.methodLabels[m]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground">
                      {tx.modal.refLabel}
                    </label>
                    <input
                      type="text"
                      value={extRef}
                      onChange={(e) => setExtRef(e.target.value)}
                      placeholder={tx.modal.refPlaceholder}
                      className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 font-mono text-sm text-foreground focus:border-primary/60 focus:outline-none"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                disabled={unpaidInvoices.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:opacity-90 disabled:opacity-45"
              >
                <Plus className="h-4 w-4" />
                {tx.modal.submitBtn}
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}

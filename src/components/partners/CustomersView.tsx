"use client";

import React, { useMemo, useState } from "react";
import {
  Users,
  Wallet,
  CreditCard,
  AlertTriangle,
  Search,
  MessageCircle,
  X,
  Plus,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PartnersSubNav } from "@/components/partners/PartnersSubNav";
import { StockKpiCard } from "@/components/stocks/StockKpiCard";
import { formatFCFA, formatNumber } from "@/lib/format";
import type {
  CustomerRecord,
  CustomerSegment,
  CustomerStatus,
} from "@/types/partners";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useSalesStore } from "@/providers/SalesStoreProvider";
import { cn } from "@/lib/utils";

type CustomerFilter = "tous" | CustomerStatus;

const FILTER_KEYS: CustomerFilter[] = [
  "tous",
  "actif",
  "sous_surveillance",
  "bloque",
];

export function CustomersView() {
  const { locale, t } = useAppPreferences();
  const { customers, addCustomer } = useSalesStore();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<CustomerFilter>("tous");
  const [modalOpen, setModalOpen] = useState(false);

  const [nom, setNom] = useState("");
  const [segment, setSegment] = useState<CustomerSegment>("pme");
  const [adresse, setAdresse] = useState("");
  const [city, setCity] = useState("Dakar");
  const [country, setCountry] = useState("Sénégal");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [ninea, setNinea] = useState("");
  const [rccm, setRccm] = useState("");
  const [creditLimit, setCreditLimit] = useState("3000000");

  const tx = t.partnersModule.customersView;

  const stats = useMemo(() => {
    const activeCount = customers.filter((c) => c.statut === "actif").length;
    const totalSales = customers.reduce(
      (acc, c) => acc + c.totalFactureFCFA,
      0
    );
    const totalReceivables = customers.reduce(
      (acc, c) => acc + c.encoursFCFA,
      0
    );
    const watchCount = customers.filter(
      (c) => c.statut !== "actif" || c.facturesEnRetard > 0
    ).length;

    return { activeCount, totalSales, totalReceivables, watchCount };
  }, [customers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (filter !== "tous" && c.statut !== filter) return false;
      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        c.nom.toLowerCase().includes(q) ||
        c.ville.toLowerCase().includes(q) ||
        c.segment.toLowerCase().includes(q)
      );
    });
  }, [customers, search, filter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom.trim()) return;
    addCustomer({
      nom: nom.trim(),
      segment,
      adresse: adresse.trim() || undefined,
      ville: city.trim() || "Dakar",
      pays: country.trim() || "Sénégal",
      telephone: phone.trim(),
      email: email.trim(),
      ninea: ninea.trim() || undefined,
      rccm: rccm.trim() || undefined,
      plafondCreditFCFA: Math.max(0, Math.round(Number(creditLimit) || 0)),
    });
    setNom("");
    setAdresse("");
    setPhone("");
    setEmail("");
    setNinea("");
    setRccm("");
    setModalOpen(false);
  };

  const handleRemind = (cust: CustomerRecord) => {
    const msg = encodeURIComponent(
      `${t.modals.whatsappGreeting} ${cust.nom}, votre encours actuel est de ${formatFCFA(
        cust.encoursFCFA
      )}. Merci de régulariser — AZEE Management.`
    );
    window.open(`https://wa.me/?text=${msg}`, "_blank", "noopener,noreferrer");
  };

  return (
    <AppShell onQuickCreateInvoice={() => setModalOpen(true)}>
      <div className="space-y-5">
        <PartnersSubNav
          actionLabel={tx.newBtn}
          onAction={() => setModalOpen(true)}
        />

        <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <StockKpiCard
            icon={<Users className="h-[18px] w-[18px]" />}
            badgeText={`${customers.length}`}
            label={tx.kpis.active}
            value={formatNumber(stats.activeCount, locale)}
            footer={tx.kpis.activeFooter}
            tone="info"
          />
          <StockKpiCard
            icon={<Wallet className="h-[18px] w-[18px]" />}
            badgeText="CA"
            label={tx.kpis.totalSales}
            value={formatFCFA(stats.totalSales)}
            footer={tx.kpis.salesFooter}
            tone="primary"
          />
          <StockKpiCard
            icon={<CreditCard className="h-[18px] w-[18px]" />}
            badgeText="Due"
            label={tx.kpis.receivables}
            value={formatFCFA(stats.totalReceivables)}
            footer={tx.kpis.receivablesFooter}
            tone="warning"
          />
          <StockKpiCard
            icon={<AlertTriangle className="h-[18px] w-[18px]" />}
            badgeText={
              stats.watchCount > 0 ? `! ${stats.watchCount}` : "OK"
            }
            label={tx.kpis.overdueAccounts}
            value={formatNumber(stats.watchCount, locale)}
            footer={tx.kpis.overdueFooter}
            tone={stats.watchCount > 0 ? "danger" : "primary"}
          />
        </section>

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
                key === "tous"
                  ? customers.length
                  : customers.filter((c) => c.statut === key).length;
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
                  <span>{tx.filters[key]}</span>
                  <span className="rounded-full bg-hover-overlay px-1.5 py-0.2 text-[10px] tabular-nums">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border text-[11.5px] font-medium text-muted-foreground">
                  <th className="py-3 pl-5 pr-3">{tx.columns.code}</th>
                  <th className="px-3 py-3">{tx.columns.name}</th>
                  <th className="px-3 py-3">{tx.columns.segment}</th>
                  <th className="px-3 py-3">{tx.columns.creditUsage}</th>
                  <th className="px-3 py-3 text-right">
                    {tx.columns.totalBilled}
                  </th>
                  <th className="px-3 py-3 text-right">
                    {tx.columns.receivable}
                  </th>
                  <th className="px-3 py-3">{tx.columns.status}</th>
                  <th className="py-3 pl-3 pr-5 text-right">
                    {tx.columns.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-[13px]">
                {filtered.map((c) => {
                  const pct =
                    c.plafondCreditFCFA > 0
                      ? Math.min(
                          100,
                          Math.round(
                            (c.encoursFCFA / c.plafondCreditFCFA) * 100
                          )
                        )
                      : 0;
                  return (
                    <tr
                      key={c.id}
                      className="transition-colors hover:bg-surface-raised/80"
                    >
                      <td className="py-3.5 pl-5 pr-3 font-mono text-xs font-semibold text-primary">
                        {c.code}
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="font-medium text-foreground">{c.nom}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {c.ville}, {c.pays} · {c.telephone}
                        </p>
                      </td>
                      <td className="px-3 py-3.5 text-xs text-muted-foreground">
                        {tx.segmentLabels[c.segment]}
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="w-8 text-xs tabular-nums text-muted-foreground">
                            {pct}%
                          </span>
                          <div className="h-1.5 w-14 overflow-hidden rounded-full bg-border">
                            <div
                              className={cn(
                                "h-full rounded-full",
                                pct >= 80 ? "bg-danger" : "bg-primary"
                              )}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-right font-semibold tabular-nums text-foreground whitespace-nowrap">
                        {formatFCFA(c.totalFactureFCFA)}
                      </td>
                      <td className="px-3 py-3.5 text-right font-semibold tabular-nums whitespace-nowrap">
                        <span
                          className={
                            c.encoursFCFA > 0
                              ? "text-warning"
                              : "text-muted-foreground"
                          }
                        >
                          {formatFCFA(c.encoursFCFA)}
                        </span>
                      </td>
                      <td className="px-3 py-3.5">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
                            c.statut === "actif" &&
                              "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
                            c.statut === "sous_surveillance" &&
                              "border-orange-500/30 bg-orange-500/15 text-orange-700 dark:text-orange-400",
                            c.statut === "bloque" &&
                              "border-red-500/30 bg-red-500/15 text-red-700 dark:text-red-400"
                          )}
                        >
                          {tx.statusLabels[c.statut]}
                        </span>
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right">
                        {c.encoursFCFA > 0 && (
                          <button
                            type="button"
                            onClick={() => handleRemind(c)}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            {tx.whatsappReminder}
                          </button>
                        )}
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
                      {tx.empty}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-border md:hidden">
            {filtered.map((c) => (
              <div key={c.id} className="space-y-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-primary">
                    {c.code} · {tx.segmentLabels[c.segment]}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {c.ville}, {c.pays}
                  </span>
                </div>
                <p className="text-sm font-semibold text-foreground">{c.nom}</p>
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="text-muted-foreground">
                    {tx.columns.receivable} :{" "}
                    <strong className="text-warning">
                      {formatFCFA(c.encoursFCFA)}
                    </strong>
                  </span>
                  <span className="whitespace-nowrap font-bold tabular-nums text-foreground">
                    {formatFCFA(c.totalFactureFCFA)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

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

            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.nameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.segmentLabel}
                </label>
                <select
                  value={segment}
                  onChange={(e) =>
                    setSegment(e.target.value as CustomerSegment)
                  }
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                >
                  <option value="grossiste">{tx.segmentLabels.grossiste}</option>
                  <option value="pme">{tx.segmentLabels.pme}</option>
                  <option value="institution">
                    {tx.segmentLabels.institution}
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.creditLimitLabel}
                </label>
                <input
                  type="number"
                  min="0"
                  step="50000"
                  value={creditLimit}
                  onChange={(e) => setCreditLimit(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm tabular-nums text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.cityLabel}
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.countryLabel}
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.phoneLabel}
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.addressLabel}
                </label>
                <input
                  type="text"
                  value={adresse}
                  onChange={(e) => setAdresse(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.emailLabel}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.nineaLabel}
                </label>
                <input
                  type="text"
                  value={ninea}
                  onChange={(e) => setNinea(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 font-mono text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.rccmLabel}
                </label>
                <input
                  type="text"
                  value={rccm}
                  onChange={(e) => setRccm(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 font-mono text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>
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
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:opacity-90"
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

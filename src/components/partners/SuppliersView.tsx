"use client";

import React, { useMemo, useState } from "react";
import {
  Building2,
  Wallet,
  Clock,
  AlertCircle,
  Search,
  X,
  Plus,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PartnersSubNav } from "@/components/partners/PartnersSubNav";
import { StockKpiCard } from "@/components/stocks/StockKpiCard";
import { STOCK_CATEGORIES } from "@/lib/stock-helpers";
import { formatFCFA, formatNumber } from "@/lib/format";
import type { SupplierRecord, SupplierStatus } from "@/types/partners";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useSalesStore } from "@/providers/SalesStoreProvider";
import { cn } from "@/lib/utils";

type SupplierFilter = "tous" | SupplierStatus;

const FILTER_KEYS: SupplierFilter[] = ["tous", "actif", "en_revue"];

export function SuppliersView() {
  const { locale, t } = useAppPreferences();
  const { suppliers, addSupplier } = useSalesStore();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<SupplierFilter>("tous");
  const [modalOpen, setModalOpen] = useState(false);

  const [nom, setNom] = useState("");
  const [category, setCategory] = useState<string>(STOCK_CATEGORIES[0]);
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [leadTime, setLeadTime] = useState("5");

  const tx = t.partnersModule.suppliersView;

  const stats = useMemo(() => {
    const activeCount = suppliers.filter((s) => s.statut === "actif").length;
    const totalPurchases = suppliers.reduce(
      (acc, s) => acc + s.totalAchatsFCFA,
      0
    );
    const totalPayable = suppliers.reduce((acc, s) => acc + s.soldeDuFCFA, 0);
    const avgLead =
      suppliers.length > 0
        ? Math.round(
            suppliers.reduce((acc, s) => acc + s.delaiMoyenJours, 0) /
              suppliers.length
          )
        : 0;

    return { activeCount, totalPurchases, totalPayable, avgLead };
  }, [suppliers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return suppliers.filter((s) => {
      if (filter !== "tous" && s.statut !== filter) return false;
      if (!q) return true;
      return (
        s.code.toLowerCase().includes(q) ||
        s.nom.toLowerCase().includes(q) ||
        s.ville.toLowerCase().includes(q) ||
        s.categoriePrincipale.toLowerCase().includes(q)
      );
    });
  }, [suppliers, search, filter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom.trim()) return;
    addSupplier({
      nom: nom.trim(),
      categoriePrincipale: category,
      ville: city.trim() || "Dakar",
      pays: country.trim() || "Sénégal",
      telephone: phone.trim(),
      email: email.trim() || "contact@fournisseur.com",
      delaiMoyenJours: Math.max(1, Math.round(Number(leadTime) || 5)),
    });
    setNom("");
    setEmail("");
    setModalOpen(false);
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
            icon={<Building2 className="h-[18px] w-[18px]" />}
            badgeText={`${suppliers.length}`}
            label={tx.kpis.active}
            value={formatNumber(stats.activeCount, locale)}
            footer={tx.kpis.activeFooter}
            tone="info"
          />
          <StockKpiCard
            icon={<Wallet className="h-[18px] w-[18px]" />}
            badgeText="ACH"
            label={tx.kpis.totalPurchases}
            value={formatFCFA(stats.totalPurchases)}
            footer={tx.kpis.purchasesFooter}
            tone="primary"
          />
          <StockKpiCard
            icon={<AlertCircle className="h-[18px] w-[18px]" />}
            badgeText="Due"
            label={tx.kpis.payableBalance}
            value={formatFCFA(stats.totalPayable)}
            footer={tx.kpis.payableFooter}
            tone={stats.totalPayable > 0 ? "warning" : "primary"}
          />
          <StockKpiCard
            icon={<Clock className="h-[18px] w-[18px]" />}
            badgeText="Lead"
            label={tx.kpis.avgLeadTime}
            value={`${stats.avgLead} ${tx.kpis.leadTimeUnit}`}
            footer={tx.kpis.avgLeadTime}
            tone="primary"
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
                  ? suppliers.length
                  : suppliers.filter((s) => s.statut === key).length;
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
                  <th className="px-3 py-3">{tx.columns.category}</th>
                  <th className="px-3 py-3">{tx.columns.leadTime}</th>
                  <th className="px-3 py-3">{tx.columns.orders}</th>
                  <th className="px-3 py-3 text-right">
                    {tx.columns.totalPurchases}
                  </th>
                  <th className="px-3 py-3 text-right">
                    {tx.columns.balance}
                  </th>
                  <th className="py-3 pl-3 pr-5">{tx.columns.status}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-[13px]">
                {filtered.map((s) => (
                  <tr
                    key={s.id}
                    className="transition-colors hover:bg-surface-raised/80"
                  >
                    <td className="py-3.5 pl-5 pr-3 font-mono text-xs font-semibold text-primary">
                      {s.code}
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-medium text-foreground">{s.nom}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {s.ville}, {s.pays} · {s.telephone}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 text-xs text-muted-foreground">
                      {s.categoriePrincipale}
                    </td>
                    <td className="px-3 py-3.5 text-xs tabular-nums text-muted-foreground">
                      {s.delaiMoyenJours} {tx.kpis.leadTimeUnit}
                    </td>
                    <td className="px-3 py-3.5 tabular-nums text-foreground">
                      {s.commandesTotal}
                    </td>
                    <td className="px-3 py-3.5 text-right font-semibold tabular-nums text-foreground whitespace-nowrap">
                      {formatFCFA(s.totalAchatsFCFA)}
                    </td>
                    <td className="px-3 py-3.5 text-right font-semibold tabular-nums whitespace-nowrap">
                      <span
                        className={
                          s.soldeDuFCFA > 0
                            ? "text-warning"
                            : "text-muted-foreground"
                        }
                      >
                        {formatFCFA(s.soldeDuFCFA)}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 pr-5">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
                          s.statut === "actif"
                            ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                            : "border-orange-500/30 bg-orange-500/15 text-orange-700 dark:text-orange-400"
                        )}
                      >
                        {tx.statusLabels[s.statut]}
                      </span>
                    </td>
                  </tr>
                ))}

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
            {filtered.map((s) => (
              <div key={s.id} className="space-y-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-primary">
                    {s.code}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {s.ville}, {s.pays}
                  </span>
                </div>
                <p className="text-sm font-semibold text-foreground">{s.nom}</p>
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="text-muted-foreground">
                    {s.categoriePrincipale}
                  </span>
                  <span className="whitespace-nowrap font-bold tabular-nums text-foreground">
                    {formatFCFA(s.totalAchatsFCFA)}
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
                  {tx.modal.categoryLabel}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-2.5 py-2 text-xs text-foreground focus:border-primary/60 focus:outline-none"
                >
                  {STOCK_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.leadTimeLabel}
                </label>
                <input
                  type="number"
                  min="1"
                  value={leadTime}
                  onChange={(e) => setLeadTime(e.target.value)}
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

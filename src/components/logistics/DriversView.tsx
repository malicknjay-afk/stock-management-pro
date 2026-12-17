"use client";

import React, { useMemo, useState } from "react";
import {
  Users,
  Truck,
  CheckCircle2,
  Banknote,
  Search,
  Phone,
  MapPin,
  X,
  Plus,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ShippingSubNav } from "@/components/logistics/ShippingSubNav";
import { DriverStatusBadge } from "@/components/logistics/LogisticsBadges";
import { StockKpiCard } from "@/components/stocks/StockKpiCard";
import { formatFCFA, formatNumber } from "@/lib/format";
import type { DriverType } from "@/types/logistics";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useLogisticsStore } from "@/providers/LogisticsStoreProvider";

export function DriversView() {
  const { locale, t } = useAppPreferences();
  const { drivers, createDriver, reconcileDriverCash } = useLogisticsStore();

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("+221 77 000 00 00");
  const [type, setType] = useState<DriverType>("interne");
  const [city, setCity] = useState("Dakar");
  const [vehicle, setVehicle] = useState("");

  const tx = t.logisticsModule.driversView;

  const stats = useMemo(() => {
    const onRoute = drivers.filter((d) => d.statut === "en_tournee").length;
    const avgSuccess =
      drivers.length > 0
        ? Math.round(
            drivers.reduce((acc, d) => acc + d.tauxReussite, 0) / drivers.length
          )
        : 0;
    const cashToRemit = drivers.reduce(
      (acc, d) => acc + d.especesAReverserFCFA,
      0
    );

    return {
      total: drivers.length,
      onRoute,
      avgSuccess,
      cashToRemit,
    };
  }, [drivers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return drivers;
    return drivers.filter(
      (d) =>
        d.code.toLowerCase().includes(q) ||
        d.nom.toLowerCase().includes(q) ||
        d.ville.toLowerCase().includes(q) ||
        d.vehicule.toLowerCase().includes(q)
    );
  }, [drivers, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom.trim()) return;
    createDriver({
      nom,
      telephone,
      type,
      ville: city,
      vehicule: vehicle,
    });
    setNom("");
    setVehicle("");
    setModalOpen(false);
  };

  return (
    <AppShell onQuickCreateInvoice={() => setModalOpen(true)}>
      <div className="space-y-5">
        <ShippingSubNav
          actionLabel={tx.newBtn}
          onAction={() => setModalOpen(true)}
        />

        {/* 4 KPI Cards */}
        <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <StockKpiCard
            icon={<Users className="h-[18px] w-[18px]" />}
            badgeText={`${stats.total}`}
            label={tx.kpis.totalDrivers}
            value={formatNumber(stats.total, locale)}
            footer={tx.kpis.totalFooter}
            tone="info"
          />
          <StockKpiCard
            icon={<Truck className="h-[18px] w-[18px]" />}
            badgeText="Live"
            label={tx.kpis.onRoute}
            value={formatNumber(stats.onRoute, locale)}
            footer={tx.kpis.onRouteFooter}
            tone="primary"
          />
          <StockKpiCard
            icon={<CheckCircle2 className="h-[18px] w-[18px]" />}
            badgeText={`${stats.avgSuccess}%`}
            label={tx.kpis.avgSuccess}
            value={`${stats.avgSuccess} %`}
            footer={tx.kpis.avgFooter}
            tone="primary"
          />
          <StockKpiCard
            icon={<Banknote className="h-[18px] w-[18px]" />}
            badgeText="COD"
            label={tx.kpis.cashToRemit}
            value={formatFCFA(stats.cashToRemit)}
            footer={tx.kpis.cashFooter}
            tone={stats.cashToRemit > 0 ? "warning" : "primary"}
          />
        </section>

        {/* Search */}
        <section className="azee-card p-4 sm:p-5">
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
        </section>

        {/* Drivers Cards Grid */}
        {filtered.length === 0 ? (
          <div className="azee-card py-12 text-center text-xs text-muted-foreground">
            {tx.empty}
          </div>
        ) : (
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filtered.map((drv) => (
              <article key={drv.id} className="azee-card p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-primary">
                        {drv.code}
                      </span>
                      <h2 className="text-base font-bold text-foreground">
                        {drv.nom}
                      </h2>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {tx.typeLabels[drv.type]} · {drv.vehicule}
                    </p>
                  </div>
                  <DriverStatusBadge status={drv.statut} />
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-surface-sunken p-3.5 text-xs">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    <span>{drv.ville}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-3.5 w-3.5 text-info" />
                    <span>{drv.telephone}</span>
                  </div>
                  <div>
                    <span className="font-bold tabular-nums text-foreground">
                      {drv.livraisonsJour}
                    </span>{" "}
                    <span className="text-muted-foreground">
                      {tx.deliveriesToday}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">
                      {tx.successRate} :{" "}
                    </span>
                    <span className="font-bold tabular-nums text-primary">
                      {drv.tauxReussite} %
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3">
                  <div>
                    <p className="text-[11px] text-muted-foreground">
                      {tx.cashDue}
                    </p>
                    <p className="whitespace-nowrap text-base font-bold tabular-nums text-foreground">
                      {formatFCFA(drv.especesAReverserFCFA)}
                    </p>
                  </div>

                  {drv.especesAReverserFCFA > 0 ? (
                    <button
                      type="button"
                      onClick={() => reconcileDriverCash(drv.id)}
                      className="rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground shadow-glow hover:opacity-90"
                    >
                      {tx.reconcileBtn}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                      <CheckCircle2 className="h-4 w-4" />
                      {tx.settledLabel}
                    </span>
                  )}
                </div>
              </article>
            ))}
          </section>
        )}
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

            <div className="mt-5 space-y-3.5">
              <div>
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

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.modal.typeLabel}
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as DriverType)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                  >
                    <option value="interne">{tx.typeLabels.interne}</option>
                    <option value="transporteur">
                      {tx.typeLabels.transporteur}
                    </option>
                  </select>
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
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.phoneLabel}
                </label>
                <input
                  type="text"
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.vehicleLabel}
                </label>
                <input
                  type="text"
                  value={vehicle}
                  onChange={(e) => setVehicle(e.target.value)}
                  placeholder="Fourgonnette · DK-..."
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

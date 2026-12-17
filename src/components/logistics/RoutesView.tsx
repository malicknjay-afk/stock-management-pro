"use client";

import React, { useMemo, useState } from "react";
import {
  Map,
  Navigation,
  CheckCircle2,
  Banknote,
  Search,
  X,
  Plus,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ShippingSubNav } from "@/components/logistics/ShippingSubNav";
import { RouteStatusBadge } from "@/components/logistics/LogisticsBadges";
import { StockKpiCard } from "@/components/stocks/StockKpiCard";
import { formatDateFR, formatFCFA, formatNumber } from "@/lib/format";
import type { RouteStatus } from "@/types/logistics";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useLogisticsStore } from "@/providers/LogisticsStoreProvider";
import { useStockStore } from "@/providers/StockStoreProvider";
import { cn } from "@/lib/utils";

type RouteFilter = "toutes" | RouteStatus;

const FILTER_KEYS: RouteFilter[] = [
  "toutes",
  "planifiee",
  "en_cours",
  "terminee",
];

export function RoutesView() {
  const { locale, t } = useAppPreferences();
  const { routes, drivers, createRoute, updateRouteStatus } =
    useLogisticsStore();
  const { warehouses } = useStockStore();

  const warehouseNames = useMemo(
    () => warehouses.map((w) => w.name),
    [warehouses]
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<RouteFilter>("toutes");
  const [modalOpen, setModalOpen] = useState(false);

  const [zone, setZone] = useState("");
  const [warehouse, setWarehouse] = useState("");
  const [driverId, setDriverId] = useState("");
  const [stops, setStops] = useState("1");
  const [cod, setCod] = useState("0");

  const effectiveWarehouse = warehouse || warehouseNames[0] || "";
  const effectiveDriverId = driverId || drivers[0]?.id || "";

  const tx = t.logisticsModule.routesView;

  const stats = useMemo(() => {
    const active = routes.filter((r) => r.statut === "en_cours").length;
    const totalStops = routes.reduce((acc, r) => acc + r.arretsTotal, 0);
    const doneStops = routes.reduce((acc, r) => acc + r.arretsLivres, 0);
    const codPlanned = routes
      .filter((r) => r.statut !== "terminee")
      .reduce((acc, r) => acc + r.codAttenduFCFA, 0);

    return {
      total: routes.length,
      active,
      totalStops,
      doneStops,
      codPlanned,
    };
  }, [routes]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return routes.filter((r) => {
      if (statusFilter !== "toutes" && r.statut !== statusFilter) return false;
      if (!q) return true;
      return (
        r.numero.toLowerCase().includes(q) ||
        r.zone.toLowerCase().includes(q) ||
        r.livreurNom.toLowerCase().includes(q)
      );
    });
  }, [routes, search, statusFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!zone.trim()) return;
    createRoute({
      zone,
      entrepot: effectiveWarehouse,
      driverId: effectiveDriverId,
      arretsTotal: Number(stops) || 1,
      codAttenduFCFA: Number(cod) || 0,
    });
    setZone("");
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
            icon={<Map className="h-[18px] w-[18px]" />}
            badgeText={`${stats.total} TRN`}
            label={tx.kpis.totalRoutes}
            value={formatNumber(stats.total, locale)}
            footer={tx.kpis.totalFooter}
            tone="info"
          />
          <StockKpiCard
            icon={<Navigation className="h-[18px] w-[18px]" />}
            badgeText="Live"
            label={tx.kpis.activeRoutes}
            value={formatNumber(stats.active, locale)}
            footer={tx.kpis.activeFooter}
            tone="primary"
          />
          <StockKpiCard
            icon={<CheckCircle2 className="h-[18px] w-[18px]" />}
            badgeText={`${stats.doneStops}/${stats.totalStops}`}
            label={tx.kpis.stopsProgress}
            value={
              stats.totalStops > 0
                ? `${Math.round((stats.doneStops / stats.totalStops) * 100)} %`
                : "0 %"
            }
            footer={tx.kpis.stopsFooter}
            tone="primary"
          />
          <StockKpiCard
            icon={<Banknote className="h-[18px] w-[18px]" />}
            badgeText="COD"
            label={tx.kpis.codPlanned}
            value={formatFCFA(stats.codPlanned)}
            footer={tx.kpis.codFooter}
            tone="warning"
          />
        </section>

        {/* Routes Table Card */}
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
                  ? routes.length
                  : routes.filter((r) => r.statut === key).length;
              const active = statusFilter === key;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStatusFilter(key)}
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
                  <th className="py-3 pl-5 pr-3">{tx.columns.number}</th>
                  <th className="px-3 py-3">{tx.columns.zone}</th>
                  <th className="px-3 py-3">{tx.columns.driverVehicle}</th>
                  <th className="px-3 py-3">{tx.columns.date}</th>
                  <th className="px-3 py-3">{tx.columns.progress}</th>
                  <th className="px-3 py-3 text-right">{tx.columns.cod}</th>
                  <th className="px-3 py-3">{tx.columns.status}</th>
                  <th className="py-3 pl-3 pr-5 text-right">
                    {tx.columns.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-[13px]">
                {filtered.map((r) => {
                  const pct =
                    r.arretsTotal > 0
                      ? Math.round((r.arretsLivres / r.arretsTotal) * 100)
                      : 0;
                  return (
                    <tr
                      key={r.id}
                      className="transition-colors hover:bg-surface-raised/80"
                    >
                      <td className="py-3.5 pl-5 pr-3 font-mono text-[12.5px] font-semibold text-primary">
                        {r.numero}
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="font-medium text-foreground">{r.zone}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {r.entrepot}
                        </p>
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="font-medium text-foreground">
                          {r.livreurNom}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {r.vehicule}
                        </p>
                      </td>
                      <td className="px-3 py-3.5 tabular-nums text-muted-foreground">
                        {formatDateFR(r.dateTournee)}
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium tabular-nums text-foreground">
                            {r.arretsLivres}/{r.arretsTotal}
                          </span>
                          <div className="h-1.5 w-14 overflow-hidden rounded-full bg-border">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-right font-semibold tabular-nums text-foreground whitespace-nowrap">
                        {formatFCFA(r.codAttenduFCFA)}
                      </td>
                      <td className="px-3 py-3.5">
                        <RouteStatusBadge status={r.statut} />
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right">
                        {r.statut === "planifiee" && (
                          <button
                            type="button"
                            onClick={() => updateRouteStatus(r.id, "en_cours")}
                            className="rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary/20"
                          >
                            {tx.startBtn}
                          </button>
                        )}
                        {r.statut === "en_cours" && (
                          <button
                            type="button"
                            onClick={() => updateRouteStatus(r.id, "terminee")}
                            className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/25"
                          >
                            {tx.finishBtn}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-border md:hidden">
            {filtered.map((r) => (
              <div key={r.id} className="space-y-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-primary">
                    {r.numero}
                  </span>
                  <RouteStatusBadge status={r.statut} />
                </div>
                <p className="text-sm font-semibold text-foreground">{r.zone}</p>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    {r.livreurNom} · {r.arretsLivres}/{r.arretsTotal}
                  </span>
                  <span className="font-bold tabular-nums text-foreground">
                    {formatFCFA(r.codAttenduFCFA)}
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

            <div className="mt-5 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.zoneLabel}
                </label>
                <input
                  type="text"
                  required
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                  placeholder="Dakar Centre · Médina"
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.modal.warehouseLabel}
                  </label>
                  {warehouseNames.length > 0 ? (
                    <select
                      value={effectiveWarehouse}
                      onChange={(e) => setWarehouse(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-2.5 py-2 text-xs text-foreground focus:border-primary/60 focus:outline-none"
                    >
                      {warehouseNames.map((wh) => (
                        <option key={wh} value={wh}>
                          {wh}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={warehouse}
                      onChange={(e) => setWarehouse(e.target.value)}
                      placeholder={tx.modal.warehouseLabel}
                      className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-2.5 py-2 text-xs text-foreground focus:border-primary/60 focus:outline-none"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.modal.driverLabel}
                  </label>
                  <select
                    value={driverId}
                    onChange={(e) => setDriverId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-2.5 py-2 text-xs text-foreground focus:border-primary/60 focus:outline-none"
                  >
                    {drivers.map((drv) => (
                      <option key={drv.id} value={drv.id}>
                        {drv.nom}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.modal.stopsLabel}
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={stops}
                    onChange={(e) => setStops(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm tabular-nums text-foreground focus:border-primary/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.modal.codLabel}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="500"
                    value={cod}
                    onChange={(e) => setCod(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm tabular-nums text-foreground focus:border-primary/60 focus:outline-none"
                  />
                </div>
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

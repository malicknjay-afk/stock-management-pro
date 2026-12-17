"use client";

import React, { useMemo, useState } from "react";
import {
  Truck,
  Navigation,
  Banknote,
  AlertTriangle,
  Search,
  Eye,
  X,
  Plus,
  MapPin,
  User,
  Calendar,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ShippingSubNav } from "@/components/logistics/ShippingSubNav";
import { DeliveryStatusBadge } from "@/components/logistics/LogisticsBadges";
import { StockKpiCard } from "@/components/stocks/StockKpiCard";
import { formatDateFR, formatFCFA, formatNumber } from "@/lib/format";
import type { DeliveryStatus } from "@/types/logistics";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useLogisticsStore } from "@/providers/LogisticsStoreProvider";
import { cn } from "@/lib/utils";

type DeliveryFilter = "toutes" | DeliveryStatus;

const FILTER_KEYS: DeliveryFilter[] = [
  "toutes",
  "planifiee",
  "prete",
  "en_cours",
  "livree",
  "echec",
  "reprogrammee",
];

export function DeliveriesView() {
  const { locale, t } = useAppPreferences();
  const { deliveries, drivers, createDelivery, updateDeliveryStatus } =
    useLogisticsStore();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<DeliveryFilter>("toutes");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [failReason, setFailReason] = useState("");

  // Modal Form State
  const [orderNum, setOrderNum] = useState("CMD-2026-0036");
  const [client, setClient] = useState("");
  const [city, setCity] = useState("Dakar");
  const [address, setAddress] = useState("");
  const [driverId, setDriverId] = useState(drivers[0]?.id ?? "");
  const [datePrevue, setDatePrevue] = useState("2026-12-18");
  const [codAmount, setCodAmount] = useState("0");

  const tx = t.logisticsModule.deliveriesView;
  const selectedDelivery =
    deliveries.find((d) => d.id === selectedId) ?? null;

  const stats = useMemo(() => {
    const inTransit = deliveries.filter(
      (d) =>
        d.statut === "en_cours" ||
        d.statut === "prete" ||
        d.statut === "en_preparation"
    ).length;
    const codExpected = deliveries
      .filter((d) => !d.codCollecte && d.statut !== "echec")
      .reduce((acc, d) => acc + d.montantCOD_FCFA, 0);
    const failed = deliveries.filter((d) => d.statut === "echec").length;

    return {
      total: deliveries.length,
      inTransit,
      codExpected,
      failed,
    };
  }, [deliveries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return deliveries.filter((d) => {
      if (statusFilter !== "toutes" && d.statut !== statusFilter) return false;
      if (!q) return true;
      return (
        d.numero.toLowerCase().includes(q) ||
        d.commandeNumero.toLowerCase().includes(q) ||
        d.client.toLowerCase().includes(q) ||
        d.livreurNom.toLowerCase().includes(q) ||
        d.ville.toLowerCase().includes(q)
      );
    });
  }, [deliveries, search, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!client.trim()) return;
    createDelivery({
      commandeNumero: orderNum,
      client,
      ville: city,
      adresse: address,
      driverId: driverId || drivers[0]?.id,
      datePrevue,
      montantCOD_FCFA: Number(codAmount) || 0,
    });
    setClient("");
    setAddress("");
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
            icon={<Truck className="h-[18px] w-[18px]" />}
            badgeText={`${stats.total} LIV`}
            label={tx.kpis.today}
            value={formatNumber(stats.total, locale)}
            footer={tx.kpis.todayFooter}
            tone="info"
          />
          <StockKpiCard
            icon={<Navigation className="h-[18px] w-[18px]" />}
            badgeText="Transit"
            label={tx.kpis.inTransit}
            value={formatNumber(stats.inTransit, locale)}
            footer={tx.kpis.inTransitFooter}
            tone="primary"
          />
          <StockKpiCard
            icon={<Banknote className="h-[18px] w-[18px]" />}
            badgeText="COD"
            label={tx.kpis.codExpected}
            value={formatFCFA(stats.codExpected)}
            footer={tx.kpis.codFooter}
            tone="warning"
          />
          <StockKpiCard
            icon={<AlertTriangle className="h-[18px] w-[18px]" />}
            badgeText={stats.failed > 0 ? `! ${stats.failed}` : "0"}
            label={tx.kpis.failed}
            value={formatNumber(stats.failed, locale)}
            footer={tx.kpis.failedFooter}
            tone="danger"
          />
        </section>

        {/* Deliveries Table Card */}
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
                  ? deliveries.length
                  : deliveries.filter((d) => d.statut === key).length;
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

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border text-[11.5px] font-medium text-muted-foreground">
                  <th className="py-3 pl-5 pr-3">{tx.columns.number}</th>
                  <th className="px-3 py-3">{tx.columns.orderRoute}</th>
                  <th className="px-3 py-3">{tx.columns.clientAddress}</th>
                  <th className="px-3 py-3">{tx.columns.driver}</th>
                  <th className="px-3 py-3">{tx.columns.date}</th>
                  <th className="px-3 py-3 text-right">{tx.columns.cod}</th>
                  <th className="px-3 py-3">{tx.columns.status}</th>
                  <th className="py-3 pl-3 pr-5 text-right">
                    {tx.columns.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-[13px]">
                {filtered.map((d) => (
                  <tr
                    key={d.id}
                    onClick={() => setSelectedId(d.id)}
                    className="group cursor-pointer transition-colors hover:bg-surface-raised/80"
                  >
                    <td className="py-3.5 pl-5 pr-3 font-mono text-[12.5px] font-semibold text-foreground group-hover:text-primary transition-colors">
                      {d.numero}
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-mono text-xs font-medium text-foreground">
                        {d.commandeNumero}
                      </p>
                      {d.tourneeNumero && (
                        <p className="font-mono text-[10.5px] text-muted-foreground">
                          {d.tourneeNumero}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-medium text-foreground">{d.client}</p>
                      <p className="max-w-[200px] truncate text-[11px] text-muted-foreground">
                        {d.ville} · {d.adresse}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 text-xs text-foreground">
                      {d.livreurNom}
                    </td>
                    <td className="px-3 py-3.5 tabular-nums text-muted-foreground">
                      {formatDateFR(d.datePrevue)}
                    </td>
                    <td className="px-3 py-3.5 text-right whitespace-nowrap">
                      {d.montantCOD_FCFA > 0 ? (
                        <span className="font-semibold tabular-nums text-foreground">
                          {formatFCFA(d.montantCOD_FCFA)}
                        </span>
                      ) : (
                        <span className="text-[11px] text-muted-foreground">
                          {tx.noCod}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3.5">
                      <DeliveryStatusBadge status={d.statut} />
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(d.id);
                        }}
                        aria-label={d.numero}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-sunken text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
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

          {/* Mobile Stacked Cards */}
          <div className="divide-y divide-border md:hidden">
            {filtered.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedId(d.id)}
                className="flex w-full flex-col gap-2 p-4 text-left hover:bg-surface-raised"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-primary">
                    {d.numero} · {d.commandeNumero}
                  </span>
                  <DeliveryStatusBadge status={d.statut} compact />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {d.client}
                </p>
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="text-muted-foreground">
                    {d.livreurNom} · {formatDateFR(d.datePrevue)}
                  </span>
                  <span className="shrink-0 whitespace-nowrap font-bold tabular-nums text-foreground">
                    {d.montantCOD_FCFA > 0
                      ? formatFCFA(d.montantCOD_FCFA)
                      : tx.noCod}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Delivery Detail Drawer */}
      {selectedDelivery && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={selectedDelivery.numero}
        >
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setSelectedId(null)}
          />

          <div className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-border-strong bg-surface shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                  {tx.drawer.kicker}
                </p>
                <div className="mt-1 flex items-center gap-2.5">
                  <h3 className="font-mono text-lg font-bold text-foreground">
                    {selectedDelivery.numero}
                  </h3>
                  <DeliveryStatusBadge status={selectedDelivery.statut} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label={t.common.close}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-sunken text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-surface-sunken p-4 text-xs sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  <div>
                    <p className="text-muted-foreground">{tx.drawer.client}</p>
                    <p className="font-semibold text-foreground">
                      {selectedDelivery.client}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {selectedDelivery.adresse}, {selectedDelivery.ville}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <User className="mt-0.5 h-3.5 w-3.5 shrink-0 text-info" />
                  <div>
                    <p className="text-muted-foreground">{tx.drawer.driver}</p>
                    <p className="font-semibold text-foreground">
                      {selectedDelivery.livreurNom}
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {selectedDelivery.tourneeNumero ?? "—"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground">
                      {tx.drawer.warehouse}
                    </p>
                    <p className="font-medium text-foreground">
                      {selectedDelivery.entrepot}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                  <div>
                    <p className="text-muted-foreground">{tx.drawer.date}</p>
                    <p className="font-medium tabular-nums text-foreground">
                      {formatDateFR(selectedDelivery.datePrevue)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface-sunken p-4 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {tx.drawer.codAmount}
                  </span>
                  <span className="font-bold tabular-nums text-foreground">
                    {selectedDelivery.montantCOD_FCFA > 0
                      ? formatFCFA(selectedDelivery.montantCOD_FCFA)
                      : tx.noCod}
                  </span>
                </div>
                {selectedDelivery.montantCOD_FCFA > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Statut COD</span>
                    <span
                      className={
                        selectedDelivery.codCollecte
                          ? "font-semibold text-primary"
                          : "font-semibold text-warning"
                      }
                    >
                      {selectedDelivery.codCollecte
                        ? tx.drawer.codCollected
                        : tx.drawer.codPending}
                    </span>
                  </div>
                )}
                {selectedDelivery.preuve && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      {tx.drawer.proof}
                    </span>
                    <span className="font-semibold text-primary">
                      {tx.proofLabels[selectedDelivery.preuve]}
                    </span>
                  </div>
                )}
              </div>

              {selectedDelivery.motifEchec && (
                <div className="rounded-xl border border-danger/30 bg-danger/10 p-3.5 text-xs text-danger">
                  <p className="font-semibold">{tx.drawer.failReason}</p>
                  <p className="mt-0.5">{selectedDelivery.motifEchec}</p>
                </div>
              )}

              {(selectedDelivery.statut === "en_cours" ||
                selectedDelivery.statut === "prete") && (
                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.drawer.failReason}
                  </label>
                  <input
                    type="text"
                    value={failReason}
                    onChange={(e) => setFailReason(e.target.value)}
                    placeholder={tx.drawer.failReasonPlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-xs text-foreground focus:border-primary/60 focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 border-t border-border bg-sidebar p-4">
              {(selectedDelivery.statut === "planifiee" ||
                selectedDelivery.statut === "prete" ||
                selectedDelivery.statut === "reprogrammee") && (
                <button
                  type="button"
                  onClick={() =>
                    updateDeliveryStatus({
                      deliveryId: selectedDelivery.id,
                      status: "en_cours",
                    })
                  }
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground hover:opacity-90"
                >
                  <Truck className="h-4 w-4" />
                  {tx.drawer.dispatchBtn}
                </button>
              )}

              {selectedDelivery.statut === "en_cours" && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      updateDeliveryStatus({
                        deliveryId: selectedDelivery.id,
                        status: "livree",
                      })
                    }
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground hover:opacity-90"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {tx.drawer.markDeliveredBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateDeliveryStatus({
                        deliveryId: selectedDelivery.id,
                        status: "echec",
                        motifEchec: failReason,
                      });
                      setFailReason("");
                    }}
                    className="rounded-xl border border-danger/35 bg-danger/15 px-3.5 py-2.5 text-xs font-semibold text-danger hover:bg-danger/25"
                  >
                    {tx.drawer.markFailedBtn}
                  </button>
                </>
              )}

              {selectedDelivery.statut === "echec" && (
                <button
                  type="button"
                  onClick={() =>
                    updateDeliveryStatus({
                      deliveryId: selectedDelivery.id,
                      status: "reprogrammee",
                    })
                  }
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-primary/35 bg-primary/15 px-4 py-2.5 text-xs font-bold text-primary hover:bg-primary/25"
                >
                  <RotateCcw className="h-4 w-4" />
                  {tx.drawer.rescheduleBtn}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* New Delivery Modal */}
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
            onSubmit={handleCreate}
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
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.modal.orderLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={orderNum}
                    onChange={(e) => setOrderNum(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 font-mono text-xs text-foreground focus:border-primary/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.modal.dateLabel}
                  </label>
                  <input
                    type="date"
                    value={datePrevue}
                    onChange={(e) => setDatePrevue(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-2.5 py-2 text-xs text-foreground focus:border-primary/60 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.modal.clientLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={client}
                    onChange={(e) => setClient(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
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
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.addressLabel}
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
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

                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.modal.codLabel}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="500"
                    value={codAmount}
                    onChange={(e) => setCodAmount(e.target.value)}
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

"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Calendar,
  Receipt,
  CreditCard,
  ArrowLeftRight,
  ShoppingBag,
  X,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import {
  HeroBanner,
  getLocalTodayISO,
} from "@/components/dashboard/HeroBanner";
import { StatCard } from "@/components/dashboard/StatCard";
import { RevenueAreaChart } from "@/components/dashboard/RevenueAreaChart";
import { DistributionDonutChart } from "@/components/dashboard/DistributionDonutChart";
import { RecentInvoicesTable } from "@/components/dashboard/RecentInvoicesTable";
import { TopProductsCard } from "@/components/dashboard/TopProductsCard";
import {
  AlertsWidget,
  RecentMovementsWidget,
  WarehouseStatusWidget,
  type LiveMovementDisplayItem,
} from "@/components/dashboard/RightRailWidgets";
import { InvoiceDetailModal } from "@/components/dashboard/InvoiceDetailModal";
import { NewInvoiceModal } from "@/components/dashboard/NewInvoiceModal";
import { formatDateFR, formatFCFA, formatNumber } from "@/lib/format";
import type { Invoice, InvoiceStatus, KpiStat } from "@/types/dashboard";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useSalesStore } from "@/providers/SalesStoreProvider";
import { useStockStore } from "@/providers/StockStoreProvider";

export function DashboardView() {
  const { locale, t } = useAppPreferences();
  const { invoices, payments, orders, createInvoice, updateInvoiceStatus } =
    useSalesStore();
  const { articles, ledger } = useStockStore();

  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(
    null
  );
  const [newInvoiceOpen, setNewInvoiceOpen] = useState(false);
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>("all");
  const [selectedDate, setSelectedDate] = useState<string | null>(
    "2026-12-17"
  );

  useEffect(() => {
    setSelectedDate(getLocalTodayISO());
  }, []);

  const selectedInvoice =
    invoices.find((inv) => inv.id === selectedInvoiceId) ?? null;

  // Flatten live stock movements across ledger & articles with their ISO date
  const liveMovements = useMemo<LiveMovementDisplayItem[]>(() => {
    const seen = new Set<string>();
    const rows: LiveMovementDisplayItem[] = [];

    for (const m of ledger) {
      if (seen.has(m.id)) continue;
      seen.add(m.id);
      const mappedType: LiveMovementDisplayItem["type"] =
        m.type === "entree"
          ? "in"
          : m.type === "transfert"
          ? "transfer"
          : m.type === "ajustement"
          ? "order"
          : "out";
      rows.push({
        id: m.id,
        code: m.numero,
        label: `${m.articleDesignation} · ${m.motif}`,
        deltaLabel: `${m.quantiteDelta > 0 ? "+" : ""}${m.quantiteDelta} ${m.unite}`,
        date: m.date,
        time: formatDateFR(m.date),
        type: mappedType,
      });
    }

    for (const art of articles) {
      for (const m of art.mouvements) {
        if (seen.has(m.id)) continue;
        seen.add(m.id);
        const mappedType: LiveMovementDisplayItem["type"] =
          m.type === "entree"
            ? "in"
            : m.type === "transfert"
            ? "transfer"
            : m.type === "ajustement"
            ? "order"
            : "out";
        rows.push({
          id: m.id,
          code: m.numero,
          label: `${art.designation} · ${m.motif}`,
          deltaLabel: `${m.quantiteDelta > 0 ? "+" : ""}${m.quantiteDelta} ${art.unite}`,
          date: m.date,
          time: formatDateFR(m.date),
          type: mappedType,
        });
      }
    }
    return rows.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  }, [articles, ledger]);

  // Unique active dates across invoices, payments, orders and stock movements
  const availableDates = useMemo(() => {
    const dateSet = new Set<string>();
    invoices.forEach((i) => i.dateEmission && dateSet.add(i.dateEmission));
    payments.forEach((p) => p.datePaiement && dateSet.add(p.datePaiement));
    orders.forEach((o) => o.dateCommande && dateSet.add(o.dateCommande));
    liveMovements.forEach((m) => m.date && dateSet.add(m.date));
    return Array.from(dateSet).sort((a, b) => b.localeCompare(a));
  }, [invoices, payments, orders, liveMovements]);

  // Filtered datasets for the active date (or global when selectedDate === null)
  const dayInvoices = useMemo(
    () =>
      selectedDate
        ? invoices.filter((inv) => inv.dateEmission === selectedDate)
        : invoices,
    [invoices, selectedDate]
  );

  const dayPayments = useMemo(
    () =>
      selectedDate
        ? payments.filter((p) => p.datePaiement === selectedDate)
        : payments,
    [payments, selectedDate]
  );

  const dayOrders = useMemo(
    () =>
      selectedDate
        ? orders.filter((o) => o.dateCommande === selectedDate)
        : orders,
    [orders, selectedDate]
  );

  const dayMovements = useMemo(
    () =>
      selectedDate
        ? liveMovements.filter((m) => m.date === selectedDate)
        : liveMovements,
    [liveMovements, selectedDate]
  );

  const handleUpdateInvoiceStatus = (id: string, status: InvoiceStatus) => {
    updateInvoiceStatus(id, status);
  };

  const handleCreateInvoice = (invoice: Invoice) => {
    const created = createInvoice(invoice);
    setSelectedDate(created.dateEmission);
    setSelectedInvoiceId(created.id);
  };

  const totalPaid = useMemo(() => {
    if (selectedDate) {
      const fromPayments = dayPayments.reduce(
        (acc, p) => acc + p.montantFCFA,
        0
      );
      if (fromPayments > 0) return fromPayments;
      return dayInvoices
        .filter((i) => i.statut === "payee")
        .reduce((acc, i) => acc + i.montantTTC, 0);
    }
    return invoices
      .filter((i) => i.statut === "payee")
      .reduce((acc, i) => acc + i.montantTTC, 0);
  }, [dayInvoices, dayPayments, invoices, selectedDate]);

  const totalPending = useMemo(
    () =>
      dayInvoices
        .filter((i) => i.statut === "envoyee" || i.statut === "en_retard")
        .reduce((acc, i) => acc + Math.max(0, i.montantTTC - i.montantPaye), 0),
    [dayInvoices]
  );

  // Reactive KPI Cards (dynamically computed from live Supabase data & selectedDate)
  const kpiCards = useMemo<KpiStat[]>(() => {
    const stockValue = articles.reduce(
      (sum, art) => sum + art.quantiteDisponible * art.prixUnitaireFCFA,
      0
    );
    const totalUnits = articles.reduce(
      (sum, art) => sum + art.quantiteDisponible,
      0
    );

    if (!selectedDate) {
      const totalBilled = invoices.reduce((sum, i) => sum + i.montantTTC, 0);
      const pendingInvoices = invoices.filter(
        (i) => i.statut === "envoyee" || i.statut === "en_retard"
      );
      const pendingTotal = pendingInvoices.reduce(
        (sum, i) => sum + Math.max(0, i.montantTTC - i.montantPaye),
        0
      );
      const overdueInvoices = invoices.filter((i) => i.statut === "en_retard");
      const overdueTotal = overdueInvoices.reduce(
        (sum, i) => sum + Math.max(0, i.montantTTC - i.montantPaye),
        0
      );

      return [
        {
          id: "revenue",
          label: t.kpi.revenue.label,
          value: formatFCFA(totalBilled),
          delta: 0,
          comparisonLabel: `${formatNumber(invoices.length, locale)} ${t.charts.unitInvoices}`,
          tone: "primary",
          positiveIsGood: true,
          iconName: "wallet",
          useDynamicText: true,
        },
        {
          id: "pending",
          label: t.kpi.pending.label,
          value: formatFCFA(pendingTotal),
          delta: 0,
          comparisonLabel: `${formatNumber(pendingInvoices.length, locale)} ${t.charts.unitInvoices}`,
          tone: "info",
          positiveIsGood: true,
          iconName: "clock",
          useDynamicText: true,
        },
        {
          id: "stock-value",
          label: t.kpi["stock-value"].label,
          value: formatFCFA(stockValue),
          delta: 0,
          comparisonLabel: `${formatNumber(totalUnits, locale)} ${t.charts.unitItems}`,
          tone: "primary",
          positiveIsGood: true,
          iconName: "package",
          useDynamicText: true,
        },
        {
          id: "overdue",
          label: t.kpi.overdue.label,
          value: formatFCFA(overdueTotal),
          delta: 0,
          comparisonLabel: `${formatNumber(overdueInvoices.length, locale)} ${t.charts.unitInvoices}`,
          tone: "danger",
          positiveIsGood: false,
          iconName: "alert",
          useDynamicText: true,
        },
      ];
    }

    const formattedDay = formatDateFR(selectedDate);
    const dayBilled = dayInvoices.reduce((sum, i) => sum + i.montantTTC, 0);
    const dayPendingList = dayInvoices.filter(
      (i) => i.statut === "envoyee" || i.statut === "en_retard"
    );
    const dayPendingTotal = dayPendingList.reduce(
      (sum, i) => sum + Math.max(0, i.montantTTC - i.montantPaye),
      0
    );
    const dayOverdue = dayInvoices.filter((i) => i.statut === "en_retard");
    const dayOverdueTotal = dayOverdue.reduce(
      (sum, i) => sum + Math.max(0, i.montantTTC - i.montantPaye),
      0
    );

    return [
      {
        id: "revenue",
        label: t.hero.revenueOnDate,
        value: formatFCFA(dayBilled),
        delta: dayBilled > 0 ? 100 : 0,
        comparisonLabel: `${formatNumber(dayInvoices.length, locale)} ${t.charts.unitInvoices} · ${formattedDay}`,
        tone: "primary",
        positiveIsGood: true,
        iconName: "wallet",
        useDynamicText: true,
      },
      {
        id: "pending",
        label: t.hero.pendingOnDate,
        value: formatFCFA(dayPendingTotal),
        delta: dayPendingTotal > 0 ? 12.5 : 0,
        comparisonLabel: `${formatNumber(dayPendingList.length, locale)} ${t.charts.unitInvoices} · ${formattedDay}`,
        tone: "info",
        positiveIsGood: true,
        iconName: "clock",
        useDynamicText: true,
      },
      {
        id: "stock-value",
        label: t.kpi["stock-value"].label,
        value: formatFCFA(stockValue),
        delta: dayMovements.length > 0 ? 2.4 : 0,
        comparisonLabel: `${formatNumber(dayMovements.length, locale)} ${t.hero.dayMovementsCount.toLowerCase()} · ${formattedDay}`,
        tone: "primary",
        positiveIsGood: true,
        iconName: "package",
        useDynamicText: true,
      },
      {
        id: "overdue",
        label: t.hero.overdueOnDate,
        value: formatFCFA(dayOverdueTotal),
        delta: dayOverdue.length > 0 ? 4.5 : -2.0,
        comparisonLabel: `${formatNumber(dayOverdue.length, locale)} ${t.charts.unitInvoices} · ${formattedDay}`,
        tone: "danger",
        positiveIsGood: false,
        iconName: "alert",
        useDynamicText: true,
      },
    ];
  }, [
    articles,
    dayInvoices,
    dayMovements.length,
    invoices,
    locale,
    selectedDate,
    t,
  ]);

  const hasAnyDayActivity =
    dayInvoices.length > 0 ||
    dayPayments.length > 0 ||
    dayMovements.length > 0 ||
    dayOrders.length > 0;

  return (
    <AppShell
      onSelectInvoiceId={(id) => setSelectedInvoiceId(id)}
      onQuickCreateInvoice={() => setNewInvoiceOpen(true)}
    >
      <div className="space-y-5 sm:space-y-6">
        {/* 1. En-tête interactif : Salut, sélecteur de date, entrepôt actif et action rapide */}
        <HeroBanner
          selectedWarehouseId={selectedWarehouseId}
          onSelectWarehouseId={setSelectedWarehouseId}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          availableDates={availableDates}
          onQuickCreateInvoice={() => setNewInvoiceOpen(true)}
        />

        {/* Résumé réactif de la journée sélectionnée */}
        {selectedDate && (
          <section className="azee-card border-primary/30 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/15 text-primary">
                  <Calendar className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-foreground sm:text-[15px]">
                    {t.hero.daySummaryTitle} {formatDateFR(selectedDate)}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {dayInvoices.length} {t.hero.dayInvoicesCount.toLowerCase()} ·{" "}
                    {dayPayments.length} {t.hero.dayPaymentsCount.toLowerCase()} ·{" "}
                    {dayMovements.length} {t.hero.dayMovementsCount.toLowerCase()}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-sunken px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-hover-overlay"
              >
                <X className="h-3.5 w-3.5" />
                {t.hero.resetDateFilter}
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-xl border border-border bg-surface-sunken p-3">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Receipt className="h-3.5 w-3.5 text-primary" />
                  <span>{t.hero.dayInvoicesCount}</span>
                </div>
                <p className="mt-1 text-base font-bold tabular-nums text-foreground">
                  {dayInvoices.length}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface-sunken p-3">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CreditCard className="h-3.5 w-3.5 text-info" />
                  <span>{t.hero.dayPaymentsCount}</span>
                </div>
                <p className="mt-1 text-base font-bold tabular-nums text-foreground">
                  {dayPayments.length}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface-sunken p-3">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <ArrowLeftRight className="h-3.5 w-3.5 text-warning" />
                  <span>{t.hero.dayMovementsCount}</span>
                </div>
                <p className="mt-1 text-base font-bold tabular-nums text-foreground">
                  {dayMovements.length}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface-sunken p-3">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <ShoppingBag className="h-3.5 w-3.5 text-primary" />
                  <span>{t.hero.dayOrdersCount}</span>
                </div>
                <p className="mt-1 text-base font-bold tabular-nums text-foreground">
                  {dayOrders.length}
                </p>
              </div>
            </div>

            {hasAnyDayActivity ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {dayInvoices.map((inv) => (
                  <button
                    key={inv.id}
                    type="button"
                    onClick={() => setSelectedInvoiceId(inv.id)}
                    className="inline-flex items-center gap-2 rounded-lg border border-primary/25 bg-primary/10 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-primary/20"
                  >
                    <span className="font-mono font-bold text-primary">
                      {inv.numero}
                    </span>
                    <span>· {inv.client}</span>
                    <span className="tabular-nums font-semibold">
                      ({formatFCFA(inv.montantTTC)})
                    </span>
                  </button>
                ))}
                {dayPayments.map((pay) => (
                  <span
                    key={pay.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-info/25 bg-info/10 px-2.5 py-1 text-xs font-medium text-foreground"
                  >
                    <span className="font-mono font-bold text-info">
                      {pay.numero}
                    </span>
                    <span>· {formatFCFA(pay.montantFCFA)}</span>
                  </span>
                ))}
                {dayOrders.map((ord) => (
                  <span
                    key={ord.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-sunken px-2.5 py-1 text-xs font-medium text-foreground"
                  >
                    <span className="font-mono font-bold text-warning">
                      {ord.numero}
                    </span>
                    <span>· {ord.client}</span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs text-muted-foreground">
                {t.hero.noActivityOnDate}
              </p>
            )}
          </section>
        )}

        {/* 2. Section Indicateurs Clés (KPI principaux pleine largeur) */}
        <section aria-labelledby="kpi-section-title" className="space-y-3">
          <h2
            id="kpi-section-title"
            className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary"
          >
            {t.hero.sectionKpi}
          </h2>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
            {kpiCards.map((stat) => (
              <StatCard key={stat.id} stat={stat} />
            ))}
          </div>
        </section>

        {/* 3. Section Activité Opérationnelle, Alertes & Journal récent */}
        <section
          aria-labelledby="operations-section-title"
          className="space-y-3"
        >
          <h2
            id="operations-section-title"
            className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary"
          >
            {t.hero.sectionOperations}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-12">
            {/* Colonne opérationnelle principale (8 cols sur XL) */}
            <div className="space-y-4 sm:space-y-5 xl:col-span-8">
              <RecentInvoicesTable
                invoices={dayInvoices}
                selectedDate={selectedDate}
                onResetDate={() => setSelectedDate(null)}
                onSelectInvoice={(inv) => setSelectedInvoiceId(inv.id)}
                onNewInvoice={() => setNewInvoiceOpen(true)}
              />

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <WarehouseStatusWidget
                  selectedWarehouseId={selectedWarehouseId}
                />
                <TopProductsCard />
              </div>
            </div>

            {/* Colonne Alertes & Activité récente (4 cols sur XL) */}
            <aside className="space-y-4 sm:space-y-5 xl:col-span-4">
              <AlertsWidget />
              <RecentMovementsWidget
                selectedDate={selectedDate}
                liveMovements={liveMovements}
              />

              {/* Synthèse Trésorerie directe */}
              <section className="azee-card relative overflow-hidden p-5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-primary/15 blur-2xl"
                />
                <div className="relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
                      <Sparkles className="h-3.5 w-3.5" />
                      {t.widgets.treasuryTitle}
                    </span>
                    <ShieldCheck className="h-4 w-4 text-primary/80" />
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="rounded-xl border border-border bg-surface-sunken p-3">
                      <p className="text-[11px] text-muted-foreground">
                        {t.widgets.totalCollected}
                      </p>
                      <p className="mt-1 text-base font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                        {formatFCFA(totalPaid)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-border bg-surface-sunken p-3">
                      <p className="text-[11px] text-muted-foreground">
                        {t.widgets.remainingToCollect}
                      </p>
                      <p className="mt-1 text-base font-bold tabular-nums text-warning">
                        {formatFCFA(totalPending)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setNewInvoiceOpen(true)}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-4 py-2.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
                  >
                    {t.widgets.issueInvoice}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </section>
            </aside>
          </div>
        </section>

        {/* 4. Section Analyse & Tendances */}
        <section
          aria-labelledby="analytics-section-title"
          className="space-y-3"
        >
          <h2
            id="analytics-section-title"
            className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary"
          >
            {t.hero.sectionAnalytics}
          </h2>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <RevenueAreaChart />
            </div>
            <div className="lg:col-span-5">
              <DistributionDonutChart />
            </div>
          </div>
        </section>
      </div>

      {/* Interactive Invoice Slide-over & Creation Modal */}
      <InvoiceDetailModal
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoiceId(null)}
        onUpdateStatus={handleUpdateInvoiceStatus}
      />

      <NewInvoiceModal
        open={newInvoiceOpen}
        onClose={() => setNewInvoiceOpen(false)}
        onCreate={handleCreateInvoice}
        nextNumberIndex={143 + invoices.length}
      />
    </AppShell>
  );
}

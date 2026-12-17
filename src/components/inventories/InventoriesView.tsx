"use client";

import React, { useMemo, useState } from "react";
import {
  ClipboardCheck,
  Clock,
  AlertTriangle,
  Wallet,
  Search,
  Plus,
  Eye,
  X,
  Play,
  CheckCircle2,
  Warehouse,
  User,
  Calendar,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { StockKpiCard } from "@/components/stocks/StockKpiCard";
import { InventoryStatusBadge } from "@/components/inventories/InventoryStatusBadge";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useAuthSession } from "@/providers/AuthSessionProvider";
import { useStockStore } from "@/providers/StockStoreProvider";
import { formatDateFR, formatFCFA, formatNumber } from "@/lib/format";
import type {
  InventorySession,
  InventorySessionStatus,
} from "@/types/inventory";
import { cn } from "@/lib/utils";

type SessionFilter = "toutes" | InventorySessionStatus;

const FILTER_KEYS: SessionFilter[] = [
  "toutes",
  "planifie",
  "en_cours",
  "a_valider",
  "cloture",
];

function computeSessionMetrics(session: InventorySession) {
  let countedLines = 0;
  let varianceLines = 0;
  let netVarianceFCFA = 0;

  for (const line of session.lignes) {
    if (line.stockCompte !== null) {
      countedLines += 1;
      const diff = line.stockCompte - line.stockTheorique;
      if (diff !== 0) {
        varianceLines += 1;
        netVarianceFCFA += diff * line.coutUnitaireFCFA;
      }
    }
  }

  return {
    totalLines: session.lignes.length,
    countedLines,
    varianceLines,
    netVarianceFCFA,
  };
}

export function InventoriesView() {
  const { locale, t } = useAppPreferences();
  const { user } = useAuthSession();
  const {
    inventorySessions: sessions,
    warehouses,
    articles,
    createInventorySession,
    updateInventoryCount,
    updateInventorySessionStatus,
    closeInventorySession,
  } = useStockStore();

  const warehouseNames = useMemo(() => {
    const names = new Set<string>();
    warehouses.forEach((w) => names.add(w.name));
    articles.forEach((a) => {
      if (a.entrepot) names.add(a.entrepot);
    });
    sessions.forEach((s) => {
      if (s.entrepot) names.add(s.entrepot);
    });
    return Array.from(names);
  }, [articles, sessions, warehouses]);

  const [search, setSearch] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<SessionFilter>("toutes");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Modal state
  const [titre, setTitre] = useState("");
  const [warehouse, setWarehouse] = useState("");
  const [zone, setZone] = useState("Toutes zones");
  const [manager, setManager] = useState("");
  const [dateSession, setDateSession] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const effectiveWarehouse = warehouse || warehouseNames[0] || "";
  const effectiveManager = manager || user.fullName || "";

  const tx = t.inventoriesModule;
  const selectedSession = sessions.find((s) => s.id === selectedId) ?? null;

  const stats = useMemo(() => {
    const active = sessions.filter(
      (s) => s.statut === "en_cours" || s.statut === "a_valider"
    ).length;
    let totalVarianceLines = 0;
    let netImpactFCFA = 0;

    for (const s of sessions) {
      const m = computeSessionMetrics(s);
      totalVarianceLines += m.varianceLines;
      netImpactFCFA += m.netVarianceFCFA;
    }

    return {
      total: sessions.length,
      active,
      totalVarianceLines,
      netImpactFCFA,
    };
  }, [sessions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sessions.filter((s) => {
      if (statusFilter !== "toutes" && s.statut !== statusFilter) {
        return false;
      }
      if (warehouseFilter !== "all" && s.entrepot !== warehouseFilter) {
        return false;
      }
      if (!q) return true;
      return (
        s.numero.toLowerCase().includes(q) ||
        s.titre.toLowerCase().includes(q) ||
        s.entrepot.toLowerCase().includes(q) ||
        s.zone.toLowerCase().includes(q) ||
        s.responsable.toLowerCase().includes(q)
      );
    });
  }, [sessions, search, warehouseFilter, statusFilter]);

  const handleCountChange = (
    sessionId: string,
    lineId: string,
    valueStr: string
  ) => {
    const parsed =
      valueStr.trim() === "" ? null : Math.max(0, Math.round(Number(valueStr)));
    updateInventoryCount(sessionId, lineId, parsed);
  };

  const handleStatusTransition = (
    sessionId: string,
    nextStatus: InventorySessionStatus
  ) => {
    if (nextStatus === "cloture") {
      closeInventorySession(sessionId);
    } else {
      updateInventorySessionStatus(sessionId, nextStatus);
    }
  };

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titre.trim()) return;

    const created = createInventorySession({
      titre: titre.trim(),
      entrepot: effectiveWarehouse,
      zone: zone.trim() || "Toutes zones",
      responsable: effectiveManager.trim() || "Administrateur",
      dateSession,
    });

    setSelectedId(created.id);
    setTitre("");
    setModalOpen(false);
  };

  return (
    <AppShell onQuickCreateInvoice={() => setModalOpen(true)}>
      <div className="space-y-5">
        {/* Header Card */}
        <section className="azee-card p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                {tx.kicker}
              </p>
              <h1 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {tx.title}
              </h1>
              <p className="mt-1 text-[13px] text-muted-foreground">
                {tx.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-glow transition-opacity hover:opacity-90"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              {tx.newSessionBtn}
            </button>
          </div>
        </section>

        {/* 4 KPI Cards */}
        <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <StockKpiCard
            icon={<ClipboardCheck className="h-[18px] w-[18px]" />}
            badgeText={`${stats.total}`}
            label={tx.kpis.totalSessions}
            value={formatNumber(stats.total, locale)}
            footer={tx.kpis.totalFooter}
            tone="info"
          />
          <StockKpiCard
            icon={<Clock className="h-[18px] w-[18px]" />}
            badgeText="Live"
            label={tx.kpis.activeSessions}
            value={formatNumber(stats.active, locale)}
            footer={tx.kpis.activeFooter}
            tone="warning"
          />
          <StockKpiCard
            icon={<AlertTriangle className="h-[18px] w-[18px]" />}
            badgeText={`${stats.totalVarianceLines}`}
            label={tx.kpis.varianceLines}
            value={formatNumber(stats.totalVarianceLines, locale)}
            footer={tx.kpis.varianceFooter}
            tone={stats.totalVarianceLines > 0 ? "danger" : "primary"}
          />
          <StockKpiCard
            icon={<Wallet className="h-[18px] w-[18px]" />}
            badgeText="AJU-"
            label={tx.kpis.netVarianceValue}
            value={formatFCFA(stats.netImpactFCFA)}
            footer={tx.kpis.netVarianceFooter}
            tone={stats.netImpactFCFA < 0 ? "danger" : "primary"}
          />
        </section>

        {/* Sessions Table Card */}
        <section className="azee-card overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-border p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex h-10 flex-1 items-center gap-2 rounded-xl border border-border bg-surface-sunken px-3">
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

            <select
              value={warehouseFilter}
              onChange={(e) => setWarehouseFilter(e.target.value)}
              aria-label={tx.allWarehouses}
              className="h-10 rounded-xl border border-border bg-surface-sunken px-3 text-xs font-medium text-foreground focus:border-primary/60 focus:outline-none"
            >
              <option value="all">{tx.allWarehouses}</option>
              {warehouseNames.map((wh) => (
                <option key={wh} value={wh}>
                  {wh}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Pills */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-border-subtle px-4 py-2.5 sm:px-5">
            {FILTER_KEYS.map((key) => {
              const count =
                key === "toutes"
                  ? sessions.length
                  : sessions.filter((s) => s.statut === key).length;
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
                  <th className="py-3 pl-5 pr-3">{tx.columns.number}</th>
                  <th className="px-3 py-3">{tx.columns.titleZone}</th>
                  <th className="px-3 py-3">{tx.columns.manager}</th>
                  <th className="px-3 py-3">{tx.columns.date}</th>
                  <th className="px-3 py-3">{tx.columns.progress}</th>
                  <th className="px-3 py-3 text-right">
                    {tx.columns.netVariance}
                  </th>
                  <th className="px-3 py-3">{tx.columns.status}</th>
                  <th className="py-3 pl-3 pr-5 text-right">
                    {tx.columns.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-[13px]">
                {filtered.map((s) => {
                  const m = computeSessionMetrics(s);
                  const pct =
                    m.totalLines > 0
                      ? Math.round((m.countedLines / m.totalLines) * 100)
                      : 0;

                  return (
                    <tr
                      key={s.id}
                      onClick={() => setSelectedId(s.id)}
                      className="group cursor-pointer transition-colors hover:bg-surface-raised/80"
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <span className="font-mono text-[12.5px] font-semibold text-foreground group-hover:text-primary transition-colors">
                          {s.numero}
                        </span>
                        {s.numeroAjustement && (
                          <p className="font-mono text-[10.5px] text-primary">
                            {s.numeroAjustement}
                          </p>
                        )}
                      </td>

                      <td className="px-3 py-3.5">
                        <p className="font-medium text-foreground">{s.titre}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {s.entrepot} · {s.zone}
                        </p>
                      </td>

                      <td className="px-3 py-3.5 text-xs text-muted-foreground">
                        {s.responsable}
                      </td>

                      <td className="px-3 py-3.5 tabular-nums text-muted-foreground">
                        {formatDateFR(s.dateSession)}
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium tabular-nums text-foreground">
                            {m.countedLines}/{m.totalLines}
                          </span>
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-border">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3.5 text-right font-semibold tabular-nums whitespace-nowrap">
                        {m.netVarianceFCFA === 0 ? (
                          <span className="text-xs text-muted-foreground">
                            {tx.noVariance}
                          </span>
                        ) : (
                          <span
                            className={
                              m.netVarianceFCFA < 0
                                ? "text-danger"
                                : "text-primary"
                            }
                          >
                            {formatFCFA(m.netVarianceFCFA)}
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-3.5">
                        <InventoryStatusBadge status={s.statut} />
                      </td>

                      <td className="py-3.5 pl-3 pr-5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedId(s.id);
                          }}
                          aria-label={s.numero}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-sunken text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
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

          {/* Mobile Stacked Cards */}
          <div className="divide-y divide-border md:hidden">
            {filtered.map((s) => {
              const m = computeSessionMetrics(s);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedId(s.id)}
                  className="flex w-full flex-col gap-2 p-4 text-left hover:bg-surface-raised"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-primary">
                      {s.numero}
                    </span>
                    <InventoryStatusBadge status={s.statut} compact />
                  </div>
                  <p className="text-sm font-semibold text-foreground">
                    {s.titre}
                  </p>
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="text-muted-foreground">
                      {m.countedLines}/{m.totalLines} {tx.countedShort} ·{" "}
                      {formatDateFR(s.dateSession)}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 whitespace-nowrap font-bold tabular-nums",
                        m.netVarianceFCFA < 0
                          ? "text-danger"
                          : m.netVarianceFCFA > 0
                          ? "text-primary"
                          : "text-muted-foreground"
                      )}
                    >
                      {m.netVarianceFCFA === 0
                        ? tx.noVariance
                        : formatFCFA(m.netVarianceFCFA)}
                    </span>
                  </div>
                </button>
              );
            })}

            {filtered.length === 0 && (
              <div className="py-8 text-center text-xs text-muted-foreground">
                {tx.empty}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Inventory Counting & Reconciliation Drawer */}
      {selectedSession && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={selectedSession.numero}
        >
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setSelectedId(null)}
          />

          <div className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-border-strong bg-surface shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                  {tx.drawer.kicker}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2.5">
                  <h3 className="font-mono text-lg font-bold text-foreground">
                    {selectedSession.numero}
                  </h3>
                  <InventoryStatusBadge status={selectedSession.statut} />
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {selectedSession.titre}
                </p>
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
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-surface-sunken p-4 text-xs sm:grid-cols-3">
                <div className="flex items-start gap-2">
                  <Warehouse className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  <div>
                    <p className="text-muted-foreground">
                      {tx.drawer.warehouseZone}
                    </p>
                    <p className="font-medium text-foreground">
                      {selectedSession.entrepot} · {selectedSession.zone}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <User className="mt-0.5 h-3.5 w-3.5 shrink-0 text-info" />
                  <div>
                    <p className="text-muted-foreground">{tx.drawer.manager}</p>
                    <p className="font-medium text-foreground">
                      {selectedSession.responsable}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground">{tx.drawer.date}</p>
                    <p className="font-medium tabular-nums text-foreground">
                      {formatDateFR(selectedSession.dateSession)}
                    </p>
                  </div>
                </div>
              </div>

              {selectedSession.numeroAjustement && (
                <div className="flex items-center justify-between rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-xs">
                  <span className="font-medium text-foreground">
                    {tx.drawer.adjustmentRef}
                  </span>
                  <span className="font-mono font-bold text-primary">
                    {selectedSession.numeroAjustement}
                  </span>
                </div>
              )}

              {/* Count Lines */}
              <div className="overflow-hidden rounded-xl border border-border bg-surface-sunken">
                <div className="border-b border-border px-4 py-2.5">
                  <p className="text-xs font-semibold text-foreground">
                    {tx.drawer.linesTitle} ({selectedSession.lignes.length})
                  </p>
                </div>

                <div className="divide-y divide-border-subtle">
                  {selectedSession.lignes.map((line) => {
                    const diff =
                      line.stockCompte !== null
                        ? line.stockCompte - line.stockTheorique
                        : null;
                    const impact =
                      diff !== null ? diff * line.coutUnitaireFCFA : null;
                    const editable = selectedSession.statut !== "cloture";

                    return (
                      <div
                        key={line.id}
                        className="flex flex-col gap-3 px-4 py-3.5 text-xs sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-foreground">
                            {line.articleDesignation}
                          </p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            <span className="font-mono">
                              {line.articleReference}
                            </span>{" "}
                            · {line.emplacement}
                            {line.numeroLot ? ` · ${line.numeroLot}` : ""}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                          <div className="text-right">
                            <p className="text-[10.5px] text-muted-foreground">
                              {tx.drawer.theoretical}
                            </p>
                            <p className="font-semibold tabular-nums text-foreground">
                              {line.stockTheorique} {line.unite}
                            </p>
                          </div>

                          <div>
                            <label className="block text-[10.5px] text-muted-foreground">
                              {tx.drawer.counted}
                            </label>
                            {editable ? (
                              <input
                                type="number"
                                min="0"
                                value={
                                  line.stockCompte !== null
                                    ? line.stockCompte
                                    : ""
                                }
                                placeholder="—"
                                onChange={(e) =>
                                  handleCountChange(
                                    selectedSession.id,
                                    line.id,
                                    e.target.value
                                  )
                                }
                                className="mt-0.5 w-20 rounded-lg border border-border bg-surface px-2.5 py-1 text-right text-xs font-semibold tabular-nums text-foreground focus:border-primary/60 focus:outline-none"
                              />
                            ) : (
                              <p className="mt-0.5 font-semibold tabular-nums text-foreground">
                                {line.stockCompte ?? line.stockTheorique}{" "}
                                {line.unite}
                              </p>
                            )}
                          </div>

                          <div className="min-w-[88px] text-right">
                            <p className="text-[10.5px] text-muted-foreground">
                              {tx.drawer.variance}
                            </p>
                            {diff === null ? (
                              <p className="text-[11px] text-muted-foreground">
                                {tx.drawer.pendingCount}
                              </p>
                            ) : (
                              <>
                                <p
                                  className={cn(
                                    "font-bold tabular-nums",
                                    diff === 0
                                      ? "text-primary"
                                      : diff < 0
                                      ? "text-danger"
                                      : "text-info"
                                  )}
                                >
                                  {diff > 0 ? `+${diff}` : diff} {line.unite}
                                </p>
                                {impact !== null && impact !== 0 && (
                                  <p className="text-[10px] tabular-nums text-muted-foreground">
                                    {formatFCFA(impact)}
                                  </p>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {selectedSession.statut !== "cloture" && (
              <div className="flex flex-wrap items-center gap-2.5 border-t border-border bg-sidebar p-4">
                {selectedSession.statut === "planifie" && (
                  <button
                    type="button"
                    onClick={() =>
                      handleStatusTransition(selectedSession.id, "en_cours")
                    }
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground hover:opacity-90"
                  >
                    <Play className="h-4 w-4" />
                    {tx.drawer.startBtn}
                  </button>
                )}

                {selectedSession.statut === "en_cours" && (
                  <button
                    type="button"
                    onClick={() =>
                      handleStatusTransition(selectedSession.id, "a_valider")
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-surface-raised"
                  >
                    {tx.drawer.submitValidationBtn}
                  </button>
                )}

                {(selectedSession.statut === "en_cours" ||
                  selectedSession.statut === "a_valider") && (
                  <button
                    type="button"
                    onClick={() =>
                      handleStatusTransition(selectedSession.id, "cloture")
                    }
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-glow hover:opacity-90"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {tx.drawer.closeAndAdjustBtn}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* New Inventory Session Modal */}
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
            onSubmit={handleCreateSession}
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
                  {tx.modal.titleLabel}
                </label>
                <input
                  type="text"
                  required
                  value={titre}
                  onChange={(e) => setTitre(e.target.value)}
                  placeholder={tx.modal.titlePlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.modal.warehouseLabel}
                  </label>
                  <select
                    value={effectiveWarehouse}
                    onChange={(e) => setWarehouse(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-2.5 py-2 text-xs text-foreground focus:border-primary/60 focus:outline-none"
                  >
                    {warehouseNames.length === 0 ? (
                      <option value="">—</option>
                    ) : (
                      warehouseNames.map((wh) => (
                        <option key={wh} value={wh}>
                          {wh}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.modal.zoneLabel}
                  </label>
                  <input
                    type="text"
                    value={zone}
                    onChange={(e) => setZone(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.modal.managerLabel}
                  </label>
                  <input
                    type="text"
                    value={effectiveManager}
                    onChange={(e) => setManager(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.modal.dateLabel}
                  </label>
                  <input
                    type="date"
                    value={dateSession}
                    onChange={(e) => setDateSession(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-2.5 py-2 text-xs text-foreground focus:border-primary/60 focus:outline-none"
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

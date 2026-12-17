"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  Search,
  Plus,
  Eye,
  X,
  Lock,
  Warehouse,
  FileText,
  User,
  Calendar,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { StockKpiCard } from "@/components/stocks/StockKpiCard";
import { MovementTypeBadge } from "@/components/movements/MovementTypeBadge";
import { formatDateFR, formatFCFA, formatNumber } from "@/lib/format";
import type { MovementLedgerEntry } from "@/types/movements";
import type { StockMovementType } from "@/types/stock";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useStockStore } from "@/providers/StockStoreProvider";
import { cn } from "@/lib/utils";

type MovementFilter = "tous" | StockMovementType;

const FILTER_KEYS: MovementFilter[] = [
  "tous",
  "entree",
  "sortie",
  "transfert",
  "ajustement",
];

const PREFIX_MAP: Record<StockMovementType, string> = {
  entree: "ENT",
  sortie: "SOR",
  transfert: "TRF",
  ajustement: "AJU",
};

export function MovementsView() {
  const { locale, t } = useAppPreferences();
  const { articles, ledger, warehouses, recordLedgerMovement } =
    useStockStore();
  const warehouseNames = useMemo(() => {
    const names = new Set<string>();
    warehouses.forEach((w) => names.add(w.name));
    articles.forEach((a) => {
      if (a.entrepot) names.add(a.entrepot);
    });
    ledger.forEach((m) => {
      if (m.entrepotSource) names.add(m.entrepotSource);
      if (m.entrepotDestination) names.add(m.entrepotDestination);
    });
    return Array.from(names);
  }, [articles, ledger, warehouses]);

  const [search, setSearch] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState<MovementFilter>("tous");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Modal Form State
  const [moveType, setMoveType] = useState<StockMovementType>("entree");
  const [articleId, setArticleId] = useState("");
  const [sourceWarehouse, setSourceWarehouse] = useState("");
  const [destWarehouse, setDestWarehouse] = useState("");
  const [zone, setZone] = useState("Stockage Principal");
  const [lot, setLot] = useState("");
  const [qty, setQty] = useState("1");
  const [docRef, setDocRef] = useState("");
  const [reason, setReason] = useState("");

  const effectiveArticleId = articleId || articles[0]?.id || "";
  const effectiveSourceWarehouse = sourceWarehouse || warehouseNames[0] || "";
  const effectiveDestWarehouse =
    destWarehouse || warehouseNames[1] || warehouseNames[0] || "";

  const tx = t.movementsModule;
  const selectedMovement = ledger.find((m) => m.id === selectedId) ?? null;

  const stats = useMemo(() => {
    let inboundUnits = 0;
    let inboundValue = 0;
    let outboundUnits = 0;
    let outboundValue = 0;
    let transfersAdj = 0;

    for (const m of ledger) {
      if (m.type === "entree") {
        inboundUnits += Math.abs(m.quantiteDelta);
        inboundValue += m.valeurFCFA;
      } else if (m.type === "sortie") {
        outboundUnits += Math.abs(m.quantiteDelta);
        outboundValue += m.valeurFCFA;
      } else {
        transfersAdj += 1;
      }
    }

    return {
      totalCount: ledger.length,
      inboundUnits,
      inboundValue,
      outboundUnits,
      outboundValue,
      transfersAdj,
    };
  }, [ledger]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ledger.filter((m) => {
      if (typeFilter !== "tous" && m.type !== typeFilter) return false;
      if (
        warehouseFilter !== "all" &&
        m.entrepotSource !== warehouseFilter &&
        m.entrepotDestination !== warehouseFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        m.numero.toLowerCase().includes(q) ||
        m.articleReference.toLowerCase().includes(q) ||
        m.articleDesignation.toLowerCase().includes(q) ||
        (m.numeroLot?.toLowerCase().includes(q) ?? false) ||
        m.motif.toLowerCase().includes(q) ||
        m.operateur.toLowerCase().includes(q)
      );
    });
  }, [ledger, search, warehouseFilter, typeFilter]);

  const openCorrectiveAdjustment = (entry: MovementLedgerEntry) => {
    const matchedArticle = articles.find(
      (a) => a.reference === entry.articleReference
    );
    setMoveType("ajustement");
    if (matchedArticle) setArticleId(matchedArticle.id);
    setSourceWarehouse(entry.entrepotSource);
    setZone(entry.zone);
    setLot(entry.numeroLot ?? "");
    setDocRef(entry.numero);
    setReason(`Correction sur ${entry.numero}`);
    setSelectedId(null);
    setModalOpen(true);
  };

  const handleSubmitMovement = (e: React.FormEvent) => {
    e.preventDefault();
    const art = articles.find((a) => a.id === effectiveArticleId) ?? articles[0];
    const parsedQty = Math.round(Number(qty) || 0);
    if (!art || parsedQty === 0) return;

    const delta =
      moveType === "sortie"
        ? Math.abs(parsedQty)
        : moveType === "entree"
        ? Math.abs(parsedQty)
        : parsedQty;

    const targetWh =
      moveType === "transfert"
        ? effectiveDestWarehouse === effectiveSourceWarehouse
          ? warehouseNames.find((w) => w !== effectiveSourceWarehouse) ??
            effectiveDestWarehouse
          : effectiveDestWarehouse
        : undefined;

    recordLedgerMovement({
      articleId: art.id,
      type: moveType,
      quantity: delta,
      entrepotSource: effectiveSourceWarehouse || art.entrepot,
      entrepotDestination: targetWh,
      zone: zone.trim() || art.emplacement || "Stockage",
      documentLie: docRef.trim() || undefined,
      motif:
        reason.trim() ||
        (moveType === "transfert"
          ? `Transfert ${effectiveSourceWarehouse || art.entrepot} → ${targetWh || ""}`
          : `${PREFIX_MAP[moveType]} manuel`),
    });

    setDocRef("");
    setReason("");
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
              {tx.newMovementBtn}
            </button>
          </div>
        </section>

        {/* 4 KPI Cards */}
        <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <StockKpiCard
            icon={<Activity className="h-[18px] w-[18px]" />}
            badgeText={`${stats.totalCount}`}
            label={tx.kpis.totalMovements}
            value={formatNumber(stats.totalCount, locale)}
            footer={tx.kpis.totalFooter}
            tone="info"
          />
          <StockKpiCard
            icon={<ArrowUpRight className="h-[18px] w-[18px]" />}
            badgeText={`+${formatNumber(stats.inboundUnits, locale)}`}
            label={tx.kpis.inboundUnits}
            value={formatFCFA(stats.inboundValue)}
            footer={`${formatNumber(stats.inboundUnits, locale)} ${tx.unitsShort}`}
            tone="primary"
          />
          <StockKpiCard
            icon={<ArrowDownRight className="h-[18px] w-[18px]" />}
            badgeText={`-${formatNumber(stats.outboundUnits, locale)}`}
            label={tx.kpis.outboundUnits}
            value={formatFCFA(stats.outboundValue)}
            footer={`${formatNumber(stats.outboundUnits, locale)} ${tx.unitsShort}`}
            tone="danger"
          />
          <StockKpiCard
            icon={<ArrowLeftRight className="h-[18px] w-[18px]" />}
            badgeText="TRF / AJU"
            label={tx.kpis.transfersAdj}
            value={formatNumber(stats.transfersAdj, locale)}
            footer={tx.kpis.transfersFooter}
            tone="warning"
          />
        </section>

        {/* Movements Ledger Card */}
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
                key === "tous"
                  ? ledger.length
                  : ledger.filter((m) => m.type === key).length;
              const active = typeFilter === key;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTypeFilter(key)}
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
                  <th className="px-3 py-3">{tx.columns.type}</th>
                  <th className="px-3 py-3">{tx.columns.article}</th>
                  <th className="px-3 py-3">{tx.columns.warehouseFlow}</th>
                  <th className="px-3 py-3 text-right">
                    {tx.columns.quantity}
                  </th>
                  <th className="px-3 py-3 text-right">{tx.columns.value}</th>
                  <th className="px-3 py-3">{tx.columns.date}</th>
                  <th className="py-3 pl-3 pr-5 text-right">
                    {tx.columns.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-[13px]">
                {filtered.map((m) => {
                  const isPos = m.quantiteDelta >= 0;
                  return (
                    <tr
                      key={m.id}
                      onClick={() => setSelectedId(m.id)}
                      className="group cursor-pointer transition-colors hover:bg-surface-raised/80"
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <span className="font-mono text-[12.5px] font-semibold text-foreground group-hover:text-primary transition-colors">
                          {m.numero}
                        </span>
                        {m.documentLie && (
                          <p className="font-mono text-[10.5px] text-muted-foreground">
                            {m.documentLie}
                          </p>
                        )}
                      </td>

                      <td className="px-3 py-3.5">
                        <MovementTypeBadge type={m.type} />
                      </td>

                      <td className="px-3 py-3.5">
                        <p className="font-medium text-foreground">
                          {m.articleDesignation}
                        </p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {m.articleReference}
                          {m.numeroLot ? ` · ${m.numeroLot}` : ""}
                        </p>
                      </td>

                      <td className="px-3 py-3.5 text-xs">
                        <p className="font-medium text-foreground">
                          {m.entrepotDestination
                            ? `${m.entrepotSource.split(" - ")[0]} → ${m.entrepotDestination.split(" - ")[0]}`
                            : m.entrepotSource}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {m.zone}
                        </p>
                      </td>

                      <td
                        className={cn(
                          "px-3 py-3.5 text-right font-bold tabular-nums whitespace-nowrap",
                          isPos ? "text-primary" : "text-danger"
                        )}
                      >
                        {isPos ? `+${m.quantiteDelta}` : m.quantiteDelta}{" "}
                        <span className="text-[11px] font-normal text-muted-foreground">
                          {m.unite}
                        </span>
                      </td>

                      <td className="px-3 py-3.5 text-right font-semibold tabular-nums text-foreground whitespace-nowrap">
                        {formatFCFA(m.valeurFCFA)}
                      </td>

                      <td className="px-3 py-3.5 text-xs tabular-nums text-muted-foreground">
                        {formatDateFR(m.date)} · {m.time}
                      </td>

                      <td className="py-3.5 pl-3 pr-5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedId(m.id);
                          }}
                          aria-label={m.numero}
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
            {filtered.map((m) => {
              const isPos = m.quantiteDelta >= 0;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedId(m.id)}
                  className="flex w-full flex-col gap-2 p-4 text-left hover:bg-surface-raised"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-primary">
                      {m.numero}
                    </span>
                    <MovementTypeBadge type={m.type} compact />
                  </div>
                  <p className="text-sm font-semibold text-foreground">
                    {m.articleDesignation}
                  </p>
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="text-muted-foreground">
                      {m.entrepotDestination
                        ? `${m.entrepotSource.split(" - ")[0]} → ${m.entrepotDestination.split(" - ")[0]}`
                        : m.entrepotSource}{" "}
                      · {formatDateFR(m.date)}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 whitespace-nowrap font-bold tabular-nums",
                        isPos ? "text-primary" : "text-danger"
                      )}
                    >
                      {isPos ? `+${m.quantiteDelta}` : m.quantiteDelta}{" "}
                      {m.unite}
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

      {/* Immutable Movement Detail Drawer */}
      {selectedMovement && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={selectedMovement.numero}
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
                    {selectedMovement.numero}
                  </h3>
                  <MovementTypeBadge type={selectedMovement.type} />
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
              <div className="flex items-start gap-2.5 rounded-xl border border-info/30 bg-info/10 p-3.5 text-xs text-info">
                <Lock className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{tx.drawer.immutableNotice}</span>
              </div>

              <div className="rounded-xl border border-border bg-surface-sunken p-4">
                <p className="text-[11px] text-muted-foreground">
                  {tx.drawer.article}
                </p>
                <p className="mt-0.5 text-sm font-bold text-foreground">
                  {selectedMovement.articleDesignation}
                </p>
                <p className="mt-0.5 font-mono text-xs text-primary">
                  {selectedMovement.articleReference}
                  {selectedMovement.numeroLot
                    ? ` · ${selectedMovement.numeroLot}`
                    : ""}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border bg-surface-sunken p-3.5">
                  <p className="text-[11px] text-muted-foreground">
                    {tx.drawer.qtyDelta}
                  </p>
                  <p
                    className={cn(
                      "mt-1 text-lg font-bold tabular-nums",
                      selectedMovement.quantiteDelta >= 0
                        ? "text-primary"
                        : "text-danger"
                    )}
                  >
                    {selectedMovement.quantiteDelta >= 0
                      ? `+${selectedMovement.quantiteDelta}`
                      : selectedMovement.quantiteDelta}{" "}
                    {selectedMovement.unite}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
                    {tx.drawer.stockAfter} : {selectedMovement.stockApres}
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-surface-sunken p-3.5">
                  <p className="text-[11px] text-muted-foreground">
                    {tx.drawer.valuation}
                  </p>
                  <p className="mt-1 whitespace-nowrap text-lg font-bold tabular-nums text-foreground">
                    {formatFCFA(selectedMovement.valeurFCFA)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
                    {formatFCFA(selectedMovement.coutUnitaireFCFA)} /{" "}
                    {selectedMovement.unite}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-surface-sunken p-4 text-xs sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <Warehouse className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  <div>
                    <p className="text-muted-foreground">
                      {tx.drawer.warehouse}
                    </p>
                    <p className="font-medium text-foreground">
                      {selectedMovement.entrepotSource} ·{" "}
                      {selectedMovement.zone}
                    </p>
                  </div>
                </div>

                {selectedMovement.entrepotDestination && (
                  <div className="flex items-start gap-2">
                    <ArrowLeftRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-info" />
                    <div>
                      <p className="text-muted-foreground">
                        {tx.drawer.destination}
                      </p>
                      <p className="font-medium text-foreground">
                        {selectedMovement.entrepotDestination}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-2">
                  <User className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground">
                      {tx.drawer.operator}
                    </p>
                    <p className="font-medium text-foreground">
                      {selectedMovement.operateur}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground">{tx.drawer.date}</p>
                    <p className="font-medium tabular-nums text-foreground">
                      {formatDateFR(selectedMovement.date)} ·{" "}
                      {selectedMovement.time}
                    </p>
                  </div>
                </div>

                {selectedMovement.documentLie && (
                  <div className="flex items-start gap-2 sm:col-span-2">
                    <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                    <div>
                      <p className="text-muted-foreground">
                        {tx.drawer.linkedDoc}
                      </p>
                      <p className="font-mono font-semibold text-foreground">
                        {selectedMovement.documentLie}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-border bg-surface-sunken p-4 text-xs">
                <p className="text-muted-foreground">{tx.drawer.reason}</p>
                <p className="mt-1 font-medium text-foreground">
                  {selectedMovement.motif}
                </p>
              </div>
            </div>

            <div className="border-t border-border bg-sidebar p-4">
              <button
                type="button"
                onClick={() => openCorrectiveAdjustment(selectedMovement)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-warning/35 bg-warning/15 px-4 py-2.5 text-xs font-semibold text-warning hover:bg-warning/25"
              >
                {tx.drawer.correctiveBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Movement Modal */}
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
            onSubmit={handleSubmitMovement}
            className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border-strong bg-surface p-6 shadow-2xl"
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
                  {tx.modal.typeLabel}
                </label>
                <select
                  value={moveType}
                  onChange={(e) =>
                    setMoveType(e.target.value as StockMovementType)
                  }
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                >
                  <option value="entree">{tx.filters.entree} (ENT-)</option>
                  <option value="sortie">{tx.filters.sortie} (SOR-)</option>
                  <option value="transfert">
                    {tx.filters.transfert} (TRF-)
                  </option>
                  <option value="ajustement">
                    {tx.filters.ajustement} (AJU-)
                  </option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.articleLabel}
                </label>
                <select
                  value={effectiveArticleId}
                  onChange={(e) => setArticleId(e.target.value)}
                  required
                  disabled={articles.length === 0}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none disabled:opacity-60"
                >
                  {articles.length === 0 ? (
                    <option value="">—</option>
                  ) : (
                    articles.map((art) => (
                      <option key={art.id} value={art.id}>
                        {art.reference} — {art.designation}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.sourceWarehouseLabel}
                </label>
                <select
                  value={effectiveSourceWarehouse}
                  onChange={(e) => setSourceWarehouse(e.target.value)}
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

              {moveType === "transfert" ? (
                <div>
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tx.modal.destWarehouseLabel}
                  </label>
                  <select
                    value={effectiveDestWarehouse}
                    onChange={(e) => setDestWarehouse(e.target.value)}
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
              ) : (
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
              )}

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.qtyLabel}
                </label>
                <input
                  type="number"
                  required
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm tabular-nums text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.lotLabel}
                </label>
                <input
                  type="text"
                  value={lot}
                  onChange={(e) => setLot(e.target.value)}
                  placeholder="LOT-2026-..."
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 font-mono text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.docLabel}
                </label>
                <input
                  type="text"
                  value={docRef}
                  onChange={(e) => setDocRef(e.target.value)}
                  placeholder={tx.modal.docPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 font-mono text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.reasonLabel}
                </label>
                <input
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={tx.modal.reasonPlaceholder}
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

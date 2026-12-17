"use client";

import React, { useMemo, useState } from "react";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Search,
  Eye,
  X,
  Plus,
  Warehouse,
  UserCheck,
  Calendar,
  ShieldAlert,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ProcurementSubNav } from "@/components/procurement/ProcurementSubNav";
import { ReceiptStatusBadge } from "@/components/procurement/ProcurementBadges";
import { StockKpiCard } from "@/components/stocks/StockKpiCard";
import { formatDateFR, formatNumber } from "@/lib/format";
import type { ReceiptInspectionStatus } from "@/types/procurement";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useAuthSession } from "@/providers/AuthSessionProvider";
import { useProcurementStore } from "@/providers/ProcurementStoreProvider";
import { useStockStore } from "@/providers/StockStoreProvider";
import { cn } from "@/lib/utils";

type ReceiptFilter = "tous" | ReceiptInspectionStatus;

const RECEIPT_FILTER_KEYS: ReceiptFilter[] = [
  "tous",
  "en_attente_controle",
  "conforme",
  "ecart",
];

export function GoodsReceiptsView() {
  const { locale, t } = useAppPreferences();
  const { user } = useAuthSession();
  const { warehouses } = useStockStore();
  const {
    orders,
    receipts,
    createReceiptFromOrder,
    completeReceiptInspection,
  } = useProcurementStore();

  const warehouseNames = useMemo(() => {
    const names = new Set<string>();
    warehouses.forEach((w) => names.add(w.name));
    receipts.forEach((r) => {
      if (r.entrepot) names.add(r.entrepot);
    });
    return Array.from(names);
  }, [receipts, warehouses]);

  const [search, setSearch] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<ReceiptFilter>("tous");
  const [selectedReceiptId, setSelectedReceiptId] = useState<string | null>(
    null
  );
  const [newModalOpen, setNewModalOpen] = useState(false);

  // QC Inspection state inside drawer
  const [receivedQtyMap, setReceivedQtyMap] = useState<Record<string, number>>(
    {}
  );
  const [noteByRef, setNoteByRef] = useState<Record<string, string>>({});

  // New BL modal state
  const eligibleOrders = orders.filter(
    (o) => o.statut === "envoyee" || o.statut === "partielle"
  );
  const [orderId, setOrderId] = useState(eligibleOrders[0]?.id ?? "");
  const [zone, setZone] = useState<string>(
    t.procurementModule.newReceiptModal.defaultZone
  );
  const [receiver, setReceiver] = useState(user.fullName || "");

  const tx = t.procurementModule;

  const selectedReceipt =
    receipts.find((r) => r.id === selectedReceiptId) ?? null;

  const openReceiptDrawer = (receiptId: string) => {
    const rec = receipts.find((r) => r.id === receiptId);
    if (rec) {
      const qtyInit: Record<string, number> = {};
      const notesInit: Record<string, string> = {};
      rec.lignes.forEach((l) => {
        qtyInit[l.articleReference] = l.quantiteRecue;
        notesInit[l.articleReference] = l.noteEcart ?? "";
      });
      setReceivedQtyMap(qtyInit);
      setNoteByRef(notesInit);
    }
    setSelectedReceiptId(receiptId);
  };

  const stats = useMemo(() => {
    const pending = receipts.filter(
      (r) => r.statutControle === "en_attente_controle"
    ).length;
    const conforming = receipts.filter(
      (r) => r.statutControle === "conforme"
    ).length;
    const discrepancies = receipts.filter(
      (r) => r.statutControle === "ecart"
    ).length;
    return {
      total: receipts.length,
      pending,
      conforming,
      discrepancies,
    };
  }, [receipts]);

  const filteredReceipts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return receipts.filter((rec) => {
      if (statusFilter !== "tous" && rec.statutControle !== statusFilter) {
        return false;
      }
      if (warehouseFilter !== "all" && rec.entrepot !== warehouseFilter) {
        return false;
      }
      if (!q) return true;
      return (
        rec.numero.toLowerCase().includes(q) ||
        rec.commandeNumero.toLowerCase().includes(q) ||
        rec.fournisseur.toLowerCase().includes(q)
      );
    });
  }, [receipts, search, warehouseFilter, statusFilter]);

  const handleCreateReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenId = orderId || eligibleOrders[0]?.id;
    if (!chosenId) return;
    const created = createReceiptFromOrder({
      orderId: chosenId,
      zoneReception: zone,
      receptionnaire: receiver,
    });
    setNewModalOpen(false);
    if (created) {
      openReceiptDrawer(created.id);
    }
  };

  const handleApproveQc = (mode: "conforme" | "ecart") => {
    if (!selectedReceipt) return;
    completeReceiptInspection({
      receiptId: selectedReceipt.id,
      mode,
      receivedQuantities: receivedQtyMap,
      notesByRef: noteByRef,
    });
  };

  return (
    <AppShell onQuickCreateInvoice={() => setNewModalOpen(true)}>
      <div className="space-y-5">
        <ProcurementSubNav
          actionLabel={tx.receiptsView.newReceiptBtn}
          onAction={() => setNewModalOpen(true)}
          pendingQcCount={stats.pending}
        />

        {/* 4 KPI Cards */}
        <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <StockKpiCard
            icon={<ClipboardList className="h-[18px] w-[18px]" />}
            badgeText="BL"
            label={tx.receiptsView.kpis.totalReceipts}
            value={formatNumber(stats.total, locale)}
            footer={tx.receiptsView.kpis.totalFooter}
            tone="info"
          />
          <StockKpiCard
            icon={<Clock className="h-[18px] w-[18px]" />}
            badgeText={stats.pending > 0 ? `! ${stats.pending}` : "0"}
            label={tx.receiptsView.kpis.pendingQc}
            value={formatNumber(stats.pending, locale)}
            footer={tx.receiptsView.kpis.pendingFooter}
            tone="warning"
          />
          <StockKpiCard
            icon={<CheckCircle2 className="h-[18px] w-[18px]" />}
            badgeText="ENT-"
            label={tx.receiptsView.kpis.conforming}
            value={formatNumber(stats.conforming, locale)}
            footer={tx.receiptsView.kpis.conformingFooter}
            tone="primary"
          />
          <StockKpiCard
            icon={<AlertTriangle className="h-[18px] w-[18px]" />}
            badgeText={stats.discrepancies > 0 ? `! ${stats.discrepancies}` : "0"}
            label={tx.receiptsView.kpis.discrepancies}
            value={formatNumber(stats.discrepancies, locale)}
            footer={tx.receiptsView.kpis.discrepanciesFooter}
            tone="danger"
          />
        </section>

        {/* Receipts Table Card */}
        <section className="azee-card overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-border p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex h-10 flex-1 items-center gap-2 rounded-xl border border-border bg-surface-sunken px-3">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tx.receiptsView.searchPlaceholder}
                aria-label={tx.receiptsView.searchPlaceholder}
                className="min-w-0 w-full bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground/80 focus:outline-none"
              />
            </div>

            <select
              value={warehouseFilter}
              onChange={(e) => setWarehouseFilter(e.target.value)}
              aria-label={tx.receiptsView.allWarehouses}
              className="h-10 rounded-xl border border-border bg-surface-sunken px-3 text-xs font-medium text-foreground focus:border-primary/60 focus:outline-none"
            >
              <option value="all">{tx.receiptsView.allWarehouses}</option>
              {warehouseNames.map((wh) => (
                <option key={wh} value={wh}>
                  {wh}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Pills */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-border-subtle px-4 py-2.5 sm:px-5">
            {RECEIPT_FILTER_KEYS.map((key) => {
              const count =
                key === "tous"
                  ? receipts.length
                  : receipts.filter((r) => r.statutControle === key).length;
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
                  <span>{tx.receiptsView.filters[key]}</span>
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
                  <th className="py-3 pl-5 pr-3">{tx.receiptsView.columns.number}</th>
                  <th className="px-3 py-3">{tx.receiptsView.columns.orderRef}</th>
                  <th className="px-3 py-3">{tx.receiptsView.columns.supplier}</th>
                  <th className="px-3 py-3">
                    {tx.receiptsView.columns.warehouseZone}
                  </th>
                  <th className="px-3 py-3">{tx.receiptsView.columns.date}</th>
                  <th className="px-3 py-3">
                    {tx.receiptsView.columns.itemsCount}
                  </th>
                  <th className="px-3 py-3">{tx.receiptsView.columns.qcStatus}</th>
                  <th className="py-3 pl-3 pr-5 text-right">
                    {tx.receiptsView.columns.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-[13px]">
                {filteredReceipts.map((rec) => {
                  const totalUnits = rec.lignes.reduce(
                    (s, l) => s + l.quantiteRecue,
                    0
                  );
                  return (
                    <tr
                      key={rec.id}
                      onClick={() => openReceiptDrawer(rec.id)}
                      className="group cursor-pointer transition-colors hover:bg-surface-raised/80"
                    >
                      <td className="py-3.5 pl-5 pr-3 font-mono text-[12.5px] font-semibold text-foreground group-hover:text-primary transition-colors">
                        {rec.numero}
                      </td>
                      <td className="px-3 py-3.5 font-mono text-xs text-muted-foreground">
                        {rec.commandeNumero}
                      </td>
                      <td className="px-3 py-3.5 font-medium text-foreground">
                        {rec.fournisseur}
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="text-xs font-medium text-foreground">
                          {rec.entrepot}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {rec.zoneReception}
                        </p>
                      </td>
                      <td className="px-3 py-3.5 tabular-nums text-muted-foreground">
                        {formatDateFR(rec.dateReception)}
                      </td>
                      <td className="px-3 py-3.5 tabular-nums text-foreground">
                        <span className="font-semibold">
                          {formatNumber(totalUnits, locale)}
                        </span>{" "}
                        <span className="text-xs text-muted-foreground">
                          {tx.receiptsView.unitsShort}
                        </span>
                      </td>
                      <td className="px-3 py-3.5">
                        <ReceiptStatusBadge status={rec.statutControle} />
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openReceiptDrawer(rec.id);
                          }}
                          aria-label={`${tx.receiptsView.inspectAction} ${rec.numero}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-sunken text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {filteredReceipts.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-10 text-center text-xs text-muted-foreground"
                    >
                      {tx.receiptsView.empty}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="divide-y divide-border md:hidden">
            {filteredReceipts.map((rec) => {
              const totalUnits = rec.lignes.reduce(
                (s, l) => s + l.quantiteRecue,
                0
              );
              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => openReceiptDrawer(rec.id)}
                  className="flex w-full flex-col gap-2 p-4 text-left hover:bg-surface-raised"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-primary">
                      {rec.numero} · {rec.commandeNumero}
                    </span>
                    <ReceiptStatusBadge status={rec.statutControle} compact />
                  </div>
                  <p className="text-sm font-semibold text-foreground">
                    {rec.fournisseur}
                  </p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      {rec.entrepot} · {formatDateFR(rec.dateReception)}
                    </span>
                    <span className="font-semibold tabular-nums text-foreground">
                      {formatNumber(totalUnits, locale)}{" "}
                      {tx.receiptsView.unitsShort}
                    </span>
                  </div>
                </button>
              );
            })}

            {filteredReceipts.length === 0 && (
              <div className="py-8 text-center text-xs text-muted-foreground">
                {tx.receiptsView.empty}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Receipt Inspection Drawer */}
      {selectedReceipt && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={selectedReceipt.numero}
        >
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setSelectedReceiptId(null)}
          />

          <div className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-border-strong bg-surface shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                  {tx.receiptDrawer.kicker}
                </p>
                <div className="mt-1 flex items-center gap-2.5">
                  <h3 className="font-mono text-lg font-bold text-foreground">
                    {selectedReceipt.numero}
                  </h3>
                  <ReceiptStatusBadge status={selectedReceipt.statutControle} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReceiptId(null)}
                aria-label={t.common.close}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-sunken text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {selectedReceipt.statutControle === "en_attente_controle" && (
                <div className="flex items-start gap-2.5 rounded-xl border border-warning/35 bg-warning/10 p-3.5 text-xs text-warning">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{tx.receiptDrawer.quarantineBanner}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-surface-sunken p-4 text-xs sm:grid-cols-2">
                <div>
                  <p className="text-muted-foreground">
                    {tx.receiptDrawer.linkedOrder}
                  </p>
                  <p className="mt-0.5 font-mono font-semibold text-foreground">
                    {selectedReceipt.commandeNumero} ·{" "}
                    {selectedReceipt.fournisseur}
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <Warehouse className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  <div>
                    <p className="text-muted-foreground">
                      {tx.receiptDrawer.warehouseZone}
                    </p>
                    <p className="font-medium text-foreground">
                      {selectedReceipt.entrepot} ·{" "}
                      {selectedReceipt.zoneReception}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <UserCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-info" />
                  <div>
                    <p className="text-muted-foreground">
                      {tx.receiptDrawer.receiver}
                    </p>
                    <p className="font-medium text-foreground">
                      {selectedReceipt.receptionnaire}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground">
                      {tx.receiptDrawer.receivedAt}
                    </p>
                    <p className="font-medium tabular-nums text-foreground">
                      {formatDateFR(selectedReceipt.dateReception)}
                    </p>
                  </div>
                </div>
              </div>

              {selectedReceipt.numeroEntreeStock && (
                <div className="flex items-center justify-between rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-xs">
                  <span className="font-medium text-foreground">
                    {tx.receiptDrawer.stockEntryRef}
                  </span>
                  <span className="font-mono font-bold text-primary">
                    {selectedReceipt.numeroEntreeStock}
                  </span>
                </div>
              )}

              {/* Lines to Inspect */}
              <div className="overflow-hidden rounded-xl border border-border bg-surface-sunken">
                <div className="border-b border-border px-4 py-2.5">
                  <p className="text-xs font-semibold text-foreground">
                    {tx.receiptDrawer.linesTitle}
                  </p>
                </div>

                <div className="divide-y divide-border-subtle">
                  {selectedReceipt.lignes.map((line) => {
                    const isPending =
                      selectedReceipt.statutControle === "en_attente_controle";
                    return (
                      <div key={line.articleReference} className="space-y-2.5 p-4 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-foreground">
                              {line.designation}
                            </p>
                            <p className="font-mono text-[11px] text-muted-foreground">
                              {line.articleReference} · {tx.receiptDrawer.expected}{" "}
                              : {line.quantiteAttendue} {line.unite}
                            </p>
                          </div>
                          <ReceiptStatusBadge status={line.statutLigne} compact />
                        </div>

                        {isPending ? (
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                            <div>
                              <label className="block text-[11px] text-muted-foreground">
                                {tx.receiptDrawer.received} ({line.unite})
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={
                                  receivedQtyMap[line.articleReference] ??
                                  line.quantiteRecue
                                }
                                onChange={(e) =>
                                  setReceivedQtyMap((prev) => ({
                                    ...prev,
                                    [line.articleReference]: Number(
                                      e.target.value
                                    ),
                                  }))
                                }
                                className="mt-1 w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs tabular-nums text-foreground focus:border-primary/60 focus:outline-none"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="block text-[11px] text-muted-foreground">
                                {tx.receiptDrawer.noteLabel}
                              </label>
                              <input
                                type="text"
                                value={noteByRef[line.articleReference] ?? ""}
                                onChange={(e) =>
                                  setNoteByRef((prev) => ({
                                    ...prev,
                                    [line.articleReference]: e.target.value,
                                  }))
                                }
                                placeholder={tx.receiptDrawer.notePlaceholder}
                                className="mt-1 w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-foreground focus:border-primary/60 focus:outline-none"
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between text-[11.5px] text-muted-foreground">
                            <span>
                              {tx.receiptDrawer.received} :{" "}
                              <strong className="text-foreground tabular-nums">
                                {line.quantiteRecue} {line.unite}
                              </strong>
                            </span>
                            {line.noteEcart && (
                              <span className="text-danger">{line.noteEcart}</span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {selectedReceipt.statutControle === "en_attente_controle" && (
              <div className="flex flex-wrap items-center gap-2.5 border-t border-border bg-sidebar p-4">
                <button
                  type="button"
                  onClick={() => handleApproveQc("conforme")}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-glow hover:opacity-90"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {tx.receiptDrawer.approveConformingBtn}
                </button>
                <button
                  type="button"
                  onClick={() => handleApproveQc("ecart")}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-warning/35 bg-warning/15 px-3.5 py-2.5 text-xs font-semibold text-warning hover:bg-warning/25"
                >
                  <AlertTriangle className="h-4 w-4" />
                  {tx.receiptDrawer.flagDiscrepancyBtn}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* New Goods Receipt Modal */}
      {newModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={tx.newReceiptModal.title}
        >
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setNewModalOpen(false)}
          />

          <form
            onSubmit={handleCreateReceipt}
            className="relative z-10 w-full max-w-md rounded-2xl border border-border-strong bg-surface p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                  {tx.newReceiptModal.kicker}
                </p>
                <h3 className="mt-0.5 text-lg font-bold text-foreground">
                  {tx.newReceiptModal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
                aria-label={t.common.close}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-raised text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3.5">
              {eligibleOrders.length === 0 ? (
                <p className="rounded-xl border border-border bg-surface-sunken p-4 text-xs text-muted-foreground">
                  {tx.newReceiptModal.noEligibleOrders}
                </p>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground">
                      {tx.newReceiptModal.orderLabel}
                    </label>
                    <select
                      value={orderId || eligibleOrders[0]?.id}
                      onChange={(e) => setOrderId(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                    >
                      {eligibleOrders.map((ord) => (
                        <option key={ord.id} value={ord.id}>
                          {ord.numero} — {ord.fournisseur}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground">
                      {tx.newReceiptModal.zoneLabel}
                    </label>
                    <input
                      type="text"
                      value={zone}
                      onChange={(e) => setZone(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground">
                      {tx.newReceiptModal.receiverLabel}
                    </label>
                    <input
                      type="text"
                      value={receiver}
                      onChange={(e) => setReceiver(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                disabled={eligibleOrders.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:opacity-90 disabled:opacity-45"
              >
                <Plus className="h-4 w-4" />
                {tx.newReceiptModal.submitBtn}
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}

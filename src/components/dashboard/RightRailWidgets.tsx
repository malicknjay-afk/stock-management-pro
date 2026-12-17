"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Bell,
  AlertTriangle,
  Clock,
  Info,
  CheckCircle2,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Warehouse,
  ChevronRight,
} from "lucide-react";
import { formatDateFR, formatFCFA } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useProcurementStore } from "@/providers/ProcurementStoreProvider";
import { useSalesStore } from "@/providers/SalesStoreProvider";
import { useStockStore } from "@/providers/StockStoreProvider";

export interface LiveAlertItem {
  id: string;
  severity: "danger" | "warning" | "info" | "success";
  title: string;
  subtitle: string;
  time: string;
}

export function AlertsWidget() {
  const { locale, t } = useAppPreferences();
  const { articles, lots } = useStockStore();
  const { invoices } = useSalesStore();
  const { receipts } = useProcurementStore();

  const liveAlerts = useMemo<LiveAlertItem[]>(() => {
    const items: LiveAlertItem[] = [];

    for (const inv of invoices) {
      if (inv.statut !== "en_retard") continue;
      const due = Math.max(0, inv.montantTTC - inv.montantPaye);
      items.push({
        id: `inv-${inv.id}`,
        severity: "danger",
        title:
          locale === "en"
            ? `Overdue invoice — ${inv.client}`
            : `Facture en retard — ${inv.client}`,
        subtitle: `${inv.numero} · ${formatFCFA(due)}`,
        time: formatDateFR(inv.dateEcheance),
      });
    }

    for (const bl of receipts) {
      if (bl.statutControle !== "en_attente_controle") continue;
      items.push({
        id: `bl-${bl.id}`,
        severity: "warning",
        title:
          locale === "en"
            ? "Receipt awaiting inspection"
            : "Réception en attente de contrôle",
        subtitle: `${bl.numero} · ${bl.fournisseur}`,
        time: formatDateFR(bl.dateReception),
      });
    }

    for (const art of articles) {
      if (art.quantiteDisponible > art.seuilAlerte) continue;
      items.push({
        id: `art-${art.id}`,
        severity: art.quantiteDisponible === 0 ? "danger" : "warning",
        title:
          art.quantiteDisponible === 0
            ? locale === "en"
              ? `Out of stock — ${art.designation}`
              : `Rupture de stock — ${art.designation}`
            : locale === "en"
            ? `Low stock — ${art.designation}`
            : `Stock faible — ${art.designation}`,
        subtitle: `${art.reference} · ${art.quantiteDisponible} ${art.unite}`,
        time: formatDateFR(art.dateMiseAJour),
      });
    }

    for (const lot of lots) {
      if (lot.statut !== "proche_expiration" && lot.statut !== "expire") continue;
      items.push({
        id: `lot-${lot.id}`,
        severity: lot.statut === "expire" ? "danger" : "warning",
        title:
          lot.statut === "expire"
            ? locale === "en"
              ? `Expired batch — ${lot.numeroLot}`
              : `Lot expiré — ${lot.numeroLot}`
            : locale === "en"
            ? `Batch expiring soon — ${lot.numeroLot}`
            : `Lot proche péremption — ${lot.numeroLot}`,
        subtitle: `${lot.articleReference} · ${lot.articleDesignation}`,
        time: lot.datePeremption ? formatDateFR(lot.datePeremption) : "—",
      });
    }

    return items.slice(0, 5);
  }, [articles, invoices, locale, lots, receipts]);

  return (
    <section className="azee-card p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-warning" />
          <h2 className="text-[14.5px] font-semibold text-foreground">
            {t.widgets.alertsTitle}
          </h2>
        </div>
        <Link
          href="/parametres"
          className="text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
        >
          {t.common.seeAll}
        </Link>
      </div>

      <div className="mt-4 divide-y divide-border-subtle">
        {liveAlerts.length === 0 ? (
          <div className="py-6 text-center text-xs text-muted-foreground">
            {locale === "en" ? "No active alerts." : "Aucune alerte active."}
          </div>
        ) : (
          liveAlerts.map((alert) => (
            <div
              key={alert.id}
              className="flex items-start gap-3 py-3 first:pt-1 last:pb-0"
            >
              <div
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border",
                  alert.severity === "danger" &&
                    "border-danger/30 bg-danger/15 text-danger",
                  alert.severity === "warning" &&
                    "border-warning/30 bg-warning/15 text-warning",
                  alert.severity === "info" &&
                    "border-info/30 bg-info/15 text-info",
                  alert.severity === "success" &&
                    "border-primary/30 bg-primary/15 text-primary"
                )}
              >
                {alert.severity === "danger" && (
                  <AlertTriangle className="h-4 w-4" />
                )}
                {alert.severity === "warning" && <Clock className="h-4 w-4" />}
                {alert.severity === "info" && <Info className="h-4 w-4" />}
                {alert.severity === "success" && (
                  <CheckCircle2 className="h-4 w-4" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-foreground">
                  {alert.title}
                </p>
                <p className="mt-0.5 truncate text-[11.5px] text-muted-foreground">
                  {alert.subtitle}
                </p>
              </div>

              <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                {alert.time}
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export interface LiveMovementDisplayItem {
  id: string;
  code: string;
  label: string;
  deltaLabel: string;
  date?: string;
  time: string;
  type: "in" | "transfer" | "order" | "out";
}

export function RecentMovementsWidget({
  selectedDate = null,
  liveMovements,
}: {
  selectedDate?: string | null;
  liveMovements?: LiveMovementDisplayItem[];
}) {
  const { t } = useAppPreferences();
  const { ledger } = useStockStore();

  const baseList = useMemo<LiveMovementDisplayItem[]>(() => {
    if (liveMovements) return liveMovements;
    return ledger.map((m) => ({
      id: m.id,
      code: m.numero,
      label: `${m.articleDesignation} · ${m.motif}`,
      deltaLabel: `${m.quantiteDelta > 0 ? "+" : ""}${m.quantiteDelta} ${m.unite}`,
      date: m.date,
      time: formatDateFR(m.date),
      type:
        m.type === "entree"
          ? "in"
          : m.type === "transfert"
          ? "transfer"
          : m.type === "ajustement"
          ? "order"
          : "out",
    }));
  }, [ledger, liveMovements]);

  const visibleList = selectedDate
    ? baseList.filter((m) => m.date === selectedDate)
    : baseList.slice(0, 5);

  return (
    <section className="azee-card p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-[14.5px] font-semibold text-foreground">
            {t.widgets.movementsTitle}
          </h2>
        </div>
        <Link
          href="/mouvements"
          className="text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
        >
          {t.common.seeAll}
        </Link>
      </div>

      <div className="mt-4 divide-y divide-border-subtle">
        {visibleList.map((mov) => {
          const isPositive = mov.type === "in" || mov.type === "transfer";
          const isWarning = mov.type === "order";

          return (
            <div
              key={mov.id}
              className="flex items-center gap-3 py-2.5 first:pt-1 last:pb-0"
            >
              <div
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border",
                  isPositive &&
                    "border-primary/30 bg-primary/15 text-primary",
                  isWarning && "border-warning/30 bg-warning/15 text-warning",
                  mov.type === "out" &&
                    "border-danger/30 bg-danger/15 text-danger"
                )}
              >
                {isPositive ? (
                  <ArrowUpRight className="h-4 w-4" />
                ) : (
                  <ArrowDownRight className="h-4 w-4" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate font-mono text-[12.5px] font-semibold text-foreground">
                  {mov.code}
                </p>
                <p className="truncate text-[11.5px] text-muted-foreground">
                  {mov.label}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p
                  className={cn(
                    "text-[12px] font-semibold tabular-nums",
                    isPositive && "text-primary",
                    isWarning && "text-warning",
                    mov.type === "out" && "text-danger"
                  )}
                >
                  {mov.deltaLabel}
                </p>
                <p className="text-[10.5px] tabular-nums text-muted-foreground">
                  {mov.time}
                </p>
              </div>
            </div>
          );
        })}

        {visibleList.length === 0 && (
          <div className="py-6 text-center text-xs text-muted-foreground">
            {selectedDate ? t.hero.noActivityOnDate : t.movementsModule.empty}
          </div>
        )}
      </div>
    </section>
  );
}

export function WarehouseStatusWidget({
  selectedWarehouseId = "all",
}: {
  selectedWarehouseId?: string;
}) {
  const { t } = useAppPreferences();
  const { warehouses } = useStockStore();

  const visibleWarehouses = useMemo(() => {
    const list =
      selectedWarehouseId === "all"
        ? warehouses
        : warehouses.filter((w) => w.id === selectedWarehouseId);
    return list.map((w) => ({
      ...w,
      occupancy:
        w.capacityUnits > 0
          ? Math.min(100, Math.round((w.occupiedUnits / w.capacityUnits) * 100))
          : 0,
    }));
  }, [selectedWarehouseId, warehouses]);

  return (
    <section className="azee-card p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Warehouse className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-[14.5px] font-semibold text-foreground">
            {t.widgets.warehousesTitle}
          </h2>
        </div>
        <Link
          href="/entrepots"
          className="text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
        >
          {t.common.viewAll}
        </Link>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border text-[11px] font-medium text-muted-foreground">
              <th className="pb-2.5 pr-2">{t.widgets.warehouseColName}</th>
              <th className="pb-2.5 px-2">{t.widgets.warehouseColOccupancy}</th>
              <th className="pb-2.5 pl-2 text-right">
                {t.widgets.warehouseColStatus}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle text-[12.5px]">
            {visibleWarehouses.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  className="py-6 text-center text-xs text-muted-foreground"
                >
                  {t.warehousesModule.empty}
                </td>
              </tr>
            ) : (
              visibleWarehouses.map((wh) => (
                <tr key={wh.id} className="group hover:bg-hover-overlay">
                  <td className="py-2.5 pr-2 font-medium text-foreground whitespace-nowrap">
                    <span className="font-mono text-xs text-muted-foreground mr-1">
                      {wh.code}
                    </span>
                    <span className="hidden sm:inline">- {wh.name}</span>
                    <span className="sm:hidden">{wh.name.split(" ")[0]}</span>
                  </td>
                  <td className="py-2.5 px-2">
                    <div className="flex items-center gap-2">
                      <span className="w-8 tabular-nums text-muted-foreground">
                        {wh.occupancy}%
                      </span>
                      <div className="hidden min-[400px]:block h-1.5 w-14 sm:w-20 overflow-hidden rounded-full bg-border">
                        <div
                          className={cn(
                            "h-full rounded-full",
                            wh.occupancy >= 80
                              ? "bg-primary"
                              : wh.status === "maintenance"
                              ? "bg-warning"
                              : "bg-emerald-400"
                          )}
                          style={{ width: `${wh.occupancy}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 pl-2 text-right">
                    <Link
                      href="/entrepots"
                      className="inline-flex items-center gap-1.5 text-xs font-medium"
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          wh.status === "operationnel"
                            ? "bg-primary"
                            : "bg-warning"
                        )}
                      />
                      <span
                        className={
                          wh.status === "operationnel"
                            ? "text-primary"
                            : "text-warning"
                        }
                      >
                        {wh.status === "operationnel"
                          ? t.widgets.statusOperational
                          : t.widgets.statusMaintenance}
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

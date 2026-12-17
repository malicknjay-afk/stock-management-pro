"use client";

import React, { useMemo, useState } from "react";
import {
  Warehouse,
  Boxes,
  Gauge,
  Layers,
  Search,
  Plus,
  MapPin,
  User,
  Phone,
  X,
  ChevronRight,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { StockKpiCard } from "@/components/stocks/StockKpiCard";
import {
  WarehouseStatusBadge,
  ZoneTypeBadge,
} from "@/components/warehouses/WarehouseBadges";
import { useStockStore } from "@/providers/StockStoreProvider";
import { formatFCFA, formatNumber } from "@/lib/format";
import type {
  WarehouseOperationalStatus,
  WarehouseRecord,
  WarehouseZoneType,
} from "@/types/warehouse";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { cn } from "@/lib/utils";

type StatusFilter = "tous" | WarehouseOperationalStatus;

const FILTER_KEYS: StatusFilter[] = [
  "tous",
  "operationnel",
  "maintenance",
  "ferme",
];

const ZONE_TYPES: WarehouseZoneType[] = [
  "stockage",
  "reception",
  "transit",
  "quarantaine",
  "endommage",
];

export function WarehousesView() {
  const { locale, t } = useAppPreferences();
  const {
    warehouses,
    addWarehouse,
    updateWarehouseStatus,
    addZoneToWarehouse,
  } = useStockStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("tous");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newWarehouseOpen, setNewWarehouseOpen] = useState(false);

  // Add zone form state inside drawer
  const [zoneCode, setZoneCode] = useState("");
  const [zoneName, setZoneName] = useState("");
  const [zoneType, setZoneType] = useState<WarehouseZoneType>("stockage");
  const [zoneCapacity, setZoneCapacity] = useState("1500");

  // New warehouse modal state
  const [whCode, setWhCode] = useState("");
  const [whName, setWhName] = useState("");
  const [whCity, setWhCity] = useState("");
  const [whCountry, setWhCountry] = useState("");
  const [whAddress, setWhAddress] = useState("");
  const [whManager, setWhManager] = useState("");
  const [whPhone, setWhPhone] = useState("");
  const [whCapacity, setWhCapacity] = useState("10000");
  const [whStatus, setWhStatus] =
    useState<WarehouseOperationalStatus>("operationnel");

  const tx = t.warehousesModule;

  const selectedWarehouse =
    warehouses.find((w) => w.id === selectedId) ?? null;

  const stats = useMemo(() => {
    const operationalCount = warehouses.filter(
      (w) => w.status === "operationnel"
    ).length;
    const totalCapacity = warehouses.reduce(
      (acc, w) => acc + w.capacityUnits,
      0
    );
    const totalOccupied = warehouses.reduce(
      (acc, w) => acc + w.occupiedUnits,
      0
    );
    const avgOccupancy =
      totalCapacity > 0
        ? Math.round((totalOccupied / totalCapacity) * 100)
        : 0;
    const totalZones = warehouses.reduce((acc, w) => acc + w.zones.length, 0);

    return {
      operationalCount,
      totalCount: warehouses.length,
      totalCapacity,
      totalOccupied,
      avgOccupancy,
      totalZones,
    };
  }, [warehouses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return warehouses.filter((w) => {
      if (statusFilter !== "tous" && w.status !== statusFilter) return false;
      if (!q) return true;
      return (
        w.code.toLowerCase().includes(q) ||
        w.name.toLowerCase().includes(q) ||
        w.city.toLowerCase().includes(q) ||
        w.manager.toLowerCase().includes(q)
      );
    });
  }, [warehouses, search, statusFilter]);

  const handleStatusChange = (
    warehouseId: string,
    status: WarehouseOperationalStatus
  ) => {
    updateWarehouseStatus(warehouseId, status);
  };

  const handleAddZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWarehouse || !zoneCode.trim() || !zoneName.trim()) return;
    const cap = Math.max(100, Math.round(Number(zoneCapacity) || 1000));

    addZoneToWarehouse(selectedWarehouse.id, {
      code: zoneCode.trim().toUpperCase(),
      name: zoneName.trim(),
      type: zoneType,
      capacityUnits: cap,
    });
    setZoneCode("");
    setZoneName("");
    setZoneCapacity("1500");
  };

  const handleCreateWarehouse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!whCode.trim() || !whName.trim()) return;
    const cap = Math.max(500, Math.round(Number(whCapacity) || 5000));

    const created = addWarehouse({
      code: whCode.trim().toUpperCase(),
      name: whName.trim(),
      city: whCity.trim(),
      country: whCountry.trim(),
      address: whAddress.trim(),
      manager: whManager.trim(),
      phone: whPhone.trim(),
      capacityUnits: cap,
      status: whStatus,
    });

    setSelectedId(created.id);
    setWhCode("");
    setWhName("");
    setWhCity("");
    setWhCountry("");
    setWhAddress("");
    setWhManager("");
    setWhPhone("");
    setNewWarehouseOpen(false);
  };

  return (
    <AppShell onQuickCreateInvoice={() => setNewWarehouseOpen(true)}>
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
              onClick={() => setNewWarehouseOpen(true)}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-glow transition-opacity hover:opacity-90"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              {tx.newWarehouseBtn}
            </button>
          </div>
        </section>

        {/* 4 KPI Cards */}
        <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <StockKpiCard
            icon={<Warehouse className="h-[18px] w-[18px]" />}
            badgeText={`${stats.operationalCount}/${stats.totalCount}`}
            label={tx.kpis.activeWarehouses}
            value={formatNumber(stats.operationalCount, locale)}
            footer={tx.kpis.activeFooter}
            tone="primary"
          />
          <StockKpiCard
            icon={<Boxes className="h-[18px] w-[18px]" />}
            badgeText={formatNumber(stats.totalOccupied, locale)}
            label={tx.kpis.totalCapacity}
            value={formatNumber(stats.totalCapacity, locale)}
            footer={tx.kpis.capacityUnit}
            tone="info"
          />
          <StockKpiCard
            icon={<Gauge className="h-[18px] w-[18px]" />}
            badgeText={`${stats.avgOccupancy} %`}
            label={tx.kpis.avgOccupancy}
            value={`${stats.avgOccupancy} %`}
            footer={tx.kpis.avgOccupancyFooter}
            tone={stats.avgOccupancy >= 85 ? "warning" : "primary"}
          />
          <StockKpiCard
            icon={<Layers className="h-[18px] w-[18px]" />}
            badgeText={`${warehouses.length} WH`}
            label={tx.kpis.totalZones}
            value={formatNumber(stats.totalZones, locale)}
            footer={tx.kpis.zonesFooter}
            tone="info"
          />
        </section>

        {/* Search + Filter Bar */}
        <section className="azee-card p-4 sm:p-5 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex h-10 flex-1 max-w-md items-center gap-2 rounded-xl border border-border bg-surface-sunken px-3">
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

            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
              {FILTER_KEYS.map((key) => {
                const count =
                  key === "tous"
                    ? warehouses.length
                    : warehouses.filter((w) => w.status === key).length;
                const active = statusFilter === key;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStatusFilter(key)}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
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
          </div>
        </section>

        {/* Warehouses Grid */}
        {filtered.length === 0 ? (
          <div className="azee-card py-12 text-center text-xs text-muted-foreground">
            {tx.empty}
          </div>
        ) : (
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filtered.map((wh) => {
              const pct =
                wh.capacityUnits > 0
                  ? Math.min(
                      100,
                      Math.round((wh.occupiedUnits / wh.capacityUnits) * 100)
                    )
                  : 0;

              return (
                <article
                  key={wh.id}
                  onClick={() => setSelectedId(wh.id)}
                  className="azee-card azee-card-hover cursor-pointer p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-primary">
                          {wh.code}
                        </span>
                        <h2 className="text-base font-bold text-foreground">
                          {wh.name}
                        </h2>
                      </div>
                      <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5 text-primary/80" />
                        {wh.city}, {wh.country} · {wh.address}
                      </p>
                    </div>
                    <WarehouseStatusBadge status={wh.status} />
                  </div>

                  {/* Occupancy Progress Bar */}
                  <div className="rounded-xl border border-border bg-surface-sunken p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-muted-foreground">
                        {tx.card.occupancy}
                      </span>
                      <span className="font-bold tabular-nums text-foreground">
                        {pct}% ({formatNumber(wh.occupiedUnits, locale)} /{" "}
                        {formatNumber(wh.capacityUnits, locale)}{" "}
                        {tx.card.unitsLabel})
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-border">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          pct >= 85
                            ? "bg-warning"
                            : wh.status === "maintenance"
                            ? "bg-warning"
                            : "bg-primary"
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Zones Preview + Value */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {wh.zones.map((z) => (
                        <ZoneTypeBadge key={z.id} type={z.type} />
                      ))}
                    </div>

                    <div className="text-right">
                      <p className="text-[10.5px] text-muted-foreground">
                        {tx.card.stockValue}
                      </p>
                      <p className="whitespace-nowrap text-sm font-bold tabular-nums text-foreground">
                        {formatFCFA(wh.stockValueFCFA)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-border-subtle pt-3 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <User className="h-3.5 w-3.5" />
                      {tx.card.manager} :{" "}
                      <strong className="font-medium text-foreground">
                        {wh.manager}
                      </strong>
                    </span>

                    <span className="inline-flex items-center gap-1 font-semibold text-primary">
                      {tx.card.inspectZones} ({wh.zones.length})
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>

      {/* Warehouse Detail & Zones Drawer */}
      {selectedWarehouse && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={selectedWarehouse.name}
        >
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setSelectedId(null)}
          />

          <div className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-border-strong bg-surface shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                  {tx.drawer.kicker}
                </p>
                <div className="mt-1 flex items-center gap-2.5">
                  <span className="font-mono text-base font-bold text-primary">
                    {selectedWarehouse.code}
                  </span>
                  <h3 className="text-lg font-bold text-foreground">
                    {selectedWarehouse.name}
                  </h3>
                  <WarehouseStatusBadge status={selectedWarehouse.status} />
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
              {/* Info & Status Control */}
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-surface-sunken p-4 text-xs sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  <div>
                    <p className="text-muted-foreground">{tx.drawer.address}</p>
                    <p className="font-medium text-foreground">
                      {selectedWarehouse.address}, {selectedWarehouse.city}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <User className="mt-0.5 h-3.5 w-3.5 shrink-0 text-info" />
                  <div>
                    <p className="text-muted-foreground">{tx.drawer.manager}</p>
                    <p className="font-medium text-foreground">
                      {selectedWarehouse.manager}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground">{tx.drawer.phone}</p>
                    <p className="font-medium text-foreground">
                      {selectedWarehouse.phone}
                    </p>
                  </div>
                </div>
                <div>
                  <label className="block text-muted-foreground">
                    {tx.drawer.statusControl}
                  </label>
                  <select
                    value={selectedWarehouse.status}
                    onChange={(e) =>
                      handleStatusChange(
                        selectedWarehouse.id,
                        e.target.value as WarehouseOperationalStatus
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-foreground focus:border-primary/60 focus:outline-none"
                  >
                    <option value="operationnel">
                      {tx.statusLabels.operationnel}
                    </option>
                    <option value="maintenance">
                      {tx.statusLabels.maintenance}
                    </option>
                    <option value="ferme">{tx.statusLabels.ferme}</option>
                  </select>
                </div>
              </div>

              {/* Zones List */}
              <div className="overflow-hidden rounded-xl border border-border bg-surface-sunken">
                <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
                  <p className="text-xs font-semibold text-foreground">
                    {tx.drawer.zonesTitle} ({selectedWarehouse.zones.length})
                  </p>
                  <span className="text-xs font-bold tabular-nums text-primary">
                    {formatFCFA(selectedWarehouse.stockValueFCFA)}
                  </span>
                </div>

                <div className="divide-y divide-border-subtle">
                  {selectedWarehouse.zones.map((z) => {
                    const zPct =
                      z.capacityUnits > 0
                        ? Math.min(
                            100,
                            Math.round((z.occupiedUnits / z.capacityUnits) * 100)
                          )
                        : 0;

                    return (
                      <div key={z.id} className="space-y-2 px-4 py-3 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-mono font-bold text-foreground">
                              {z.code}
                            </span>
                            <span className="truncate font-medium text-foreground">
                              {z.name}
                            </span>
                          </div>
                          <ZoneTypeBadge type={z.type} />
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-border">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${zPct}%` }}
                            />
                          </div>
                          <span className="shrink-0 tabular-nums text-[11px] text-muted-foreground">
                            {zPct}% · {formatNumber(z.occupiedUnits, locale)} /{" "}
                            {formatNumber(z.capacityUnits, locale)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Add Zone Inline Form */}
              <form
                onSubmit={handleAddZone}
                className="space-y-3 rounded-xl border border-primary/25 bg-surface-sunken p-4"
              >
                <p className="text-xs font-semibold text-foreground">
                  {tx.drawer.addZoneTitle}
                </p>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={zoneCode}
                    onChange={(e) => setZoneCode(e.target.value)}
                    placeholder={tx.drawer.zoneCodePlaceholder}
                    className="rounded-xl border border-border bg-surface px-3 py-2 font-mono text-xs text-foreground focus:border-primary/60 focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={zoneName}
                    onChange={(e) => setZoneName(e.target.value)}
                    placeholder={tx.drawer.zoneNamePlaceholder}
                    className="rounded-xl border border-border bg-surface px-3 py-2 text-xs text-foreground focus:border-primary/60 focus:outline-none"
                  />
                  <select
                    value={zoneType}
                    onChange={(e) =>
                      setZoneType(e.target.value as WarehouseZoneType)
                    }
                    aria-label={tx.drawer.zoneTypeLabel}
                    className="rounded-xl border border-border bg-surface px-3 py-2 text-xs text-foreground focus:border-primary/60 focus:outline-none"
                  >
                    {ZONE_TYPES.map((zt) => (
                      <option key={zt} value={zt}>
                        {tx.zoneTypes[zt]}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="100"
                    required
                    value={zoneCapacity}
                    onChange={(e) => setZoneCapacity(e.target.value)}
                    aria-label={tx.drawer.zoneCapacityLabel}
                    className="rounded-xl border border-border bg-surface px-3 py-2 text-xs tabular-nums text-foreground focus:border-primary/60 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:opacity-90"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {tx.drawer.addZoneBtn}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* New Warehouse Modal */}
      {newWarehouseOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={tx.modal.title}
        >
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setNewWarehouseOpen(false)}
          />

          <form
            onSubmit={handleCreateWarehouse}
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
                onClick={() => setNewWarehouseOpen(false)}
                aria-label={t.common.close}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-raised text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.codeLabel}
                </label>
                <input
                  type="text"
                  required
                  value={whCode}
                  onChange={(e) => setWhCode(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 font-mono text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.statusLabel}
                </label>
                <select
                  value={whStatus}
                  onChange={(e) =>
                    setWhStatus(e.target.value as WarehouseOperationalStatus)
                  }
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                >
                  <option value="operationnel">
                    {tx.statusLabels.operationnel}
                  </option>
                  <option value="maintenance">
                    {tx.statusLabels.maintenance}
                  </option>
                  <option value="ferme">{tx.statusLabels.ferme}</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.nameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={whName}
                  onChange={(e) => setWhName(e.target.value)}
                  placeholder="Dépôt Bamako Sud"
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.cityLabel}
                </label>
                <input
                  type="text"
                  value={whCity}
                  onChange={(e) => setWhCity(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.countryLabel}
                </label>
                <input
                  type="text"
                  value={whCountry}
                  onChange={(e) => setWhCountry(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.addressLabel}
                </label>
                <input
                  type="text"
                  value={whAddress}
                  onChange={(e) => setWhAddress(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.managerLabel}
                </label>
                <input
                  type="text"
                  value={whManager}
                  onChange={(e) => setWhManager(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.phoneLabel}
                </label>
                <input
                  type="text"
                  value={whPhone}
                  onChange={(e) => setWhPhone(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-muted-foreground">
                  {tx.modal.capacityLabel}
                </label>
                <input
                  type="number"
                  min="500"
                  step="500"
                  required
                  value={whCapacity}
                  onChange={(e) => setWhCapacity(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm tabular-nums text-foreground focus:border-primary/60 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setNewWarehouseOpen(false)}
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

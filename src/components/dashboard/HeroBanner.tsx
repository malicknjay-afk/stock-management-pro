"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  TrendingUp,
  Warehouse,
  Plus,
} from "lucide-react";
import { useAuthSession } from "@/providers/AuthSessionProvider";
import { useStockStore } from "@/providers/StockStoreProvider";
import { formatDateFR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

interface HeroBannerProps {
  selectedWarehouseId?: string;
  onSelectWarehouseId?: (id: string) => void;
  selectedDate?: string | null;
  onSelectDate?: (date: string | null) => void;
  availableDates?: string[];
  onQuickCreateInvoice?: () => void;
}

export function getLocalTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const base = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(base.getTime())) return isoDate;
  base.setDate(base.getDate() + deltaDays);
  const y = base.getFullYear();
  const m = String(base.getMonth() + 1).padStart(2, "0");
  const d = String(base.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function buildCalendarGrid(year: number, monthIndex: number): Array<string | null> {
  const firstDay = new Date(year, monthIndex, 1);
  // Convert Sunday=0..Saturday=6 into Monday-first (0=Mon..6=Sun)
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells: Array<string | null> = [];

  for (let i = 0; i < startOffset; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const mm = String(monthIndex + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    cells.push(`${year}-${mm}-${dd}`);
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}

export function HeroBanner({
  selectedWarehouseId = "all",
  onSelectWarehouseId,
  selectedDate,
  onSelectDate,
  availableDates = [],
  onQuickCreateInvoice,
}: HeroBannerProps) {
  const { locale, t } = useAppPreferences();
  const { user } = useAuthSession();
  const { warehouses } = useStockStore();
  const [now, setNow] = useState<Date | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);

  const todayISO = useMemo(() => (now ? getLocalTodayISO() : "2026-12-17"), [now]);
  const activeDate = selectedDate === undefined ? todayISO : selectedDate;

  const initialAnchor = activeDate ?? todayISO;
  const [viewYear, setViewYear] = useState(() =>
    Number(initialAnchor.slice(0, 4)) || 2026
  );
  const [viewMonth, setViewMonth] = useState(() =>
    (Number(initialAnchor.slice(5, 7)) || 12) - 1
  );

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const anchor = activeDate ?? todayISO;
    const y = Number(anchor.slice(0, 4));
    const m = Number(anchor.slice(5, 7)) - 1;
    if (!Number.isNaN(y) && !Number.isNaN(m) && m >= 0 && m <= 11) {
      setViewYear(y);
      setViewMonth(m);
    }
  }, [activeDate, todayISO]);

  useEffect(() => {
    if (!calendarOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        calendarRef.current &&
        !calendarRef.current.contains(e.target as Node)
      ) {
        setCalendarOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCalendarOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [calendarOpen]);

  const timeText = now
    ? now.toLocaleTimeString(locale === "en" ? "en-GB" : "fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "08:42";

  const availableSet = useMemo(() => new Set(availableDates), [availableDates]);
  const calendarCells = useMemo(
    () => buildCalendarGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const monthTitle = useMemo(() => {
    const d = new Date(viewYear, viewMonth, 1);
    return d.toLocaleDateString(locale === "en" ? "en-US" : "fr-FR", {
      month: "long",
      year: "numeric",
    });
  }, [locale, viewMonth, viewYear]);

  const weekdays =
    locale === "en"
      ? ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]
      : ["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"];

  const handleStepDay = (delta: number) => {
    if (!onSelectDate) return;
    const anchor = activeDate ?? todayISO;
    onSelectDate(shiftIsoDate(anchor, delta));
  };

  const handleStepMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      {/* Main Hero Greeting & Operational Context Card */}
      <section className="azee-card relative p-5 sm:p-6 xl:col-span-9">
        {/* Decorative Atmospheric Warehouse Visual (clipped cleanly inside rounded card) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-card"
        >
          <div className="absolute inset-y-0 right-0 hidden w-[56%] overflow-hidden md:block">
            <svg
              viewBox="0 0 600 220"
              preserveAspectRatio="xMidYMid slice"
              className="h-full w-full opacity-20 dark:opacity-55 transition-opacity duration-200"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <radialGradient id="spot1" cx="55%" cy="15%" r="55%">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#07111F" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="spot2" cx="85%" cy="20%" r="45%">
                  <stop offset="0%" stopColor="#22C55E" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#07111F" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect width="600" height="220" fill="#081628" />
              <rect width="600" height="220" fill="url(#spot1)" />
              <rect width="600" height="220" fill="url(#spot2)" />

              <path
                d="M180 220 L340 125 L410 125 L590 220"
                fill="#0A1D33"
                stroke="#1E3A5F"
                strokeOpacity="0.45"
              />
              <line
                x1="280"
                y1="220"
                x2="365"
                y2="125"
                stroke="#3B82F6"
                strokeOpacity="0.25"
              />
              <line
                x1="470"
                y1="220"
                x2="390"
                y2="125"
                stroke="#3B82F6"
                strokeOpacity="0.25"
              />

              <g opacity="0.55" stroke="#2B4B74" strokeWidth="1.2" fill="none">
                <rect x="250" y="75" width="42" height="28" rx="2" />
                <rect x="250" y="106" width="42" height="28" rx="2" />
                <rect x="250" y="137" width="42" height="28" rx="2" />
                <rect x="440" y="70" width="46" height="30" rx="2" />
                <rect x="440" y="104" width="46" height="30" rx="2" />
                <rect x="440" y="138" width="46" height="30" rx="2" />
                <rect x="492" y="70" width="46" height="30" rx="2" />
                <rect x="492" y="104" width="46" height="30" rx="2" />
                <rect x="492" y="138" width="46" height="30" rx="2" />
              </g>

              <g transform="translate(382 140)">
                <rect
                  x="0"
                  y="14"
                  width="32"
                  height="22"
                  rx="3"
                  fill="#F59E0B"
                  fillOpacity="0.7"
                />
                <rect
                  x="6"
                  y="2"
                  width="18"
                  height="14"
                  rx="2"
                  fill="#0F172A"
                  stroke="#F59E0B"
                  strokeOpacity="0.6"
                />
                <line
                  x1="4"
                  y1="0"
                  x2="4"
                  y2="42"
                  stroke="#64748B"
                  strokeWidth="2.5"
                />
                <line
                  x1="0"
                  y1="40"
                  x2="10"
                  y2="40"
                  stroke="#94A3B8"
                  strokeWidth="2.5"
                />
                <circle
                  cx="13"
                  cy="40"
                  r="5"
                  fill="#0F172A"
                  stroke="#64748B"
                  strokeWidth="1.5"
                />
                <circle
                  cx="30"
                  cy="40"
                  r="4"
                  fill="#0F172A"
                  stroke="#64748B"
                  strokeWidth="1.5"
                />
              </g>

              <rect
                x="330"
                y="6"
                width="44"
                height="4"
                rx="2"
                fill="#93C5FD"
                fillOpacity="0.65"
              />
              <rect
                x="460"
                y="6"
                width="44"
                height="4"
                rx="2"
                fill="#60A5FA"
                fillOpacity="0.45"
              />
            </svg>

            <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/70 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-surface/85 via-transparent to-surface/35" />
          </div>
        </div>

        {/* Left Content */}
        <div className="relative z-10 max-w-2xl">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-primary sm:text-[11px]">
            {t.hero.kicker}
          </p>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:mt-1.5 sm:text-[26px] lg:text-[28px]">
            {t.hero.greeting} {user.firstName},
          </h1>
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground sm:mt-1.5 sm:text-[13.5px]">
            {t.hero.subtitle}
          </p>

          {/* Operational Header Controls: 1-Click Calendar Picker, Time, Warehouse, Quick Action */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground sm:mt-5 sm:gap-2.5">
            {onSelectDate ? (
              <div ref={calendarRef} className="relative">
                <div
                  className={cn(
                    "inline-flex items-center rounded-lg border bg-surface-sunken p-0.5 transition-colors",
                    calendarOpen || activeDate
                      ? "border-primary/45 ring-1 ring-primary/15"
                      : "border-border"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => handleStepDay(-1)}
                    aria-label={t.hero.prevDayAria}
                    title={t.hero.prevDayAria}
                    className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-hover-overlay hover:text-foreground"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setCalendarOpen((v) => !v)}
                    aria-label={t.hero.selectDateAria}
                    aria-expanded={calendarOpen}
                    className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-hover-overlay"
                  >
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="tabular-nums">
                      {activeDate
                        ? formatDateFR(activeDate)
                        : t.hero.allDatesLabel}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 text-muted-foreground transition-transform duration-150",
                        calendarOpen && "rotate-180"
                      )}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStepDay(1)}
                    aria-label={t.hero.nextDayAria}
                    title={t.hero.nextDayAria}
                    className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-hover-overlay hover:text-foreground"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Floating 1-Click Calendar Popover */}
                {calendarOpen && (
                  <div className="azee-card absolute left-0 top-11 z-50 w-[290px] border-border-strong p-3.5 shadow-2xl">
                    {/* Month Switcher */}
                    <div className="mb-3 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => handleStepMonth(-1)}
                        aria-label={t.hero.prevDayAria}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface-sunken text-muted-foreground hover:text-foreground"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-xs font-bold capitalize text-foreground">
                        {monthTitle}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleStepMonth(1)}
                        aria-label={t.hero.nextDayAria}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface-sunken text-muted-foreground hover:text-foreground"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Weekday Headers */}
                    <div className="mb-1.5 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase text-muted-foreground">
                      {weekdays.map((wd) => (
                        <div key={wd} className="py-1">
                          {wd}
                        </div>
                      ))}
                    </div>

                    {/* Days Grid */}
                    <div className="grid grid-cols-7 gap-1">
                      {calendarCells.map((iso, idx) => {
                        if (!iso) {
                          return <div key={`empty-${idx}`} className="h-8" />;
                        }
                        const dayNum = Number(iso.slice(8, 10));
                        const isSelected = activeDate === iso;
                        const isToday = iso === todayISO;
                        const hasActivity = availableSet.has(iso);

                        return (
                          <button
                            key={iso}
                            type="button"
                            onClick={() => {
                              onSelectDate(iso);
                              setCalendarOpen(false);
                            }}
                            className={cn(
                              "relative flex h-8 flex-col items-center justify-center rounded-lg text-xs font-medium tabular-nums transition-colors",
                              isSelected
                                ? "bg-primary font-bold text-primary-foreground shadow-sm"
                                : isToday
                                ? "border border-primary/50 bg-primary/10 font-semibold text-primary hover:bg-primary/20"
                                : "text-foreground hover:bg-hover-overlay"
                            )}
                          >
                            <span>{dayNum}</span>
                            {hasActivity && (
                              <span
                                className={cn(
                                  "mt-0.5 h-1 w-1 rounded-full",
                                  isSelected
                                    ? "bg-primary-foreground"
                                    : "bg-primary"
                                )}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Quick Footer Actions */}
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-border-subtle pt-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectDate(todayISO);
                          setCalendarOpen(false);
                        }}
                        className={cn(
                          "flex-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors",
                          activeDate === todayISO
                            ? "border-primary/40 bg-primary/15 text-primary"
                            : "border-border bg-surface-sunken text-foreground hover:bg-hover-overlay"
                        )}
                      >
                        {t.hero.todayBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectDate(null);
                          setCalendarOpen(false);
                        }}
                        className={cn(
                          "flex-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors",
                          activeDate === null
                            ? "border-primary/40 bg-primary/15 text-primary"
                            : "border-border bg-surface-sunken text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {t.hero.allDatesLabel}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-sunken px-2.5 py-1.5">
                <Calendar className="h-3.5 w-3.5 text-primary/90" />
                <span className="font-medium text-foreground/90">
                  {formatDateFR(todayISO)}
                </span>
              </span>
            )}

            <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-sunken px-2.5 py-1.5 tabular-nums">
              <Clock className="h-3.5 w-3.5 text-info" />
              <span className="font-medium text-foreground/90">{timeText}</span>
            </span>

            {onSelectWarehouseId && (
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-sunken px-2.5 py-1 text-xs">
                <Warehouse className="h-3.5 w-3.5 shrink-0 text-primary" />
                <span className="sr-only">{t.hero.warehouseLabel}</span>
                <select
                  value={selectedWarehouseId}
                  onChange={(e) => onSelectWarehouseId(e.target.value)}
                  aria-label={t.hero.warehouseLabel}
                  className="bg-transparent font-medium text-foreground focus:outline-none cursor-pointer"
                >
                  <option value="all" className="bg-surface text-foreground">
                    {t.hero.allWarehouses}
                  </option>
                  {warehouses.map((wh) => (
                    <option
                      key={wh.id}
                      value={wh.id}
                      className="bg-surface text-foreground"
                    >
                      {wh.code} · {wh.name}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-sunken px-2.5 py-1.5">
              <span className="text-muted-foreground">{t.hero.periodLabel} :</span>
              <span className="font-medium text-foreground/90">
                {activeDate
                  ? `${t.hero.activeDatePrefix} ${formatDateFR(activeDate)}`
                  : t.hero.allDatesLabel}
              </span>
            </span>

            {onQuickCreateInvoice && (
              <button
                type="button"
                onClick={onQuickCreateInvoice}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-glow transition-opacity hover:opacity-90"
              >
                <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                {t.invoices.newButton}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Brand Highlight Card (Right side on XL, hidden on small mobile) */}
      <aside className="azee-card hidden md:flex flex-col justify-center overflow-hidden p-5 sm:p-6 xl:col-span-3 relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/10 blur-2xl"
        />
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 border border-primary/30 shadow-glow">
            <TrendingUp className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-[15px] font-bold leading-snug text-foreground">
              {t.hero.brandLine1}
            </p>
            <p className="text-[13px] font-medium text-muted-foreground">
              {t.hero.brandLine2}
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}

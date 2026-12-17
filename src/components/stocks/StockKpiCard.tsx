"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface StockKpiCardProps {
  icon: React.ReactNode;
  badgeText: string;
  label: string;
  value: string;
  footer: string;
  tone?: "primary" | "info" | "warning" | "danger";
}

const TONE_STYLES = {
  primary: {
    iconWrap: "bg-primary/15 border-primary/30 text-primary",
    badge: "border-primary/25 bg-primary/10 text-primary",
    glow: "from-primary/[0.07] to-transparent",
  },
  info: {
    iconWrap: "bg-info/15 border-info/30 text-info",
    badge: "border-info/25 bg-info/10 text-info",
    glow: "from-info/[0.07] to-transparent",
  },
  warning: {
    iconWrap: "bg-warning/15 border-warning/30 text-warning",
    badge: "border-warning/25 bg-warning/10 text-warning",
    glow: "from-warning/[0.07] to-transparent",
  },
  danger: {
    iconWrap: "bg-danger/15 border-danger/30 text-danger",
    badge: "border-danger/25 bg-danger/10 text-danger",
    glow: "from-danger/[0.07] to-transparent",
  },
};

export function StockKpiCard({
  icon,
  badgeText,
  label,
  value,
  footer,
  tone = "primary",
}: StockKpiCardProps) {
  const styles = TONE_STYLES[tone];
  const hasFcfa = value.endsWith(" FCFA");
  const numericPart = hasFcfa ? value.slice(0, -" FCFA".length) : value;

  return (
    <article className="azee-card azee-card-hover relative flex flex-col justify-between overflow-hidden p-4 sm:p-[18px]">
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b",
          styles.glow
        )}
      />

      <div className="relative z-10 flex flex-col">
        <div className="flex items-center justify-between gap-2">
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border",
              styles.iconWrap
            )}
          >
            {icon}
          </div>

          <span
            className={cn(
              "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold tabular-nums whitespace-nowrap",
              styles.badge
            )}
          >
            {badgeText}
          </span>
        </div>

        <p className="mt-3.5 truncate text-[12.5px] font-medium text-muted-foreground">
          {label}
        </p>

        <div className="mt-1 flex items-baseline gap-1.5 whitespace-nowrap overflow-hidden">
          <span className="text-[17px] font-bold tracking-tight text-foreground tabular-nums sm:text-[18px] xl:text-[16.5px] 2xl:text-[18.5px]">
            {numericPart}
          </span>
          {hasFcfa && (
            <span className="text-[11px] font-semibold tracking-wide text-muted-foreground">
              FCFA
            </span>
          )}
        </div>

        <p className="mt-2 truncate text-[11px] text-muted-foreground/85">
          {footer}
        </p>
      </div>
    </article>
  );
}

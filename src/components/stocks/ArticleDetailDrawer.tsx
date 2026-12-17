"use client";

import React, { useState } from "react";
import {
  X,
  MapPin,
  Building2,
  Layers,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  SlidersHorizontal,
} from "lucide-react";
import type { StockArticle, StockMovementType } from "@/types/stock";
import { computeStockStatus } from "@/lib/stock-helpers";
import { formatDateFR, formatFCFA, formatNumber } from "@/lib/format";
import { StockStatusBadge } from "@/components/stocks/StockBadges";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useStockStore } from "@/providers/StockStoreProvider";
import { cn } from "@/lib/utils";

interface ArticleDetailDrawerProps {
  article: StockArticle | null;
  onClose: () => void;
}

export function ArticleDetailDrawer({
  article,
  onClose,
}: ArticleDetailDrawerProps) {
  const { locale, t } = useAppPreferences();
  const { recordMovement } = useStockStore();

  const [moveType, setMoveType] = useState<StockMovementType>("entree");
  const [quantity, setQuantity] = useState("10");
  const [motif, setMotif] = useState("");

  if (!article) return null;

  const status = computeStockStatus(
    article.quantiteDisponible,
    article.seuilAlerte
  );
  const totalValue = article.quantiteDisponible * article.prixUnitaireFCFA;
  const catLabel =
    t.stocksModule.categoryNames[
      article.categorie as keyof typeof t.stocksModule.categoryNames
    ] ?? article.categorie;

  const handleApplyMovement = (e: React.FormEvent) => {
    e.preventDefault();
    const qtyNum = Number(quantity);
    if (!Number.isFinite(qtyNum) || qtyNum === 0) return;

    recordMovement({
      articleId: article.id,
      type: moveType,
      quantity: qtyNum,
      motif,
    });
    setMotif("");
    setQuantity("10");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`${t.stocksModule.drawer.kicker} ${article.reference}`}
    >
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-border-strong bg-surface shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-border px-6 py-4">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
              {t.stocksModule.drawer.kicker}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-bold text-primary">
                {article.reference}
              </span>
              <StockStatusBadge status={status} />
            </div>
            <h3 className="mt-1.5 text-base font-bold text-foreground sm:text-lg">
              {article.designation}
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">{catLabel}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-sunken text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          <p className="text-xs leading-relaxed text-muted-foreground">
            {article.description}
          </p>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-surface-sunken p-3.5">
              <p className="text-[11px] text-muted-foreground">
                {t.stocksModule.columns.available}
              </p>
              <p className="mt-1 text-lg font-bold tabular-nums text-foreground">
                {formatNumber(article.quantiteDisponible, locale)}{" "}
                <span className="text-xs font-medium text-muted-foreground">
                  {article.unite}
                </span>
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {t.stocksModule.drawer.threshold} : {article.seuilAlerte}{" "}
                {article.unite}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface-sunken p-3.5">
              <p className="text-[11px] text-muted-foreground">
                {t.stocksModule.drawer.valuation}
              </p>
              <p className="mt-1 whitespace-nowrap text-lg font-bold tabular-nums text-primary">
                {formatFCFA(totalValue)}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground tabular-nums">
                {t.stocksModule.drawer.unitPrice} :{" "}
                {formatFCFA(article.prixUnitaireFCFA)}
                {typeof article.prixAchatFCFA === "number"
                  ? ` · ${t.stocksModule.excelImport.colPurchasePrice} : ${formatFCFA(
                      article.prixAchatFCFA
                    )}`
                  : ""}
              </p>
            </div>
          </div>

          {/* Location & Metadata */}
          <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-border bg-surface-sunken p-4 text-xs sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
              <div>
                <p className="text-muted-foreground">
                  {t.stocksModule.drawer.location}
                </p>
                <p className="font-medium text-foreground">
                  {article.entrepot} · {article.emplacement}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-info" />
              <div>
                <p className="text-muted-foreground">
                  {t.stocksModule.drawer.supplier}
                </p>
                <p className="font-medium text-foreground">
                  {article.fournisseur}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Layers className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
              <div>
                <p className="text-muted-foreground">
                  {t.stocksModule.drawer.lot}
                </p>
                <p className="font-mono font-medium text-foreground">
                  {article.numeroLot ?? "—"}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              <div>
                <p className="text-muted-foreground">
                  {t.stocksModule.drawer.updatedAt}
                </p>
                <p className="font-medium tabular-nums text-foreground">
                  {formatDateFR(article.dateMiseAJour)}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Stock Movement Form */}
          <form
            onSubmit={handleApplyMovement}
            className="space-y-3 rounded-xl border border-primary/25 bg-surface-sunken p-4"
          >
            <p className="text-xs font-semibold text-foreground">
              {t.stocksModule.drawer.quickMovementTitle}
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <select
                value={moveType}
                onChange={(e) =>
                  setMoveType(e.target.value as StockMovementType)
                }
                aria-label={t.stocksModule.drawer.quickMovementTitle}
                className="rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground focus:border-primary/60 focus:outline-none"
              >
                <option value="entree">
                  {t.stocksModule.drawer.movementTypes.entree}
                </option>
                <option value="sortie">
                  {t.stocksModule.drawer.movementTypes.sortie}
                </option>
                <option value="transfert">
                  {t.stocksModule.drawer.movementTypes.transfert}
                </option>
                <option value="ajustement">
                  {t.stocksModule.drawer.movementTypes.ajustement}
                </option>
              </select>

              <input
                type="number"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                aria-label={t.stocksModule.drawer.quantityLabel}
                placeholder={t.stocksModule.drawer.quantityLabel}
                className="rounded-xl border border-border bg-surface px-3 py-2 text-xs tabular-nums text-foreground focus:border-primary/60 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={motif}
                onChange={(e) => setMotif(e.target.value)}
                placeholder={t.stocksModule.drawer.reasonPlaceholder}
                aria-label={t.stocksModule.drawer.reasonLabel}
                className="flex-1 rounded-xl border border-border bg-surface px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-primary/60 focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground transition-opacity hover:opacity-90"
              >
                {t.stocksModule.drawer.applyBtn}
              </button>
            </div>
          </form>

          {/* Movement History Timeline */}
          <div className="overflow-hidden rounded-xl border border-border bg-surface-sunken">
            <div className="border-b border-border px-4 py-2.5">
              <p className="text-xs font-semibold text-foreground">
                {t.stocksModule.drawer.historyTitle}
              </p>
            </div>

            {article.mouvements.length === 0 ? (
              <p className="px-4 py-6 text-center text-xs text-muted-foreground">
                {t.stocksModule.drawer.noMovements}
              </p>
            ) : (
              <div className="divide-y divide-border-subtle">
                {article.mouvements.map((mov) => {
                  const isPositive = mov.quantiteDelta >= 0;
                  return (
                    <div
                      key={mov.id}
                      className="flex items-start justify-between gap-3 px-4 py-3 text-xs"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span
                          className={cn(
                            "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border",
                            mov.type === "entree" &&
                              "border-primary/30 bg-primary/15 text-primary",
                            mov.type === "sortie" &&
                              "border-danger/30 bg-danger/15 text-danger",
                            mov.type === "transfert" &&
                              "border-info/30 bg-info/15 text-info",
                            mov.type === "ajustement" &&
                              "border-warning/30 bg-warning/15 text-warning"
                          )}
                        >
                          {mov.type === "entree" && (
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          )}
                          {mov.type === "sortie" && (
                            <ArrowDownRight className="h-3.5 w-3.5" />
                          )}
                          {mov.type === "transfert" && (
                            <ArrowLeftRight className="h-3.5 w-3.5" />
                          )}
                          {mov.type === "ajustement" && (
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                          )}
                        </span>

                        <div className="min-w-0">
                          <p className="font-mono font-semibold text-foreground">
                            {mov.numero}
                          </p>
                          <p className="truncate text-[11px] text-muted-foreground">
                            {mov.motif}
                          </p>
                          <p className="mt-0.5 text-[10.5px] text-muted-foreground">
                            {formatDateFR(mov.date)} · {mov.operateur}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <p
                          className={cn(
                            "font-bold tabular-nums",
                            isPositive ? "text-primary" : "text-danger"
                          )}
                        >
                          {isPositive
                            ? `+${mov.quantiteDelta}`
                            : mov.quantiteDelta}
                        </p>
                        <p className="text-[10.5px] tabular-nums text-muted-foreground">
                          {t.stocksModule.drawer.stockAfter} : {mov.stockApres}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

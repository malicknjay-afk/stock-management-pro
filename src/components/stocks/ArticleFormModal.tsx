"use client";

import React, { useState } from "react";
import { X, Plus } from "lucide-react";
import { STOCK_CATEGORIES } from "@/lib/stock-helpers";
import type { ArticleFormValues, StockCategory } from "@/types/stock";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useStockStore } from "@/providers/StockStoreProvider";

interface ArticleFormModalProps {
  open: boolean;
  onClose: () => void;
}

export function ArticleFormModal({ open, onClose }: ArticleFormModalProps) {
  const { t } = useAppPreferences();
  const { addArticle, warehouses } = useStockStore();

  const [reference, setReference] = useState("");
  const [designation, setDesignation] = useState("");
  const [categorie, setCategorie] = useState<StockCategory>("Électronique");
  const [description, setDescription] = useState("");
  const [unite, setUnite] = useState("unité");
  const [quantiteDisponible, setQuantiteDisponible] = useState("0");
  const [seuilAlerte, setSeuilAlerte] = useState("5");
  const [prixUnitaireFCFA, setPrixUnitaireFCFA] = useState("0");
  const [entrepot, setEntrepot] = useState("");
  const [emplacement, setEmplacement] = useState("");
  const [fournisseur, setFournisseur] = useState("");
  const [numeroLot, setNumeroLot] = useState("");

  const effectiveEntrepot = entrepot || warehouses[0]?.name || "";

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reference.trim() || !designation.trim()) return;

    const values: ArticleFormValues = {
      reference: reference.trim().toUpperCase(),
      designation: designation.trim(),
      categorie,
      description: description.trim() || designation.trim(),
      unite: unite.trim() || "unité",
      quantiteDisponible: Math.max(0, Number(quantiteDisponible) || 0),
      seuilAlerte: Math.max(0, Number(seuilAlerte) || 0),
      prixUnitaireFCFA: Math.max(0, Math.round(Number(prixUnitaireFCFA) || 0)),
      entrepot: effectiveEntrepot,
      emplacement: emplacement.trim() || "Zone A",
      fournisseur: fournisseur.trim() || "Fournisseur Standard",
    };

    addArticle(values, numeroLot);
    setReference("");
    setDesignation("");
    setDescription("");
    setFournisseur("");
    setNumeroLot("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.stocksModule.articleModal.title}
    >
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-sm"
        onClick={onClose}
      />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border-strong bg-surface p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
              {t.stocksModule.articleModal.kicker}
            </p>
            <h3 className="mt-0.5 text-lg font-bold text-foreground">
              {t.stocksModule.articleModal.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-raised text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-muted-foreground">
              {t.stocksModule.articleModal.reference}
            </label>
            <input
              type="text"
              required
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="EX-2026-01"
              className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 font-mono text-sm text-foreground focus:border-primary/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground">
              {t.stocksModule.articleModal.category}
            </label>
            <select
              value={categorie}
              onChange={(e) => setCategorie(e.target.value as StockCategory)}
              className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
            >
              {STOCK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t.stocksModule.categoryNames[cat]}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-muted-foreground">
              {t.stocksModule.articleModal.designation}
            </label>
            <input
              type="text"
              required
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-muted-foreground">
              {t.stocksModule.articleModal.description}
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground">
              {t.stocksModule.articleModal.quantity}
            </label>
            <input
              type="number"
              min="0"
              required
              value={quantiteDisponible}
              onChange={(e) => setQuantiteDisponible(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm tabular-nums text-foreground focus:border-primary/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground">
              {t.stocksModule.articleModal.threshold}
            </label>
            <input
              type="number"
              min="0"
              required
              value={seuilAlerte}
              onChange={(e) => setSeuilAlerte(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm tabular-nums text-foreground focus:border-primary/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground">
              {t.stocksModule.articleModal.price}
            </label>
            <input
              type="number"
              min="0"
              step="100"
              required
              value={prixUnitaireFCFA}
              onChange={(e) => setPrixUnitaireFCFA(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm tabular-nums text-foreground focus:border-primary/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground">
              {t.stocksModule.articleModal.unit}
            </label>
            <input
              type="text"
              value={unite}
              onChange={(e) => setUnite(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground">
              {t.stocksModule.articleModal.warehouse}
            </label>
            {warehouses.length > 0 ? (
              <select
                value={effectiveEntrepot}
                onChange={(e) => setEntrepot(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
              >
                {warehouses.map((wh) => (
                  <option key={wh.id} value={wh.name}>
                    {wh.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={entrepot}
                onChange={(e) => setEntrepot(e.target.value)}
                placeholder={t.stocksModule.articleModal.warehouse}
                className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground">
              {t.stocksModule.articleModal.location}
            </label>
            <input
              type="text"
              value={emplacement}
              onChange={(e) => setEmplacement(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground">
              {t.stocksModule.articleModal.supplier}
            </label>
            <input
              type="text"
              value={fournisseur}
              onChange={(e) => setFournisseur(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground">
              {t.stocksModule.articleModal.lot}
            </label>
            <input
              type="text"
              value={numeroLot}
              onChange={(e) => setNumeroLot(e.target.value)}
              placeholder="LOT-2026-..."
              className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 font-mono text-sm text-foreground focus:border-primary/60 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            {t.common.cancel}
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            {t.stocksModule.articleModal.submit}
          </button>
        </div>
      </form>
    </div>
  );
}

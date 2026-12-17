"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, Building2, Plus, X } from "lucide-react";
import type {
  CustomerSnapshot,
  Invoice,
  InvoiceStatus,
} from "@/types/dashboard";
import { formatFCFA } from "@/lib/format";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import {
  buildSellerSnapshot,
  getMissingSellerFields,
  useAuthSession,
} from "@/providers/AuthSessionProvider";
import { useSalesStore } from "@/providers/SalesStoreProvider";

interface NewInvoiceModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (invoice: Invoice) => void;
  nextNumberIndex: number;
}

export function NewInvoiceModal({
  open,
  onClose,
  onCreate,
  nextNumberIndex,
}: NewInvoiceModalProps) {
  const { t } = useAppPreferences();
  const { orgSettings } = useAuthSession();
  const { customers } = useSalesStore();

  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const [client, setClient] = useState("");
  const [ville, setVille] = useState("");
  const [telephone, setTelephone] = useState("");
  const [email, setEmail] = useState("");
  const [designation, setDesignation] = useState<string>(
    t.modals.defaultItemValue
  );
  const [montantHT, setMontantHT] = useState("250000");
  const [statut, setStatut] = useState<InvoiceStatus>("envoyee");
  const [taxExempt, setTaxExempt] = useState(orgSettings.defaultTaxExempt);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [showSettingsLink, setShowSettingsLink] = useState(false);

  useEffect(() => {
    if (!open) {
      setDesignation(t.modals.defaultItemValue);
      setValidationErrors([]);
      setShowSettingsLink(false);
    } else {
      setTaxExempt(orgSettings.defaultTaxExempt);
    }
  }, [open, orgSettings.defaultTaxExempt, t.modals.defaultItemValue]);

  if (!open) return null;

  const configuredVat = Math.max(0, Number(orgSettings.vatRate) || 0);
  const effectiveVatRate = taxExempt ? 0 : configuredVat;
  const ht = Math.max(0, Number(montantHT) || 0);
  const tva = Math.round((ht * effectiveVatRate) / 100);
  const ttc = ht + tva;

  const handleClientChange = (val: string) => {
    setClient(val);
    const matched = customers.find(
      (c) => c.nom.toLowerCase() === val.trim().toLowerCase()
    );
    if (matched) {
      setSelectedCustomerId(matched.id);
      setVille(matched.ville);
      setTelephone(matched.telephone);
      setEmail(matched.email);
    } else {
      setSelectedCustomerId("");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (ht <= 0) return;

    const missingSellerKeys = getMissingSellerFields(orgSettings);
    const errors: string[] = [];

    if (!client.trim()) errors.push(t.modals.missingFieldClientName);

    // Legal seller & recipient checks required before definitive issuance (non-draft)
    if (statut !== "brouillon") {
      if (!ville.trim()) errors.push(t.modals.missingFieldClientCity);
      missingSellerKeys.forEach((k) => {
        if (k === "companyName") errors.push(t.modals.missingFieldCompanyName);
        if (k === "address") errors.push(t.modals.missingFieldAddress);
        if (k === "contact") errors.push(t.modals.missingFieldContact);
        if (k === "taxId") errors.push(t.modals.missingFieldTaxId);
      });
    }

    if (errors.length > 0) {
      setValidationErrors(errors);
      setShowSettingsLink(missingSellerKeys.length > 0);
      return;
    }

    setValidationErrors([]);
    setShowSettingsLink(false);

    const today = new Date();
    const due = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000);
    const toISO = (d: Date) => d.toISOString().slice(0, 10);

    const matchedCustomer = customers.find(
      (c) =>
        (selectedCustomerId && c.id === selectedCustomerId) ||
        c.nom.trim().toLowerCase() === client.trim().toLowerCase()
    );

    const sellerSnapshot = buildSellerSnapshot(orgSettings);
    const customerSnapshot: CustomerSnapshot = {
      name: matchedCustomer?.nom ?? client.trim(),
      address: matchedCustomer?.adresse || undefined,
      city: matchedCustomer?.ville || ville.trim(),
      country: matchedCustomer?.pays || undefined,
      phone: matchedCustomer?.telephone || telephone.trim() || undefined,
      email: matchedCustomer?.email || email.trim() || undefined,
      ninea: matchedCustomer?.ninea || undefined,
      rccm: matchedCustomer?.rccm || undefined,
    };

    const newInv: Invoice = {
      id: `inv-${Date.now()}`,
      numero: `FAC-2026-0${nextNumberIndex}`,
      customerId: matchedCustomer?.id,
      client: customerSnapshot.name,
      ville: customerSnapshot.city,
      telephone: customerSnapshot.phone ?? "",
      email: customerSnapshot.email,
      dateEmission: toISO(today),
      dateEcheance: toISO(due),
      montantHT: ht,
      tva,
      montantTTC: ttc,
      montantPaye: statut === "payee" ? ttc : 0,
      vatRate: effectiveVatRate,
      taxExempt,
      paymentTerms: orgSettings.paymentTerms || t.modals.duePaymentMode,
      statut,
      modePaiement:
        statut === "payee"
          ? t.modals.cashPaymentMode
          : orgSettings.paymentTerms || t.modals.duePaymentMode,
      sellerSnapshot,
      customerSnapshot,
      lignes: [
        {
          reference: "ART-001",
          designation: designation.trim() || t.modals.defaultLineDesignation,
          quantite: 1,
          prixUnitaire: ht,
        },
      ],
    };

    onCreate(newInv);
    setClient("");
    setSelectedCustomerId("");
    setVille("");
    setTelephone("");
    setEmail("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.modals.newKicker}
    >
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-sm"
        onClick={onClose}
      />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-border-strong bg-surface p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
              {t.modals.newKicker}
            </p>
            <h3 className="mt-0.5 text-lg font-bold text-foreground">
              FAC-2026-0{nextNumberIndex}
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

        {/* Seller Identity Confirmation Bar */}
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-border bg-surface-sunken px-3 py-2 text-xs">
          <Building2 className="h-3.5 w-3.5 shrink-0 text-primary" />
          <span className="text-muted-foreground">{t.modals.sellerLabel} :</span>
          <span className="truncate font-semibold text-foreground">
            {orgSettings.tradeName || orgSettings.companyName || "—"}
          </span>
        </div>

        {validationErrors.length > 0 && (
          <div className="mt-4 rounded-xl border border-danger/35 bg-danger/10 p-3 text-xs text-danger">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="space-y-1">
                <p className="font-semibold">{t.modals.legalMissingPrefix}</p>
                <ul className="list-disc pl-4">
                  {validationErrors.map((err) => (
                    <li key={err}>{err}</li>
                  ))}
                </ul>
                {showSettingsLink && (
                  <Link
                    href="/parametres"
                    onClick={onClose}
                    className="mt-1 inline-block font-semibold text-primary underline"
                  >
                    {t.modals.legalMissingGoSettings} →
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-muted-foreground">
              {t.modals.clientNameLabel}
            </label>
            <input
              type="text"
              required
              list="azee-customers-list"
              value={client}
              onChange={(e) => handleClientChange(e.target.value)}
              placeholder={t.modals.clientNamePlaceholder}
              className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary/60 focus:outline-none"
            />
            <datalist id="azee-customers-list">
              {customers.map((c) => (
                <option key={c.id} value={c.nom}>
                  {c.ville}
                </option>
              ))}
            </datalist>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-muted-foreground">
                {t.modals.cityLabel}
              </label>
              <input
                type="text"
                value={ville}
                onChange={(e) => setVille(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-muted-foreground">
                {t.modals.initialStatusLabel}
              </label>
              <select
                value={statut}
                onChange={(e) => setStatut(e.target.value as InvoiceStatus)}
                className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary/60 focus:outline-none"
              >
                <option value="envoyee">{t.invoices.statusLabels.envoyee}</option>
                <option value="payee">{t.invoices.statusLabels.payee}</option>
                <option value="brouillon">
                  {t.invoices.statusLabels.brouillon}
                </option>
                <option value="en_retard">
                  {t.invoices.statusLabels.en_retard}
                </option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground">
              {t.modals.itemLabel}
            </label>
            <input
              type="text"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground">
              {t.modals.amountHTLabel}
            </label>
            <input
              type="number"
              min="1000"
              step="500"
              required
              value={montantHT}
              onChange={(e) => setMontantHT(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm tabular-nums text-foreground focus:border-primary/60 focus:outline-none"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-foreground">
            <input
              type="checkbox"
              checked={taxExempt}
              onChange={(e) => setTaxExempt(e.target.checked)}
              className="h-4 w-4 rounded border-border accent-primary"
            />
            <span>{t.modals.taxExemptLabel}</span>
          </label>

          <div className="space-y-1 rounded-xl border border-border bg-surface-sunken p-3 text-xs">
            <div className="flex justify-between text-muted-foreground">
              <span>
                {t.modals.vatAppliedLabel} ({effectiveVatRate} %)
              </span>
              <span className="tabular-nums">{formatFCFA(tva)}</span>
            </div>
            <div className="flex justify-between font-bold text-foreground">
              <span>{t.modals.totalTTC}</span>
              <span className="tabular-nums text-primary">{formatFCFA(ttc)}</span>
            </div>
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
            {t.modals.createButton}
          </button>
        </div>
      </form>
    </div>
  );
}

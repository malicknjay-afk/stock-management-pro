"use client";

import React, { useState } from "react";
import {
  X,
  Printer,
  MessageCircle,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Download,
  Lock,
} from "lucide-react";
import type { Invoice, InvoiceStatus } from "@/types/dashboard";
import { formatDateFR, formatFCFA } from "@/lib/format";
import {
  downloadInvoicePdf,
  shareInvoicePdfViaWhatsApp,
} from "@/lib/pdf/invoice-pdf";
import { InvoiceStatusBadge } from "@/components/dashboard/InvoiceStatusBadge";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import {
  buildSellerSnapshot,
  useAuthSession,
} from "@/providers/AuthSessionProvider";

interface InvoiceDetailModalProps {
  invoice: Invoice | null;
  onClose: () => void;
  onUpdateStatus?: (id: string, status: InvoiceStatus) => void;
}

export function InvoiceDetailModal({
  invoice,
  onClose,
  onUpdateStatus,
}: InvoiceDetailModalProps) {
  const { locale, t } = useAppPreferences();
  const { orgSettings } = useAuthSession();
  const [pdfFeedback, setPdfFeedback] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);

  if (!invoice) return null;

  const seller = invoice.sellerSnapshot ?? buildSellerSnapshot(orgSettings);
  const recipient = invoice.customerSnapshot ?? {
    name: invoice.client,
    city: invoice.ville,
    phone: invoice.telephone || undefined,
    email: invoice.email || undefined,
  };
  const sellerDisplayName = seller.tradeName || seller.companyName;
  const sellerInitials = sellerDisplayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
  const appliedVat =
    invoice.taxExempt === true ? 0 : invoice.vatRate ?? seller.vatRate ?? 0;
  const remaining = Math.max(0, invoice.montantTTC - invoice.montantPaye);

  const buildWhatsAppMessage = () =>
    `${t.modals.whatsappGreeting} ${recipient.name},\n${t.modals.whatsappBody1} ${invoice.numero} ${t.modals.whatsappIssuedOn} ${formatDateFR(
      invoice.dateEmission
    )} :\n${t.modals.whatsappTotal} : ${formatFCFA(invoice.montantTTC)}\n${t.modals.whatsappDue} : ${formatDateFR(
      invoice.dateEcheance
    )}\n— ${sellerDisplayName}`;

  const handleDownloadPdf = () => {
    const filename = downloadInvoicePdf({
      invoice,
      org: orgSettings,
      locale,
    });
    setPdfFeedback(`${t.modals.pdfDownloadedToast} ${filename}`);
    window.setTimeout(() => setPdfFeedback(null), 4500);
  };

  const handleWhatsAppShare = async () => {
    setSharing(true);
    try {
      const result = await shareInvoicePdfViaWhatsApp({
        invoice,
        org: orgSettings,
        locale,
        message: buildWhatsAppMessage(),
      });
      if (result.method === "download_and_wa") {
        setPdfFeedback(t.modals.whatsappPdfToast);
      } else {
        setPdfFeedback(`${t.modals.pdfDownloadedToast} ${result.filename}`);
      }
      window.setTimeout(() => setPdfFeedback(null), 6000);
    } finally {
      setSharing(false);
    }
  };

  const sellerTaxLine = [
    seller.ninea ? `NINEA ${seller.ninea}` : "",
    seller.rccm ? `RCCM ${seller.rccm}` : "",
    !seller.ninea && !seller.rccm && seller.taxId ? seller.taxId : "",
  ]
    .filter(Boolean)
    .join(" · ");

  const recipientTaxLine = [
    recipient.ninea ? `NINEA ${recipient.ninea}` : "",
    recipient.rccm ? `RCCM ${recipient.rccm}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`${t.modals.previewKicker} ${invoice.numero}`}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Slide-over Panel */}
      <div className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-border-strong bg-surface shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
              {t.modals.previewKicker}
            </p>
            <div className="mt-1 flex items-center gap-2.5">
              <h3 className="font-mono text-lg font-bold text-foreground">
                {invoice.numero}
              </h3>
              <InvoiceStatusBadge status={invoice.statut} />
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-sunken text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {pdfFeedback && (
            <div className="flex items-start gap-2.5 rounded-xl border border-primary/30 bg-primary/10 px-3.5 py-2.5 text-xs font-medium text-primary">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{pdfFeedback}</span>
            </div>
          )}

          {/* Seller Identity Strip (Historical Snapshot) */}
          <div className="flex items-start gap-3 rounded-xl border border-border bg-sidebar p-3.5 text-xs">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-primary/30 bg-primary/15 text-xs font-bold text-primary">
              {seller.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={seller.logoUrl}
                  alt={sellerDisplayName}
                  className="h-full w-full object-contain p-0.5"
                />
              ) : (
                <span>{sellerInitials || "EN"}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-primary">
                {t.modals.sellerLabel}
              </p>
              <p className="truncate text-sm font-bold text-foreground">
                {sellerDisplayName}
              </p>
              {(seller.address || seller.cityCountry) && (
                <p className="text-[11px] text-muted-foreground">
                  {[seller.address, seller.cityCountry]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
              {(seller.phone || seller.email) && (
                <p className="text-[11px] text-muted-foreground">
                  {[seller.phone, seller.email].filter(Boolean).join(" · ")}
                </p>
              )}
              {sellerTaxLine && (
                <p className="mt-0.5 font-mono text-[10.5px] text-muted-foreground/90">
                  {sellerTaxLine}
                </p>
              )}
            </div>
          </div>

          {/* Client Info Card (Historical Snapshot) */}
          <div className="rounded-xl border border-border bg-surface-sunken p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t.modals.clientLabel}
            </p>
            <p className="mt-1 text-base font-bold text-foreground">
              {recipient.name}
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
              {(recipient.address || recipient.city) && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  {[recipient.address, recipient.city, recipient.country]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              )}
              {recipient.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-info" />
                  {recipient.phone}
                </span>
              )}
              {recipient.email && (
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-primary" />
                  {recipient.email}
                </span>
              )}
            </div>
            {recipientTaxLine && (
              <p className="mt-2 font-mono text-[11px] text-muted-foreground">
                {recipientTaxLine}
              </p>
            )}
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-surface-sunken p-3.5">
              <p className="text-[11px] text-muted-foreground">
                {t.modals.issueDate}
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <Calendar className="h-3.5 w-3.5 text-primary" />
                {formatDateFR(invoice.dateEmission)}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface-sunken p-3.5">
              <p className="text-[11px] text-muted-foreground">
                {t.modals.dueDate}
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <Calendar className="h-3.5 w-3.5 text-warning" />
                {formatDateFR(invoice.dateEcheance)}
              </p>
            </div>
          </div>

          {/* Line Items */}
          <div className="overflow-hidden rounded-xl border border-border bg-surface-sunken">
            <div className="border-b border-border px-4 py-2.5">
              <p className="text-xs font-semibold text-foreground">
                {t.modals.linesTitle}
              </p>
            </div>
            <div className="divide-y divide-border-subtle">
              {invoice.lignes.map((line, idx) => (
                <div
                  key={`${line.reference}-${idx}`}
                  className="flex items-start justify-between gap-3 px-4 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-foreground">
                      {line.designation}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {t.topbar.refPrefix} {line.reference}
                      {line.lot ? ` · ${t.modals.lotLabel} ${line.lot}` : ""} ·{" "}
                      {t.modals.qtyShort} {line.quantite} ×{" "}
                      {formatFCFA(line.prixUnitaire)}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold tabular-nums text-foreground">
                    {formatFCFA(line.quantite * line.prixUnitaire)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Totals Breakdown */}
          <div className="space-y-2 rounded-xl border border-border bg-surface-sunken p-4 text-xs">
            <div className="flex justify-between text-muted-foreground">
              <span>{t.modals.subtotalHT}</span>
              <span className="tabular-nums">{formatFCFA(invoice.montantHT)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>
                {invoice.taxExempt
                  ? t.modals.taxExemptLabel
                  : `${t.modals.vatAppliedLabel} (${appliedVat} %)`}
              </span>
              <span className="tabular-nums">{formatFCFA(invoice.tva)}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-2 text-sm font-bold text-foreground">
              <span>{t.modals.totalTTC}</span>
              <span className="tabular-nums text-primary">
                {formatFCFA(invoice.montantTTC)}
              </span>
            </div>
            <div className="flex justify-between pt-1 text-xs">
              <span className="text-muted-foreground">
                {t.modals.alreadyPaid}
              </span>
              <span className="tabular-nums font-medium text-emerald-700 dark:text-emerald-400">
                {formatFCFA(invoice.montantPaye)}
              </span>
            </div>
            {remaining > 0 && (
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">
                  {t.modals.remainingDue}
                </span>
                <span className="tabular-nums font-semibold text-warning">
                  {formatFCFA(remaining)}
                </span>
              </div>
            )}
          </div>

          {invoice.statut !== "brouillon" && (
            <div className="flex items-center gap-2 rounded-xl border border-border bg-surface-sunken px-3 py-2 text-[11px] text-muted-foreground">
              <Lock className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span>{t.modals.issuedImmutableNotice}</span>
            </div>
          )}
        </div>

        {/* Footer Actions: Download PDF, Send via WhatsApp (with PDF), Mark Paid, Print */}
        <div className="grid grid-cols-2 gap-2 border-t border-border bg-sidebar p-4">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-3.5 py-2.5 text-xs font-bold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span>{t.modals.downloadPdf}</span>
          </button>

          <button
            type="button"
            disabled={sharing}
            onClick={handleWhatsAppShare}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-3.5 py-2.5 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-500/20 disabled:opacity-60 dark:text-emerald-400"
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span>{t.modals.whatsappShare}</span>
          </button>

          {invoice.statut !== "payee" && onUpdateStatus && (
            <button
              type="button"
              onClick={() => onUpdateStatus(invoice.id, "payee")}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-3.5 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{t.modals.markAsPaid}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-surface-raised ${
              invoice.statut === "payee" || !onUpdateStatus ? "col-span-2" : ""
            }`}
          >
            <Printer className="h-4 w-4 shrink-0" />
            <span>{t.modals.print}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

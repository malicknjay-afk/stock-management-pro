import { jsPDF } from "jspdf";
import type { Locale } from "@/lib/i18n/dictionaries";
import { formatDateFR } from "@/lib/format";
import {
  buildSellerSnapshot,
  type OrgSettingsState,
} from "@/providers/AuthSessionProvider";
import type {
  CustomerSnapshot,
  Invoice,
  InvoiceStatus,
  SellerSnapshot,
} from "@/types/dashboard";

function formatPdfAmount(amount: number, currencyLabel: string): string {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? "-" : "";
  const abs = Math.abs(rounded).toString();
  const spaced = abs.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const shortCurrency = currencyLabel.includes("FCFA")
    ? "FCFA"
    : currencyLabel.split(" ")[0] || "FCFA";
  return `${sign}${spaced} ${shortCurrency}`;
}

function sanitizePdfText(value: string): string {
  return value.replace(/\u202F|\u00A0/g, " ");
}

function getStatusStyle(
  status: InvoiceStatus,
  locale: Locale
): { label: string; bg: [number, number, number]; fg: [number, number, number] } {
  if (status === "payee") {
    return {
      label: locale === "en" ? "PAID" : "PAYEE",
      bg: [220, 252, 231],
      fg: [21, 128, 61],
    };
  }
  if (status === "envoyee") {
    return {
      label: locale === "en" ? "SENT" : "ENVOYEE",
      bg: [254, 243, 199],
      fg: [180, 83, 9],
    };
  }
  if (status === "en_retard") {
    return {
      label: locale === "en" ? "OVERDUE" : "EN RETARD",
      bg: [254, 226, 226],
      fg: [185, 28, 28],
    };
  }
  return {
    label: locale === "en" ? "DRAFT" : "BROUILLON",
    bg: [241, 245, 249],
    fg: [71, 85, 105],
  };
}

function computeMonogram(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return (words[0] ?? "EN").slice(0, 2).toUpperCase();
}

function resolveSeller(
  invoice: Invoice,
  org: OrgSettingsState
): SellerSnapshot {
  return invoice.sellerSnapshot ?? buildSellerSnapshot(org);
}

function resolveRecipient(invoice: Invoice): CustomerSnapshot {
  return (
    invoice.customerSnapshot ?? {
      name: invoice.client,
      city: invoice.ville,
      phone: invoice.telephone || undefined,
      email: invoice.email || undefined,
    }
  );
}

export function buildInvoicePdfDocument({
  invoice,
  org,
  locale,
}: {
  invoice: Invoice;
  org: OrgSettingsState;
  locale: Locale;
}): jsPDF {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = 210;
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const isEn = locale === "en";

  const seller = resolveSeller(invoice, org);
  const recipient = resolveRecipient(invoice);
  const displaySellerName = seller.tradeName || seller.companyName;
  const sellerLegalSubtitle =
    seller.tradeName && seller.tradeName !== seller.companyName
      ? seller.companyName
      : seller.taxRegime || "";
  const currency = seller.currency || "XOF (FCFA)";
  const appliedVat =
    invoice.taxExempt === true ? 0 : invoice.vatRate ?? seller.vatRate ?? 0;

  // 1. Midnight Navy Header Banner (#07111F) — exact preserved layout & dimensions
  doc.setFillColor(7, 17, 31);
  doc.roundedRect(margin, 12, contentWidth, 42, 3.5, 3.5, "F");

  // Subtle emerald accent strip along bottom of header (#22C55E)
  doc.setFillColor(34, 197, 94);
  doc.rect(margin, 52.5, contentWidth, 1.5, "F");

  // Seller Logo Box (#0C1B2E) — company logo OR clean monogram badge (never AZEE)
  doc.setFillColor(12, 27, 46);
  doc.roundedRect(margin + 6, 18, 12, 12, 2.5, 2.5, "F");

  let renderedLogo = false;
  if (seller.logoUrl && seller.logoUrl.startsWith("data:image/")) {
    try {
      const format = seller.logoUrl.includes("image/jpeg") ? "JPEG" : "PNG";
      doc.addImage(seller.logoUrl, format, margin + 6.8, 18.8, 10.4, 10.4);
      renderedLogo = true;
    } catch {
      renderedLogo = false;
    }
  }

  if (!renderedLogo) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(34, 197, 94);
    doc.text(computeMonogram(displaySellerName), margin + 12, 25.3, {
      align: "center",
    });
  }

  // Seller Trade Name & Legal Identity (replaces AZEE completely)
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(displaySellerName.length > 24 ? 11.5 : 13.5);
  doc.text(sanitizePdfText(displaySellerName), margin + 21, 23.5, {
    maxWidth: 96,
  });

  if (sellerLegalSubtitle) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.8);
    doc.setTextColor(142, 163, 189);
    doc.text(sanitizePdfText(sellerLegalSubtitle), margin + 21, 28.2, {
      maxWidth: 96,
    });
  }

  // Seller Address, Contact & Tax IDs (never invent values if missing)
  const sellerLine1 = [seller.address, seller.cityCountry]
    .filter(Boolean)
    .join(" · ");
  const sellerLine2 = [seller.phone, seller.email, seller.website]
    .filter(Boolean)
    .join(" · ");
  const sellerTaxParts = [
    seller.ninea ? `NINEA ${seller.ninea}` : "",
    seller.rccm ? `RCCM ${seller.rccm}` : "",
    !seller.ninea && !seller.rccm && seller.taxId ? seller.taxId : "",
    seller.taxInfo || "",
  ].filter(Boolean);
  const sellerLine3 = sellerTaxParts.join(" · ");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.6);
  doc.setTextColor(203, 213, 225);
  let headerMetaY = 35.5;
  if (sellerLine1) {
    doc.text(sanitizePdfText(sellerLine1), margin + 6, headerMetaY, {
      maxWidth: 118,
    });
    headerMetaY += 4.5;
  }
  if (sellerLine2) {
    doc.setTextColor(142, 163, 189);
    doc.text(sanitizePdfText(sellerLine2), margin + 6, headerMetaY, {
      maxWidth: 118,
    });
    headerMetaY += 4.5;
  }
  if (sellerLine3) {
    doc.setTextColor(142, 163, 189);
    doc.text(sanitizePdfText(sellerLine3), margin + 6, headerMetaY, {
      maxWidth: 118,
    });
  }

  // Right Side of Header: Document Type + Number + Status Badge
  const rightX = margin + contentWidth - 6;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(34, 197, 94);
  doc.text(
    isEn ? "COMMERCIAL INVOICE" : "FACTURE COMMERCIALE",
    rightX,
    21,
    { align: "right" }
  );

  doc.setFont("courier", "bold");
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text(sanitizePdfText(invoice.numero), rightX, 29, { align: "right" });

  const statusStyle = getStatusStyle(invoice.statut, locale);
  const badgeW = 28;
  const badgeH = 6.5;
  doc.setFillColor(...statusStyle.bg);
  doc.roundedRect(rightX - badgeW, 34, badgeW, badgeH, 3, 3, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...statusStyle.fg);
  doc.text(statusStyle.label, rightX - badgeW / 2, 38.4, { align: "center" });

  // 2. Two-Column Metadata Cards (Billed To + Billing Details)
  const cardsY = 61;
  const cardH = 36;
  const cardW = (contentWidth - 6) / 2;

  // Left Card: Recipient (Client of the Seller — strictly from customer snapshot)
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, cardsY, cardW, cardH, 3, 3, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(22, 163, 74);
  doc.text(isEn ? "BILLED TO" : "FACTURE A", margin + 5, cardsY + 6.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text(sanitizePdfText(recipient.name), margin + 5, cardsY + 13, {
    maxWidth: cardW - 10,
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);

  let clientCursorY = cardsY + 18.5;
  const recipientLocation = [
    recipient.address,
    recipient.city,
    recipient.country,
  ]
    .filter(Boolean)
    .join(", ");
  if (recipientLocation) {
    doc.text(sanitizePdfText(recipientLocation), margin + 5, clientCursorY, {
      maxWidth: cardW - 10,
    });
    clientCursorY += 4.6;
  }

  const recipientContact = [recipient.phone, recipient.email]
    .filter(Boolean)
    .join(" · ");
  if (recipientContact) {
    doc.text(sanitizePdfText(recipientContact), margin + 5, clientCursorY, {
      maxWidth: cardW - 10,
    });
    clientCursorY += 4.6;
  }

  const recipientTax = [
    recipient.ninea ? `NINEA ${recipient.ninea}` : "",
    recipient.rccm ? `RCCM ${recipient.rccm}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
  if (recipientTax) {
    doc.setFont("courier", "normal");
    doc.setFontSize(7.4);
    doc.text(sanitizePdfText(recipientTax), margin + 5, clientCursorY, {
      maxWidth: cardW - 10,
    });
  }

  // Right Card: Billing Dates & Terms
  const rightCardX = margin + cardW + 6;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(rightCardX, cardsY, cardW, cardH, 3, 3, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(22, 163, 74);
  doc.text(
    isEn ? "BILLING DETAILS" : "DETAILS DE FACTURATION",
    rightCardX + 5,
    cardsY + 6.5
  );

  const metaRows: Array<[string, string]> = [
    [
      isEn ? "Issue date" : "Date d'emission",
      formatDateFR(invoice.dateEmission),
    ],
    [isEn ? "Due date" : "Echeance", formatDateFR(invoice.dateEcheance)],
    [
      isEn ? "Terms" : "Conditions",
      invoice.paymentTerms ||
        seller.paymentTerms ||
        invoice.modePaiement ||
        (isEn ? "Net 14 days" : "A echeance 14j"),
    ],
    [isEn ? "Currency" : "Devise", currency],
  ];

  metaRows.forEach(([lbl, val], idx) => {
    const rowY = cardsY + 13.2 + idx * 5.4;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(lbl, rightCardX + 5, rowY);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    doc.text(sanitizePdfText(val), rightCardX + cardW - 5, rowY, {
      align: "right",
      maxWidth: cardW - 28,
    });
  });

  // 3. Line Items Table
  let cursorY = 105;
  const colRefX = margin + 4;
  const colDescX = margin + 32;
  const colQtyX = margin + 116;
  const colUnitX = margin + 148;
  const colTotalX = margin + contentWidth - 4;

  const drawTableHeader = (yPos: number) => {
    doc.setFillColor(12, 27, 46);
    doc.roundedRect(margin, yPos, contentWidth, 9, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(232, 238, 247);
    doc.text(isEn ? "REF" : "REFERENCE", colRefX, yPos + 5.8);
    doc.text(
      isEn ? "ITEM DESCRIPTION" : "DESIGNATION & LOT",
      colDescX,
      yPos + 5.8
    );
    doc.text(isEn ? "QTY" : "QTE", colQtyX, yPos + 5.8, { align: "right" });
    doc.text(isEn ? "UNIT PRICE" : "PRIX UNIT.", colUnitX, yPos + 5.8, {
      align: "right",
    });
    doc.text(isEn ? "TOTAL (EXCL.)" : "TOTAL HT", colTotalX, yPos + 5.8, {
      align: "right",
    });
  };

  drawTableHeader(cursorY);
  cursorY += 10;

  invoice.lignes.forEach((line, idx) => {
    if (cursorY > 225) {
      doc.addPage();
      cursorY = 18;
      drawTableHeader(cursorY);
      cursorY += 10;
    }

    const rowHeight = line.lot ? 13 : 10.5;
    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, cursorY, contentWidth, rowHeight, "F");
    }

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.line(
      margin,
      cursorY + rowHeight,
      margin + contentWidth,
      cursorY + rowHeight
    );

    doc.setFont("courier", "bold");
    doc.setFontSize(8.3);
    doc.setTextColor(22, 163, 74);
    doc.text(sanitizePdfText(line.reference), colRefX, cursorY + 6);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.7);
    doc.setTextColor(15, 23, 42);
    doc.text(sanitizePdfText(line.designation), colDescX, cursorY + 5.5, {
      maxWidth: 74,
    });

    if (line.lot) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.2);
      doc.setTextColor(100, 116, 139);
      doc.text(sanitizePdfText(`Lot: ${line.lot}`), colDescX, cursorY + 10.2);
    }

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text(String(line.quantite), colQtyX, cursorY + 6, { align: "right" });
    doc.text(formatPdfAmount(line.prixUnitaire, currency), colUnitX, cursorY + 6, {
      align: "right",
    });

    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    doc.text(
      formatPdfAmount(line.quantite * line.prixUnitaire, currency),
      colTotalX,
      cursorY + 6,
      { align: "right" }
    );

    cursorY += rowHeight;
  });

  // 4. Bottom Summary Split: Payment Terms (Left) + Totals Card (Right)
  if (cursorY > 215) {
    doc.addPage();
    cursorY = 20;
  }

  const summaryY = Math.max(cursorY + 10, 175);
  const leftBoxW = 92;
  const rightBoxW = contentWidth - leftBoxW - 8;
  const rightBoxX = margin + leftBoxW + 8;

  // Left: Seller Payment Instructions & Tax Regime
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, summaryY, leftBoxW, 48, 3, 3, "FD");
  doc.setFillColor(34, 197, 94);
  doc.rect(margin, summaryY + 3, 1.4, 42, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(
    isEn ? "PAYMENT & CONDITIONS" : "REGLEMENT & CONDITIONS",
    margin + 6,
    summaryY + 8.5
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.6);
  doc.setTextColor(71, 85, 105);

  const notes: string[] = [];
  if (seller.paymentMethods) {
    notes.push(
      isEn
        ? `Methods: ${seller.paymentMethods}`
        : `Moyens : ${seller.paymentMethods}`
    );
  }
  if (seller.paymentDetails) {
    notes.push(seller.paymentDetails);
  }
  notes.push(
    isEn
      ? `Quote reference ${invoice.numero} on payment.`
      : `Reference a rappeler : ${invoice.numero}.`
  );
  if (invoice.taxExempt) {
    notes.push(
      isEn ? "Tax status: VAT Exempt (0%)." : "Regime fiscal : Exonere de TVA (0 %)."
    );
  } else if (seller.taxRegime) {
    notes.push(`${seller.taxRegime} (${appliedVat} %)`);
  }

  let noteY = summaryY + 14.5;
  notes.slice(0, 4).forEach((line) => {
    const wrapped = doc.splitTextToSize(sanitizePdfText(line), leftBoxW - 10) as string[];
    doc.text(wrapped.slice(0, 2), margin + 6, noteY);
    noteY += Math.min(2, wrapped.length) * 3.8 + 2.2;
  });

  // Right: Totals Card
  const remaining = Math.max(0, invoice.montantTTC - invoice.montantPaye);
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(rightBoxX, summaryY, rightBoxW, 48, 3, 3, "FD");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    isEn ? "Subtotal (Excl. Tax)" : "Total HT",
    rightBoxX + 5,
    summaryY + 8.5
  );
  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.text(
    formatPdfAmount(invoice.montantHT, currency),
    rightBoxX + rightBoxW - 5,
    summaryY + 8.5,
    { align: "right" }
  );

  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 116, 139);
  const vatLineLabel = invoice.taxExempt
    ? isEn
      ? "VAT (Exempt)"
      : "TVA (Exonere)"
    : isEn
    ? `VAT (${appliedVat}%)`
    : `TVA (${appliedVat} %)`;
  doc.text(sanitizePdfText(vatLineLabel), rightBoxX + 5, summaryY + 15);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.text(
    formatPdfAmount(invoice.tva, currency),
    rightBoxX + rightBoxW - 5,
    summaryY + 15,
    { align: "right" }
  );

  // Highlighted Total TTC Strip (#07111F)
  doc.setFillColor(7, 17, 31);
  doc.roundedRect(rightBoxX + 3, summaryY + 19.5, rightBoxW - 6, 10.5, 2, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text(
    isEn ? "TOTAL (INCL. TAX)" : "TOTAL TTC",
    rightBoxX + 6,
    summaryY + 26.2
  );
  doc.setTextColor(74, 222, 128);
  doc.text(
    formatPdfAmount(invoice.montantTTC, currency),
    rightBoxX + rightBoxW - 6,
    summaryY + 26.2,
    { align: "right" }
  );

  // Paid & Remaining
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.2);
  doc.setTextColor(100, 116, 139);
  doc.text(
    isEn ? "Already Paid" : "Deja encaisse",
    rightBoxX + 5,
    summaryY + 36.5
  );
  doc.setFont("helvetica", "bold");
  doc.setTextColor(22, 163, 74);
  doc.text(
    formatPdfAmount(invoice.montantPaye, currency),
    rightBoxX + rightBoxW - 5,
    summaryY + 36.5,
    { align: "right" }
  );

  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.text(isEn ? "Balance Due" : "Reste a payer", rightBoxX + 5, summaryY + 43);
  doc.setTextColor(
    remaining > 0 ? 217 : 22,
    remaining > 0 ? 119 : 163,
    remaining > 0 ? 6 : 74
  );
  doc.text(
    formatPdfAmount(remaining, currency),
    rightBoxX + rightBoxW - 5,
    summaryY + 43,
    { align: "right" }
  );

  // 5. Legal Seller Footer + Discreet SaaS Attribution ("Document généré avec AZEE Management")
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.line(margin, 278, margin + contentWidth, 278);

  const footerLegal = [
    seller.companyName,
    seller.ninea ? `NINEA ${seller.ninea}` : seller.taxId || "",
    seller.rccm ? `RCCM ${seller.rccm}` : "",
    seller.cityCountry,
  ]
    .filter(Boolean)
    .join(" · ");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.4);
  doc.setTextColor(100, 116, 139);
  doc.text(sanitizePdfText(footerLegal), margin, 284, { maxWidth: 122 });
  doc.text(
    isEn
      ? "Generated with AZEE Management"
      : "Document genere avec AZEE Management",
    margin + contentWidth,
    284,
    { align: "right" }
  );

  return doc;
}

export function downloadInvoicePdf(params: {
  invoice: Invoice;
  org: OrgSettingsState;
  locale: Locale;
}): string {
  const doc = buildInvoicePdfDocument(params);
  const filename = `${params.invoice.numero}.pdf`;
  doc.save(filename);
  return filename;
}

export async function shareInvoicePdfViaWhatsApp({
  invoice,
  org,
  locale,
  message,
}: {
  invoice: Invoice;
  org: OrgSettingsState;
  locale: Locale;
  message: string;
}): Promise<{ method: "native_share" | "download_and_wa"; filename: string }> {
  const doc = buildInvoicePdfDocument({ invoice, org, locale });
  const filename = `${invoice.numero}.pdf`;
  const pdfBlob = doc.output("blob");
  const pdfFile = new File([pdfBlob], filename, { type: "application/pdf" });

  if (
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [pdfFile] })
  ) {
    try {
      await navigator.share({
        files: [pdfFile],
        title: `${invoice.numero} — ${resolveSeller(invoice, org).companyName}`,
        text: message,
      });
      return { method: "native_share", filename };
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return { method: "native_share", filename };
      }
    }
  }

  doc.save(filename);
  const recipient = resolveRecipient(invoice);
  const phoneDigits = (recipient.phone ?? "").replace(/[^\d]/g, "");
  const waTarget = phoneDigits.length >= 8 ? phoneDigits : "";
  const waUrl = `https://wa.me/${waTarget}?text=${encodeURIComponent(message)}`;
  window.open(waUrl, "_blank", "noopener,noreferrer");

  return { method: "download_and_wa", filename };
}

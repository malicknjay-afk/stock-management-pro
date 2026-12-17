import type { Locale } from "@/lib/i18n/dictionaries";

/**
 * Utilitaires de formatage AZEE (contexte OHADA / Afrique de l'Ouest & Centrale).
 * - Montants en FCFA sans décimales, séparateur espace : "250 000 FCFA"
 * - Nombres formatés selon la locale ("fr" / "en")
 * - Dates au format jour/mois/année : "14/12/2026"
 */

export function formatFCFA(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 0,
  })
    .format(rounded)
    .replace(/\u202f|\u00a0/g, " ");
  return `${formatted} FCFA`;
}

export function formatNumber(value: number, locale: Locale = "fr"): string {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "fr-FR", {
    maximumFractionDigits: 0,
  })
    .format(value)
    .replace(/\u202f|\u00a0/g, " ");
}

export function formatPercentDelta(
  delta: number,
  locale: Locale = "fr"
): string {
  const sign = delta > 0 ? "+" : "";
  const formatted = new Intl.NumberFormat(
    locale === "en" ? "en-US" : "fr-FR",
    {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }
  ).format(delta);
  return locale === "en" ? `${sign}${formatted}%` : `${sign}${formatted} %`;
}

/**
 * Formate une date ISO (YYYY-MM-DD) ou Date en "JJ/MM/AAAA".
 */
export function formatDateFR(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return String(dateInput);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

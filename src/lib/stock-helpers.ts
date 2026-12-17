import type { StockCategory, StockStatus } from "@/types/stock";

export const STOCK_CATEGORIES: StockCategory[] = [
  "Électronique",
  "Pièces mécaniques",
  "Consommables",
  "Matériel industriel",
  "Énergie solaire",
  "Autres",
];

export function computeStockStatus(
  quantite: number,
  seuil: number
): StockStatus {
  if (quantite <= 0) return "rupture";
  if (quantite <= seuil) return "stock_faible";
  return "disponible";
}

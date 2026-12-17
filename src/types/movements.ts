import type { StockMovementType } from "@/types/stock";

export interface MovementLedgerEntry {
  id: string;
  numero: string; // ENT-2026-..., SOR-2026-..., TRF-2026-..., AJU-2026-...
  type: StockMovementType;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  articleReference: string;
  articleDesignation: string;
  unite: string;
  numeroLot?: string;
  entrepotSource: string;
  entrepotDestination?: string;
  zone: string;
  quantiteDelta: number;
  stockApres: number;
  coutUnitaireFCFA: number;
  valeurFCFA: number;
  documentLie?: string;
  motif: string;
  operateur: string;
  transferId?: string;
}

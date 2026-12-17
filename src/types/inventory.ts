export type InventorySessionStatus =
  | "planifie"
  | "en_cours"
  | "a_valider"
  | "cloture";

export interface InventoryCountLine {
  id: string;
  articleReference: string;
  articleDesignation: string;
  unite: string;
  emplacement: string;
  numeroLot?: string;
  stockTheorique: number;
  stockCompte: number | null;
  coutUnitaireFCFA: number;
}

export interface InventorySession {
  id: string;
  numero: string; // INV-2026-XXXX
  titre: string;
  entrepot: string;
  zone: string;
  responsable: string;
  dateSession: string; // YYYY-MM-DD
  statut: InventorySessionStatus;
  numeroAjustement?: string; // AJU-2026-XXXX généré à la clôture
  lignes: InventoryCountLine[];
}

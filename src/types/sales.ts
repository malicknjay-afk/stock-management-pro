export type PaymentMethod =
  | "wave"
  | "orange_money"
  | "especes_cod"
  | "virement"
  | "cheque";

export type PaymentStatus = "valide" | "a_reverser";

export interface PaymentRecord {
  id: string;
  numero: string; // PAY-2026-XXXX
  factureNumero: string; // FAC-2026-XXXX
  client: string;
  ville: string;
  datePaiement: string; // YYYY-MM-DD
  mode: PaymentMethod;
  montantFCFA: number;
  statut: PaymentStatus;
  referenceExterne?: string;
}

export type CustomerOrderStatus =
  | "en_attente"
  | "confirmee"
  | "en_preparation"
  | "expediee"
  | "annulee";

export interface CustomerOrderLine {
  articleReference: string;
  designation: string;
  unite: string;
  quantite: number;
  prixUnitaireFCFA: number;
}

export interface CustomerOrder {
  id: string;
  numero: string; // CMD-2026-XXXX
  client: string;
  ville: string;
  telephone: string;
  entrepot: string;
  dateCommande: string; // YYYY-MM-DD
  dateLivraisonSouhaitee: string; // YYYY-MM-DD
  montantHT: number;
  tva: number;
  montantTTC: number;
  statut: CustomerOrderStatus;
  stockReserve: boolean;
  factureNumero?: string;
  lignes: CustomerOrderLine[];
}

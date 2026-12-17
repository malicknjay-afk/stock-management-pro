export type PurchaseOrderStatus =
  | "brouillon"
  | "envoyee"
  | "partielle"
  | "recue"
  | "annulee";

export interface PurchaseOrderLine {
  articleReference: string;
  designation: string;
  unite: string;
  quantiteCommandee: number;
  quantiteRecue: number;
  coutUnitaireFCFA: number;
}

export interface PurchaseOrder {
  id: string;
  numero: string; // ACH-2026-XXXX
  fournisseur: string;
  villeFournisseur: string;
  entrepotDestination: string;
  dateCommande: string; // YYYY-MM-DD
  dateLivraisonPrevue: string; // YYYY-MM-DD
  montantHT: number;
  tva: number;
  montantTTC: number;
  statut: PurchaseOrderStatus;
  notes?: string;
  lignes: PurchaseOrderLine[];
}

export type ReceiptInspectionStatus =
  | "en_attente_controle"
  | "conforme"
  | "ecart";

export interface GoodsReceiptLine {
  articleReference: string;
  designation: string;
  unite: string;
  quantiteAttendue: number;
  quantiteRecue: number;
  statutLigne: ReceiptInspectionStatus;
  noteEcart?: string;
}

export interface GoodsReceipt {
  id: string;
  numero: string; // BL-2026-XXXX
  commandeNumero: string; // ACH-2026-XXXX
  fournisseur: string;
  entrepot: string;
  zoneReception: string;
  dateReception: string; // YYYY-MM-DD
  receptionnaire: string;
  statutControle: ReceiptInspectionStatus;
  numeroEntreeStock?: string; // ENT-2026-XXXX généré après contrôle
  lignes: GoodsReceiptLine[];
}

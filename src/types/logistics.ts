export type DeliveryStatus =
  | "planifiee"
  | "en_preparation"
  | "prete"
  | "en_cours"
  | "livree"
  | "livree_partiellement"
  | "echec"
  | "reprogrammee";

export type DeliveryProofType = "code_pin" | "signature" | "photo";

export interface DeliveryRecord {
  id: string;
  numero: string; // LIV-2026-XXXX
  commandeNumero: string; // CMD-2026-XXXX
  tourneeNumero?: string; // TRN-2026-XXXX
  client: string;
  ville: string;
  adresse: string;
  telephone: string;
  entrepot: string;
  livreurId: string;
  livreurNom: string;
  datePrevue: string; // YYYY-MM-DD
  statut: DeliveryStatus;
  montantCOD_FCFA: number;
  codCollecte: boolean;
  preuve?: DeliveryProofType;
  motifEchec?: string;
}

export type RouteStatus = "planifiee" | "en_cours" | "terminee";

export interface DeliveryRoute {
  id: string;
  numero: string; // TRN-2026-XXXX
  zone: string;
  entrepot: string;
  livreurId: string;
  livreurNom: string;
  vehicule: string;
  dateTournee: string; // YYYY-MM-DD
  arretsTotal: number;
  arretsLivres: number;
  statut: RouteStatus;
  codAttenduFCFA: number;
}

export type DriverType = "interne" | "transporteur";
export type DriverAvailability = "en_tournee" | "disponible" | "hors_service";

export interface DriverRecord {
  id: string;
  code: string;
  nom: string;
  telephone: string;
  type: DriverType;
  vehicule: string;
  ville: string;
  statut: DriverAvailability;
  livraisonsJour: number;
  tauxReussite: number;
  especesAReverserFCFA: number;
}

export type ReturnStatus =
  | "en_attente"
  | "inspecte"
  | "remis_en_stock"
  | "rebut";

export interface ReturnRecord {
  id: string;
  numero: string; // RET-2026-XXXX
  livraisonNumero: string; // LIV-2026-XXXX
  commandeNumero: string; // CMD-2026-XXXX
  client: string;
  articleReference: string;
  articleDesignation: string;
  quantite: number;
  unite: string;
  entrepot: string;
  dateRetour: string; // YYYY-MM-DD
  motif: string;
  statut: ReturnStatus;
  valeurFCFA: number;
}

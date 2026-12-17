export type SupplierStatus = "actif" | "en_revue";

export interface SupplierRecord {
  id: string;
  code: string; // FRN-01
  nom: string;
  categoriePrincipale: string;
  ville: string;
  pays: string;
  telephone: string;
  email: string;
  delaiMoyenJours: number;
  commandesTotal: number;
  totalAchatsFCFA: number;
  soldeDuFCFA: number;
  statut: SupplierStatus;
}

export type CustomerSegment = "grossiste" | "pme" | "institution";
export type CustomerStatus = "actif" | "sous_surveillance" | "bloque";

export interface CustomerRecord {
  id: string;
  code: string; // CLT-01
  nom: string;
  segment: CustomerSegment;
  adresse?: string;
  ville: string;
  pays: string;
  telephone: string;
  email: string;
  ninea?: string;
  rccm?: string;
  plafondCreditFCFA: number;
  encoursFCFA: number;
  totalFactureFCFA: number;
  facturesEnRetard: number;
  statut: CustomerStatus;
}

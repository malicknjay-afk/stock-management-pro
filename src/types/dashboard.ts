export type InvoiceStatus = "payee" | "envoyee" | "brouillon" | "en_retard";

export interface InvoiceLineItem {
  reference: string;
  designation: string;
  lot?: string;
  quantite: number;
  prixUnitaire: number;
}

export interface SellerSnapshot {
  companyName: string;
  tradeName?: string;
  logoUrl?: string;
  address: string;
  cityCountry: string;
  phone?: string;
  email?: string;
  ninea?: string;
  rccm?: string;
  taxId?: string;
  taxInfo?: string;
  website?: string;
  currency: string;
  vatRate: number;
  taxRegime?: string;
  paymentTerms?: string;
  paymentMethods?: string;
  paymentDetails?: string;
}

export interface CustomerSnapshot {
  name: string;
  address?: string;
  city: string;
  country?: string;
  phone?: string;
  email?: string;
  ninea?: string;
  rccm?: string;
}

export interface Invoice {
  id: string;
  numero: string;
  customerId?: string;
  client: string;
  ville: string;
  telephone: string;
  email?: string;
  dateEmission: string; // ISO YYYY-MM-DD
  dateEcheance: string; // ISO YYYY-MM-DD
  montantHT: number;
  tva: number;
  montantTTC: number;
  montantPaye: number;
  vatRate?: number;
  taxExempt?: boolean;
  paymentTerms?: string;
  statut: InvoiceStatus;
  modePaiement?: string;
  sellerSnapshot?: SellerSnapshot;
  customerSnapshot?: CustomerSnapshot;
  lignes: InvoiceLineItem[];
}

export interface KpiStat {
  id: string;
  label: string;
  value: string;
  delta: number;
  comparisonLabel: string;
  tone: "primary" | "info" | "warning" | "danger";
  /** Si true, une hausse est positive (vert). Si false (ex: retards), une hausse est négative (rouge). */
  positiveIsGood: boolean;
  iconName: "wallet" | "clock" | "package" | "alert";
  useDynamicText?: boolean;
}

export interface RevenueSeriesPoint {
  periode: string;
  facture: number;
  encaisse: number;
}

export interface DistributionSlice {
  name: string;
  value: number;
  percentage: number;
  color: string;
}

export interface AlertItem {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  severity: "danger" | "warning" | "info" | "success";
}

export interface MovementItem {
  id: string;
  code: string;
  label: string;
  deltaLabel: string;
  time: string;
  type: "in" | "transfer" | "order" | "out";
}

export interface WarehouseStatus {
  id: string;
  code: string;
  name: string;
  occupancy: number;
  status: "operationnel" | "maintenance";
}

export interface TopProductItem {
  rank: number;
  name: string;
  reference: string;
  movements: number;
  percentage: number;
}

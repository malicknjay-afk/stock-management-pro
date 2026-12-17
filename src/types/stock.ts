import type {
  StockArticle as BaseStockArticle,
  StockCategory,
} from "../../stock";

export type {
  StockStatus,
  StockCategory,
  StockMovementType,
  StockMovementRecord,
  ArticleFormValues,
} from "../../stock";

export interface StockArticle extends BaseStockArticle {
  prixAchatFCFA?: number;
  prixVenteFCFA?: number;
}

export type LotStatus = "actif" | "proche_expiration" | "expire" | "epuise";

export interface StockLot {
  id: string;
  numeroLot: string;
  articleReference: string;
  articleDesignation: string;
  entrepot: string;
  zone: string;
  quantiteInitiale: number;
  quantiteRestante: number;
  unite: string;
  dateReception: string; // YYYY-MM-DD
  datePeremption?: string; // YYYY-MM-DD
  statut: LotStatus;
}

export type ExcelRowStatus = "valid" | "ignored_duplicate" | "rejected";

export interface ExcelParsedArticleData {
  reference: string;
  designation: string;
  categorie: StockCategory;
  description: string;
  unite: string;
  prixAchat: number;
  prixVente: number;
  entrepot: string;
  emplacement: string;
  fournisseur: string;
}

export interface ExcelValidatedRow {
  rowNumber: number; // Numéro de ligne dans le fichier Excel (1-indexed, ligne 2+)
  raw: {
    reference: string;
    designation: string;
    categorie: string;
    description: string;
    unite: string;
    prixAchat: string;
    prixVente: string;
    entrepot: string;
    emplacement: string;
    fournisseur: string;
  };
  status: ExcelRowStatus;
  errors: string[];
  normalized?: ExcelParsedArticleData;
}

export interface ExcelImportParseResult {
  fileName: string;
  totalRows: number;
  validCount: number;
  ignoredCount: number;
  rejectedCount: number;
  rows: ExcelValidatedRow[];
  missingColumns: string[];
}

export interface ExcelImportResultSummary {
  importedCount: number;
  ignoredCount: number;
  rejectedCount: number;
  errorRows: ExcelValidatedRow[];
}

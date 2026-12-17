export type StockStatus = "disponible" | "stock_faible" | "rupture";

export type StockCategory =
    | "Électronique"
    | "Pièces mécaniques"
    | "Consommables"
    | "Matériel industriel"
    | "Énergie solaire"
    | "Autres";

export type StockMovementType =
    | "entree"
    | "sortie"
    | "transfert"
    | "ajustement";

export interface StockMovementRecord {
    id: string;
    numero: string; // ENT-2026-..., SOR-2026-..., TRF-2026-..., AJU-2026-...
    type: StockMovementType;
    date: string; // YYYY-MM-DD
    quantiteDelta: number; // +50 ou -12
    stockApres: number;
    motif: string;
    operateur: string;
    entrepot: string;
}

export interface StockArticle {
    id: string;
    reference: string;
    designation: string;
    categorie: StockCategory;
    description: string;
    unite: string;
    quantiteDisponible: number;
    seuilAlerte: number;
    prixUnitaireFCFA: number;
    entrepot: string;
    emplacement: string;
    fournisseur: string;
    numeroLot?: string;
    dateMiseAJour: string; // YYYY-MM-DD
    mouvements: StockMovementRecord[];
}

export interface ArticleFormValues {
    reference: string;
    designation: string;
    categorie: StockCategory;
    description: string;
    unite: string;
    quantiteDisponible: number;
    seuilAlerte: number;
    prixUnitaireFCFA: number;
    entrepot: string;
    emplacement: string;
    fournisseur: string;
}

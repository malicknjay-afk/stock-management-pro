import * as XLSX from "xlsx";
import { STOCK_CATEGORIES } from "@/lib/stock-helpers";
import type {
  ExcelImportParseResult,
  ExcelValidatedRow,
  StockArticle,
  StockCategory,
} from "@/types/stock";
import type { AppDictionary } from "@/lib/i18n/dictionaries";

function normalizeKey(value: unknown): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’"`]/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function parsePriceNumber(value: unknown): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : NaN;
  }
  const raw = String(value ?? "").trim();
  if (!raw) return NaN;
  // Retire les espaces, FCFA/XOF éventuels, et normalise la virgule décimale
  const cleaned = raw
    .replace(/fcfa|xof|cfa/gi, "")
    .replace(/[\s\u00a0\u202f]/g, "")
    .replace(",", ".");
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : NaN;
}

const CATEGORY_ALIASES: Record<string, StockCategory> = {
  electronique: "Électronique",
  electronics: "Électronique",
  "pieces mecaniques": "Pièces mécaniques",
  "mechanical parts": "Pièces mécaniques",
  consommables: "Consommables",
  consumables: "Consommables",
  "materiel industriel": "Matériel industriel",
  "industrial equipment": "Matériel industriel",
  "energie solaire": "Énergie solaire",
  "solar energy": "Énergie solaire",
  autres: "Autres",
  others: "Autres",
};

const EXPECTED_HEADER_MATCHERS: Array<{
  field: keyof ExcelValidatedRow["raw"];
  displayFr: string;
  aliases: string[];
}> = [
  {
    field: "reference",
    displayFr: "Référence",
    aliases: ["reference", "ref", "sku", "code article"],
  },
  {
    field: "designation",
    displayFr: "Désignation",
    aliases: ["designation", "nom", "libelle", "article", "item name", "name"],
  },
  {
    field: "categorie",
    displayFr: "Catégorie",
    aliases: ["categorie", "category"],
  },
  {
    field: "description",
    displayFr: "Description",
    aliases: ["description", "desc"],
  },
  {
    field: "unite",
    displayFr: "Unité de mesure",
    aliases: ["unite de mesure", "unite", "unit of measure", "unit"],
  },
  {
    field: "prixAchat",
    displayFr: "Prix d'achat",
    aliases: ["prix d achat", "prix achat", "purchase price", "cost price"],
  },
  {
    field: "prixVente",
    displayFr: "Prix de vente",
    aliases: ["prix de vente", "prix vente", "sale price", "selling price"],
  },
  {
    field: "entrepot",
    displayFr: "Entrepôt",
    aliases: ["entrepot", "warehouse"],
  },
  {
    field: "emplacement",
    displayFr: "Emplacement",
    aliases: ["emplacement", "location", "zone", "rack"],
  },
  {
    field: "fournisseur",
    displayFr: "Fournisseur",
    aliases: ["fournisseur", "supplier"],
  },
];

export function downloadAzeeExcelTemplate(
  warehouses: string[] = [],
  suppliers: string[] = []
): void {
  const wb = XLSX.utils.book_new();
  const sampleWh = warehouses[0] ?? "WH01 - Entrepôt Principal";
  const sampleSup = suppliers[0] ?? "Fournisseur Principal";

  const templateRows = [
    {
      Référence: "EX-2026-001",
      Désignation: "Article exemple (à remplacer)",
      Catégorie: STOCK_CATEGORIES[0],
      Description: "Description de l'article",
      "Unité de mesure": "unité",
      "Prix d'achat": 10000,
      "Prix de vente": 15000,
      Entrepôt: sampleWh,
      Emplacement: "Allée A · Rack 01",
      Fournisseur: sampleSup,
    },
  ];

  const wsArticles = XLSX.utils.json_to_sheet(templateRows);
  wsArticles["!cols"] = [
    { wch: 16 },
    { wch: 34 },
    { wch: 20 },
    { wch: 38 },
    { wch: 18 },
    { wch: 14 },
    { wch: 14 },
    { wch: 24 },
    { wch: 20 },
    { wch: 28 },
  ];
  XLSX.utils.book_append_sheet(wb, wsArticles, "Articles");

  // Onglet référentiel pour faciliter le remplissage sans erreur
  const maxLen = Math.max(
    STOCK_CATEGORIES.length,
    warehouses.length,
    suppliers.length
  );
  const refRows = Array.from({ length: maxLen }, (_, idx) => ({
    "Catégories valides": STOCK_CATEGORIES[idx] ?? "",
    "Entrepôts configurés": warehouses[idx] ?? "",
    "Fournisseurs configurés": suppliers[idx] ?? "",
  }));

  const wsRef = XLSX.utils.json_to_sheet(refRows);
  wsRef["!cols"] = [{ wch: 24 }, { wch: 26 }, { wch: 30 }];
  XLSX.utils.book_append_sheet(wb, wsRef, "Référentiel AZEE");

  XLSX.writeFile(wb, "azee-modele-import-articles.xlsx");
}

export function parseAndValidateExcelBuffer(
  buffer: ArrayBuffer,
  fileName: string,
  existingArticles: StockArticle[],
  messages: AppDictionary["stocksModule"]["excelImport"]["validationErrors"],
  knownWarehouses: string[] = [],
  knownSuppliers: string[] = []
): ExcelImportParseResult {
  const wb = XLSX.read(buffer, { type: "array" });
  const firstSheetName = wb.SheetNames[0];
  if (!firstSheetName) {
    return {
      fileName,
      totalRows: 0,
      validCount: 0,
      ignoredCount: 0,
      rejectedCount: 0,
      rows: [],
      missingColumns: EXPECTED_HEADER_MATCHERS.map((m) => m.displayFr),
    };
  }

  const ws = wb.Sheets[firstSheetName];
  const rawObjects = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, {
    defval: "",
    raw: true,
  });

  if (rawObjects.length === 0) {
    return {
      fileName,
      totalRows: 0,
      validCount: 0,
      ignoredCount: 0,
      rejectedCount: 0,
      rows: [],
      missingColumns: [],
    };
  }

  // Correspondance souple des en-têtes Excel
  const fileHeaders = Object.keys(rawObjects[0]);
  const headerMapping: Partial<Record<keyof ExcelValidatedRow["raw"], string>> =
    {};
  const missingColumns: string[] = [];

  for (const matcher of EXPECTED_HEADER_MATCHERS) {
    const foundHeader = fileHeaders.find((h) => {
      const norm = normalizeKey(h);
      return matcher.aliases.includes(norm);
    });
    if (foundHeader) {
      headerMapping[matcher.field] = foundHeader;
    } else if (matcher.field !== "description" && matcher.field !== "emplacement") {
      missingColumns.push(matcher.displayFr);
    }
  }

  // Référentiels AZEE indexés en O(1)
  const existingRefs = new Set(
    existingArticles.map((a) => a.reference.trim().toUpperCase())
  );

  const warehouseLookup = new Map<string, string>();
  for (const wh of knownWarehouses) {
    if (!wh) continue;
    warehouseLookup.set(normalizeKey(wh), wh);
    const shortCode = wh.split("-")[0]?.trim();
    if (shortCode) {
      warehouseLookup.set(normalizeKey(shortCode), wh);
    }
  }
  for (const art of existingArticles) {
    if (art.entrepot) {
      warehouseLookup.set(normalizeKey(art.entrepot), art.entrepot);
    }
  }

  const supplierLookup = new Map<string, string>();
  for (const sup of knownSuppliers) {
    if (sup) {
      supplierLookup.set(normalizeKey(sup), sup);
    }
  }
  for (const art of existingArticles) {
    if (art.fournisseur) {
      supplierLookup.set(normalizeKey(art.fournisseur), art.fournisseur);
    }
  }

  const seenRefsInFile = new Map<string, number>();
  const validatedRows: ExcelValidatedRow[] = [];
  let validCount = 0;
  let ignoredCount = 0;
  let rejectedCount = 0;

  rawObjects.forEach((obj, index) => {
    const getRaw = (field: keyof ExcelValidatedRow["raw"]): string => {
      const col = headerMapping[field];
      return col ? String(obj[col] ?? "").trim() : "";
    };

    const raw = {
      reference: getRaw("reference"),
      designation: getRaw("designation"),
      categorie: getRaw("categorie"),
      description: getRaw("description"),
      unite: getRaw("unite"),
      prixAchat: getRaw("prixAchat"),
      prixVente: getRaw("prixVente"),
      entrepot: getRaw("entrepot"),
      emplacement: getRaw("emplacement"),
      fournisseur: getRaw("fournisseur"),
    };

    // Ignore les lignes complètement vides
    const hasAnyValue = Object.values(raw).some((v) => v.length > 0);
    if (!hasAnyValue) return;

    const rowNumber = index + 2; // Ligne 1 = en-tête
    const errors: string[] = [];
    let isDuplicateExisting = false;

    const upperRef = raw.reference.toUpperCase();
    if (!upperRef) {
      errors.push(messages.missingRef);
    } else if (existingRefs.has(upperRef)) {
      isDuplicateExisting = true;
      errors.push(messages.duplicateExisting);
    } else if (seenRefsInFile.has(upperRef)) {
      errors.push(
        `${messages.duplicateInFile} ${seenRefsInFile.get(upperRef)})`
      );
    } else {
      seenRefsInFile.set(upperRef, rowNumber);
    }

    if (!raw.designation) errors.push(messages.missingDesignation);

    // Catégorie
    let resolvedCategory: StockCategory | undefined;
    if (!raw.categorie) {
      errors.push(messages.missingCategory);
    } else {
      resolvedCategory = CATEGORY_ALIASES[normalizeKey(raw.categorie)];
      if (!resolvedCategory) {
        errors.push(`${messages.unknownCategory} : « ${raw.categorie} »`);
      }
    }

    if (!raw.unite) errors.push(messages.missingUnit);

    // Prix d'achat & Prix de vente
    const colAchat = headerMapping.prixAchat;
    const rawAchatVal = colAchat ? obj[colAchat] : "";
    const parsedAchat = parsePriceNumber(rawAchatVal);
    if (!raw.prixAchat) {
      errors.push(messages.missingPurchasePrice);
    } else if (Number.isNaN(parsedAchat) || parsedAchat <= 0) {
      errors.push(messages.invalidPurchasePrice);
    }

    const colVente = headerMapping.prixVente;
    const rawVenteVal = colVente ? obj[colVente] : "";
    const parsedVente = parsePriceNumber(rawVenteVal);
    if (!raw.prixVente) {
      errors.push(messages.missingSalePrice);
    } else if (Number.isNaN(parsedVente) || parsedVente <= 0) {
      errors.push(messages.invalidSalePrice);
    }

    // Entrepôt
    let resolvedWarehouse: string | undefined;
    if (!raw.entrepot) {
      errors.push(messages.missingWarehouse);
    } else if (warehouseLookup.size === 0) {
      resolvedWarehouse = raw.entrepot;
    } else {
      resolvedWarehouse = warehouseLookup.get(normalizeKey(raw.entrepot));
      if (!resolvedWarehouse) {
        errors.push(`${messages.unknownWarehouse} : « ${raw.entrepot} »`);
      }
    }

    // Fournisseur
    let resolvedSupplier: string | undefined;
    if (!raw.fournisseur) {
      errors.push(messages.missingSupplier);
    } else if (supplierLookup.size === 0) {
      resolvedSupplier = raw.fournisseur;
    } else {
      resolvedSupplier = supplierLookup.get(normalizeKey(raw.fournisseur));
      if (!resolvedSupplier) {
        errors.push(`${messages.unknownSupplier} : « ${raw.fournisseur} »`);
      }
    }

    if (errors.length === 0 && resolvedCategory && resolvedWarehouse && resolvedSupplier) {
      validCount += 1;
      validatedRows.push({
        rowNumber,
        raw,
        status: "valid",
        errors: [],
        normalized: {
          reference: upperRef,
          designation: raw.designation,
          categorie: resolvedCategory,
          description: raw.description || raw.designation,
          unite: raw.unite,
          prixAchat: Math.round(parsedAchat),
          prixVente: Math.round(parsedVente),
          entrepot: resolvedWarehouse,
          emplacement: raw.emplacement || "Zone Réception",
          fournisseur: resolvedSupplier,
        },
      });
    } else if (isDuplicateExisting && errors.length === 1) {
      ignoredCount += 1;
      validatedRows.push({
        rowNumber,
        raw,
        status: "ignored_duplicate",
        errors,
      });
    } else {
      rejectedCount += 1;
      validatedRows.push({
        rowNumber,
        raw,
        status: "rejected",
        errors,
      });
    }
  });

  return {
    fileName,
    totalRows: validatedRows.length,
    validCount,
    ignoredCount,
    rejectedCount,
    rows: validatedRows,
    missingColumns,
  };
}

export function downloadErrorReportExcel(
  errorRows: ExcelValidatedRow[],
  statusLabels: { ignored: string; rejected: string }
): void {
  const wb = XLSX.utils.book_new();
  const reportRows = errorRows.map((row) => ({
    Ligne: row.rowNumber,
    Statut:
      row.status === "ignored_duplicate"
        ? statusLabels.ignored
        : statusLabels.rejected,
    Erreurs: row.errors.join(" | "),
    Référence: row.raw.reference,
    Désignation: row.raw.designation,
    Catégorie: row.raw.categorie,
    Description: row.raw.description,
    "Unité de mesure": row.raw.unite,
    "Prix d'achat": row.raw.prixAchat,
    "Prix de vente": row.raw.prixVente,
    Entrepôt: row.raw.entrepot,
    Emplacement: row.raw.emplacement,
    Fournisseur: row.raw.fournisseur,
  }));

  const ws = XLSX.utils.json_to_sheet(reportRows);
  ws["!cols"] = [
    { wch: 8 },
    { wch: 16 },
    { wch: 48 },
    { wch: 16 },
    { wch: 30 },
    { wch: 20 },
    { wch: 28 },
    { wch: 16 },
    { wch: 14 },
    { wch: 14 },
    { wch: 22 },
    { wch: 18 },
    { wch: 26 },
  ];
  XLSX.utils.book_append_sheet(wb, ws, "Rapport Erreurs");
  XLSX.writeFile(wb, "azee-rapport-erreurs-import.xlsx");
}

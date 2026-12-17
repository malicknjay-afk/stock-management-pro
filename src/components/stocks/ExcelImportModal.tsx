"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  X,
  UploadCloud,
  FileSpreadsheet,
  Download,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
} from "lucide-react";
import type {
  ExcelImportParseResult,
  ExcelImportResultSummary,
  ExcelRowStatus,
} from "@/types/stock";
import {
  downloadAzeeExcelTemplate,
  downloadErrorReportExcel,
  parseAndValidateExcelBuffer,
} from "@/lib/excel-stock-import";
import { formatFCFA, formatNumber } from "@/lib/format";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useSalesStore } from "@/providers/SalesStoreProvider";
import { useStockStore } from "@/providers/StockStoreProvider";
import { cn } from "@/lib/utils";

interface ExcelImportModalProps {
  open: boolean;
  onClose: () => void;
}

type PreviewFilter = "all" | "valid" | "errors";
const PAGE_SIZE = 50;

export function ExcelImportModal({ open, onClose }: ExcelImportModalProps) {
  const { locale, t } = useAppPreferences();
  const { articles, warehouses, importArticlesBatch } = useStockStore();
  const { suppliers } = useSalesStore();

  const knownWarehouseNames = useMemo(
    () => warehouses.map((w) => w.name),
    [warehouses]
  );
  const knownSupplierNames = useMemo(
    () => suppliers.map((s) => s.nom),
    [suppliers]
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [parseResult, setParseResult] =
    useState<ExcelImportParseResult | null>(null);
  const [importSummary, setImportSummary] =
    useState<ExcelImportResultSummary | null>(null);
  const [previewFilter, setPreviewFilter] = useState<PreviewFilter>("all");
  const [page, setPage] = useState(1);

  const tx = t.stocksModule.excelImport;

  const filteredRows = useMemo(() => {
    if (!parseResult) return [];
    if (previewFilter === "valid") {
      return parseResult.rows.filter((r) => r.status === "valid");
    }
    if (previewFilter === "errors") {
      return parseResult.rows.filter((r) => r.status !== "valid");
    }
    return parseResult.rows;
  }, [parseResult, previewFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const pagedRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredRows.slice(start, start + PAGE_SIZE);
  }, [filteredRows, page]);

  if (!open) return null;

  const resetAll = () => {
    setFileError(null);
    setParseResult(null);
    setImportSummary(null);
    setPreviewFilter("all");
    setPage(1);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleClose = () => {
    resetAll();
    onClose();
  };

  const processFile = async (file: File) => {
    setFileError(null);
    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith(".xlsx") && !lowerName.endsWith(".xls")) {
      setFileError(tx.parseErrorInvalidFile);
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const result = parseAndValidateExcelBuffer(
        buffer,
        file.name,
        articles,
        tx.validationErrors,
        knownWarehouseNames,
        knownSupplierNames
      );

      if (result.totalRows === 0 && result.missingColumns.length === 0) {
        setFileError(tx.parseErrorEmptySheet);
        return;
      }

      setParseResult(result);
      setImportSummary(null);
      setPreviewFilter("all");
      setPage(1);
    } catch {
      setFileError(tx.parseErrorInvalidFile);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void processFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void processFile(file);
  };

  const handleConfirmImport = () => {
    if (!parseResult) return;
    const validItems = parseResult.rows
      .filter((r) => r.status === "valid" && r.normalized)
      .map((r) => r.normalized!);

    const importedCount = importArticlesBatch(validItems);
    const errorRows = parseResult.rows.filter((r) => r.status !== "valid");

    setImportSummary({
      importedCount,
      ignoredCount: parseResult.ignoredCount,
      rejectedCount: parseResult.rejectedCount,
      errorRows,
    });
  };

  const handleDownloadErrors = () => {
    const rows = importSummary
      ? importSummary.errorRows
      : parseResult?.rows.filter((r) => r.status !== "valid") ?? [];
    if (rows.length === 0) return;

    downloadErrorReportExcel(rows, {
      ignored: tx.statusIgnored,
      rejected: tx.statusRejected,
    });
  };

  const renderStatusBadge = (status: ExcelRowStatus) => {
    if (status === "valid") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
          <CheckCircle2 className="h-3 w-3" />
          {tx.statusValid}
        </span>
      );
    }
    if (status === "ignored_duplicate") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-orange-500/30 bg-orange-500/15 px-2 py-0.5 text-[10.5px] font-semibold text-orange-700 dark:text-orange-400 whitespace-nowrap">
          <AlertTriangle className="h-3 w-3" />
          {tx.statusIgnored}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-red-500/30 bg-red-500/15 px-2 py-0.5 text-[10.5px] font-semibold text-red-700 dark:text-red-400 whitespace-nowrap">
        <XCircle className="h-3 w-3" />
        {tx.statusRejected}
      </span>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={tx.title}
    >
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={handleClose}
      />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-2xl">
        {/* Header */}
        <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
              {tx.kicker}
            </p>
            <h2 className="mt-0.5 text-lg font-bold text-foreground">
              {tx.title}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {tx.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <button
              type="button"
              onClick={() =>
                downloadAzeeExcelTemplate(
                  knownWarehouseNames,
                  knownSupplierNames
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/10 px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
            >
              <Download className="h-3.5 w-3.5" />
              {tx.downloadTemplateBtn}
            </button>

            <button
              type="button"
              onClick={handleClose}
              aria-label={t.common.close}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-sunken text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
          {/* STAGE 1 : Dropzone (si pas de résultat ni récapitulatif) */}
          {!parseResult && !importSummary && (
            <div className="space-y-3">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-all",
                  dragging
                    ? "border-primary bg-primary/10"
                    : "border-border-strong bg-surface-sunken hover:border-primary/50 hover:bg-surface-raised/60"
                )}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/30 bg-primary/15 text-primary">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <p className="mt-4 text-sm font-semibold text-foreground">
                  {tx.dropzoneTitle}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {tx.dropzoneSubtitle}
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              {fileError && (
                <div className="flex items-center gap-2 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-xs font-medium text-danger">
                  <XCircle className="h-4 w-4 shrink-0" />
                  <span>{fileError}</span>
                </div>
              )}
            </div>
          )}

          {/* STAGE 2 : Aperçu & Validation avant confirmation */}
          {parseResult && !importSummary && (
            <div className="space-y-4">
              {/* File info bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface-sunken px-4 py-2.5">
                <div className="flex items-center gap-2.5 text-xs">
                  <FileSpreadsheet className="h-4 w-4 text-primary" />
                  <span className="font-semibold text-foreground">
                    {parseResult.fileName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {tx.chooseAnotherFile}
                </button>
              </div>

              {/* Missing Columns Warning */}
              {parseResult.missingColumns.length > 0 && (
                <div className="rounded-xl border border-warning/35 bg-warning/10 px-4 py-3 text-xs text-warning">
                  <span className="font-semibold">
                    {tx.missingColumnsBanner}
                  </span>{" "}
                  {parseResult.missingColumns.join(", ")}
                </div>
              )}

              {/* Validation KPI Cards */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-border bg-surface-sunken p-3.5">
                  <p className="text-[11px] text-muted-foreground">
                    {tx.summaryTotal}
                  </p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-foreground">
                    {formatNumber(parseResult.totalRows, locale)}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5">
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-300">
                    {tx.summaryValid}
                  </p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                    {formatNumber(parseResult.validCount, locale)}
                  </p>
                </div>

                <div className="rounded-xl border border-orange-500/25 bg-orange-500/10 p-3.5">
                  <p className="text-[11px] text-orange-700 dark:text-orange-300">
                    {tx.summaryIgnored}
                  </p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-orange-700 dark:text-orange-400">
                    {formatNumber(parseResult.ignoredCount, locale)}
                  </p>
                </div>

                <div className="rounded-xl border border-red-500/25 bg-red-500/10 p-3.5">
                  <p className="text-[11px] text-red-700 dark:text-red-300">
                    {tx.summaryRejected}
                  </p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-red-700 dark:text-red-400">
                    {formatNumber(parseResult.rejectedCount, locale)}
                  </p>
                </div>
              </div>

              {/* Filter Tabs + Pagination Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      {
                        key: "all" as const,
                        label: tx.filterAll,
                        count: parseResult.totalRows,
                      },
                      {
                        key: "valid" as const,
                        label: tx.filterValid,
                        count: parseResult.validCount,
                      },
                      {
                        key: "errors" as const,
                        label: tx.filterErrors,
                        count:
                          parseResult.ignoredCount + parseResult.rejectedCount,
                      },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => {
                        setPreviewFilter(tab.key);
                        setPage(1);
                      }}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                        previewFilter === tab.key
                          ? "border border-primary/30 bg-primary/15 text-primary"
                          : "border border-border bg-surface-sunken text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <span>{tab.label}</span>
                      <span className="tabular-nums opacity-80">
                        ({tab.count})
                      </span>
                    </button>
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>
                      {tx.showingRows} {(page - 1) * PAGE_SIZE + 1}–
                      {Math.min(page * PAGE_SIZE, filteredRows.length)}{" "}
                      {tx.ofTotal} {filteredRows.length}
                    </span>
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="rounded-lg border border-border px-2 py-1 disabled:opacity-40"
                    >
                      {tx.prevPage}
                    </button>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() =>
                        setPage((p) => Math.min(totalPages, p + 1))
                      }
                      className="rounded-lg border border-border px-2 py-1 disabled:opacity-40"
                    >
                      {tx.nextPage}
                    </button>
                  </div>
                )}
              </div>

              {/* Preview Table (Desktop) */}
              <div className="hidden md:block overflow-x-auto rounded-xl border border-border">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-border bg-surface-sunken text-[11px] font-medium text-muted-foreground">
                      <th className="py-2.5 pl-3 pr-2">{tx.colRow}</th>
                      <th className="px-2 py-2.5">{tx.colReference}</th>
                      <th className="px-2 py-2.5">{tx.colDesignation}</th>
                      <th className="px-2 py-2.5">{tx.colCategory}</th>
                      <th className="px-2 py-2.5 text-right">
                        {tx.colPurchasePrice}
                      </th>
                      <th className="px-2 py-2.5 text-right">
                        {tx.colSalePrice}
                      </th>
                      <th className="px-2 py-2.5">{tx.colWarehouse}</th>
                      <th className="px-2 py-2.5">{tx.colSupplier}</th>
                      <th className="py-2.5 pl-2 pr-3">{tx.colValidation}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {pagedRows.map((row) => (
                      <tr
                        key={row.rowNumber}
                        className={cn(
                          row.status === "rejected" && "bg-danger/[0.04]",
                          row.status === "ignored_duplicate" &&
                            "bg-warning/[0.04]"
                        )}
                      >
                        <td className="py-2.5 pl-3 pr-2 tabular-nums text-muted-foreground">
                          #{row.rowNumber}
                        </td>
                        <td className="px-2 py-2.5 font-mono font-semibold text-foreground">
                          {row.raw.reference || "—"}
                        </td>
                        <td className="px-2 py-2.5 max-w-[180px] truncate text-foreground">
                          {row.raw.designation || "—"}
                        </td>
                        <td className="px-2 py-2.5 text-muted-foreground">
                          {row.raw.categorie || "—"}
                        </td>
                        <td className="px-2 py-2.5 text-right tabular-nums whitespace-nowrap text-muted-foreground">
                          {row.normalized
                            ? formatFCFA(row.normalized.prixAchat)
                            : row.raw.prixAchat || "—"}
                        </td>
                        <td className="px-2 py-2.5 text-right tabular-nums whitespace-nowrap font-medium text-foreground">
                          {row.normalized
                            ? formatFCFA(row.normalized.prixVente)
                            : row.raw.prixVente || "—"}
                        </td>
                        <td className="px-2 py-2.5 max-w-[130px] truncate text-muted-foreground">
                          {row.normalized?.entrepot ?? (row.raw.entrepot || "—")}
                        </td>
                        <td className="px-2 py-2.5 max-w-[140px] truncate text-muted-foreground">
                          {row.normalized?.fournisseur ??
                            (row.raw.fournisseur || "—")}
                        </td>
                        <td className="py-2.5 pl-2 pr-3">
                          <div className="space-y-1">
                            {renderStatusBadge(row.status)}
                            {row.errors.length > 0 && (
                              <p className="text-[10.5px] leading-snug text-danger">
                                {row.errors.join(" · ")}
                              </p>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Preview Mobile Cards */}
              <div className="divide-y divide-border rounded-xl border border-border md:hidden">
                {pagedRows.map((row) => (
                  <div key={row.rowNumber} className="space-y-1.5 p-3.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-foreground">
                        #{row.rowNumber} · {row.raw.reference || "—"}
                      </span>
                      {renderStatusBadge(row.status)}
                    </div>
                    <p className="font-medium text-foreground">
                      {row.raw.designation || "—"}
                    </p>
                    {row.errors.length > 0 && (
                      <p className="text-[11px] text-danger">
                        {row.errors.join(" · ")}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STAGE 3 : Récapitulatif post-import & Rapport d'erreurs */}
          {importSummary && (
            <div className="space-y-5">
              <div className="flex items-start gap-3 rounded-2xl border border-primary/30 bg-primary/10 p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    {tx.doneTitle}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {tx.doneSubtitle}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4">
                  <p className="text-xs text-emerald-700 dark:text-emerald-300">
                    {tx.importedLabel}
                  </p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                    {formatNumber(importSummary.importedCount, locale)}
                  </p>
                </div>
                <div className="rounded-xl border border-orange-500/25 bg-orange-500/10 p-4">
                  <p className="text-xs text-orange-700 dark:text-orange-300">
                    {tx.ignoredLabel}
                  </p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-orange-700 dark:text-orange-400">
                    {formatNumber(importSummary.ignoredCount, locale)}
                  </p>
                </div>
                <div className="rounded-xl border border-red-500/25 bg-red-500/10 p-4">
                  <p className="text-xs text-red-700 dark:text-red-300">
                    {tx.rejectedLabel}
                  </p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-red-700 dark:text-red-400">
                    {formatNumber(importSummary.rejectedCount, locale)}
                  </p>
                </div>
              </div>

              {importSummary.errorRows.length > 0 ? (
                <div className="overflow-hidden rounded-xl border border-border">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-sunken px-4 py-3">
                    <h4 className="text-xs font-semibold text-foreground">
                      {tx.errorReportHeading} ({importSummary.errorRows.length})
                    </h4>
                    <button
                      type="button"
                      onClick={handleDownloadErrors}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-raised"
                    >
                      <Download className="h-3.5 w-3.5 text-primary" />
                      {tx.downloadErrorReportBtn}
                    </button>
                  </div>
                  <div className="max-h-60 divide-y divide-border-subtle overflow-y-auto">
                    {importSummary.errorRows.slice(0, 100).map((row) => (
                      <div
                        key={row.rowNumber}
                        className="flex flex-col gap-1 px-4 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-muted-foreground">
                            #{row.rowNumber}
                          </span>
                          <span className="font-mono font-semibold text-foreground">
                            {row.raw.reference || "—"}
                          </span>
                          {renderStatusBadge(row.status)}
                        </div>
                        <p className="text-[11.5px] text-danger">
                          {row.errors.join(" · ")}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-center text-xs text-muted-foreground">
                  {tx.noErrorsMessage}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-sidebar px-5 py-3.5 sm:px-6">
          {parseResult && !importSummary ? (
            <>
              <div>
                {parseResult.ignoredCount + parseResult.rejectedCount > 0 && (
                  <button
                    type="button"
                    onClick={handleDownloadErrors}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-surface-raised"
                  >
                    <Download className="h-3.5 w-3.5 text-warning" />
                    {tx.downloadErrorReportBtn}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="button"
                  disabled={parseResult.validCount === 0}
                  onClick={handleConfirmImport}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-glow transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {tx.confirmBtnPrefix} ({parseResult.validCount}{" "}
                  {tx.confirmBtnSuffix})
                </button>
              </div>
            </>
          ) : importSummary ? (
            <>
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-surface-raised"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {tx.newImportBtn}
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-primary-foreground hover:opacity-90"
              >
                {t.common.close}
              </button>
            </>
          ) : (
            <div className="ml-auto">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                {t.common.close}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

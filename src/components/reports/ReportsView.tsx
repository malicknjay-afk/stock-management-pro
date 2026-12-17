"use client";

import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import * as XLSX from "xlsx";
import {
  ArrowLeftRight,
  BarChart3,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Package,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { StockKpiCard } from "@/components/stocks/StockKpiCard";
import { formatDateFR, formatFCFA, formatNumber } from "@/lib/format";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useProcurementStore } from "@/providers/ProcurementStoreProvider";
import { useSalesStore } from "@/providers/SalesStoreProvider";
import { useStockStore } from "@/providers/StockStoreProvider";

type ExportDatasetKey = "invoices" | "stock" | "movements" | "receivables";

export function ReportsView() {
  const { locale, t } = useAppPreferences();
  const rm = t.reportsModule;
  const { invoices, customers } = useSalesStore();
  const { articles, ledger } = useStockStore();
  const { orders: procurementOrders } = useProcurementStore();
  const [lastExportLabel, setLastExportLabel] = useState<string | null>(null);

  const monthlySeries = useMemo(() => {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat(
      locale === "en" ? "en-US" : "fr-FR",
      { month: "short" }
    );
    const months: Array<{ key: string; mois: string; ventes: number; achats: number }> = [];
    for (let offset = 5; offset >= 0; offset -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      months.push({
        key: `${y}-${m}`,
        mois: formatter.format(d),
        ventes: 0,
        achats: 0,
      });
    }
    const byKey = new Map(months.map((m) => [m.key, m]));
    for (const inv of invoices) {
      const b = inv.dateEmission ? byKey.get(inv.dateEmission.slice(0, 7)) : undefined;
      if (b) b.ventes += inv.montantTTC;
    }
    for (const po of procurementOrders) {
      const b = po.dateCommande ? byKey.get(po.dateCommande.slice(0, 7)) : undefined;
      if (b) b.achats += po.montantTTC;
    }
    return months;
  }, [invoices, locale, procurementOrders]);

  const receivablesAging = useMemo(() => {
    const nowMs = Date.now();
    const buckets = [
      {
        tranche: locale === "en" ? "Current (not due)" : "Non échu",
        montantFCFA: 0,
      },
      {
        tranche: locale === "en" ? "1 – 30 days overdue" : "1 – 30 j de retard",
        montantFCFA: 0,
      },
      {
        tranche: locale === "en" ? "31 – 60 days overdue" : "31 – 60 j de retard",
        montantFCFA: 0,
      },
      {
        tranche: locale === "en" ? "60+ days overdue" : "+60 j de retard",
        montantFCFA: 0,
      },
    ];

    let totalDue = 0;
    for (const inv of invoices) {
      if (inv.statut === "payee" || inv.statut === "brouillon") continue;
      const due = Math.max(0, inv.montantTTC - inv.montantPaye);
      if (due <= 0) continue;
      totalDue += due;
      const dueMs = new Date(inv.dateEcheance || inv.dateEmission).getTime();
      const daysOverdue = Number.isFinite(dueMs)
        ? Math.floor((nowMs - dueMs) / (1000 * 60 * 60 * 24))
        : 0;
      if (daysOverdue <= 0) {
        buckets[0].montantFCFA += due;
      } else if (daysOverdue <= 30) {
        buckets[1].montantFCFA += due;
      } else if (daysOverdue <= 60) {
        buckets[2].montantFCFA += due;
      } else {
        buckets[3].montantFCFA += due;
      }
    }

    return buckets.map((b) => ({
      ...b,
      pourcentage: totalDue > 0 ? Math.round((b.montantFCFA / totalDue) * 100) : 0,
    }));
  }, [invoices, locale]);

  const metrics = useMemo(() => {
    const semesterSales = monthlySeries.reduce(
      (sum, row) => sum + row.ventes,
      0
    );
    const semesterPurchases = monthlySeries.reduce(
      (sum, row) => sum + row.achats,
      0
    );
    const grossMargin = semesterSales - semesterPurchases;
    const marginPercent =
      semesterSales > 0 ? Math.round((grossMargin / semesterSales) * 100) : 0;

    const stockValue = articles.reduce(
      (sum, art) => sum + art.quantiteDisponible * art.prixUnitaireFCFA,
      0
    );

    const totalInvoiced = invoices.reduce((sum, inv) => sum + inv.montantTTC, 0);
    const totalPaid = invoices.reduce((sum, inv) => sum + inv.montantPaye, 0);
    const recoveryRate =
      totalInvoiced > 0 ? Math.round((totalPaid / totalInvoiced) * 100) : 0;

    return {
      semesterSales,
      grossMargin,
      marginPercent,
      stockValue,
      recoveryRate,
      totalInvoiced,
      totalPaid,
    };
  }, [articles, invoices, monthlySeries]);

  const handleExport = (dataset: ExportDatasetKey, format: "xlsx" | "csv") => {
    let rows: Record<string, string | number>[] = [];
    let sheetName = "AZEE";
    let filePrefix = "azee-report";

    if (dataset === "invoices") {
      sheetName = "Factures";
      filePrefix = "azee-journal-ventes-factures";
      rows = invoices.map((inv) => ({
        Numero: inv.numero,
        Client: inv.client,
        Ville: inv.ville,
        Date_Emission: formatDateFR(inv.dateEmission),
        Date_Echeance: formatDateFR(inv.dateEcheance),
        Montant_HT_FCFA: inv.montantHT,
        TVA_FCFA: inv.tva,
        Montant_TTC_FCFA: inv.montantTTC,
        Montant_Paye_FCFA: inv.montantPaye,
        Reste_Du_FCFA: Math.max(0, inv.montantTTC - inv.montantPaye),
        Statut: inv.statut,
      }));
    } else if (dataset === "stock") {
      sheetName = "Stock_CUMP";
      filePrefix = "azee-valorisation-stock-cump";
      rows = articles.map((art) => ({
        Reference: art.reference,
        Designation: art.designation,
        Categorie: art.categorie,
        Entrepot: art.entrepot,
        Emplacement: art.emplacement,
        Quantite_Disponible: art.quantiteDisponible,
        Unite: art.unite,
        Seuil_Alerte: art.seuilAlerte,
        CUMP_Unitaire_FCFA: art.prixUnitaireFCFA,
        Valeur_Totale_FCFA: art.quantiteDisponible * art.prixUnitaireFCFA,
        Date_MAJ: formatDateFR(art.dateMiseAJour),
      }));
    } else if (dataset === "movements") {
      sheetName = "Mouvements";
      filePrefix = "azee-registre-mouvements";
      rows = ledger.map((mov) => ({
        Numero: mov.numero,
        Type: mov.type,
        Date: formatDateFR(mov.date),
        Heure: mov.time,
        Reference_Article: mov.articleReference,
        Designation: mov.articleDesignation,
        Lot: mov.numeroLot ?? "-",
        Entrepot: mov.entrepotSource,
        Zone: mov.zone,
        Quantite_Delta: mov.quantiteDelta,
        Stock_Apres: mov.stockApres,
        Cout_Unitaire_FCFA: mov.coutUnitaireFCFA,
        Valeur_FCFA: mov.valeurFCFA,
        Document_Lie: mov.documentLie ?? "-",
        Operateur: mov.operateur,
      }));
    } else {
      sheetName = "Creances_Clients";
      filePrefix = "azee-balance-agee-clients";
      rows = customers.map((cust) => ({
        Code: cust.code,
        Client: cust.nom,
        Segment: cust.segment,
        Ville: cust.ville,
        Pays: cust.pays,
        Plafond_Credit_FCFA: cust.plafondCreditFCFA,
        Encours_Actuel_FCFA: cust.encoursFCFA,
        Total_Facture_FCFA: cust.totalFactureFCFA,
        Factures_En_Retard: cust.facturesEnRetard,
        Statut: cust.statut,
      }));
    }

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    const filename = `${filePrefix}.${format}`;
    XLSX.writeFile(workbook, filename, { bookType: format });
    setLastExportLabel(filename);
  };

  const exportCards: Array<{
    key: ExportDatasetKey;
    title: string;
    description: string;
    countLabel: string;
    icon: React.ReactNode;
    toneClass: string;
  }> = [
    {
      key: "invoices",
      title: rm.cards.invoices.title,
      description: rm.cards.invoices.description,
      countLabel: `${formatNumber(invoices.length, locale)}`,
      icon: <FileText className="h-4 w-4" />,
      toneClass: "bg-primary/15 border-primary/30 text-primary",
    },
    {
      key: "stock",
      title: rm.cards.stock.title,
      description: rm.cards.stock.description,
      countLabel: `${formatNumber(articles.length, locale)}`,
      icon: <Package className="h-4 w-4" />,
      toneClass: "bg-info/15 border-info/30 text-info",
    },
    {
      key: "movements",
      title: rm.cards.movements.title,
      description: rm.cards.movements.description,
      countLabel: `${formatNumber(ledger.length, locale)}`,
      icon: <ArrowLeftRight className="h-4 w-4" />,
      toneClass: "bg-violet/15 border-violet/30 text-violet",
    },
    {
      key: "receivables",
      title: rm.cards.receivables.title,
      description: rm.cards.receivables.description,
      countLabel: `${formatNumber(customers.length, locale)}`,
      icon: <Users className="h-4 w-4" />,
      toneClass: "bg-warning/15 border-warning/30 text-warning",
    },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        {/* En-tête */}
        <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
              {rm.kicker}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
              {rm.title}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{rm.subtitle}</p>
          </div>

          {lastExportLabel && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-3.5 py-2 text-xs font-semibold text-primary">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span className="font-mono">{lastExportLabel}</span>
            </div>
          )}
        </section>

        {/* KPIs Rapports */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StockKpiCard
            icon={<Wallet className="h-4 w-4" />}
            badgeText="6M"
            label={rm.kpis.semesterSales}
            value={formatFCFA(metrics.semesterSales)}
            footer={rm.kpis.semesterFooter}
            tone="primary"
          />
          <StockKpiCard
            icon={<TrendingUp className="h-4 w-4" />}
            badgeText={`${metrics.marginPercent} %`}
            label={rm.kpis.grossMargin}
            value={formatFCFA(metrics.grossMargin)}
            footer={rm.kpis.marginFooter}
            tone="info"
          />
          <StockKpiCard
            icon={<Package className="h-4 w-4" />}
            badgeText={`${formatNumber(articles.length, locale)} SKU`}
            label={rm.kpis.stockCump}
            value={formatFCFA(metrics.stockValue)}
            footer={rm.kpis.stockFooter}
            tone="primary"
          />
          <StockKpiCard
            icon={<BarChart3 className="h-4 w-4" />}
            badgeText={`${metrics.recoveryRate} %`}
            label={rm.kpis.recoveryRate}
            value={`${metrics.recoveryRate} %`}
            footer={`${formatFCFA(metrics.totalPaid)} / ${formatFCFA(metrics.totalInvoiced)}`}
            tone={metrics.recoveryRate >= 70 ? "primary" : "warning"}
          />
        </section>

        {/* Graphique Ventes vs Achats + Balance âgée */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="azee-card p-5 xl:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[15px] font-semibold text-foreground">
                {rm.chartTitle}
              </h2>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                  {rm.salesLegend}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-info" />
                  {rm.purchasesLegend}
                </span>
              </div>
            </div>

            <div className="h-[270px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlySeries}
                  margin={{ top: 8, right: 8, left: 4, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke="var(--chart-grid)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="mois"
                    tick={{ fill: "var(--chart-axis)", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) =>
                      `${Math.round(v / 1000000)}M`
                    }
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(34, 197, 94, 0.06)" }}
                    contentStyle={{
                      backgroundColor: "hsl(var(--surface))",
                      borderColor: "hsl(var(--border-strong))",
                      borderRadius: "12px",
                      color: "hsl(var(--foreground))",
                      fontSize: "12px",
                    }}
                    formatter={(value: number, name: string) => [
                      formatFCFA(value),
                      name === "ventes" ? rm.salesLegend : rm.purchasesLegend,
                    ]}
                  />
                  <Bar
                    dataKey="ventes"
                    fill="#22C55E"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={26}
                  />
                  <Bar
                    dataKey="achats"
                    fill="#3B82F6"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={26}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="azee-card p-5 xl:col-span-5">
            <h2 className="text-[15px] font-semibold text-foreground">
              {rm.agingTitle}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {rm.agingSubtitle}
            </p>

            <div className="mt-5 space-y-4">
              {receivablesAging.map((bucket, idx) => {
                const barTone =
                  idx === 0
                    ? "bg-primary"
                    : idx === 1
                    ? "bg-info"
                    : idx === 2
                    ? "bg-warning"
                    : "bg-danger";
                return (
                  <div key={bucket.tranche} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-foreground">
                        {bucket.tranche}
                      </span>
                      <span className="font-semibold tabular-nums text-foreground">
                        {formatFCFA(bucket.montantFCFA)}{" "}
                        <span className="text-muted-foreground">
                          ({bucket.pourcentage} %)
                        </span>
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-sunken">
                      <div
                        className={`h-full rounded-full ${barTone}`}
                        style={{ width: `${bucket.pourcentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Centre d'exports */}
        <section className="space-y-4">
          <div>
            <h2 className="text-[16px] font-semibold text-foreground">
              {rm.exportsTitle}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {rm.exportsSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {exportCards.map((card) => (
              <article
                key={card.key}
                className="azee-card azee-card-hover flex flex-col justify-between p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${card.toneClass}`}
                    >
                      {card.icon}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">
                        {card.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {card.description}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-border bg-surface-sunken px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground">
                    {card.countLabel}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4">
                  <button
                    type="button"
                    onClick={() => handleExport(card.key, "xlsx")}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                    {rm.exportExcelBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExport(card.key, "csv")}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-border bg-surface-sunken px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-hover-overlay"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {rm.exportCsvBtn}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}

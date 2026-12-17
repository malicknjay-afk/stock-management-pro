"use client";

import React, { useEffect, useState } from "react";
import {
  Bell,
  Building2,
  CheckCircle2,
  Globe,
  Hash,
  ImagePlus,
  Moon,
  Palette,
  Save,
  Sun,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import {
  useAuthSession,
  type OrgSettingsState,
} from "@/providers/AuthSessionProvider";

type SettingsTab = "company" | "appearance" | "numbering" | "notifications";

const DOCUMENT_SEQUENCES = [
  { prefix: "FAC-2026-", sample: "FAC-2026-0148" },
  { prefix: "ENT-2026-", sample: "ENT-2026-0187" },
  { prefix: "SOR-2026-", sample: "SOR-2026-0148" },
  { prefix: "TRF-2026-", sample: "TRF-2026-0064" },
  { prefix: "AJU-2026-", sample: "AJU-2026-0019" },
  { prefix: "ACH-2026-", sample: "ACH-2026-0042" },
  { prefix: "BL-2026-", sample: "BL-2026-0047" },
  { prefix: "CMD-2026-", sample: "CMD-2026-0035" },
  { prefix: "LIV-2026-", sample: "LIV-2026-0029" },
  { prefix: "RET-2026-", sample: "RET-2026-0008" },
  { prefix: "INV-2026-", sample: "INV-2026-0012" },
];

export function SettingsView() {
  const { locale, setLocale, theme, setTheme, t } = useAppPreferences();
  const { orgSettings, updateOrgSettings } = useAuthSession();
  const sm = t.settingsModule;

  const [activeTab, setActiveTab] = useState<SettingsTab>("company");
  const [settings, setSettings] = useState<OrgSettingsState>(orgSettings);
  const [savedBanner, setSavedBanner] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setSettings(orgSettings);
  }, [orgSettings]);

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const src = typeof reader.result === "string" ? reader.result : "";
      if (!src) return;
      const img = new Image();
      img.onload = () => {
        const maxSide = 256;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          setSettings((s) => ({
            ...s,
            logoUrl: canvas.toDataURL("image/png"),
          }));
        } else {
          setSettings((s) => ({ ...s, logoUrl: src }));
        }
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = await updateOrgSettings(settings);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 3500);
  };

  const tabs: Array<{
    id: SettingsTab;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: "company", label: sm.tabs.company, icon: <Building2 className="h-4 w-4" /> },
    { id: "appearance", label: sm.tabs.appearance, icon: <Palette className="h-4 w-4" /> },
    { id: "numbering", label: sm.tabs.numbering, icon: <Hash className="h-4 w-4" /> },
    { id: "notifications", label: sm.tabs.notifications, icon: <Bell className="h-4 w-4" /> },
  ];

  const notifItems: Array<{
    key: keyof Pick<
      OrgSettingsState,
      | "notifLowStock"
      | "notifOverdueInvoices"
      | "notifPendingQc"
      | "notifLotExpiry"
      | "notifWhatsappSync"
    >;
    label: string;
  }> = [
    { key: "notifLowStock", label: sm.notifications.lowStock },
    { key: "notifOverdueInvoices", label: sm.notifications.overdueInvoices },
    { key: "notifPendingQc", label: sm.notifications.pendingQc },
    { key: "notifLotExpiry", label: sm.notifications.lotExpiry },
    { key: "notifWhatsappSync", label: sm.notifications.whatsappSync },
  ];

  return (
    <AppShell>
      <form onSubmit={handleSave} className="space-y-6">
        {/* En-tête */}
        <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
              {sm.kicker}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
              {sm.title}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{sm.subtitle}</p>
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
          >
            <Save className="h-4 w-4" />
            {sm.saveBtn}
          </button>
        </section>

        {savedBanner && (
          <div className="flex items-center gap-2.5 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-medium text-primary">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{sm.savedToast}</span>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
            {errorMsg}
          </div>
        )}

        {/* Onglets */}
        <nav
          aria-label={sm.title}
          className="flex flex-wrap gap-2 border-b border-border pb-3"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "border border-border bg-surface text-muted-foreground hover:bg-hover-overlay hover:text-foreground"
                )}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Contenu d'onglet */}
        {activeTab === "company" && (
          <section className="azee-card space-y-6 p-5 sm:p-6">
            {/* Logo & Identité visuelle vendeur */}
            <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface-sunken p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border-strong bg-surface">
                  {settings.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={settings.logoUrl}
                      alt={settings.companyName || "Logo"}
                      className="h-full w-full object-contain p-1"
                    />
                  ) : (
                    <span className="text-lg font-bold text-primary">
                      {(settings.tradeName || settings.companyName || "EN")
                        .trim()
                        .slice(0, 2)
                        .toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    {sm.company.logoLabel}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {sm.company.logoEmptyHint}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-3.5 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/20">
                  <ImagePlus className="h-4 w-4" />
                  <span>{sm.company.logoUploadBtn}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleLogoFileChange}
                    className="sr-only"
                  />
                </label>
                {settings.logoUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setSettings((s) => ({ ...s, logoUrl: "" }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs font-semibold text-danger hover:bg-danger/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{sm.company.logoRemoveBtn}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {sm.company.nameLabel}
                </label>
                <input
                  type="text"
                  value={settings.companyName}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, companyName: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {sm.company.tradeNameLabel}
                </label>
                <input
                  type="text"
                  value={settings.tradeName}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, tradeName: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {sm.company.nineaLabel}
                </label>
                <input
                  type="text"
                  value={settings.ninea}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, ninea: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 font-mono text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {sm.company.rccmLabel}
                </label>
                <input
                  type="text"
                  value={settings.rccm}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, rccm: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 font-mono text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {sm.company.phoneLabel}
                </label>
                <input
                  type="text"
                  value={settings.phone}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, phone: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {sm.company.emailLabel}
                </label>
                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, email: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {sm.company.addressLabel}
                </label>
                <input
                  type="text"
                  value={settings.address}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, address: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {sm.company.cityCountryLabel}
                </label>
                <input
                  type="text"
                  value={settings.cityCountry}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, cityCountry: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {sm.company.websiteLabel}
                </label>
                <input
                  type="text"
                  value={settings.website}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, website: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {sm.company.taxInfoLabel}
                </label>
                <input
                  type="text"
                  value={settings.taxInfo}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, taxInfo: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {sm.company.currencyLabel}
                </label>
                <select
                  value={settings.currency}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, currency: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="XOF (FCFA)">XOF (FCFA — UEMOA)</option>
                  <option value="XAF (FCFA)">XAF (FCFA — CEMAC)</option>
                  <option value="GNF">GNF</option>
                  <option value="MAD">MAD</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {sm.company.vatLabel}
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  step="0.5"
                  value={settings.vatRate}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, vatRate: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm tabular-nums text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {sm.company.taxRegimeLabel}
                </label>
                <input
                  type="text"
                  value={settings.taxRegime}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, taxRegime: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface-sunken px-4 py-2.5">
                <span className="text-xs font-semibold text-foreground">
                  {sm.company.taxExemptDefaultLabel}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.defaultTaxExempt}
                  onClick={() =>
                    setSettings((s) => ({
                      ...s,
                      defaultTaxExempt: !s.defaultTaxExempt,
                    }))
                  }
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors",
                    settings.defaultTaxExempt
                      ? "border-primary bg-primary"
                      : "border-border-strong bg-surface"
                  )}
                >
                  <span
                    className={cn(
                      "inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
                      settings.defaultTaxExempt ? "translate-x-6" : "translate-x-1"
                    )}
                  />
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {sm.company.paymentTermsLabel}
                </label>
                <input
                  type="text"
                  value={settings.paymentTerms}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, paymentTerms: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {sm.company.paymentMethodsLabel}
                </label>
                <input
                  type="text"
                  value={settings.paymentMethods}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      paymentMethods: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-semibold text-foreground">
                  {sm.company.paymentDetailsLabel}
                </label>
                <input
                  type="text"
                  value={settings.paymentDetails}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      paymentDetails: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-semibold text-foreground">
                  {sm.company.valuationLabel}
                </label>
                <div className="rounded-xl border border-primary/25 bg-primary/10 px-4 py-3 text-sm font-medium text-primary">
                  {sm.company.valuationValue}
                </div>
              </div>
            </div>
          </section>
        )}

        {activeTab === "appearance" && (
          <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Langue */}
            <div className="azee-card p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/15 text-primary">
                  <Globe className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-[15px] font-semibold text-foreground">
                    {sm.appearance.languageTitle}
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {sm.appearance.languageDesc}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setLocale("fr")}
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-all",
                    locale === "fr"
                      ? "border-primary bg-primary/12 text-primary"
                      : "border-border bg-surface-sunken text-foreground hover:bg-hover-overlay"
                  )}
                >
                  <span>{sm.appearance.frenchLabel}</span>
                  <span className="font-mono text-xs uppercase">FR</span>
                </button>

                <button
                  type="button"
                  onClick={() => setLocale("en")}
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-all",
                    locale === "en"
                      ? "border-primary bg-primary/12 text-primary"
                      : "border-border bg-surface-sunken text-foreground hover:bg-hover-overlay"
                  )}
                >
                  <span>{sm.appearance.englishLabel}</span>
                  <span className="font-mono text-xs uppercase">EN</span>
                </button>
              </div>
            </div>

            {/* Thème */}
            <div className="azee-card p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-info/30 bg-info/15 text-info">
                  {theme === "dark" ? (
                    <Moon className="h-5 w-5" />
                  ) : (
                    <Sun className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <h2 className="text-[15px] font-semibold text-foreground">
                    {sm.appearance.themeTitle}
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {sm.appearance.themeDesc}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-all",
                    theme === "dark"
                      ? "border-primary bg-primary/12 text-primary"
                      : "border-border bg-surface-sunken text-foreground hover:bg-hover-overlay"
                  )}
                >
                  <span>{sm.appearance.darkLabel}</span>
                  <Moon className="h-4 w-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-all",
                    theme === "light"
                      ? "border-primary bg-primary/12 text-primary"
                      : "border-border bg-surface-sunken text-foreground hover:bg-hover-overlay"
                  )}
                >
                  <span>{sm.appearance.lightLabel}</span>
                  <Sun className="h-4 w-4 shrink-0" />
                </button>
              </div>
            </div>
          </section>
        )}

        {activeTab === "numbering" && (
          <section className="space-y-5">
            <div className="azee-card p-5 sm:p-6">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="flex items-start justify-between gap-4 rounded-xl border border-border bg-surface-sunken p-4">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {sm.numbering.allowNegativeTitle}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {sm.numbering.allowNegativeDesc}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.allowNegativeStock}
                    onClick={() =>
                      setSettings((s) => ({
                        ...s,
                        allowNegativeStock: !s.allowNegativeStock,
                      }))
                    }
                    className={cn(
                      "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors",
                      settings.allowNegativeStock
                        ? "border-primary bg-primary"
                        : "border-border-strong bg-surface"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
                        settings.allowNegativeStock
                          ? "translate-x-6"
                          : "translate-x-1"
                      )}
                    />
                  </button>
                </div>

                <div className="space-y-1.5 rounded-xl border border-border bg-surface-sunken p-4">
                  <label className="text-xs font-semibold text-foreground">
                    {sm.numbering.defaultThresholdLabel}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={settings.defaultAlertThreshold}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        defaultAlertThreshold: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-border bg-surface px-3.5 py-2 text-sm tabular-nums text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="azee-card p-5 sm:p-6">
              <h2 className="text-[15px] font-semibold text-foreground">
                {sm.numbering.sequencesTitle}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {sm.numbering.sequencesDesc}
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {DOCUMENT_SEQUENCES.map((seq) => (
                  <div
                    key={seq.prefix}
                    className="flex items-center justify-between rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5"
                  >
                    <span className="font-mono text-xs font-bold text-primary">
                      {seq.prefix}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {seq.sample}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {activeTab === "notifications" && (
          <section className="azee-card divide-y divide-border-subtle p-2 sm:p-3">
            {notifItems.map((item) => {
              const checked = settings[item.key];
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-4 px-3 py-3.5 sm:px-4"
                >
                  <span className="text-sm font-medium text-foreground">
                    {item.label}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    onClick={() =>
                      setSettings((s) => ({
                        ...s,
                        [item.key]: !s[item.key],
                      }))
                    }
                    className={cn(
                      "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors",
                      checked
                        ? "border-primary bg-primary"
                        : "border-border-strong bg-surface-sunken"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
                        checked ? "translate-x-6" : "translate-x-1"
                      )}
                    />
                  </button>
                </div>
              );
            })}
          </section>
        )}
      </form>
    </AppShell>
  );
}

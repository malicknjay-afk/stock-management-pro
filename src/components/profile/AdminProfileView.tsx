"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  CheckCircle2,
  Clock,
  KeyRound,
  Laptop,
  LogOut,
  Mail,
  Phone,
  Save,
  Shield,
  ShieldCheck,
  UserCheck,
  Warehouse,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useAuthSession } from "@/providers/AuthSessionProvider";
import { useStockStore } from "@/providers/StockStoreProvider";

type ProfileTab = "profile" | "security" | "permissions";

export function AdminProfileView() {
  const router = useRouter();
  const { t } = useAppPreferences();
  const ap = t.adminProfileModule;
  const {
    user,
    orgSettings,
    auditTrail,
    updateProfile,
    updatePassword,
    signOut,
  } = useAuthSession();
  const { warehouses } = useStockStore();

  const [activeTab, setActiveTab] = useState<ProfileTab>("profile");
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [warehouse, setWarehouse] = useState(user.warehouse);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");

  useEffect(() => {
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setEmail(user.email);
    setPhone(user.phone);
    setWarehouse(user.warehouse);
  }, [user]);

  const showToast = (msg: string) => {
    setErrorMsg(null);
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3500);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await updateProfile({
      firstName,
      lastName,
      email,
      phone,
      warehouse,
    });
    if (res.error) {
      setToastMsg(null);
      setErrorMsg(res.error);
      return;
    }
    showToast(ap.savedProfileToast);
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      currentPwd.trim().length < 4 ||
      newPwd.trim().length < 6 ||
      newPwd !== confirmPwd
    ) {
      setToastMsg(null);
      setErrorMsg(ap.passwordMismatchError);
      return;
    }
    const res = await updatePassword(newPwd);
    if (res.error) {
      setToastMsg(null);
      setErrorMsg(res.error);
      return;
    }
    setCurrentPwd("");
    setNewPwd("");
    setConfirmPwd("");
    showToast(ap.savedPasswordToast);
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/connexion");
    router.refresh();
  };

  const tabs: Array<{ id: ProfileTab; label: string; icon: React.ReactNode }> =
    [
      {
        id: "profile",
        label: ap.tabs.profile,
        icon: <UserCheck className="h-4 w-4" />,
      },
      {
        id: "security",
        label: ap.tabs.security,
        icon: <KeyRound className="h-4 w-4" />,
      },
      {
        id: "permissions",
        label: ap.tabs.permissions,
        icon: <Shield className="h-4 w-4" />,
      },
    ];

  const permissionLabels = [
    ap.permissions.items.catalog,
    ap.permissions.items.inventory,
    ap.permissions.items.finance,
    ap.permissions.items.logistics,
    ap.permissions.items.settings,
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
              {ap.kicker}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
              {ap.title}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{ap.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/parametres"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-hover-overlay sm:text-sm"
            >
              <Building2 className="h-4 w-4 text-primary" />
              <span>{ap.orgSettingsBtn}</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2 text-xs font-semibold text-danger transition-colors hover:bg-danger/15 sm:text-sm"
            >
              <LogOut className="h-4 w-4" />
              <span>{ap.signOutBtn}</span>
            </button>
          </div>
        </section>

        {/* Admin Summary Banner */}
        <section className="azee-card p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-primary/30 bg-primary/15 text-xl font-bold text-primary">
                {user.initials}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-foreground sm:text-xl">
                    {user.fullName}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                    <ShieldCheck className="h-3 w-3" />
                    {ap.activeSessionBadge}
                  </span>
                </div>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {user.email} · {user.phone}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:gap-4">
              <div className="rounded-xl border border-border bg-surface-sunken px-3.5 py-2">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {ap.roleLabel}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-foreground">
                  {user.role}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface-sunken px-3.5 py-2">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {ap.companyLabel}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-foreground">
                  {orgSettings.companyName}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface-sunken px-3.5 py-2">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {ap.warehouseLabel}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-foreground">
                  {user.warehouse}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface-sunken px-3.5 py-2">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {ap.lastLoginLabel}
                </p>
                <p className="mt-0.5 font-mono text-xs font-semibold text-foreground">
                  {user.lastLoginAt}
                </p>
              </div>
            </div>
          </div>
        </section>

        {toastMsg && (
          <div className="flex items-center gap-2.5 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-medium text-primary">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
            {errorMsg}
          </div>
        )}

        {/* Tabs */}
        <nav
          aria-label={ap.title}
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

        {/* Tab 1: Profile & Identity */}
        {activeTab === "profile" && (
          <form
            onSubmit={handleSaveProfile}
            className="azee-card space-y-5 p-5 sm:p-6"
          >
            <h2 className="text-[15px] font-semibold text-foreground">
              {ap.form.sectionTitle}
            </h2>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {ap.form.firstName}
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {ap.form.lastName}
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>{ap.form.email}</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>{ap.form.phone}</span>
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm tabular-nums text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <Warehouse className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>{ap.form.warehouse}</span>
                </label>
                {warehouses.length > 0 ? (
                  <select
                    value={warehouse}
                    onChange={(e) => setWarehouse(e.target.value)}
                    className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                  >
                    {warehouse &&
                      !warehouses.some(
                        (wh) => `${wh.code} - ${wh.name}` === warehouse
                      ) && <option value={warehouse}>{warehouse}</option>}
                    {warehouses.map((wh) => {
                      const label = `${wh.code} - ${wh.name}`;
                      return (
                        <option key={wh.id} value={label}>
                          {label}
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={warehouse}
                    onChange={(e) => setWarehouse(e.target.value)}
                    placeholder={ap.form.warehouse}
                    className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                  />
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {ap.form.role}
                </label>
                <div className="rounded-xl border border-primary/25 bg-primary/10 px-3.5 py-2.5 text-sm font-semibold text-primary">
                  {user.role}
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-border-subtle pt-4">
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
              >
                <Save className="h-4 w-4" />
                <span>{ap.form.saveProfileBtn}</span>
              </button>
            </div>
          </form>
        )}

        {/* Tab 2: Security & Sessions */}
        {activeTab === "security" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <form
              onSubmit={handleUpdatePassword}
              className="azee-card space-y-4 p-5 sm:p-6 lg:col-span-7"
            >
              <div>
                <h2 className="text-[15px] font-semibold text-foreground">
                  {ap.security.passwordTitle}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {ap.security.passwordDesc}
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {ap.security.currentPassword}
                </label>
                <input
                  type="password"
                  value={currentPwd}
                  onChange={(e) => setCurrentPwd(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    {ap.security.newPassword}
                  </label>
                  <input
                    type="password"
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    {ap.security.confirmPassword}
                  </label>
                  <input
                    type="password"
                    value={confirmPwd}
                    onChange={(e) => setConfirmPwd(e.target.value)}
                    className="w-full rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
              >
                <KeyRound className="h-4 w-4" />
                <span>{ap.security.updatePasswordBtn}</span>
              </button>
            </form>

            <div className="azee-card flex flex-col justify-between p-5 sm:p-6 lg:col-span-5">
              <div>
                <h2 className="text-[15px] font-semibold text-foreground">
                  {ap.security.sessionsTitle}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {ap.security.sessionsDesc}
                </p>

                <div className="mt-4 rounded-xl border border-primary/25 bg-surface-sunken p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/15 text-primary">
                        <Laptop className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          Windows · Chrome
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {orgSettings.cityCountry} · IP 197.149.240.18
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                          {user.lastLoginAt}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-[10px] font-semibold text-primary">
                      {ap.security.currentDeviceTag}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                className="mt-5 inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-danger/30 bg-danger/10 px-4 py-2 text-xs font-semibold text-danger transition-colors hover:bg-danger/15 sm:text-sm"
              >
                <LogOut className="h-4 w-4" />
                <span>{ap.security.terminateSessionBtn}</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: Permissions & Audit */}
        {activeTab === "permissions" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="azee-card p-5 sm:p-6 lg:col-span-6">
              <h2 className="text-[15px] font-semibold text-foreground">
                {ap.permissions.matrixTitle}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {ap.permissions.matrixDesc}
              </p>

              <div className="mt-4 divide-y divide-border-subtle">
                {permissionLabels.map((item) => (
                  <div
                    key={item}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <span className="text-xs font-medium text-foreground sm:text-sm">
                      {item}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                      <CheckCircle2 className="h-3 w-3" />
                      {ap.permissions.grantedBadge}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="azee-card p-5 sm:p-6 lg:col-span-6">
              <h2 className="text-[15px] font-semibold text-foreground">
                {ap.permissions.auditTitle}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {ap.permissions.auditDesc}
              </p>

              <div className="mt-4 divide-y divide-border-subtle">
                {auditTrail.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-start justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground sm:text-sm">
                        {ev.action}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {ev.detail}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {ev.timestamp}
                      </p>
                      <p className="font-mono text-[10px] text-muted-foreground/75">
                        {ev.ip}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { SellerSnapshot } from "@/types/dashboard";

export interface AuthUserProfile {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  initials: string;
  email: string;
  phone: string;
  role: string;
  warehouse: string;
  lastLoginAt: string;
}

export interface OrgSettingsState {
  id: string | null;
  companyName: string;
  tradeName: string;
  logoUrl: string;
  phone: string;
  email: string;
  ninea: string;
  rccm: string;
  taxId: string;
  taxInfo: string;
  website: string;
  taxRegime: string;
  defaultTaxExempt: boolean;
  paymentTerms: string;
  paymentMethods: string;
  paymentDetails: string;
  address: string;
  cityCountry: string;
  currency: string;
  vatRate: string;
  allowNegativeStock: boolean;
  defaultAlertThreshold: string;
  notifLowStock: boolean;
  notifOverdueInvoices: boolean;
  notifPendingQc: boolean;
  notifLotExpiry: boolean;
  notifWhatsappSync: boolean;
}

export interface AdminAuditEvent {
  id: string;
  action: string;
  detail: string;
  timestamp: string;
  ip: string;
}

interface AuthSessionContextValue {
  hydrated: boolean;
  isAuthenticated: boolean;
  wasSignedOut: boolean;
  organizationId: string | null;
  user: AuthUserProfile;
  orgSettings: OrgSettingsState;
  auditTrail: AdminAuditEvent[];
  signIn: (params: {
    email: string;
    password: string;
  }) => Promise<{ error?: string }>;
  signUp: (params: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    companyName: string;
  }) => Promise<{ error?: string; needsEmailConfirmation?: boolean }>;
  signInAsDemo: (preset: "admin" | "manager") => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (
    updates: Pick<
      AuthUserProfile,
      "firstName" | "lastName" | "email" | "phone" | "warehouse"
    >
  ) => Promise<{ error?: string }>;
  updatePassword: (newPassword: string) => Promise<{ error?: string }>;
  updateOrgSettings: (next: OrgSettingsState) => Promise<{ error?: string }>;
  recordAuditEvent: (action: string, detail: string) => Promise<void>;
  refreshWorkspace: () => Promise<void>;
}

const DEFAULT_USER: AuthUserProfile = {
  id: "",
  firstName: "",
  lastName: "",
  fullName: "",
  initials: "",
  email: "",
  phone: "",
  role: "Administrateur",
  warehouse: "",
  lastLoginAt: "",
};

export const DEFAULT_ORG_SETTINGS: OrgSettingsState = {
  id: null,
  companyName: "",
  tradeName: "",
  logoUrl: "",
  phone: "",
  email: "",
  ninea: "",
  rccm: "",
  taxId: "",
  taxInfo: "",
  website: "",
  taxRegime: "Régime Réel Normal (TVA)",
  defaultTaxExempt: false,
  paymentTerms: "À échéance 14 jours",
  paymentMethods: "Wave Business, Orange Money, Virement bancaire, Espèces",
  paymentDetails: "",
  address: "",
  cityCountry: "",
  currency: "XOF (FCFA)",
  vatRate: "18",
  allowNegativeStock: false,
  defaultAlertThreshold: "15",
  notifLowStock: true,
  notifOverdueInvoices: true,
  notifPendingQc: true,
  notifLotExpiry: true,
  notifWhatsappSync: true,
};

export function buildSellerSnapshot(org: OrgSettingsState): SellerSnapshot {
  const parsedVat = Number(org.vatRate);
  return {
    companyName: org.companyName.trim(),
    tradeName: org.tradeName.trim() || undefined,
    logoUrl: org.logoUrl || undefined,
    address: org.address.trim(),
    cityCountry: org.cityCountry.trim(),
    phone: org.phone.trim() || undefined,
    email: org.email.trim() || undefined,
    ninea: org.ninea.trim() || undefined,
    rccm: org.rccm.trim() || undefined,
    taxId: org.taxId.trim() || undefined,
    taxInfo: org.taxInfo.trim() || undefined,
    website: org.website.trim() || undefined,
    currency: org.currency || "XOF (FCFA)",
    vatRate: org.defaultTaxExempt
      ? 0
      : Number.isFinite(parsedVat)
      ? Math.max(0, parsedVat)
      : 18,
    taxRegime: org.taxRegime.trim() || undefined,
    paymentTerms: org.paymentTerms.trim() || undefined,
    paymentMethods: org.paymentMethods.trim() || undefined,
    paymentDetails: org.paymentDetails.trim() || undefined,
  };
}

export type MissingSellerFieldKey =
  | "companyName"
  | "address"
  | "contact"
  | "taxId";

export function getMissingSellerFields(
  org: OrgSettingsState
): MissingSellerFieldKey[] {
  const missing: MissingSellerFieldKey[] = [];
  if (!org.companyName.trim()) missing.push("companyName");
  if (!org.address.trim() && !org.cityCountry.trim()) missing.push("address");
  if (!org.phone.trim() && !org.email.trim()) missing.push("contact");
  if (!org.ninea.trim() && !org.rccm.trim() && !org.taxId.trim()) {
    missing.push("taxId");
  }
  return missing;
}

function formatDateTimeShort(iso?: string | null): string {
  const d = iso ? new Date(iso) : new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} · ${hh}:${min}`;
}

function computeInitials(firstName: string, lastName: string): string {
  const f = firstName.trim().charAt(0).toUpperCase();
  const l = lastName.trim().charAt(0).toUpperCase();
  return `${f}${l}` || "AZ";
}

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = useMemo(() => createClient(), []);
  const [hydrated, setHydrated] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [wasSignedOut, setWasSignedOut] = useState(false);
  const [organizationId, setOrganizationId] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUserProfile>(DEFAULT_USER);
  const [orgSettings, setOrgSettings] =
    useState<OrgSettingsState>(DEFAULT_ORG_SETTINGS);
  const [auditTrail, setAuditTrail] = useState<AdminAuditEvent[]>([]);

  const loadWorkspaceForUser = useCallback(
    async (authUserId: string, authEmail?: string) => {
      // Ensure user has a profile + organization row even if created outside trigger
      const { data: ensuredOrgId } = await supabase.rpc(
        "ensure_user_workspace"
      );

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUserId)
        .maybeSingle();

      const activeOrgId =
        profile?.default_org_id ??
        (typeof ensuredOrgId === "string" ? ensuredOrgId : null);

      setOrganizationId(activeOrgId);

      if (profile) {
        setUser({
          id: profile.id,
          firstName: profile.first_name,
          lastName: profile.last_name,
          fullName: profile.full_name,
          initials: profile.initials,
          email: profile.email || authEmail || DEFAULT_USER.email,
          phone: profile.phone,
          role: profile.role,
          warehouse: profile.warehouse,
          lastLoginAt: formatDateTimeShort(profile.last_login_at),
        });
      }

      if (activeOrgId) {
        const [{ data: org }, { data: logs }] = await Promise.all([
          supabase
            .from("organizations")
            .select("*")
            .eq("id", activeOrgId)
            .maybeSingle(),
          supabase
            .from("audit_logs")
            .select("*")
            .eq("organization_id", activeOrgId)
            .order("created_at", { ascending: false })
            .limit(12),
        ]);

        if (org) {
          setOrgSettings({
            id: org.id,
            companyName: org.name,
            tradeName: org.trade_name ?? "",
            logoUrl: org.logo_url ?? "",
            phone: org.phone ?? "",
            email: org.email ?? "",
            ninea: org.ninea ?? "",
            rccm: org.rccm ?? "",
            taxId: org.tax_id ?? "",
            taxInfo: org.tax_info ?? "",
            website: org.website ?? "",
            taxRegime: org.tax_regime ?? "",
            defaultTaxExempt: Boolean(org.default_tax_exempt),
            paymentTerms: org.payment_terms ?? "",
            paymentMethods: org.payment_methods ?? "",
            paymentDetails: org.payment_details ?? "",
            address: org.address ?? "",
            cityCountry: org.city_country ?? "",
            currency: org.currency,
            vatRate: String(org.vat_rate),
            allowNegativeStock: org.allow_negative_stock,
            defaultAlertThreshold: String(org.default_alert_threshold),
            notifLowStock: org.notif_low_stock,
            notifOverdueInvoices: org.notif_overdue_invoices,
            notifPendingQc: org.notif_pending_qc,
            notifLotExpiry: org.notif_lot_expiry,
            notifWhatsappSync: org.notif_whatsapp_sync,
          });
        }

        if (logs) {
          setAuditTrail(
            logs.map((row) => ({
              id: row.id,
              action: row.action,
              detail: row.detail,
              timestamp: formatDateTimeShort(row.created_at),
              ip: row.ip,
            }))
          );
        }
      }
    },
    [supabase]
  );

  const refreshWorkspace = useCallback(async () => {
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (!authUser) {
      setIsAuthenticated(false);
      setOrganizationId(null);
      return;
    }

    setIsAuthenticated(true);
    setWasSignedOut(false);
    await loadWorkspaceForUser(authUser.id, authUser.email);
  }, [loadWorkspaceForUser, supabase]);

  useEffect(() => {
    let active = true;

    const init = async () => {
      try {
        const {
          data: { user: authUser },
        } = await supabase.auth.getUser();

        if (!active) return;

        if (authUser) {
          setIsAuthenticated(true);
          await loadWorkspaceForUser(authUser.id, authUser.email);
        } else {
          setIsAuthenticated(false);
          setOrganizationId(null);
        }
      } finally {
        if (active) setHydrated(true);
      }
    };

    void init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!active) return;
      if (session?.user) {
        setIsAuthenticated(true);
        setWasSignedOut(false);
        await loadWorkspaceForUser(session.user.id, session.user.email);
      } else if (event === "SIGNED_OUT") {
        setIsAuthenticated(false);
        setOrganizationId(null);
        setWasSignedOut(true);
      }
      setHydrated(true);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadWorkspaceForUser, supabase]);

  const recordAuditEvent = useCallback(
    async (action: string, detail: string) => {
      if (!organizationId) return;
      const { data } = await supabase
        .from("audit_logs")
        .insert({
          organization_id: organizationId,
          user_id: user.id || null,
          action,
          detail,
          ip: "web-client",
        })
        .select("*")
        .single();

      if (data) {
        setAuditTrail((prev) => [
          {
            id: data.id,
            action: data.action,
            detail: data.detail,
            timestamp: formatDateTimeShort(data.created_at),
            ip: data.ip,
          },
          ...prev.slice(0, 11),
        ]);
      }
    },
    [organizationId, supabase, user.id]
  );

  const signIn = useCallback(
    async ({ email, password }: { email: string; password: string }) => {
      if (!isSupabaseConfigured()) {
        return {
          error:
            "Configuration Supabase absente du build (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY). Ajoute ces variables dans Vercel puis lance un Redeploy.",
        };
      }
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          return { error: error.message };
        }
        if (data.user) {
          try {
            await supabase
              .from("profiles")
              .update({ last_login_at: new Date().toISOString() })
              .eq("id", data.user.id);
            setIsAuthenticated(true);
            setWasSignedOut(false);
            await loadWorkspaceForUser(data.user.id, data.user.email);
          } catch (workspaceErr) {
            console.error("Workspace load after signIn:", workspaceErr);
          }
        }
        return {};
      } catch (err) {
        return {
          error:
            err instanceof Error
              ? err.message
              : "Impossible de joindre le serveur d'authentification Supabase.",
        };
      }
    },
    [loadWorkspaceForUser, supabase]
  );

  const signUp = useCallback(
    async ({
      email,
      password,
      firstName,
      lastName,
      companyName,
    }: {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      companyName: string;
    }) => {
      if (!isSupabaseConfigured()) {
        return {
          error:
            "Configuration Supabase absente du build (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY). Ajoute ces variables dans Vercel puis lance un Redeploy.",
        };
      }
      try {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo:
              typeof window !== "undefined"
                ? `${window.location.origin}/auth/callback`
                : undefined,
            data: {
              first_name: firstName.trim(),
              last_name: lastName.trim(),
              company_name: companyName.trim() || "AZEE Distribution Afrique",
              role: "Administrateur",
            },
          },
        });
        if (error) {
          return { error: error.message };
        }
        if (data.session && data.user) {
          setIsAuthenticated(true);
          setWasSignedOut(false);
          await loadWorkspaceForUser(data.user.id, data.user.email);
          return {};
        }
        return { needsEmailConfirmation: true };
      } catch (err) {
        return {
          error:
            err instanceof Error
              ? err.message
              : "Impossible de joindre le serveur d'authentification Supabase.",
        };
      }
    },
    [loadWorkspaceForUser, supabase]
  );

  const signInAsDemo = useCallback(
    async (preset: "admin" | "manager") => {
      const email =
        preset === "admin" ? "malick.diop@azee.sn" : "awa.ndiaye@azee.sn";
      return signIn({ email, password: "Azee2026!" });
    },
    [signIn]
  );

  const signOut = useCallback(async () => {
    if (organizationId) {
      await supabase.from("audit_logs").insert({
        organization_id: organizationId,
        user_id: user.id || null,
        action: "Déconnexion",
        detail: user.email,
        ip: "web-client",
      });
    }
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    setOrganizationId(null);
    setWasSignedOut(true);
  }, [organizationId, supabase, user.email, user.id]);

  const updateProfile = useCallback(
    async (
      updates: Pick<
        AuthUserProfile,
        "firstName" | "lastName" | "email" | "phone" | "warehouse"
      >
    ) => {
      if (!user.id) return { error: "Session invalide" };
      const firstName = updates.firstName.trim() || user.firstName;
      const lastName = updates.lastName.trim() || user.lastName;
      const fullName = `${firstName} ${lastName}`.trim();
      const initials = computeInitials(firstName, lastName);

      const { error } = await supabase
        .from("profiles")
        .update({
          first_name: firstName,
          last_name: lastName,
          full_name: fullName,
          initials,
          email: updates.email.trim() || user.email,
          phone: updates.phone.trim(),
          warehouse: updates.warehouse,
        })
        .eq("id", user.id);

      if (error) {
        return { error: error.message };
      }

      setUser((prev) => ({
        ...prev,
        firstName,
        lastName,
        fullName,
        initials,
        email: updates.email.trim() || prev.email,
        phone: updates.phone.trim(),
        warehouse: updates.warehouse,
      }));

      await recordAuditEvent("Profil administrateur mis à jour", fullName);
      return {};
    },
    [recordAuditEvent, supabase, user]
  );

  const updatePassword = useCallback(
    async (newPassword: string) => {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) {
        return { error: error.message };
      }
      await recordAuditEvent("Mot de passe modifié", user.email);
      return {};
    },
    [recordAuditEvent, supabase, user.email]
  );

  const updateOrgSettings = useCallback(
    async (next: OrgSettingsState) => {
      const targetOrgId = next.id ?? organizationId;
      if (!targetOrgId) return { error: "Organisation introuvable" };

      const vatNumeric = Number(next.vatRate);
      const thresholdNumeric = Number(next.defaultAlertThreshold);

      const combinedTaxId = [
        next.rccm.trim(),
        next.ninea.trim() ? `NINEA ${next.ninea.trim()}` : "",
      ]
        .filter(Boolean)
        .join(" · ");

      const { error } = await supabase
        .from("organizations")
        .update({
          name: next.companyName.trim() || orgSettings.companyName,
          trade_name: next.tradeName.trim(),
          logo_url: next.logoUrl,
          phone: next.phone.trim(),
          email: next.email.trim(),
          ninea: next.ninea.trim(),
          rccm: next.rccm.trim(),
          tax_id: next.taxId.trim() || combinedTaxId,
          tax_info: next.taxInfo.trim(),
          website: next.website.trim(),
          tax_regime: next.taxRegime.trim(),
          default_tax_exempt: next.defaultTaxExempt,
          payment_terms: next.paymentTerms.trim(),
          payment_methods: next.paymentMethods.trim(),
          payment_details: next.paymentDetails.trim(),
          address: next.address.trim(),
          city_country: next.cityCountry.trim(),
          currency: next.currency,
          vat_rate: Number.isFinite(vatNumeric) ? vatNumeric : 18,
          allow_negative_stock: next.allowNegativeStock,
          default_alert_threshold: Number.isFinite(thresholdNumeric)
            ? thresholdNumeric
            : 15,
          notif_low_stock: next.notifLowStock,
          notif_overdue_invoices: next.notifOverdueInvoices,
          notif_pending_qc: next.notifPendingQc,
          notif_lot_expiry: next.notifLotExpiry,
          notif_whatsapp_sync: next.notifWhatsappSync,
        })
        .eq("id", targetOrgId);

      if (error) {
        return { error: error.message };
      }

      setOrgSettings({ ...next, id: targetOrgId });
      await recordAuditEvent(
        "Paramètres entreprise enregistrés",
        next.companyName
      );
      return {};
    },
    [organizationId, orgSettings.companyName, recordAuditEvent, supabase]
  );

  const value = useMemo<AuthSessionContextValue>(
    () => ({
      hydrated,
      isAuthenticated,
      wasSignedOut,
      organizationId,
      user,
      orgSettings,
      auditTrail,
      signIn,
      signUp,
      signInAsDemo,
      signOut,
      updateProfile,
      updatePassword,
      updateOrgSettings,
      recordAuditEvent,
      refreshWorkspace,
    }),
    [
      hydrated,
      isAuthenticated,
      wasSignedOut,
      organizationId,
      user,
      orgSettings,
      auditTrail,
      signIn,
      signUp,
      signInAsDemo,
      signOut,
      updateProfile,
      updatePassword,
      updateOrgSettings,
      recordAuditEvent,
      refreshWorkspace,
    ]
  );

  return (
    <AuthSessionContext.Provider value={value}>
      {children}
    </AuthSessionContext.Provider>
  );
}

export function useAuthSession() {
  const ctx = useContext(AuthSessionContext);
  if (!ctx) {
    throw new Error("useAuthSession must be used within AuthSessionProvider");
  }
  return ctx;
}

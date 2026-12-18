"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Languages,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { AzeeLogo } from "@/components/layout/AzeeLogo";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useAuthSession } from "@/providers/AuthSessionProvider";

type AuthMode = "signin" | "signup";

export function LoginView() {
  const { locale, setLocale, theme, toggleTheme, t } = useAppPreferences();
  const am = t.authModule;
  const { wasSignedOut, orgSettings, signIn, signUp } = useAuthSession();
  const supabaseReady = isSupabaseConfigured();

  const [mode, setMode] = useState<AuthMode>("signin");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@") || password.trim().length < 6) {
      setErrorMsg(am.invalidCredentials);
      return;
    }

    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);

    try {
      if (mode === "signin") {
        const res = await signIn({ email, password });
        if (res.error) {
          setErrorMsg(res.error);
          return;
        }
        window.location.assign("/dashboard");
      } else {
        const res = await signUp({
          email,
          password,
          firstName,
          lastName,
          companyName,
        });
        if (res.error) {
          setErrorMsg(res.error);
          return;
        }
        if (res.needsEmailConfirmation) {
          setInfoMsg(am.confirmEmailSent);
          setMode("signin");
          return;
        }
        window.location.assign("/dashboard");
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : am.invalidCredentials
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-x-hidden bg-background text-foreground transition-colors duration-200">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1/4 top-0 z-0 h-96 w-96 rounded-full bg-primary/[0.06] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-1/4 z-0 h-80 w-80 rounded-full bg-info/[0.06] blur-3xl"
      />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-8">
        <AzeeLogo />

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label={t.topbar.languageSwitch}
            className="inline-flex h-9 items-center rounded-xl border border-border bg-surface p-0.5 text-[11px] font-semibold"
          >
            <Languages className="ml-1.5 mr-1 hidden h-3.5 w-3.5 text-muted-foreground sm:block" />
            <button
              type="button"
              onClick={() => setLocale("fr")}
              className={cn(
                "rounded-lg px-2 py-1 transition-colors",
                locale === "fr"
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              FR
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={cn(
                "rounded-lg px-2 py-1 transition-colors",
                locale === "en"
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? t.topbar.switchToLight : t.topbar.switchToDark
            }
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground transition-colors hover:bg-surface-raised hover:text-foreground"
          >
            {theme === "dark" ? (
              <Sun className="h-[17px] w-[17px] text-amber-400" />
            ) : (
              <Moon className="h-[17px] w-[17px] text-slate-700" />
            )}
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-8 px-4 py-6 sm:px-8 lg:grid-cols-12 lg:gap-12">
        <section className="hidden space-y-6 lg:col-span-6 lg:block">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary">
            <Building2 className="h-3.5 w-3.5" />
            <span>{orgSettings.companyName}</span>
          </div>

          <div className="space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
              {am.kicker}
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-foreground xl:text-4xl">
              {t.hero.brandLine1}{" "}
              <span className="text-primary">{t.hero.brandLine2}</span>
            </h1>
            <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
              {am.subtitle}
            </p>
          </div>

          <div className="space-y-3 pt-2">
            {[am.feature1, am.feature2, am.feature3].map((feat) => (
              <div
                key={feat}
                className="flex items-center gap-3 rounded-xl border border-border bg-surface/75 px-4 py-3"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                <span className="text-sm font-medium text-foreground">
                  {feat}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-md lg:col-span-6 lg:max-w-none">
          <div className="azee-card p-6 sm:p-8">
            {/* Switch Sign In / Create Account */}
            <div className="mb-5 grid grid-cols-2 rounded-xl border border-border bg-surface-sunken p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setErrorMsg(null);
                }}
                className={cn(
                  "rounded-lg py-2 text-xs font-semibold transition-colors",
                  mode === "signin"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {am.tabSignIn}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setErrorMsg(null);
                  setEmail("");
                  setPassword("");
                }}
                className={cn(
                  "rounded-lg py-2 text-xs font-semibold transition-colors",
                  mode === "signup"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {am.tabSignUp}
              </button>
            </div>

            <div className="mb-5">
              <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {mode === "signin" ? am.title : am.signUpTitle}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Supabase Auth · Postgres RLS · {orgSettings.currency}
              </p>
            </div>

            {!supabaseReady && (
              <div className="mb-4 rounded-xl border border-warning/35 bg-warning/10 px-3.5 py-2.5 text-xs font-medium text-warning">
                {locale === "en"
                  ? "Supabase environment variables are missing in this build (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY). Add them in Vercel and run Redeploy."
                  : "Les variables d'environnement Supabase sont absentes de ce build (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY). Ajoute-les dans Vercel puis lance un Redeploy."}
              </div>
            )}

            {wasSignedOut && !infoMsg && (
              <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-primary/30 bg-primary/10 px-3.5 py-2.5 text-xs font-medium text-primary">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{am.signedOutBanner}</span>
              </div>
            )}

            {infoMsg && (
              <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-primary/30 bg-primary/10 px-3.5 py-2.5 text-xs font-medium text-primary">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{infoMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="mb-4 rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs font-medium text-danger">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "signup" && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-foreground">
                        {am.firstNameLabel}
                      </label>
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-foreground">
                        {am.lastNameLabel}
                      </label>
                      <input
                        type="text"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">
                      {am.companyNameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full rounded-xl border border-border bg-surface-sunken px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                </>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {am.emailLabel}
                </label>
                <div className="flex items-center gap-2.5 rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 focus-within:border-primary">
                  <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={am.emailPlaceholder}
                    className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-foreground">
                    {am.passwordLabel}
                  </label>
                  {mode === "signin" && (
                    <button
                      type="button"
                      onClick={() => setForgotOpen((v) => !v)}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      {am.forgotPassword}
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2.5 rounded-xl border border-border bg-surface-sunken px-3.5 py-2.5 focus-within:border-primary">
                  <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={am.passwordPlaceholder}
                    className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {forgotOpen && mode === "signin" && (
                <div className="rounded-xl border border-info/30 bg-info/10 px-3.5 py-2.5 text-xs text-info">
                  {am.forgotHint}
                </div>
              )}

              {mode === "signin" && (
                <label className="flex cursor-pointer items-center gap-2.5 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-border accent-primary"
                  />
                  <span>{am.rememberMe}</span>
                </label>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                <span>
                  {submitting
                    ? am.submittingBtn
                    : mode === "signin"
                    ? am.submitBtn
                    : am.signUpBtn}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </section>
      </main>

      <footer className="relative z-10 mx-auto w-full max-w-6xl px-4 py-4 text-center text-xs text-muted-foreground sm:px-8">
        AZEE Management · {orgSettings.cityCountry} · OHADA CUMP
      </footer>
    </div>
  );
}

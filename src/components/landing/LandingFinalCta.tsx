"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, LayoutDashboard, Send } from "lucide-react";
import { LandingReveal } from "@/components/landing/LandingReveal";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { useAuthSession } from "@/providers/AuthSessionProvider";

export function LandingFinalCta() {
  const { t } = useAppPreferences();
  const { isAuthenticated } = useAuthSession();
  const cta = t.landing.finalCta;

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes("@")) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    setName("");
    setCompany("");
    setEmail("");
    setMessage("");
    setSubmitted(false);
  };

  return (
    <section
      id="contact"
      className="scroll-mt-20 border-t border-border-subtle bg-surface-sunken/40 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <LandingReveal>
          <div className="azee-card relative overflow-hidden border-primary/25 p-6 sm:p-10 lg:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/[0.08] blur-3xl"
            />

            <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              {/* Final CTA */}
              <div className="lg:col-span-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                  {cta.kicker}
                </p>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
                  {cta.title}
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {cta.subtitle}
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    href={isAuthenticated ? "/dashboard" : "/connexion"}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-opacity hover:opacity-90"
                  >
                    {isAuthenticated ? (
                      <>
                        <LayoutDashboard className="h-4 w-4" />
                        <span>{t.landing.header.goToDashboard}</span>
                      </>
                    ) : (
                      <>
                        <span>{cta.primaryBtn}</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </Link>

                  <Link
                    href="/connexion"
                    className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-border-strong bg-surface-sunken px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-hover-overlay"
                  >
                    {cta.secondaryBtn}
                  </Link>
                </div>
              </div>

              {/* Contact / Demo Form */}
              <div className="lg:col-span-6">
                <div className="rounded-2xl border border-border bg-surface-sunken p-5 sm:p-6">
                  <h3 className="text-base font-bold text-foreground">
                    {cta.contactTitle}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {cta.contactSubtitle}
                  </p>

                  {submitted ? (
                    <div className="mt-5 rounded-xl border border-primary/30 bg-primary/10 p-5 text-center">
                      <CheckCircle2 className="mx-auto h-8 w-8 text-primary" />
                      <p className="mt-2.5 text-sm font-bold text-foreground">
                        {cta.submittedTitle}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                        {cta.submittedText}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                        <Link
                          href="/connexion"
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
                        >
                          <span>{cta.primaryBtn}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={handleReset}
                          className="inline-flex min-h-[38px] items-center rounded-xl border border-border px-4 py-2 text-xs font-medium text-foreground hover:bg-hover-overlay"
                        >
                          {cta.resetBtn}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="contact-name"
                            className="block text-xs font-medium text-muted-foreground"
                          >
                            {cta.nameLabel}
                          </label>
                          <input
                            id="contact-name"
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={cta.namePlaceholder}
                            className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary/60 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="contact-company"
                            className="block text-xs font-medium text-muted-foreground"
                          >
                            {cta.companyLabel}
                          </label>
                          <input
                            id="contact-company"
                            type="text"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            placeholder={cta.companyPlaceholder}
                            className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary/60 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-medium text-muted-foreground"
                        >
                          {cta.emailLabel}
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder={cta.emailPlaceholder}
                          className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary/60 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-message"
                          className="block text-xs font-medium text-muted-foreground"
                        >
                          {cta.messageLabel}
                        </label>
                        <textarea
                          id="contact-message"
                          rows={3}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder={cta.messagePlaceholder}
                          className="mt-1 w-full resize-none rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary/60 focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-primary/35 bg-primary/15 px-4 py-2.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>{cta.submitBtn}</span>
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </LandingReveal>
      </div>
    </section>
  );
}

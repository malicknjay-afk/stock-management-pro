"use client";

import React from "react";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingHero } from "@/components/landing/LandingHero";
import { LandingFeatures } from "@/components/landing/LandingFeatures";
import { LandingShowcase } from "@/components/landing/LandingShowcase";
import { LandingSectors } from "@/components/landing/LandingSectors";
import { LandingPricing } from "@/components/landing/LandingPricing";
import { LandingFaq } from "@/components/landing/LandingFaq";
import { LandingFinalCta } from "@/components/landing/LandingFinalCta";
import { LandingFooter } from "@/components/landing/LandingFooter";

export function LandingView() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground transition-colors duration-200">
      <LandingHeader onHomePage />
      <main>
        <LandingHero />
        <LandingFeatures />
        <LandingShowcase />
        <LandingSectors />
        <LandingPricing />
        <LandingFaq />
        <LandingFinalCta />
      </main>
      <LandingFooter />
    </div>
  );
}

"use client";

import React from "react";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingHero } from "@/components/landing/LandingHero";
import { LandingFeatures } from "@/components/landing/LandingFeatures";
import { LandingShowcase } from "@/components/landing/LandingShowcase";
import { LandingBenefits } from "@/components/landing/LandingBenefits";
import { LandingCta } from "@/components/landing/LandingCta";
import { LandingFooter } from "@/components/landing/LandingFooter";

export function LandingView() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground transition-colors duration-200">
      <LandingHeader onHomePage />
      <main>
        <LandingHero />
        <LandingFeatures />
        <LandingShowcase />
        <LandingBenefits />
        <LandingCta />
      </main>
      <LandingFooter />
    </div>
  );
}

import type { Metadata } from "next";
import { LandingView } from "@/components/landing/LandingView";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://stock-management-pro.vercel.app"
  ),
  title:
    "AZEE Management — Gestion des stocks, entrepôts, commandes & facturation",
  description:
    "AZEE Management centralise la gestion de vos stocks, entrepôts, achats, mouvements logistiques, inventaires, commandes et facturation dans une plateforme SaaS unique.",
  openGraph: {
    title:
      "AZEE Management — Pilotez vos stocks. Maîtrisez vos opérations. Accélérez votre croissance.",
    description:
      "Plateforme SaaS unifiée de gestion multi-entrepôts, stocks, achats, logistique et facturation professionnelle.",
    type: "website",
    locale: "fr_FR",
    alternateLocale: "en_US",
    images: [
      {
        url: "/images/landing/dashboard-dark.png",
        width: 1440,
        height: 920,
        alt: "AZEE Management Dashboard",
      },
    ],
  },
};

export default function HomePage() {
  return <LandingView />;
}

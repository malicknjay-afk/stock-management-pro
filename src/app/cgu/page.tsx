import type { Metadata } from "next";
import { LegalDocumentView } from "@/components/landing/LegalDocumentView";

export const metadata: Metadata = {
  title: "Conditions générales — AZEE Management",
  description:
    "Conditions générales d'utilisation de la plateforme SaaS AZEE Management.",
};

export default function TermsPage() {
  return <LegalDocumentView docType="terms" />;
}

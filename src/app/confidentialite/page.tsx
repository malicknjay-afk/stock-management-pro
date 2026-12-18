import type { Metadata } from "next";
import { LegalDocumentView } from "@/components/landing/LegalDocumentView";

export const metadata: Metadata = {
  title: "Politique de confidentialité — AZEE Management",
  description:
    "Politique de protection et d'isolation des données au sein d'AZEE Management.",
};

export default function PrivacyPage() {
  return <LegalDocumentView docType="privacy" />;
}

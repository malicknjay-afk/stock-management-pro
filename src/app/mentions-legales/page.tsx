import type { Metadata } from "next";
import { LegalDocumentView } from "@/components/landing/LegalDocumentView";

export const metadata: Metadata = {
  title: "Mentions légales — AZEE Management",
  description: "Mentions légales de la plateforme SaaS AZEE Management.",
};

export default function LegalNoticePage() {
  return <LegalDocumentView docType="legalNotice" />;
}

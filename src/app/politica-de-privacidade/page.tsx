import type { Metadata } from "next";
import { InstitutionalView } from "@/components/InstitutionalView";

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description: "Diretrizes de proteção de dados pessoais e LGPD da E-MOTION.",
};

export default function PrivacidadePage() {
  return <InstitutionalView slug="politica-de-privacidade" />;
}

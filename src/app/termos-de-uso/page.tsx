import type { Metadata } from "next";
import { InstitutionalView } from "@/components/InstitutionalView";

export const metadata: Metadata = {
  title: "Termos de Uso",
  description: "Condições gerais de navegação e compra na loja E-MOTION.",
};

export default function TermosPage() {
  return <InstitutionalView slug="termos-de-uso" />;
}

import type { Metadata } from "next";
import { InstitutionalView } from "@/components/InstitutionalView";

export const metadata: Metadata = {
  title: "Política de Entrega",
  description: "Regras de envio por transportadora parceira e restrições para baterias de lítio.",
};

export default function EntregaPage() {
  return <InstitutionalView slug="politica-de-entrega" />;
}

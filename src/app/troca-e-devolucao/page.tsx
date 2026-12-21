import type { Metadata } from "next";
import { InstitutionalView } from "@/components/InstitutionalView";

export const metadata: Metadata = {
  title: "Política de Troca e Devolução",
  description: "Diretrizes de arrependimento, troca e devolução conforme o CDC.",
};

export default function TrocaPage() {
  return <InstitutionalView slug="troca-e-devolucao" />;
}

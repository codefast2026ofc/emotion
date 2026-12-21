import type { Metadata } from "next";
import { InstitutionalView } from "@/components/InstitutionalView";

export const metadata: Metadata = {
  title: "Contato",
  description: "Canais oficiais de atendimento e suporte da E-MOTION.",
};

export default function ContatoPage() {
  return <InstitutionalView slug="contato" showContactDetails />;
}

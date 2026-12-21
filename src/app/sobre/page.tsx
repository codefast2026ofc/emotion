import type { Metadata } from "next";
import { InstitutionalView } from "@/components/InstitutionalView";

export const metadata: Metadata = {
  title: "Sobre a E-MOTION",
  description: "Conheça a proposta comercial da E-MOTION e a empresa responsável pela operação.",
};

export default function SobrePage() {
  return <InstitutionalView slug="sobre" />;
}

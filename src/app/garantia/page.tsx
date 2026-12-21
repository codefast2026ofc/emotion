import type { Metadata } from "next";
import { InstitutionalView } from "@/components/InstitutionalView";

export const metadata: Metadata = {
  title: "Garantia",
  description: "Informações sobre garantia legal e contratual das bicicletas elétricas E-MOTION.",
};

export default function GarantiaPage() {
  return <InstitutionalView slug="garantia" />;
}

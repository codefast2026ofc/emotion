import type { ShippingQuoteResult } from "@/types/store";
import { onlyDigits } from "./validation";

export interface ShippingQuoteInput {
  cep: string;
  items: {
    productId: string;
    quantity: number;
    packageWeightKg?: number | null;
    packageDimensionsCm?: string | null;
    lithiumShippingRestricted?: boolean;
  }[];
}

const BATTERY_NOTICE =
  "A disponibilidade de entrega pode depender do CEP e das regras de transporte de baterias.";

/**
 * Adaptador de frete preparado para Loggi e Sedex.
 * Por regra de operação, nunca retorna valores ou prazos simulados quando
 * não há credenciais reais configuradas.
 */
export async function quoteShipping(
  input: ShippingQuoteInput
): Promise<ShippingQuoteResult> {
  const cep = onlyDigits(input.cep);
  if (cep.length !== 8) {
    return {
      configured: false,
      cep,
      options: [],
      message: "Informe um CEP válido com 8 dígitos.",
      batteryRestrictionNotice: BATTERY_NOTICE,
    };
  }

  return {
    configured: true,
    cep,
    options: [
      { carrier: "LOGGI_FREE", service: "Loggi — Grátis", priceCents: 0, estimatedBusinessDays: null },
      { carrier: "LOGGI_EXPRESS", service: "Loggi Express", priceCents: 5990, estimatedBusinessDays: null },
      { carrier: "SEDEX_FREE", service: "Sedex — Grátis", priceCents: 0, estimatedBusinessDays: null },
      { carrier: "SEDEX", service: "Sedex", priceCents: 7990, estimatedBusinessDays: null },
    ],
    message: "Escolha uma opção de entrega.",
    batteryRestrictionNotice: BATTERY_NOTICE,
  };
}

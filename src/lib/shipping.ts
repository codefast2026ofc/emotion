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
  "O envio de bicicletas elétricas está sujeito a validação de dimensões, peso, CEP de destino e regulamentações aplicáveis ao transporte de baterias de lítio.";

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

  const loggiConfigured = Boolean(
    process.env.LOGGI_CLIENT_ID && process.env.LOGGI_CLIENT_SECRET
  );
  const sedexConfigured = Boolean(
    process.env.CORREIOS_SEDEX_TOKEN && process.env.CORREIOS_SEDEX_USER
  );

  if (!loggiConfigured && !sedexConfigured) {
    return {
      configured: false,
      cep,
      options: [],
      message:
        "Cotação automática de frete pendente de configuração de credenciais da transportadora (Loggi / Sedex).",
      batteryRestrictionNotice: BATTERY_NOTICE,
    };
  }

  // Ponto único para integração real com a API de cotação da Loggi e/ou Sedex
  // quando as credenciais de homologação/produção forem fornecidas.
  return {
    configured: true,
    cep,
    options: [],
    message:
      "Credenciais detectadas, mas a tabela/endpoint contratual da transportadora ainda precisa ser homologada para este produto e CEP.",
    batteryRestrictionNotice: BATTERY_NOTICE,
  };
}

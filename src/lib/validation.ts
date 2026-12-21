import { z } from "zod";

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, "");
}

export function isValidCpf(raw: string): boolean {
  const cpf = onlyDigits(raw);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += Number(cpf[i]) * (10 - i);
  }
  let digit = (sum * 10) % 11;
  if (digit === 10) digit = 0;
  if (digit !== Number(cpf[9])) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += Number(cpf[i]) * (11 - i);
  }
  digit = (sum * 10) % 11;
  if (digit === 10) digit = 0;
  return digit === Number(cpf[10]);
}

export const cepSchema = z
  .string()
  .transform((v) => onlyDigits(v))
  .refine((v) => v.length === 8, { message: "Informe um CEP válido com 8 dígitos." });

export const checkoutSchema = z.object({
  idempotencyKey: z.string().min(12).max(120),
  customer: z.object({
    fullName: z.string().trim().min(5, "Informe seu nome completo.").max(120),
    cpf: z
      .string()
      .transform((v) => onlyDigits(v))
      .refine((v) => isValidCpf(v), { message: "CPF inválido." }),
    email: z.string().trim().email("Informe um e-mail válido.").max(160),
    phone: z
      .string()
      .transform((v) => onlyDigits(v))
      .refine((v) => v.length >= 10 && v.length <= 11, {
        message: "Informe um telefone com DDD.",
      }),
  }),
  shippingAddress: z.object({
    cep: cepSchema,
    street: z.string().trim().min(3, "Informe o endereço.").max(160),
    number: z.string().trim().min(1, "Informe o número.").max(20),
    complement: z.string().trim().max(80).optional(),
    neighborhood: z.string().trim().min(2, "Informe o bairro.").max(100),
    city: z.string().trim().min(2, "Informe a cidade.").max(100),
    state: z
      .string()
      .trim()
      .toUpperCase()
      .refine((v) => /^[A-Z]{2}$/.test(v), { message: "UF inválida (ex: SP)." }),
  }),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1, "Seu carrinho está vazio."),
  couponCode: z.string().trim().max(40).optional().nullable(),
  selectedCarrier: z.string().trim().max(80).optional().nullable(),
  paymentMethod: z.enum(["PIX", "CARD"]).default("PIX"),
  installments: z.number().int().min(1).max(21).optional(),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("E-mail inválido."),
  password: z.string().min(6, "Senha inválida."),
});

export const productUpsertSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Use apenas letras minúsculas, números e hífens."),
  sku: z.string().trim().min(2).max(60),
  name: z.string().trim().min(2).max(160),
  categorySlug: z.string().trim().min(1),
  shortDescription: z.string().trim().max(260).default(""),
  description: z.string().trim().max(5000).default(""),
  priceCents: z.number().int().min(1).nullable().optional(),
  promoPriceCents: z.number().int().min(1).nullable().optional(),
  costCents: z.number().int().min(0).nullable().optional(),
  costSource: z
    .enum(["SUPPLIER_DISCOUNT_ESTIMATE", "MANUAL"])
    .nullable()
    .optional(),
  supplierDiscountPercent: z.number().min(0).max(100).nullable().optional(),
  supplierReferencePriceCents: z.number().int().min(0).nullable().optional(),
  supplierSourceUrl: z.string().trim().max(500).nullable().optional(),
  supplierFulfillment: z.boolean().optional(),
  reviewStatus: z
    .enum(["PENDING_REVIEW", "APPROVED", "REJECTED"])
    .optional(),
  reviewNotes: z.string().trim().max(1000).nullable().optional(),
  installmentsMax: z.number().int().min(1).max(24).nullable().optional(),
  installmentsInterestFree: z.boolean().default(false),
  stockQuantity: z.number().int().min(0).nullable().optional(),
  availability: z
    .enum(["AVAILABLE", "OUT_OF_STOCK", "PENDING_VALIDATION", "DISCONTINUED"])
    .default("PENDING_VALIDATION"),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  dataValidated: z.boolean().default(false),
  manufacturer: z.string().trim().max(120).default("Condor"),
  variants: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(120),
        color: z.string().trim().max(60).nullable().optional(),
        size: z.string().trim().max(60).nullable().optional(),
        sku: z.string().trim().max(60).nullable().optional(),
        imageUrl: z.string().trim().max(500).nullable().optional(),
      })
    )
    .default([]),
  images: z
    .array(
      z.object({
        url: z.string().trim().min(1),
        alt: z.string().trim().max(180).default(""),
        isPrimary: z.boolean().optional(),
      })
    )
    .default([]),
  specs: z
    .object({
      powerWatts: z.number().nonnegative().nullable().optional(),
      battery: z.string().trim().max(160).nullable().optional(),
      declaredRangeKm: z.number().nonnegative().nullable().optional(),
      rangeNote: z.string().trim().max(300).nullable().optional(),
      maxSpeedKmh: z.number().nonnegative().nullable().optional(),
      speedNote: z.string().trim().max(300).nullable().optional(),
      chargingTimeHours: z.string().trim().max(100).nullable().optional(),
      weightKg: z.number().nonnegative().nullable().optional(),
      dimensionsCm: z.string().trim().max(160).nullable().optional(),
      frameMaterial: z.string().trim().max(120).nullable().optional(),
      brakes: z.string().trim().max(120).nullable().optional(),
      tires: z.string().trim().max(120).nullable().optional(),
      maxLoadKg: z.number().nonnegative().nullable().optional(),
      warrantySummary: z.string().trim().max(400).nullable().optional(),
      includedAccessories: z.string().trim().max(500).nullable().optional(),
      lithiumShippingRestricted: z.boolean().optional(),
      packageWeightKg: z.number().nonnegative().nullable().optional(),
      packageDimensionsCm: z.string().trim().max(160).nullable().optional(),
    })
    .default({}),
});

import { NextResponse } from "next/server";
import { z } from "zod";
import { quoteShipping } from "@/lib/shipping";
import { readDb } from "@/lib/store-db";

const quoteSchema = z.object({
  cep: z.string().min(8).max(12),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .default([]),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = quoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Informe um CEP válido com 8 dígitos." },
        { status: 400 }
      );
    }

    const db = await readDb();
    const enriched = parsed.data.items.map((item) => {
      const product = db.products.find((p) => p.id === item.productId);
      return {
        productId: item.productId,
        quantity: item.quantity,
        packageWeightKg: product?.specs.packageWeightKg ?? product?.specs.weightKg ?? null,
        packageDimensionsCm: product?.specs.packageDimensionsCm ?? product?.specs.dimensionsCm ?? null,
        lithiumShippingRestricted: product?.specs.lithiumShippingRestricted ?? true,
      };
    });

    const result = await quoteShipping({
      cep: parsed.data.cep,
      items: enriched,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Não foi possível consultar o frete no momento." },
      { status: 500 }
    );
  }
}

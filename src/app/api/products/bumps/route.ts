import { NextResponse } from "next/server";
import { getPublishedProducts } from "@/lib/store-db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const excludeIds = new Set(
    (searchParams.get("exclude") || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  );

  const products = await getPublishedProducts();
  const available = products.filter(
    (p) =>
      p.availability === "AVAILABLE" &&
      typeof (p.promoPriceCents ?? p.priceCents) === "number" &&
      !excludeIds.has(p.id)
  );

  // Prioriza acessórios se houver; caso contrário, sugere outros modelos disponíveis
  const accessories = available.filter((p) => p.categorySlug === "acessorios");
  const pool = accessories.length > 0 ? accessories : available;

  const bumps = pool.slice(0, 2).map((p) => ({
    productId: p.id,
    slug: p.slug,
    sku: p.sku,
    name: p.name,
    priceCents: (p.promoPriceCents ?? p.priceCents) as number,
    imageUrl: (p.images.find((i) => i.isPrimary) || p.images[0])?.url ?? null,
    maxStock: p.stockQuantity,
    categorySlug: p.categorySlug,
  }));

  return NextResponse.json({ bumps });
}

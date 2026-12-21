import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";
import { getPublishedProducts, readDb } from "@/lib/store-db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const now = new Date();
  const db = await readDb();
  const products = await getPublishedProducts();

  const staticRoutes = [
    "",
    "/catalogo",
    "/faq",
    "/acompanhar-pedido",
    ...db.institutionalPages.map((p) => `/${p.slug}`),
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" || route === "/catalogo" ? ("daily" as const) : ("monthly" as const),
    priority: route === "" ? 1 : route === "/catalogo" ? 0.9 : 0.6,
  }));

  const productRoutes = products.map((product) => ({
    url: `${baseUrl}/produto/${product.slug}`,
    lastModified: new Date(product.updatedAt),
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  return [...staticRoutes, ...productRoutes];
}

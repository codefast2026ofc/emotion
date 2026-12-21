import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getProductBySlug, getPublishedProducts } from "@/lib/store-db";
import {
  availabilityLabel,
  formatBRL,
  formatInstallments,
} from "@/lib/format";
import { buildWhatsAppLink, getSiteUrl } from "@/lib/env";
import { ProductPurchasePanel } from "@/components/ProductPurchasePanel";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produto não encontrado" };

  return {
    title: product.name,
    description:
      product.shortDescription ||
      `Especificações técnicas e condições comerciais de ${product.name}.`,
    openGraph: {
      title: product.name,
      description: product.shortDescription,
      images: product.images[0]?.url ? [product.images[0].url] : [],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const activePrice = product.promoPriceCents ?? product.priceCents;
  const installmentText = formatInstallments(
    activePrice,
    product.installmentsMax,
    product.installmentsInterestFree
  );
  const whatsappHref = buildWhatsAppLink(
    `Olá, tenho interesse no modelo ${product.name} (SKU ${product.sku}). Gostaria de confirmar disponibilidade e frete.`
  );

  const related = (await getPublishedProducts())
    .filter((p) => p.id !== product.id && p.categorySlug === product.categorySlug)
    .slice(0, 3);

  const specRows: { label: string; value: string; note?: string | null }[] = [];
  if (product.specs.powerWatts != null)
    specRows.push({ label: "Potência", value: `${product.specs.powerWatts} W` });
  if (product.specs.battery)
    specRows.push({ label: "Bateria", value: product.specs.battery });
  if (product.specs.declaredRangeKm != null)
    specRows.push({
      label: "Autonomia declarada pelo fabricante",
      value: `Até ${product.specs.declaredRangeKm} km`,
      note:
        product.specs.rangeNote ||
        "Varia conforme peso do condutor, relevo, assistência e condições climáticas.",
    });
  if (product.specs.maxSpeedKmh != null)
    specRows.push({
      label: "Velocidade máxima declarada",
      value: `${product.specs.maxSpeedKmh} km/h`,
      note:
        product.specs.speedNote ||
        "Referência informada pelo fabricante; sujeita à regulamentação de trânsito aplicável.",
    });
  if (product.specs.chargingTimeHours)
    specRows.push({
      label: "Tempo de carregamento",
      value: product.specs.chargingTimeHours,
    });
  if (product.specs.weightKg != null)
    specRows.push({ label: "Peso", value: `${product.specs.weightKg} kg` });
  if (product.specs.dimensionsCm)
    specRows.push({ label: "Dimensões", value: product.specs.dimensionsCm });
  if (product.specs.frameMaterial)
    specRows.push({ label: "Quadro", value: product.specs.frameMaterial });
  if (product.specs.brakes)
    specRows.push({ label: "Freios", value: product.specs.brakes });
  if (product.specs.tires)
    specRows.push({ label: "Pneus", value: product.specs.tires });
  if (product.specs.maxLoadKg != null)
    specRows.push({
      label: "Carga máxima informada",
      value: `${product.specs.maxLoadKg} kg`,
    });
  if (product.specs.includedAccessories)
    specRows.push({
      label: "Acessórios inclusos",
      value: product.specs.includedAccessories,
    });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    brand: { "@type": "Brand", name: product.manufacturer },
    description: product.shortDescription || product.description,
    url: `${getSiteUrl()}/produto/${product.slug}`,
    image: product.images.map((i) => i.url),
    ...(typeof activePrice === "number"
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "BRL",
            price: (activePrice / 100).toFixed(2),
            availability:
              product.availability === "AVAILABLE"
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
          },
        }
      : {}),
  };

  return (
    <div className="bg-white py-10 md:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="container-emotion">
        <nav
          className="text-xs text-[#525866] mb-6 flex items-center gap-2"
          aria-label="Breadcrumb"
        >
          <Link href="/" className="hover:text-[#0a0a0a]">
            Início
          </Link>
          <span>/</span>
          <Link href="/catalogo" className="hover:text-[#0a0a0a]">
            Catálogo
          </Link>
          <span>/</span>
          <span className="text-[#0a0a0a] truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Galeria */}
          <div className="lg:col-span-7">
            <ProductGallery images={product.images} productName={product.name} />
          </div>

          {/* Informações comerciais */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#525866]">
                  {product.manufacturer} · SKU {product.sku}
                </span>
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                    product.availability === "AVAILABLE"
                      ? "bg-[#e8f1ff] text-[#0052cc]"
                      : product.availability === "OUT_OF_STOCK"
                      ? "bg-red-50 text-red-700 border border-red-200"
                      : "bg-[#f2f4f7] text-[#475467]"
                  }`}
                >
                  {availabilityLabel(product.availability)}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0a0a0a] leading-tight">
                {product.name}
              </h1>

              {product.shortDescription && (
                <p className="mt-3 text-sm sm:text-base text-[#525866] leading-relaxed">
                  {product.shortDescription}
                </p>
              )}
            </div>

            <div className="p-5 bg-[#f5f6f8] border border-[#e4e7ec] rounded-lg">
              {product.promoPriceCents && product.priceCents && (
                <p className="text-sm text-[#667085] line-through">
                  {formatBRL(product.priceCents)}
                </p>
              )}
              <p className="text-3xl font-semibold text-[#0a0a0a]">
                {formatBRL(activePrice)}
              </p>
              {installmentText ? (
                <p className="mt-1 text-sm text-[#525866]">
                  ou {installmentText}
                </p>
              ) : (
                <p className="mt-1 text-xs text-[#525866]">
                  Condições de parcelamento serão exibidas após configuração do
                  gateway de pagamento.
                </p>
              )}
            </div>

            <ProductPurchasePanel product={product} whatsappHref={whatsappHref} />

            <div className="pt-5 border-t border-[#e4e7ec] space-y-3 text-sm text-[#525866]">
              <div>
                <h2 className="font-semibold text-[#0a0a0a]">Garantia</h2>
                <p className="mt-1">
                  {product.specs.warrantySummary ||
                    "Termos específicos de garantia do fabricante pendentes de validação para este modelo."}
                </p>
              </div>
              <div>
                <h2 className="font-semibold text-[#0a0a0a]">Entrega</h2>
                <p className="mt-1">
                  Despacho pelo fornecedor parceiro via transportadora
                  homologada. Modalidades e prazos dependem do CEP e das regras
                  para baterias de lítio.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Descrição e Especificações */}
        <div className="mt-14 pt-12 border-t border-[#e4e7ec] grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <h2 className="text-xl font-semibold text-[#0a0a0a] mb-3">
              Sobre o modelo
            </h2>
            <p className="text-sm sm:text-base text-[#525866] leading-relaxed whitespace-pre-line">
              {product.description ||
                "Descrição comercial detalhada pendente de validação cadastral."}
            </p>
          </div>

          <div className="lg:col-span-7">
            <h2 className="text-xl font-semibold text-[#0a0a0a] mb-4">
              Especificações técnicas
            </h2>
            {specRows.length > 0 ? (
              <div className="border border-[#e4e7ec] rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-[#e4e7ec]">
                    {specRows.map((row) => (
                      <tr key={row.label} className="even:bg-[#f9fafb]">
                        <th className="text-left font-medium text-[#525866] py-3.5 px-4 w-5/12 align-top">
                          {row.label}
                        </th>
                        <td className="text-[#0a0a0a] font-medium py-3.5 px-4">
                          <div>{row.value}</div>
                          {row.note && (
                            <p className="text-xs font-normal text-[#525866] mt-1">
                              {row.note}
                            </p>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-[#525866] border border-[#e4e7ec] bg-[#f5f6f8] rounded-lg p-5">
                Especificações técnicas aguardam envio e validação da ficha
                oficial do fabricante.
              </p>
            )}
          </div>
        </div>

        {/* Relacionados */}
        {related.length > 0 && (
          <div className="mt-16 pt-12 border-t border-[#e4e7ec]">
            <h2 className="text-2xl font-semibold text-[#0a0a0a] mb-6">
              Produtos relacionados
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

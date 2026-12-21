import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getCategories, getPublishedProducts } from "@/lib/store-db";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catálogo de Bicicletas Elétricas",
  description:
    "Explore os modelos de bicicletas elétricas da E-MOTION com filtros por categoria, faixa de preço e especificações.",
};

interface CatalogPageProps {
  searchParams: Promise<{
    q?: string;
    categoria?: string;
    ordem?: string;
    precoMin?: string;
    precoMax?: string;
    disponiveis?: string;
    pagina?: string;
  }>;
}

const PAGE_SIZE = 12;

export default async function CatalogoPage({ searchParams }: CatalogPageProps) {
  const params = await searchParams;
  const categories = await getCategories();
  const allProducts = await getPublishedProducts();

  const q = (params.q || "").trim().toLowerCase();
  const categoria = (params.categoria || "").trim();
  const ordem = params.ordem || "relevancia";
  const precoMin = params.precoMin ? Number(params.precoMin) * 100 : null;
  const precoMax = params.precoMax ? Number(params.precoMax) * 100 : null;
  const onlyAvailable = params.disponiveis === "1";
  const currentPage = Math.max(1, Number(params.pagina || "1") || 1);

  let filtered = allProducts.filter((product) => {
    if (categoria && product.categorySlug !== categoria) return false;
    if (onlyAvailable && product.availability !== "AVAILABLE") return false;
    if (q) {
      const hay = `${product.name} ${product.shortDescription} ${product.manufacturer} ${product.sku}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    const price = product.promoPriceCents ?? product.priceCents;
    if (precoMin !== null && !Number.isNaN(precoMin)) {
      if (price === null || price < precoMin) return false;
    }
    if (precoMax !== null && !Number.isNaN(precoMax)) {
      if (price === null || price > precoMax) return false;
    }
    return true;
  });

  if (ordem === "menor-preco") {
    filtered = [...filtered].sort((a, b) => {
      const pa = a.promoPriceCents ?? a.priceCents ?? Number.MAX_SAFE_INTEGER;
      const pb = b.promoPriceCents ?? b.priceCents ?? Number.MAX_SAFE_INTEGER;
      return pa - pb;
    });
  } else if (ordem === "maior-preco") {
    filtered = [...filtered].sort((a, b) => {
      const pa = a.promoPriceCents ?? a.priceCents ?? -1;
      const pb = b.promoPriceCents ?? b.priceCents ?? -1;
      return pb - pa;
    });
  } else {
    filtered = [...filtered].sort(
      (a, b) => Number(b.featured) - Number(a.featured)
    );
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div className="bg-white py-10 md:py-14">
      <div className="container-emotion">
        <div className="border-b border-[#e4e7ec] pb-6 mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-[#0a0a0a]">
            Catálogo
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#525866]">
            {filtered.length === 1
              ? "1 modelo encontrado"
              : `${filtered.length} modelos encontrados`}
          </p>
        </div>

        <form
          method="GET"
          action="/catalogo"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 mb-10 p-4 bg-[#f5f6f8] border border-[#e4e7ec] rounded-lg"
        >
          <input
            type="search"
            name="q"
            defaultValue={params.q || ""}
            placeholder="Buscar modelo ou SKU"
            className="input-field lg:col-span-2"
          />

          <select
            name="categoria"
            defaultValue={categoria}
            className="input-field"
          >
            <option value="">Todas as categorias</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>

          <input
            type="number"
            name="precoMin"
            min="0"
            defaultValue={params.precoMin || ""}
            placeholder="Preço mín. (R$)"
            className="input-field"
          />

          <input
            type="number"
            name="precoMax"
            min="0"
            defaultValue={params.precoMax || ""}
            placeholder="Preço máx. (R$)"
            className="input-field"
          />

          <select name="ordem" defaultValue={ordem} className="input-field">
            <option value="relevancia">Relevância</option>
            <option value="menor-preco">Menor preço</option>
            <option value="maior-preco">Maior preço</option>
          </select>

          <div className="sm:col-span-2 lg:col-span-6 flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-[#0a0a0a]">
              <input
                type="checkbox"
                name="disponiveis"
                value="1"
                defaultChecked={onlyAvailable}
                className="w-4 h-4 accent-[#0066ff]"
              />
              Somente disponíveis para compra
            </label>

            <div className="flex items-center gap-2">
              <Link href="/catalogo" className="btn-secondary py-2 px-4 text-sm">
                Limpar filtros
              </Link>
              <button type="submit" className="btn-dark py-2 px-5 text-sm">
                Aplicar filtros
              </button>
            </div>
          </div>
        </form>

        {paginated.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginated.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => {
                    const qs = new URLSearchParams();
                    if (params.q) qs.set("q", params.q);
                    if (categoria) qs.set("categoria", categoria);
                    if (ordem) qs.set("ordem", ordem);
                    if (params.precoMin) qs.set("precoMin", params.precoMin);
                    if (params.precoMax) qs.set("precoMax", params.precoMax);
                    if (onlyAvailable) qs.set("disponiveis", "1");
                    qs.set("pagina", String(page));

                    return (
                      <Link
                        key={page}
                        href={`/catalogo?${qs.toString()}`}
                        className={`px-3.5 py-2 text-sm font-medium rounded-md border ${
                          page === safePage
                            ? "bg-[#0a0a0a] text-white border-[#0a0a0a]"
                            : "bg-white text-[#0a0a0a] border-[#e4e7ec] hover:border-[#0a0a0a]"
                        }`}
                      >
                        {page}
                      </Link>
                    );
                  }
                )}
              </div>
            )}
          </>
        ) : (
          <div className="border border-[#e4e7ec] bg-[#f5f6f8] rounded-lg p-10 text-center">
            <h2 className="text-lg font-semibold text-[#0a0a0a]">
              {allProducts.length === 0
                ? "Nenhum modelo publicado até o momento"
                : "Nenhum produto corresponde aos filtros selecionados"}
            </h2>
            <p className="mt-2 text-sm text-[#525866] max-w-xl mx-auto leading-relaxed">
              {allProducts.length === 0
                ? "Não exibimos produtos, preços ou estoques fictícios. Os modelos serão publicados assim que o catálogo autorizado for cadastrado e validado no painel administrativo."
                : "Ajuste a busca ou limpe os filtros para visualizar todos os modelos cadastrados."}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              {allProducts.length > 0 ? (
                <Link href="/catalogo" className="btn-dark">
                  Limpar filtros
                </Link>
              ) : (
                <Link href="/contato" className="btn-dark">
                  Falar com o atendimento
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

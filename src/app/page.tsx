import React from "react";
import Link from "next/link";
import { ArrowRight, FileCheck2, ShieldCheck, Truck, Wrench } from "lucide-react";
import {
  getActiveFaq,
  getCategories,
  getFeaturedProducts,
  getHeroBanner,
  readDb,
} from "@/lib/store-db";
import { ProductCard } from "@/components/ProductCard";
import { buildWhatsAppLink } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [banner, featuredProducts, categories, faqAll, db] = await Promise.all([
    getHeroBanner(),
    getFeaturedProducts(),
    getCategories(),
    getActiveFaq(),
    readDb(),
  ]);
  const faq = faqAll.slice(0, 4);
  const whatsappHref = buildWhatsAppLink(
    "Olá, gostaria de consultar modelos e disponibilidade de bicicletas elétricas na E-MOTION."
  );

  return (
    <div>
      {/* 1. Banner Principal — compacto no mobile, editorial no desktop */}
      <section className="relative bg-[#0a0a0a] text-white overflow-hidden">
        <div className="relative min-h-[360px] sm:min-h-[440px] lg:min-h-[560px] flex items-end lg:items-center">
          {banner?.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={banner.imageUrl}
              alt={banner.imageAlt}
              className="absolute inset-0 w-full h-full object-cover object-center lg:object-right opacity-85"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/95 via-[#0a0a0a]/65 to-[#0a0a0a]/30 lg:bg-gradient-to-r lg:from-[#0a0a0a] lg:via-[#0a0a0a]/75 lg:to-transparent" />

          <div className="relative container-emotion py-12 sm:py-16 lg:py-20">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#3b82f6] mb-3">
                Bicicletas elétricas · Brasil
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[52px] font-semibold tracking-tight leading-[1.08] text-white">
                {banner?.title || "Mobilidade elétrica com clareza e procedimento."}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-neutral-300 leading-relaxed max-w-lg">
                {banner?.subtitle ||
                  "Modelos com especificações verificadas, garantia documentada e envio direto para o endereço do cliente."}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={banner?.ctaHref || "/catalogo"}
                  className="btn-primary"
                >
                  {banner?.ctaLabel || "Ver bicicletas"}
                  <ArrowRight size={16} />
                </Link>
                <Link
                  href="/sobre"
                  className="inline-flex items-center justify-center gap-2 border border-white/25 text-white hover:border-white hover:bg-white/10 font-semibold text-[15px] leading-none px-6 py-[14.4px] rounded-md transition-colors"
                >
                  Sobre a E-MOTION
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Produtos em Destaque */}
      <section className="py-16 md:py-20 bg-white border-b border-[#e4e7ec]">
        <div className="container-emotion">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0a0a0a]">
                Produtos em destaque
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#525866]">
                Exibimos exclusivamente modelos com cadastro técnico e condições
                comerciais validadas.
              </p>
            </div>
            <Link
              href="/catalogo"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0066ff] hover:text-[#0052cc] shrink-0"
            >
              Ver catálogo completo
              <ArrowRight size={15} />
            </Link>
          </div>

          {featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="border border-[#e4e7ec] bg-[#f5f6f8] rounded-lg p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="max-w-2xl">
                <h3 className="text-lg font-semibold text-[#0a0a0a]">
                  Catálogo em preparação para publicação
                </h3>
                <p className="mt-2 text-sm text-[#525866] leading-relaxed">
                  A estrutura da loja está pronta. Os modelos, fotografias
                  oficiais, preços, disponibilidade e especificações da linha
                  parceira serão publicados assim que os dados forem validados no
                  painel administrativo — sem valores ou estoques fictícios.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link href="/catalogo" className="btn-dark">
                  Acessar catálogo
                </Link>
                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                  >
                    Atendimento
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. Categorias */}
      <section className="py-16 md:py-20 bg-[#f5f6f8] border-b border-[#e4e7ec]">
        <div className="container-emotion">
          <div className="mb-10">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0a0a0a]">
              Categorias
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#525866]">
              Estrutura preparada para bicicletas elétricas e futuras linhas de
              mobilidade elétrica.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/catalogo?categoria=${category.slug}`}
                className="group bg-white border border-[#e4e7ec] rounded-lg p-6 hover:border-[#0a0a0a] transition-colors flex flex-col justify-between min-h-[168px]"
              >
                <div>
                  <h3 className="text-lg font-semibold text-[#0a0a0a] group-hover:text-[#0066ff] transition-colors">
                    {category.name}
                  </h3>
                  <p className="mt-2 text-sm text-[#525866] leading-relaxed">
                    {category.description}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#0a0a0a]">
                  Explorar
                  <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Benefícios reais da operação */}
      <section className="py-16 md:py-20 bg-white border-b border-[#e4e7ec]">
        <div className="container-emotion">
          <div className="mb-10 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0a0a0a]">
              Como conduzimos cada venda
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#525866]">
              Critérios práticos de informação, segurança e logística.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="border-t-2 border-[#0a0a0a] pt-5">
              <FileCheck2 size={20} className="text-[#0066ff] mb-3" />
              <h3 className="text-base font-semibold text-[#0a0a0a]">
                Fichas técnicas conferidas
              </h3>
              <p className="mt-2 text-sm text-[#525866] leading-relaxed">
                Potência, bateria, autonomia e velocidade informadas conforme
                documentação do fabricante, com as ressalvas aplicáveis.
              </p>
            </div>

            <div className="border-t-2 border-[#0a0a0a] pt-5">
              <Truck size={20} className="text-[#0066ff] mb-3" />
              <h3 className="text-base font-semibold text-[#0a0a0a]">
                Envio direto por transportadora
              </h3>
              <p className="mt-2 text-sm text-[#525866] leading-relaxed">
                Expedição a partir do fornecedor parceiro, respeitando regras de
                dimensões, peso e transporte de baterias de lítio.
              </p>
            </div>

            <div className="border-t-2 border-[#0a0a0a] pt-5">
              <ShieldCheck size={20} className="text-[#0066ff] mb-3" />
              <h3 className="text-base font-semibold text-[#0a0a0a]">
                Checkout protegido
              </h3>
              <p className="mt-2 text-sm text-[#525866] leading-relaxed">
                Valores recalculados no servidor e pagamentos delegados a
                gateway externo, sem retenção de dados de cartão.
              </p>
            </div>

            <div className="border-t-2 border-[#0a0a0a] pt-5">
              <Wrench size={20} className="text-[#0066ff] mb-3" />
              <h3 className="text-base font-semibold text-[#0a0a0a]">
                Garantia documentada
              </h3>
              <p className="mt-2 text-sm text-[#525866] leading-relaxed">
                Condições de garantia legal e do fabricante descritas de forma
                objetiva em cada produto e na política da loja.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Proposta da E-MOTION */}
      <section className="py-16 md:py-20 bg-[#0a0a0a] text-white">
        <div className="container-emotion grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#3b82f6] mb-3">
              A marca
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight leading-tight">
              Compra técnica, sem ruído comercial.
            </h2>
            <p className="mt-4 text-base text-neutral-300 leading-relaxed max-w-2xl">
              Operada pela {db.company.legalName}, a E-MOTION nasce para atender
              quem procura uma bicicleta elétrica no Brasil com informações
              reais de desempenho, prazo logístico verificável e suporte direto
              antes e depois do pedido.
            </p>
          </div>
          <div className="lg:col-span-5 lg:text-right">
            <Link
              href="/sobre"
              className="inline-flex items-center gap-2 bg-white text-[#0a0a0a] hover:bg-neutral-200 font-semibold text-sm px-6 py-3.5 rounded-md transition-colors"
            >
              Conhecer a empresa
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Dúvidas Frequentes */}
      <section className="py-16 md:py-20 bg-white">
        <div className="container-emotion">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0a0a0a]">
                Dúvidas frequentes
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#525866]">
                Respostas diretas sobre entrega, especificações, garantia e
                pagamento.
              </p>
            </div>
            <Link
              href="/faq"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0066ff] hover:text-[#0052cc] shrink-0"
            >
              Ver todas as perguntas
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="divide-y divide-[#e4e7ec] border-y border-[#e4e7ec]">
            {faq.map((item) => (
              <details key={item.id} className="group py-5">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-base text-[#0a0a0a]">
                  <span>{item.question}</span>
                  <span className="text-[#0066ff] text-xl leading-none shrink-0 group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm text-[#525866] leading-relaxed max-w-3xl">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

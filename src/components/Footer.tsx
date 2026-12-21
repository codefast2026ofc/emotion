import React from "react";
import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import type { CompanyInfo } from "@/types/store";

interface FooterProps {
  logoLightSrc: string | null;
  company: CompanyInfo;
  whatsappHref: string | null;
}

export function Footer({ logoLightSrc, company, whatsappHref }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0a0a0a] text-neutral-300 border-t border-white/10 mt-auto">
      <div className="container-emotion py-14 md:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <BrandLogo variant="on-dark" officialSrc={logoLightSrc} />
            <p className="text-sm text-neutral-400 leading-relaxed">
              Bicicletas elétricas e soluções de mobilidade com informações
              técnicas verificadas e operação para todo o Brasil.
            </p>
            <p className="text-xs text-neutral-500 leading-relaxed">
              {company.legalName}
              {company.cnpj ? ` · CNPJ ${company.cnpj}` : " · CNPJ pendente de validação"}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Loja
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/catalogo" className="hover:text-white transition-colors">
                  Catálogo completo
                </Link>
              </li>
              <li>
                <Link
                  href="/catalogo?categoria=urbanas"
                  className="hover:text-white transition-colors"
                >
                  Urbanas
                </Link>
              </li>
              <li>
                <Link
                  href="/catalogo?categoria=dobraveis"
                  className="hover:text-white transition-colors"
                >
                  Dobráveis
                </Link>
              </li>
              <li>
                <Link
                  href="/acompanhar-pedido"
                  className="hover:text-white transition-colors"
                >
                  Acompanhar pedido
                </Link>
              </li>
              <li>
                <Link href="/carrinho" className="hover:text-white transition-colors">
                  Carrinho
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Institucional e Políticas
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/sobre" className="hover:text-white transition-colors">
                  Sobre a E-MOTION
                </Link>
              </li>
              <li>
                <Link href="/contato" className="hover:text-white transition-colors">
                  Contato
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white transition-colors">
                  Perguntas frequentes
                </Link>
              </li>
              <li>
                <Link
                  href="/politica-de-entrega"
                  className="hover:text-white transition-colors"
                >
                  Política de entrega
                </Link>
              </li>
              <li>
                <Link
                  href="/troca-e-devolucao"
                  className="hover:text-white transition-colors"
                >
                  Troca e devolução
                </Link>
              </li>
              <li>
                <Link href="/garantia" className="hover:text-white transition-colors">
                  Garantia
                </Link>
              </li>
              <li>
                <Link
                  href="/politica-de-privacidade"
                  className="hover:text-white transition-colors"
                >
                  Política de privacidade
                </Link>
              </li>
              <li>
                <Link
                  href="/termos-de-uso"
                  className="hover:text-white transition-colors"
                >
                  Termos de uso
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Atendimento
            </h3>
            <div className="space-y-2.5 text-sm text-neutral-400">
              {company.email ? (
                <p>E-mail: {company.email}</p>
              ) : (
                <p>E-mail comercial: pendente de configuração</p>
              )}
              {company.phone ? (
                <p>Telefone: {company.phone}</p>
              ) : (
                <p>Telefone: pendente de configuração</p>
              )}
              {company.businessHours ? (
                <p>{company.businessHours}</p>
              ) : (
                <p>Horário de atendimento: pendente de definição</p>
              )}
              {whatsappHref && (
                <div className="pt-2">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-sm font-medium text-[#3b82f6] hover:text-white transition-colors"
                  >
                    Falar pelo WhatsApp
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-500">
          <p>
            © 1997-{year} {company.legalName}. Todos os direitos reservados.
          </p>
          <p>
            Pagamento exclusivo via Pix e parcelamento em até 21x nos cartões
            (processado via WhatsApp, com link exclusivo Mercado Pago).
          </p>
        </div>
      </div>
    </footer>
  );
}

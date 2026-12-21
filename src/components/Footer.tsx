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
  const instagramHref: string | null = null;
  const reclameAquiHref = "https://www.reclameaqui.com.br/empresa/inow-bicicletas-eletricas/";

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
              {company.cnpj ? ` · CNPJ ${company.cnpj}` : ""}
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
              {company.email && <p>E-mail: {company.email}</p>}
              {company.phone && <p>Telefone: {company.phone}</p>}
              {company.address && <p>{company.address}</p>}
              {company.businessHours && <p>{company.businessHours}</p>}
              <div className="pt-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Redes e reputação
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <SocialIconLink href={whatsappHref} label="WhatsApp" className="hover:bg-[#25D366]/15 hover:text-[#55df86]">
                    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" className="h-5 w-5">
                      <path d="M16.02 3C8.85 3 3.02 8.82 3.02 15.98c0 2.3.61 4.55 1.77 6.53L3 29l6.66-1.75a13 13 0 0 0 6.35 1.65h.01c7.16 0 12.99-5.83 12.99-12.99A12.9 12.9 0 0 0 25.2 6.7 12.9 12.9 0 0 0 16.02 3Zm0 23.7h-.01a10.8 10.8 0 0 1-5.5-1.5l-.4-.24-3.95 1.04 1.06-3.85-.26-.4a10.8 10.8 0 1 1 9.06 4.95Zm5.94-8.1c-.33-.16-1.95-.96-2.25-1.07-.3-.11-.52-.16-.74.16-.22.33-.85 1.07-1.04 1.3-.19.21-.38.24-.71.08-.33-.16-1.39-.51-2.65-1.63-.98-.87-1.64-1.94-1.83-2.27-.19-.33-.02-.5.14-.66.15-.14.33-.38.49-.57.16-.19.22-.33.33-.55.11-.22.05-.41-.03-.57-.08-.16-.74-1.78-1.02-2.44-.27-.64-.54-.55-.74-.56h-.63c-.22 0-.57.08-.87.41-.3.33-1.14 1.12-1.14 2.74s1.17 3.18 1.33 3.4c.16.22 2.3 3.52 5.57 4.94.78.34 1.39.54 1.87.69.79.25 1.5.21 2.06.13.63-.09 1.95-.8 2.22-1.57.27-.77.27-1.43.19-1.57-.08-.14-.3-.22-.63-.38Z" />
                    </svg>
                  </SocialIconLink>
                  <SocialIconLink href={instagramHref} label="Instagram" className="hover:bg-white/10 hover:text-white">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" className="h-5 w-5">
                      <rect x="3" y="3" width="18" height="18" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.7" r="1" fill="currentColor" stroke="none" />
                    </svg>
                  </SocialIconLink>
                  <a
                    href={reclameAquiHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Acessar perfil da E-MOTION no Reclame Aqui"
                    title="Reclame Aqui"
                    className="inline-flex h-10 w-[58px] shrink-0 items-center justify-center rounded-full border border-white/15 bg-white p-1.5 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066ff] sm:w-[62px]"
                  >
                    <img
                      src="/images/reclame-aqui-logo.png"
                      alt="Reclame Aqui"
                      width={695}
                      height={286}
                      className="h-auto w-full max-w-full object-contain"
                      loading="lazy"
                    />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-500">
          <p>
            © {year} {company.legalName}. Todos os direitos reservados.
          </p>
          <p>
            Pix disponível no checkout. Para pagar com cartão, solicite um link
            seguro à equipe pelo WhatsApp.
          </p>
        </div>
      </div>
    </footer>
  );
}

function SocialIconLink({
  href,
  label,
  className,
  children,
}: {
  href: string | null;
  label: string;
  className: string;
  children: React.ReactNode;
}) {
  const classes = `inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-neutral-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066ff] ${className}`;
  if (!href) {
    return (
      <span className={`${classes} cursor-default opacity-60`} aria-label={`${label} — link em breve`} title={`${label} — link em breve`}>
        {children}
      </span>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={classes} aria-label={label} title={label}>
      {children}
    </a>
  );
}

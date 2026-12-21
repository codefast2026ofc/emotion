import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getInstitutionalPage, readDb } from "@/lib/store-db";
import { buildWhatsAppLink } from "@/lib/env";

interface InstitutionalViewProps {
  slug: string;
  showContactDetails?: boolean;
}

export async function InstitutionalView({
  slug,
  showContactDetails = false,
}: InstitutionalViewProps) {
  const page = await getInstitutionalPage(slug);
  if (!page) notFound();

  const db = await readDb();
  const whatsappHref = buildWhatsAppLink(
    "Olá, preciso de atendimento comercial da E-MOTION."
  );

  return (
    <div className="bg-white py-12 md:py-16">
      <div className="container-emotion max-w-3xl">
        <nav
          className="text-xs text-[#525866] mb-6 flex items-center gap-2"
          aria-label="Breadcrumb"
        >
          <Link href="/" className="hover:text-[#0a0a0a]">
            Início
          </Link>
          <span>/</span>
          <span className="text-[#0a0a0a]">{page.title}</span>
        </nav>

        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#0a0a0a]">
          {page.title}
        </h1>
        <p className="mt-3 text-base text-[#525866]">{page.metaDescription}</p>

        <div className="mt-10 space-y-8">
          {page.sections.map((section) => (
            <section
              key={section.heading}
              className="border-t border-[#e4e7ec] pt-6"
            >
              <h2 className="text-xl font-semibold text-[#0a0a0a]">
                {section.heading}
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[#344054] leading-relaxed">
                {section.body}
              </p>
            </section>
          ))}

          {showContactDetails && (
            <section className="border border-[#e4e7ec] bg-[#f5f6f8] rounded-lg p-6 space-y-3 text-sm">
              <h2 className="text-base font-semibold text-[#0a0a0a]">
                Dados oficiais de contato
              </h2>
              <p className="text-[#344054]">
                <strong>Razão social:</strong> {db.company.legalName}
              </p>
              <p className="text-[#344054]">
                <strong>CNPJ:</strong>{" "}
                {db.company.cnpj || "Pendente de validação"}
              </p>
              <p className="text-[#344054]">
                <strong>E-mail:</strong>{" "}
                {db.company.email || "Pendente de configuração"}
              </p>
              <p className="text-[#344054]">
                <strong>Telefone:</strong>{" "}
                {db.company.phone || "Pendente de configuração"}
              </p>
              <p className="text-[#344054]">
                <strong>Horário:</strong>{" "}
                {db.company.businessHours || "Pendente de definição"}
              </p>
              {whatsappHref && (
                <div className="pt-2">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary text-sm"
                  >
                    Abrir WhatsApp comercial
                  </a>
                </div>
              )}
            </section>
          )}

          {page.pendingValidationNote && (
            <div className="p-4 rounded-md bg-[#f5f6f8] border border-[#e4e7ec] text-xs text-[#525866] leading-relaxed">
              <strong className="text-[#0a0a0a]">Nota de validação: </strong>
              {page.pendingValidationNote}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

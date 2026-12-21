import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getActiveFaq } from "@/lib/store-db";

export const metadata: Metadata = {
  title: "Perguntas Frequentes",
  description: "Dúvidas comuns sobre entrega, pagamento, garantia e especificações técnicas.",
};

export default async function FaqPage() {
  const faq = await getActiveFaq();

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
          <span className="text-[#0a0a0a]">Perguntas frequentes</span>
        </nav>

        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#0a0a0a]">
          Perguntas frequentes
        </h1>
        <p className="mt-3 text-base text-[#525866]">
          Respostas objetivas sobre o funcionamento da loja e das entregas.
        </p>

        <div className="mt-10 divide-y divide-[#e4e7ec] border-y border-[#e4e7ec]">
          {faq.map((item) => (
            <details key={item.id} className="group py-5">
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-base text-[#0a0a0a]">
                <span>{item.question}</span>
                <span className="text-[#0066ff] text-xl leading-none shrink-0 group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm sm:text-base text-[#525866] leading-relaxed">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}

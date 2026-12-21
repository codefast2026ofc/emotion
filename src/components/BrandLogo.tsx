import React from "react";

interface BrandLogoProps {
  variant: "on-dark" | "on-light";
  officialSrc: string | null;
  heightClass?: string;
}

/**
 * Renderiza exclusivamente o SVG oficial da marca quando anexado em public/brand/.
 * Não substitui a identidade visual por ícones genéricos ou símbolos fictícios.
 */
export function BrandLogo({
  variant,
  officialSrc,
  heightClass = "h-8 md:h-9",
}: BrandLogoProps) {
  if (officialSrc) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={officialSrc}
        alt="E-MOTION"
        className={`${heightClass} w-auto max-w-[190px] object-contain shrink-0`}
      />
    );
  }

  return (
    <span
      className={`inline-flex items-baseline gap-2 font-semibold tracking-[0.14em] text-base md:text-lg ${
        variant === "on-dark" ? "text-white" : "text-[#0a0a0a]"
      }`}
      aria-label="E-MOTION"
    >
      E-MOTION
    </span>
  );
}

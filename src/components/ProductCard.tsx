import React from "react";
import Link from "next/link";
import type { PublicProduct } from "@/types/store";
import {
  availabilityLabel,
  formatBRL,
  formatInstallments,
} from "@/lib/format";

interface ProductCardProps {
  product: PublicProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const primaryImage =
    product.images.find((i) => i.isPrimary) || product.images[0] || null;
  const activePrice = product.promoPriceCents ?? product.priceCents;
  const installmentText = formatInstallments(
    activePrice,
    product.installmentsMax,
    product.installmentsInterestFree
  );

  return (
    <Link
      href={`/produto/${product.slug}`}
      className="group flex flex-col bg-white border border-[#e4e7ec] rounded-lg overflow-hidden hover:border-[#0a0a0a] transition-colors"
    >
      <div className="relative aspect-[4/3] bg-[#f5f6f8] flex items-center justify-center overflow-hidden">
        {primaryImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={primaryImage.url}
            alt={primaryImage.alt || product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
          />
        ) : (
          <span className="text-xs font-medium text-[#525866] px-4 text-center">
            Foto oficial pendente
          </span>
        )}
      </div>

      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#525866]">
            {product.manufacturer}
          </span>
          <span
            className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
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

        <h3 className="text-base font-semibold text-[#0a0a0a] leading-snug line-clamp-2">
          {product.name}
        </h3>

        {product.shortDescription && (
          <p className="mt-1.5 text-sm text-[#525866] line-clamp-2">
            {product.shortDescription}
          </p>
        )}

        <div className="mt-auto pt-4 border-t border-[#f0f2f5] mt-4">
          {product.promoPriceCents && product.priceCents && (
            <p className="text-xs text-[#667085] line-through">
              {formatBRL(product.priceCents)}
            </p>
          )}
          <p className="text-lg font-semibold text-[#0a0a0a]">
            {formatBRL(activePrice)}
          </p>
          {installmentText && (
            <p className="text-xs text-[#525866] mt-0.5">{installmentText}</p>
          )}
        </div>
      </div>
    </Link>
  );
}

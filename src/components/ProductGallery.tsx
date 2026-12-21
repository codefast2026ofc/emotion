"use client";

import React, { useState } from "react";
import type { ProductImage } from "@/types/store";

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[activeIndex] || images[0] || null;

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="aspect-[4/3] bg-[#f5f6f8] border border-[#e4e7ec] rounded-lg overflow-hidden flex items-center justify-center">
        {activeImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={activeImage.url}
            alt={activeImage.alt || productName}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-sm text-[#525866]">
            Fotografia oficial pendente de envio
          </span>
        )}
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5 sm:gap-3">
          {images.map((img, idx) => (
            <button
              key={`${img.url}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`aspect-[4/3] bg-[#f5f6f8] rounded-md overflow-hidden border-2 transition-colors ${
                idx === activeIndex
                  ? "border-[#0066ff]"
                  : "border-[#e4e7ec] hover:border-[#0a0a0a]"
              }`}
              aria-label={`Ver imagem ${idx + 1} de ${productName}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={img.alt || `${productName} — imagem ${idx + 1}`}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

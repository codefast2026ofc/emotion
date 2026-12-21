"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag, Truck, MessageCircle } from "lucide-react";
import type { PublicProduct, ShippingQuoteResult } from "@/types/store";
import { useCart } from "./CartProvider";
import { formatBRL, formatCep } from "@/lib/format";

interface ProductPurchasePanelProps {
  product: PublicProduct;
  whatsappHref: string | null;
}

export function ProductPurchasePanel({
  product,
  whatsappHref,
}: ProductPurchasePanelProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const [selectedVariant, setSelectedVariant] = useState<string>(
    product.variants?.[0]?.label || ""
  );
  const [cep, setCep] = useState("");
  const [shippingResult, setShippingResult] =
    useState<ShippingQuoteResult | null>(null);
  const [loadingCep, setLoadingCep] = useState(false);
  const [cepError, setCepError] = useState<string | null>(null);
  const [notifyContact, setNotifyContact] = useState("");
  const [notifySent, setNotifySent] = useState(false);

  const isOutOfStock = product.availability === "OUT_OF_STOCK";

  const activePrice = product.promoPriceCents ?? product.priceCents;
  const canBuy =
    product.availability === "AVAILABLE" &&
    typeof activePrice === "number" &&
    activePrice > 0;
  const primaryImage =
    product.images.find((i) => i.isPrimary) || product.images[0] || null;

  const handleBuy = () => {
    if (!canBuy || typeof activePrice !== "number") return;
    addItem({
      productId: product.id,
      slug: product.slug,
      sku: product.sku,
      name: selectedVariant
        ? `${product.name} (${selectedVariant})`
        : product.name,
      priceCents: activePrice,
      imageUrl: primaryImage?.url ?? null,
      maxStock: product.stockQuantity,
    });
    router.push("/carrinho");
  };

  const handleQuoteShipping = async (e: React.FormEvent) => {
    e.preventDefault();
    setCepError(null);
    setShippingResult(null);

    const digits = cep.replace(/\D/g, "");
    if (digits.length !== 8) {
      setCepError("Informe um CEP válido com 8 dígitos.");
      return;
    }

    setLoadingCep(true);
    try {
      const res = await fetch("/api/shipping/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cep: digits,
          items: [{ productId: product.id, quantity: 1 }],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCepError(data.error || "Não foi possível consultar o frete.");
      } else {
        setShippingResult(data as ShippingQuoteResult);
      }
    } catch {
      setCepError("Erro de conexão ao consultar o frete.");
    } finally {
      setLoadingCep(false);
    }
  };

  return (
    <div className="space-y-5">
      {product.variants && product.variants.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#525866] mb-2">
            Cor / Variação
          </p>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v, idx) => (
              <button
                key={`${v.label}-${idx}`}
                type="button"
                onClick={() => setSelectedVariant(v.label)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                  selectedVariant === v.label
                    ? "bg-[#0a0a0a] text-white border-[#0a0a0a]"
                    : "bg-white text-[#0a0a0a] border-[#d0d5dd] hover:border-[#0a0a0a]"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {isOutOfStock ? (
          <div className="p-4 rounded-lg bg-red-50 border border-red-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-red-700">
                Produto esgotado
              </span>
            </div>
            {notifySent ? (
              <p className="text-xs text-emerald-800 font-medium">
                Solicitação registrada. Avisaremos assim que este modelo voltar
                ao estoque.
              </p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!notifyContact.trim()) return;
                  setNotifySent(true);
                }}
                className="space-y-2"
              >
                <p className="text-xs font-medium text-[#0a0a0a]">
                  Avise-me quando estiver disponível
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    required
                    type="text"
                    value={notifyContact}
                    onChange={(e) => setNotifyContact(e.target.value)}
                    placeholder="Seu e-mail ou WhatsApp"
                    className="input-field py-2 text-xs bg-white"
                  />
                  <button
                    type="submit"
                    className="btn-dark py-2 px-4 text-xs shrink-0"
                  >
                    Avise-me
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={handleBuy}
            disabled={!canBuy}
            className="btn-primary w-full py-4 text-base"
          >
            <ShoppingBag size={18} />
            {canBuy ? "Comprar agora" : "Indisponível para compra online"}
          </button>
        )}

        {whatsappHref ? (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary w-full py-3.5 text-sm"
          >
            <MessageCircle size={17} />
            Atendimento pelo WhatsApp
          </a>
        ) : (
          <div className="text-xs text-[#525866] bg-[#f5f6f8] border border-[#e4e7ec] rounded-md px-3.5 py-2.5">
            Atendimento pelo WhatsApp pendente de configuração do número oficial.
          </div>
        )}
      </div>

      <div className="pt-5 border-t border-[#e4e7ec]">
        <label
          htmlFor="cep-input"
          className="flex items-center gap-2 text-sm font-semibold text-[#0a0a0a] mb-2"
        >
          <Truck size={16} className="text-[#0066ff]" />
          Calcular frete e prazo
        </label>
        <form onSubmit={handleQuoteShipping} className="flex gap-2">
          <input
            id="cep-input"
            type="text"
            inputMode="numeric"
            value={cep}
            onChange={(e) => setCep(formatCep(e.target.value))}
            placeholder="00000-000"
            className="input-field"
          />
          <button
            type="submit"
            disabled={loadingCep}
            className="btn-dark px-5 py-2.5 text-sm"
          >
            {loadingCep ? "Consultando..." : "Consultar"}
          </button>
        </form>

        {cepError && (
          <p className="mt-2 text-xs text-red-700">{cepError}</p>
        )}

        {shippingResult && (
          <div className="mt-3 p-3.5 rounded-md bg-[#f5f6f8] border border-[#e4e7ec] text-xs text-[#344054] space-y-2">
            {shippingResult.options.length > 0 ? (
              <ul className="space-y-2">
                {shippingResult.options.map((opt) => (
                  <li
                    key={`${opt.carrier}-${opt.service}`}
                    className="flex items-center justify-between gap-2"
                  >
                    <span>
                      <strong>{opt.carrier}</strong> — {opt.service} (
                      {opt.estimatedBusinessDays
                        ? `${opt.estimatedBusinessDays} dias úteis`
                        : "prazo a confirmar"})
                    </span>
                    <span className="font-semibold text-[#0a0a0a]">
                      {formatBRL(opt.priceCents)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="font-medium text-[#0a0a0a]">
                {shippingResult.message}
              </p>
            )}
            <p className="text-[#525866]">
              {shippingResult.batteryRestrictionNotice}
            </p>
          </div>
        )}
      </div>

      {canBuy && typeof activePrice === "number" && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#e4e7ec] px-4 py-3 flex items-center justify-between gap-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
          <div className="min-w-0">
            <p className="text-[11px] text-[#525866] truncate">
              {product.name}
            </p>
            <p className="text-base font-semibold text-[#0a0a0a]">
              {formatBRL(activePrice)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleBuy}
            className="btn-primary py-3 px-5 text-sm shrink-0"
          >
            <ShoppingBag size={16} />
            Comprar
          </button>
        </div>
      )}
    </div>
  );
}

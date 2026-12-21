"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Minus, Plus, Trash2, ArrowRight, Truck } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { formatBRL, formatCep } from "@/lib/format";
import type { ShippingQuoteResult } from "@/types/store";

export default function CarrinhoPage() {
  const { items, subtotalCents, hydrated, updateQuantity, removeItem } =
    useCart();
  const [cep, setCep] = useState("");
  const [shipping, setShipping] = useState<ShippingQuoteResult | null>(null);
  const [selectedCarrier, setSelectedCarrier] = useState<string | null>(null);
  const [loadingCep, setLoadingCep] = useState(false);
  const [cepError, setCepError] = useState<string | null>(null);

  const selectedOption = shipping?.options.find((option) => option.carrier === selectedCarrier) ?? shipping?.options[0];
  const selectedShippingCents = selectedOption?.priceCents ?? null;
  const totalCents = subtotalCents + (selectedShippingCents ?? 0);

  const handleQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    setCepError(null);
    setShipping(null);
    setSelectedCarrier(null);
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
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCepError(data.error || "Não foi possível consultar o frete.");
      } else {
        setShipping(data as ShippingQuoteResult);
        setSelectedCarrier(data.options?.[0]?.carrier ?? null);
      }
    } catch {
      setCepError("Erro de conexão ao consultar o frete.");
    } finally {
      setLoadingCep(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="container-emotion py-16 text-sm text-[#525866]">
        Carregando carrinho...
      </div>
    );
  }

  return (
    <div className="bg-white py-10 md:py-14">
      <div className="container-emotion">
        <h1 className="text-3xl font-semibold tracking-tight text-[#0a0a0a] mb-8">
          Carrinho
        </h1>

        {items.length === 0 ? (
          <div className="border border-[#e4e7ec] bg-[#f5f6f8] rounded-lg p-10 text-center">
            <p className="text-lg font-semibold text-[#0a0a0a]">
              Seu carrinho está vazio
            </p>
            <p className="mt-2 text-sm text-[#525866]">
              Explore o catálogo para adicionar uma bicicleta elétrica ao seu
              pedido.
            </p>
            <div className="mt-6">
              <Link href="/catalogo" className="btn-primary">
                Ir para o catálogo
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-4">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex flex-col sm:flex-row gap-4 p-4 border border-[#e4e7ec] rounded-lg"
                >
                  <div className="w-full sm:w-32 h-24 bg-[#f5f6f8] rounded-md overflow-hidden shrink-0 flex items-center justify-center">
                    {item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs text-[#525866]">Sem foto</span>
                    )}
                  </div>

                  <div className="flex-1 flex flex-col justify-between gap-2">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link
                          href={`/produto/${item.slug}`}
                          className="font-semibold text-[#0a0a0a] hover:text-[#0066ff]"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-[#525866] mt-0.5">
                          SKU {item.sku}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="text-[#525866] hover:text-red-700 p-1"
                        aria-label={`Remover ${item.name}`}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-2">
                      <div className="inline-flex items-center border border-[#d0d5dd] rounded-md">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity - 1)
                          }
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#f5f6f8]"
                          aria-label="Diminuir quantidade"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-9 text-center text-sm font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity + 1)
                          }
                          disabled={
                            typeof item.maxStock === "number" &&
                            item.quantity >= item.maxStock
                          }
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#f5f6f8] disabled:opacity-40"
                          aria-label="Aumentar quantidade"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <p className="font-semibold text-[#0a0a0a]">
                        {formatBRL(item.priceCents * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4 space-y-5">
              <div className="p-6 bg-[#f5f6f8] border border-[#e4e7ec] rounded-lg space-y-5">
                <h2 className="text-lg font-semibold text-[#0a0a0a]">
                  Resumo do pedido
                </h2>

                <form onSubmit={handleQuote} className="space-y-2">
                  <label
                    htmlFor="cart-cep"
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#0a0a0a]"
                  >
                    <Truck size={14} className="text-[#0066ff]" />
                    Calcular frete
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="cart-cep"
                      type="text"
                      inputMode="numeric"
                      value={cep}
                      onChange={(e) => setCep(formatCep(e.target.value))}
                      placeholder="00000-000"
                      className="input-field py-2 text-sm"
                    />
                    <button
                      type="submit"
                      disabled={loadingCep}
                      className="btn-dark py-2 px-4 text-sm"
                    >
                      OK
                    </button>
                  </div>
                  {cepError && (
                    <p className="text-xs text-red-700">{cepError}</p>
                  )}
                  {shipping && (
                    shipping.options.length > 0 ? (
                      <label className="block text-xs text-[#344054] pt-1">
                        Opção de entrega
                        <select
                          value={selectedOption?.carrier ?? ""}
                          onChange={(event) => setSelectedCarrier(event.target.value)}
                          className="input-field mt-1 bg-white"
                        >
                          {shipping.options.map((option) => (
                            <option key={option.carrier} value={option.carrier}>
                              {option.service} · {formatBRL(option.priceCents)}
                            </option>
                          ))}
                        </select>
                      </label>
                    ) : (
                      <p className="text-xs text-[#344054] pt-1">{shipping.message}</p>
                    )
                  )}
                </form>

                <div className="space-y-2 pt-4 border-t border-[#e4e7ec] text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#525866]">Subtotal</span>
                    <span className="font-medium text-[#0a0a0a]">
                      {formatBRL(subtotalCents)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#525866]">Frete</span>
                    <span className="text-[#0a0a0a]">
                      {selectedShippingCents !== null
                        ? formatBRL(selectedShippingCents)
                        : "A calcular antes da cobrança"}
                    </span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-[#e4e7ec] text-base font-semibold text-[#0a0a0a]">
                    <span>Total</span>
                    <span>{formatBRL(totalCents)}</span>
                  </div>
                </div>

                <Link href="/checkout" className="btn-primary w-full py-3.5">
                  Finalizar compra
                  <ArrowRight size={16} />
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

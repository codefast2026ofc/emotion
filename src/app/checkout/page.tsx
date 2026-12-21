"use client";

import React, { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import Link from "next/link";
import { CreditCard, MessageCircle, Plus, QrCode, ShieldAlert } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { formatBRL, formatCep, formatCpf, formatPhone } from "@/lib/format";

interface OrderBumpItem {
  productId: string;
  slug: string;
  sku: string;
  name: string;
  priceCents: number;
  imageUrl: string | null;
  maxStock: number | null;
}

interface OrderResponse {
  orderNumber: string;
  totalCents: number;
  shippingPendingQuote: boolean;
  payment: {
    configured: boolean;
    status: string;
    pixCopyPaste?: string | null;
    pixQrCode?: string | null;
    expiresAt?: string | null;
    whatsappUrl?: string | null;
    message: string;
  };
}

function pixImageSource(value: string): string {
  const image = value.trim();
  if (/^(data:image\/|https?:\/\/)/i.test(image)) return image;
  if (/^<svg[\s>]/i.test(image)) {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(image)}`;
  }
  return `data:image/png;base64,${image.replace(/\s/g, "")}`;
}

async function copyPixCode(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Continua para o fallback compatível com navegadores sem Clipboard API.
  }
  const field = document.createElement("textarea");
  field.value = value;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  field.setSelectionRange(0, value.length);
  const copied = document.execCommand("copy");
  document.body.removeChild(field);
  return copied;
}

export default function CheckoutPage() {
  const { items, subtotalCents, hydrated, addItem, clearCart } = useCart();
  const [bumps, setBumps] = useState<OrderBumpItem[]>([]);

  useEffect(() => {
    if (!hydrated || items.length === 0) return;
    const exclude = items.map((i) => i.productId).join(",");
    fetch(`/api/products/bumps?exclude=${encodeURIComponent(exclude)}`)
      .then((r) => (r.ok ? r.json() : { bumps: [] }))
      .then((data) => {
        if (Array.isArray(data.bumps)) setBumps(data.bumps);
      })
      .catch(() => {});
  }, [hydrated, items]);

  const idempotencyKey = useMemo(
    () =>
      `em-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    []
  );

  const [fullName, setFullName] = useState("");
  const [cpf, setCpf] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [cep, setCep] = useState("");
  const [loadingCep, setLoadingCep] = useState(false);
  const [cepError, setCepError] = useState<string | null>(null);
  const [street, setStreet] = useState("");
  const [number, setNumber] = useState("");
  const [complement, setComplement] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"PIX" | "CARD">("PIX");
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [installments, setInstallments] = useState(1);

  useEffect(() => {
    const digits = cep.replace(/\D/g, "");
    if (digits.length !== 8) {
      setCepError(null);
      return;
    }

    let cancelled = false;
    setLoadingCep(true);
    setCepError(null);

    fetch(`https://viacep.com.br/ws/${digits}/json/`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.erro) {
          setCepError("CEP não encontrado.");
          return;
        }
        if (data.logradouro) setStreet(data.logradouro);
        if (data.bairro) setNeighborhood(data.bairro);
        if (data.localidade) setCity(data.localidade);
        if (data.uf) setState(String(data.uf).toUpperCase());
      })
      .catch(() => {
        if (!cancelled) setCepError("Não foi possível consultar o CEP.");
      })
      .finally(() => {
        if (!cancelled) setLoadingCep(false);
      });

    return () => {
      cancelled = true;
    };
  }, [cep]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderDone, setOrderDone] = useState<OrderResponse | null>(null);
  const [copiedPix, setCopiedPix] = useState(false);
  const [pixConfirmed, setPixConfirmed] = useState(false);
  const [generatedPixQr, setGeneratedPixQr] = useState<string | null>(null);

  useEffect(() => {
    const copyPaste = orderDone?.payment.pixCopyPaste;
    if (!copyPaste || orderDone?.payment.pixQrCode) {
      setGeneratedPixQr(null);
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(copyPaste, {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 512,
    })
      .then((dataUrl) => {
        if (!cancelled) setGeneratedPixQr(dataUrl);
      })
      .catch(() => {
        if (!cancelled) setGeneratedPixQr(null);
      });
    return () => {
      cancelled = true;
    };
  }, [orderDone?.payment.pixCopyPaste, orderDone?.payment.pixQrCode]);

  useEffect(() => {
    if (!orderDone || pixConfirmed || orderDone.payment.status !== "CREATED") {
      return;
    }
    const timer = setInterval(async () => {
      try {
        const qs = new URLSearchParams({
          numero: orderDone.orderNumber,
          email: email.trim(),
        });
        const res = await fetch(`/api/orders/track?${qs.toString()}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data?.order?.paymentStatus === "PAID") {
          setPixConfirmed(true);
        }
      } catch {
        // ignora falhas pontuais de rede no polling
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [orderDone, pixConfirmed, email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey,
          customer: { fullName, cpf, email, phone },
          shippingAddress: {
            cep,
            street,
            number,
            complement: complement || undefined,
            neighborhood,
            city,
            state: state.toUpperCase(),
          },
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
          couponCode: couponCode.trim() || null,
          paymentMethod,
          installments: paymentMethod === "CARD" ? installments : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(
          data.error || "Não foi possível concluir o pedido. Revise os campos."
        );
      } else {
        setOrderDone(data as OrderResponse);
        clearCart();
      }
    } catch {
      setError("Erro de conexão ao registrar pedido.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="container-emotion py-16 text-sm text-[#525866]">
        Carregando checkout...
      </div>
    );
  }

  if (orderDone) {
    const pixQrImage = orderDone.payment.pixQrCode
      ? pixImageSource(orderDone.payment.pixQrCode)
      : generatedPixQr;
    return (
      <div className="bg-white py-14">
        <div className="container-emotion max-w-2xl">
          <div className="border border-[#e4e7ec] rounded-lg p-4 sm:p-6 md:p-10 space-y-5 min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0066ff]">
              {pixConfirmed
                ? "Pagamento Pix confirmado"
                : orderDone.payment.status === "UNDER_REVIEW"
                ? "Pedido em análise antifraude"
                : "Pedido registrado"}
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#0a0a0a]">
              Número {orderDone.orderNumber}
            </h1>
            {pixConfirmed ? (
              <div className="p-4 rounded-md bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
                Pagamento confirmado com sucesso. Seu pedido já está em
                processamento.
              </div>
            ) : orderDone.payment.status === "UNDER_REVIEW" ? (
              <div className="p-5 rounded-lg bg-amber-50 border border-amber-200 space-y-4">
                <div className="flex items-start gap-2.5 text-amber-900">
                  <ShieldAlert size={20} className="shrink-0 mt-0.5" />
                  <p className="text-sm leading-relaxed">
                    {orderDone.payment.message}
                  </p>
                </div>
                {orderDone.payment.whatsappUrl && (
                  <a
                    href={orderDone.payment.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary w-full sm:w-auto"
                  >
                    <MessageCircle size={17} />
                    Finalizar no WhatsApp da loja
                  </a>
                )}
              </div>
            ) : (
              <p className="text-sm text-[#525866] leading-relaxed">
                {orderDone.payment.message}
              </p>
            )}
            {!pixConfirmed &&
              (orderDone.payment.pixQrCode || orderDone.payment.pixCopyPaste) && (
              <div className="p-4 sm:p-5 bg-[#f5f6f8] border border-[#e4e7ec] rounded-lg space-y-4 min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0a0a0a]">
                  Pague com Pix
                </p>
                {pixQrImage && (
                  <div className="flex justify-center px-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={pixQrImage}
                      alt="QR Code Pix"
                      className="w-48 h-48 sm:w-56 sm:h-56 max-w-full aspect-square object-contain bg-white p-2 rounded border border-[#e4e7ec]"
                    />
                  </div>
                )}
                {orderDone.payment.pixCopyPaste && (
                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-[#525866]">
                      Pix Copia e Cola
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2 min-w-0">
                      <textarea
                        readOnly
                        value={orderDone.payment.pixCopyPaste}
                        rows={3}
                        aria-label="Código Pix copia e cola"
                        className="input-field min-w-0 w-full flex-1 font-mono text-xs leading-relaxed break-all resize-none"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const copied = await copyPixCode(
                            orderDone.payment.pixCopyPaste || ""
                          );
                          setCopiedPix(copied);
                          if (copied) setTimeout(() => setCopiedPix(false), 2500);
                        }}
                        className="btn-dark px-4 py-3 text-sm w-full sm:w-auto sm:self-stretch shrink-0"
                      >
                        {copiedPix ? "Copiado" : "Copiar"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
            <div className="p-4 bg-[#f5f6f8] border border-[#e4e7ec] rounded-md text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-[#525866]">Total validado</span>
                <span className="font-semibold text-[#0a0a0a]">
                  {formatBRL(orderDone.totalCents)}
                </span>
              </div>
              {orderDone.shippingPendingQuote && (
                <p className="text-xs text-[#525866] pt-1">
                  Frete pendente de confirmação com a transportadora parceira.
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/acompanhar-pedido" className="btn-primary">
                Acompanhar pedido
              </Link>
              <Link href="/catalogo" className="btn-secondary">
                Voltar ao catálogo
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-emotion py-16 max-w-xl text-center">
        <h1 className="text-2xl font-semibold text-[#0a0a0a]">
          Seu carrinho está vazio
        </h1>
        <p className="mt-2 text-sm text-[#525866]">
          Adicione um modelo disponível antes de prosseguir para o checkout.
        </p>
        <div className="mt-6">
          <Link href="/catalogo" className="btn-primary">
            Ver catálogo
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white py-10 md:py-14">
      <div className="container-emotion">
        <h1 className="text-3xl font-semibold tracking-tight text-[#0a0a0a] mb-8">
          Finalizar pedido
        </h1>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10"
        >
          <div className="lg:col-span-7 space-y-8">
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-[#0a0a0a] border-b border-[#e4e7ec] pb-2">
                Dados pessoais
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-[#0a0a0a] mb-1">
                    Nome completo
                  </label>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0a0a0a] mb-1">
                    CPF
                  </label>
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    value={cpf}
                    onChange={(e) => setCpf(formatCpf(e.target.value))}
                    placeholder="000.000.000-00"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0a0a0a] mb-1">
                    Telefone
                  </label>
                  <input
                    required
                    type="tel"
                    inputMode="numeric"
                    value={phone}
                    onChange={(e) => setPhone(formatPhone(e.target.value))}
                    placeholder="(11) 99999-9999"
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-[#0a0a0a] mb-1">
                    E-mail
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-[#0a0a0a] border-b border-[#e4e7ec] pb-2">
                Endereço de entrega
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-[#0a0a0a] mb-1">
                    CEP
                  </label>
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    value={cep}
                    onChange={(e) => setCep(formatCep(e.target.value))}
                    placeholder="00000-000"
                    className="input-field"
                  />
                  {loadingCep && (
                    <p className="text-xs text-[#0066ff] mt-1">
                      Buscando endereço...
                    </p>
                  )}
                  {cepError && (
                    <p className="text-xs text-red-700 mt-1">{cepError}</p>
                  )}
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-sm font-medium text-[#0a0a0a] mb-1">
                    Endereço
                  </label>
                  <input
                    required
                    type="text"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-[#0a0a0a] mb-1">
                    Número
                  </label>
                  <input
                    required
                    type="text"
                    value={number}
                    onChange={(e) => setNumber(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-sm font-medium text-[#0a0a0a] mb-1">
                    Complemento (opcional)
                  </label>
                  <input
                    type="text"
                    value={complement}
                    onChange={(e) => setComplement(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-[#0a0a0a] mb-1">
                    Bairro
                  </label>
                  <input
                    required
                    type="text"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-sm font-medium text-[#0a0a0a] mb-1">
                    Cidade
                  </label>
                  <input
                    required
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-1">
                  <label className="block text-sm font-medium text-[#0a0a0a] mb-1">
                    UF
                  </label>
                  <input
                    required
                    type="text"
                    maxLength={2}
                    value={state}
                    onChange={(e) =>
                      setState(e.target.value.toUpperCase().replace(/[^A-Z]/g, ""))
                    }
                    placeholder="SP"
                    className="input-field"
                  />
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-[#0a0a0a] border-b border-[#e4e7ec] pb-2">
                Forma de pagamento
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("PIX")}
                  className={`flex items-center gap-3 p-4 rounded-lg border text-left transition-colors ${
                    paymentMethod === "PIX"
                      ? "border-[#0066ff] bg-[#e8f1ff]/50"
                      : "border-[#e4e7ec] bg-white hover:border-[#0a0a0a]"
                  }`}
                >
                  <QrCode size={20} className="text-[#0066ff] shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-[#0a0a0a]">Pix</p>
                    <p className="text-xs text-[#525866]">
                      Aprovação imediata via QR Code
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("CARD")}
                  className={`flex items-center gap-3 p-4 rounded-lg border text-left transition-colors ${
                    paymentMethod === "CARD"
                      ? "border-[#0066ff] bg-[#e8f1ff]/50"
                      : "border-[#e4e7ec] bg-white hover:border-[#0a0a0a]"
                  }`}
                >
                  <CreditCard size={20} className="text-[#0066ff] shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-[#0a0a0a]">
                      Cartão de crédito
                    </p>
                    <p className="text-xs text-[#525866]">
                      Em até 21x (sujeito a análise)
                    </p>
                  </div>
                </button>
              </div>

              {paymentMethod === "CARD" && (
                <div className="p-4 sm:p-5 rounded-lg bg-[#f5f6f8] border border-[#e4e7ec] grid grid-cols-1 sm:grid-cols-6 gap-4">
                  <div className="sm:col-span-6">
                    <label className="block text-xs font-medium text-[#525866] mb-1">
                      Número do cartão
                    </label>
                    <input
                      required
                      type="text"
                      inputMode="numeric"
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) =>
                        setCardNumber(
                          e.target.value
                            .replace(/\D/g, "")
                            .replace(/(\d{4})(?=\d)/g, "$1 ")
                            .trim()
                        )
                      }
                      placeholder="0000 0000 0000 0000"
                      className="input-field bg-white"
                    />
                  </div>
                  <div className="sm:col-span-6">
                    <label className="block text-xs font-medium text-[#525866] mb-1">
                      Nome impresso no cartão
                    </label>
                    <input
                      required
                      type="text"
                      value={cardHolder}
                      onChange={(e) =>
                        setCardHolder(e.target.value.toUpperCase())
                      }
                      placeholder="NOME COMO NO CARTÃO"
                      className="input-field bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#525866] mb-1">
                      Validade
                    </label>
                    <input
                      required
                      type="text"
                      inputMode="numeric"
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => {
                        const d = e.target.value.replace(/\D/g, "").slice(0, 4);
                        setCardExpiry(
                          d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
                        );
                      }}
                      placeholder="MM/AA"
                      className="input-field bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#525866] mb-1">
                      CVV
                    </label>
                    <input
                      required
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) =>
                        setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))
                      }
                      placeholder="000"
                      className="input-field bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#525866] mb-1">
                      Parcelas
                    </label>
                    <select
                      value={installments}
                      onChange={(e) => setInstallments(Number(e.target.value))}
                      className="input-field bg-white"
                    >
                      {Array.from({ length: 21 }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>
                          {n}x de {formatBRL(Math.round(subtotalCents / n))}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-semibold text-[#0a0a0a] border-b border-[#e4e7ec] pb-2">
                Cupom (opcional)
              </h2>
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Digite o código do cupom"
                className="input-field max-w-xs"
              />
            </section>

            {error && (
              <div className="p-4 rounded-md bg-red-50 border border-red-200 text-sm text-red-800">
                {error}
              </div>
            )}
          </div>

          <aside className="lg:col-span-5">
            <div className="p-6 bg-[#f5f6f8] border border-[#e4e7ec] rounded-lg space-y-5 sticky top-24">
              <h2 className="text-lg font-semibold text-[#0a0a0a]">
                Resumo do pedido
              </h2>

              <ul className="divide-y divide-[#e4e7ec] text-sm">
                {items.map((item) => (
                  <li
                    key={item.productId}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-medium text-[#0a0a0a]">{item.name}</p>
                      <p className="text-xs text-[#525866]">
                        Qtd: {item.quantity}
                      </p>
                    </div>
                    <span className="font-medium text-[#0a0a0a] shrink-0">
                      {formatBRL(item.priceCents * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              {bumps.length > 0 && (
                <div className="pt-3 border-t border-[#e4e7ec] space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0a0a0a]">
                    Aproveite e adicione ao pedido
                  </p>
                  <div className="space-y-2">
                    {bumps.map((bump) => (
                      <div
                        key={bump.productId}
                        className="flex items-center justify-between gap-3 p-3 bg-white border border-[#e4e7ec] rounded-md"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[#0a0a0a] truncate">
                            {bump.name}
                          </p>
                          <p className="text-xs font-semibold text-[#0052cc]">
                            {formatBRL(bump.priceCents)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            addItem({
                              productId: bump.productId,
                              slug: bump.slug,
                              sku: bump.sku,
                              name: bump.name,
                              priceCents: bump.priceCents,
                              imageUrl: bump.imageUrl,
                              maxStock: bump.maxStock,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#0a0a0a] text-white text-xs font-medium hover:bg-[#202024] shrink-0"
                        >
                          <Plus size={12} />
                          Adicionar
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2 pt-3 border-t border-[#e4e7ec] text-sm">
                <div className="flex justify-between">
                  <span className="text-[#525866]">Pagamento</span>
                  <span className="font-medium text-[#0a0a0a]">
                    {paymentMethod === "PIX"
                      ? "Pix (à vista)"
                      : `Cartão (${installments}x)`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#525866]">Subtotal</span>
                  <span className="font-medium text-[#0a0a0a]">
                    {formatBRL(subtotalCents)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#525866]">Frete</span>
                  <span className="text-[#525866]">
                    Validado com a transportadora
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#e4e7ec] text-base font-semibold text-[#0a0a0a]">
                  <span>Total (sem frete)</span>
                  <span>{formatBRL(subtotalCents)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-xs text-[#525866]">
                <QrCode size={16} className="text-[#0066ff] shrink-0" />
                <p>Pagamento exclusivo via Pix.</p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full py-4 text-base"
              >
                {submitting ? "Registrando pedido..." : "Confirmar pedido"}
              </button>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}

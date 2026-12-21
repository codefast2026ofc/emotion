"use client";

import React, { useState } from "react";
import { PackageSearch } from "lucide-react";
import { formatBRL } from "@/lib/format";

interface TrackedOrder {
  orderNumber: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
  subtotalCents: number;
  shippingCents: number | null;
  shippingPendingQuote: boolean;
  shippingCarrier: string | null;
  totalCents: number;
  trackingCode: string | null;
  trackingUrl: string | null;
  cityState: string;
  events: { at: string; type: string; message: string }[];
}

const STATUS_LABEL: Record<string, string> = {
  AWAITING_PAYMENT: "Aguardando pagamento",
  PAYMENT_CONFIRMED: "Pagamento confirmado",
  PREPARING_DISPATCH: "Em preparação para envio",
  SHIPPED: "Enviado",
  DELIVERED: "Entregue",
  CANCELLED: "Cancelado",
};

export default function AcompanharPedidoPage() {
  const [numero, setNumero] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOrder(null);
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        numero: numero.trim(),
        email: email.trim(),
      });
      const res = await fetch(`/api/orders/track?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Pedido não encontrado.");
      } else {
        setOrder(data.order as TrackedOrder);
      }
    } catch {
      setError("Erro de conexão ao consultar pedido.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white py-10 md:py-14">
      <div className="container-emotion max-w-2xl">
        <div className="flex items-center gap-3 mb-2">
          <PackageSearch size={24} className="text-[#0066ff]" />
          <h1 className="text-3xl font-semibold tracking-tight text-[#0a0a0a]">
            Acompanhar pedido
          </h1>
        </div>
        <p className="text-sm sm:text-base text-[#525866] mb-8">
          Informe o número do pedido e o e-mail utilizado na compra para
          consultar o status e o código de rastreamento.
        </p>

        <form
          onSubmit={handleSubmit}
          className="p-6 bg-[#f5f6f8] border border-[#e4e7ec] rounded-lg space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-[#0a0a0a] mb-1">
              Número do pedido
            </label>
            <input
              required
              type="text"
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              placeholder="Ex: EM-2026-A1B2C3"
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0a0a0a] mb-1">
              E-mail da compra
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-dark w-full sm:w-auto"
          >
            {loading ? "Consultando..." : "Consultar pedido"}
          </button>
        </form>

        {error && (
          <div className="mt-6 p-4 rounded-md bg-red-50 border border-red-200 text-sm text-red-800">
            {error}
          </div>
        )}

        {order && (
          <div className="mt-8 border border-[#e4e7ec] rounded-lg p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e4e7ec] pb-4">
              <div>
                <p className="text-xs text-[#525866]">Pedido</p>
                <p className="text-xl font-semibold text-[#0a0a0a]">
                  {order.orderNumber}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#e8f1ff] text-[#0052cc]">
                {STATUS_LABEL[order.status] || order.status}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-[#525866]">Destino</p>
                <p className="font-medium text-[#0a0a0a]">{order.cityState}</p>
              </div>
              <div>
                <p className="text-[#525866]">Total</p>
                <p className="font-medium text-[#0a0a0a]">
                  {formatBRL(order.totalCents)}
                </p>
              </div>
              <div>
                <p className="text-[#525866]">Transportadora</p>
                <p className="font-medium text-[#0a0a0a]">
                  {order.shippingCarrier || "A definir"}
                </p>
              </div>
              <div>
                <p className="text-[#525866]">Rastreamento</p>
                {order.trackingCode ? (
                  order.trackingUrl ? (
                    <a
                      href={order.trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[#0066ff] hover:underline"
                    >
                      {order.trackingCode}
                    </a>
                  ) : (
                    <p className="font-medium text-[#0a0a0a]">
                      {order.trackingCode}
                    </p>
                  )
                ) : (
                  <p className="text-[#525866]">Pendente de despacho</p>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[#e4e7ec]">
              <h2 className="text-sm font-semibold text-[#0a0a0a] mb-3">
                Histórico
              </h2>
              <ul className="space-y-2.5 text-sm">
                {order.events.map((ev, idx) => (
                  <li key={idx} className="flex flex-col sm:flex-row sm:gap-4">
                    <span className="text-xs text-[#525866] shrink-0">
                      {new Date(ev.at).toLocaleString("pt-BR")}
                    </span>
                    <span className="text-[#0a0a0a]">{ev.message}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LogOut, PackageCheck, ShieldCheck } from "lucide-react";
import AcompanharPedidoPage from "@/app/acompanhar-pedido/page";
import { formatBRL } from "@/lib/format";

interface CustomerOrder {
  orderNumber: string;
  status: string;
  createdAt: string;
  totalCents: number;
  trackingCode: string | null;
  trackingUrl: string | null;
  shippingCarrier: string | null;
  items: { name: string; quantity: number }[];
}

const statusLabels: Record<string, string> = {
  AWAITING_PAYMENT: "Aguardando pagamento",
  PAYMENT_CONFIRMED: "Pagamento confirmado",
  PREPARING_DISPATCH: "Em preparação",
  SHIPPED: "Enviado",
  DELIVERED: "Entregue",
  CANCELLED: "Cancelado",
};

export function CustomerPortal() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [customerEmail, setCustomerEmail] = useState<string | null>(null);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadAccount = async () => {
    const response = await fetch("/api/customer-auth/me");
    if (!response.ok) return;
    const data = await response.json();
    setCustomerEmail(data.email);
    setOrders(Array.isArray(data.orders) ? data.orders : []);
  };

  useEffect(() => {
    void loadAccount();
    const auth = new URLSearchParams(window.location.search).get("auth");
    if (auth === "verified") setMessage("E-mail confirmado. Você já está conectado.");
    if (auth === "expired") setError("Esse link expirou. Crie a conta novamente para receber outro.");
    if (auth === "google-setup") setError("O login Google ainda precisa ser conectado pela loja.");
    if (auth === "google-error" || auth === "google-invalid") setError("Não foi possível entrar com Google. Tente novamente.");
    if (auth === "google-unverified") setError("O Google não confirmou esse endereço de e-mail.");
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`/api/customer-auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível continuar.");
      if (mode === "register") setMessage(data.message);
      else {
        setCustomerEmail(data.email);
        await loadAccount();
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro de conexão.");
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await fetch("/api/customer-auth/logout", { method: "POST" });
    setCustomerEmail(null);
    setOrders([]);
    setPassword("");
  };

  return (
    <main className="bg-white py-10 md:py-14">
      <div className="container-emotion max-w-4xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0066ff]">Área do cliente</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-[#0a0a0a]">Seus pedidos, em um só lugar</h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#525866]">Entre para consultar compras e rastreamento. No primeiro acesso, crie sua conta com o e-mail usado no pedido.</p>

        {customerEmail ? (
          <section className="mt-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-[#e4e7ec] bg-[#f8f9fb] p-4 sm:p-5">
              <div><p className="text-xs text-[#667085]">Conectado como</p><p className="break-all font-semibold text-[#101828]">{customerEmail}</p></div>
              <button onClick={logout} className="inline-flex items-center justify-center gap-2 rounded-md border border-[#d0d5dd] bg-white px-4 py-2.5 text-sm font-medium"><LogOut size={16} />Sair</button>
            </div>
            {orders.length === 0 ? (
              <div className="rounded-xl border border-[#e4e7ec] p-6 sm:p-8 text-center">
                <PackageCheck className="mx-auto text-[#0066ff]" size={28} />
                <h2 className="mt-3 font-semibold text-[#101828]">Ainda não há pedidos nesta conta</h2>
                <p className="mt-1 text-sm text-[#667085]">Use o mesmo e-mail da compra para que seus pedidos apareçam aqui.</p>
                <Link href="/catalogo" className="btn-primary mt-5">Ver bicicletas</Link>
              </div>
            ) : orders.map((order) => (
              <article key={order.orderNumber} className="rounded-xl border border-[#e4e7ec] p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div><p className="text-xs text-[#667085]">Pedido</p><h2 className="font-semibold text-[#101828]">{order.orderNumber}</h2><p className="mt-1 text-xs text-[#667085]">{new Date(order.createdAt).toLocaleDateString("pt-BR")}</p></div>
                  <span className="self-start rounded-full bg-[#e8f1ff] px-3 py-1 text-xs font-semibold text-[#0052cc]">{statusLabels[order.status] || order.status}</span>
                </div>
                <ul className="mt-4 space-y-1 border-t border-[#eaecf0] pt-3 text-sm text-[#475467]">{order.items.map((item, index) => <li key={`${order.orderNumber}-${index}`}>{item.quantity} × {item.name}</li>)}</ul>
                <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm"><span className="font-semibold text-[#101828]">Total {formatBRL(order.totalCents)}</span><span className="text-[#667085]">{order.shippingCarrier || "Entrega em confirmação"}{order.trackingCode ? ` · ${order.trackingCode}` : ""}</span></div>
                {order.trackingUrl && <a className="mt-3 inline-flex text-sm font-semibold text-[#0066ff] underline" href={order.trackingUrl} target="_blank" rel="noreferrer">Rastrear entrega</a>}
              </article>
            ))}
          </section>
        ) : (
          <section className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl border border-[#e4e7ec] p-5 sm:p-7">
              <div className="flex gap-2 rounded-lg bg-[#f2f4f7] p-1">
                <button type="button" onClick={() => { setMode("login"); setError(""); setMessage(""); }} className={`min-h-11 flex-1 rounded-md px-3 py-2 text-sm font-semibold ${mode === "login" ? "bg-white text-[#101828] shadow-sm" : "text-[#667085]"}`}>Entrar</button>
                <button type="button" onClick={() => { setMode("register"); setError(""); setMessage(""); }} className={`min-h-11 flex-1 rounded-md px-3 py-2 text-sm font-semibold ${mode === "register" ? "bg-white text-[#101828] shadow-sm" : "text-[#667085]"}`}>Criar conta</button>
              </div>
              <form onSubmit={submit} className="mt-5 space-y-4">
                <div><label htmlFor="customer-email" className="mb-1 block text-sm font-medium">E-mail</label><input id="customer-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="input-field min-h-12" /></div>
                <div><label htmlFor="customer-password" className="mb-1 block text-sm font-medium">Senha</label><input id="customer-password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "register" ? 8 : undefined} required value={password} onChange={(event) => setPassword(event.target.value)} className="input-field min-h-12" /><p className="mt-1 text-xs text-[#667085]">Pelo menos 8 caracteres para criar conta.</p></div>
                {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
                {message && <p role="status" className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">{message}</p>}
                <button disabled={loading} className="btn-primary min-h-12 w-full disabled:opacity-60">{loading ? "Aguarde..." : mode === "login" ? "Entrar na minha conta" : "Criar conta"}</button>
              </form>
              <div className="my-5 flex items-center gap-3 text-xs text-[#98a2b3]"><span className="h-px flex-1 bg-[#eaecf0]" />ou<span className="h-px flex-1 bg-[#eaecf0]" /></div>
              <a href="/api/customer-auth/google" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-md border border-[#d0d5dd] bg-white px-4 text-sm font-semibold text-[#344054] hover:bg-[#f9fafb]">
                <svg aria-hidden="true" className="h-[18px] w-[18px] shrink-0" viewBox="0 0 48 48">
                  <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z" />
                  <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z" />
                  <path fill="#FBBC05" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8l6.8-5.3Z" />
                  <path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3.1l5.9-5.9C34.1 5.9 29.5 4 24 4A20 20 0 0 0 5.8 15.1l6.8 5.3C14.2 15.6 18.7 12 24 12Z" />
                </svg>
                <span className="truncate">Continuar com Google</span>
              </a>
              <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-[#667085]"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#0066ff]" />Confirmamos seu e-mail antes de liberar os pedidos da conta.</p>
            </div>
            <div className="rounded-xl bg-[#f8f9fb] p-5 sm:p-7">
              <h2 className="text-lg font-semibold text-[#101828]">Como funciona</h2>
              <ul className="mt-4 space-y-3 text-sm text-[#475467]"><li>1. Entre ou crie sua conta com o e-mail da compra.</li><li>2. Confirme o endereço pelo link enviado por e-mail.</li><li>3. Veja status, itens e rastreamento dos seus pedidos.</li></ul>
              <p className="mt-6 border-t border-[#e4e7ec] pt-4 text-sm text-[#667085]">Prefere consultar sem criar conta? Use o número do pedido e o e-mail da compra.</p>
            </div>
          </section>
        )}
        {!customerEmail && <div className="mt-10 border-t border-[#e4e7ec] pt-8"><AcompanharPedidoPage /></div>}
      </div>
    </main>
  );
}

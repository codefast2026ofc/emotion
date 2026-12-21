import { LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import AcompanharPedidoPage from "@/app/acompanhar-pedido/page";

export default function PedidosPage() {
  return (
    <div className="bg-white py-10 md:py-14">
      <div className="container-emotion max-w-4xl">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0066ff]">Área do cliente</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-[#0a0a0a]">
            Acompanhe seus pedidos
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#525866]">
            Consulte o andamento da compra e o rastreamento. O acesso com conta estará disponível após a configuração segura de cadastro e login.
          </p>
        </div>

        <section className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4" aria-label="Acesso à conta">
          <div className="rounded-xl border border-[#e4e7ec] bg-[#f8f9fb] p-5 sm:p-6">
            <div className="flex items-center gap-2 text-[#0a0a0a]">
              <Mail size={19} className="text-[#0066ff]" />
              <h2 className="font-semibold">Entrar ou criar conta</h2>
            </div>
            <p className="mt-2 text-sm text-[#525866]">
              Cadastro com e-mail e senha será ativado com verificação de e-mail.
            </p>
            <button type="button" disabled className="mt-5 w-full rounded-md bg-[#d0d5dd] px-4 py-3 text-sm font-semibold text-[#667085] cursor-not-allowed">
              Acesso por e-mail em configuração
            </button>
          </div>

          <div className="rounded-xl border border-[#e4e7ec] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2 text-[#0a0a0a]">
              <ShieldCheck size={19} className="text-[#0066ff]" />
              <h2 className="font-semibold">Acesso com Google</h2>
            </div>
            <p className="mt-2 text-sm text-[#525866]">
              O login Google precisa ser conectado ao OAuth da loja antes de aceitar contas.
            </p>
            <button type="button" disabled className="mt-5 w-full rounded-md border border-[#d0d5dd] bg-white px-4 py-3 text-sm font-semibold text-[#667085] cursor-not-allowed">
              <span className="inline-flex items-center justify-center gap-2"><LockKeyhole size={16} /> Google em configuração</span>
            </button>
          </div>
        </section>

        <div className="mt-10 border-t border-[#e4e7ec] pt-8">
          <AcompanharPedidoPage />
        </div>
      </div>
    </div>
  );
}

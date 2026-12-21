import Link from "next/link";

export default function NotFound() {
  return (
    <div className="bg-white py-20 md:py-28">
      <div className="container-emotion max-w-xl text-center space-y-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0066ff]">
          404
        </p>
        <h1 className="text-3xl font-semibold text-[#0a0a0a]">
          Página não encontrada
        </h1>
        <p className="text-sm sm:text-base text-[#525866]">
          O endereço solicitado não existe ou foi movido.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link href="/" className="btn-dark">
            Ir para o início
          </Link>
          <Link href="/catalogo" className="btn-secondary">
            Ver catálogo
          </Link>
        </div>
      </div>
    </div>
  );
}

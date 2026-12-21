"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useCart } from "./CartProvider";

interface HeaderProps {
  logoLightSrc: string | null;
}

const NAV_LINKS = [
  { href: "/catalogo", label: "Bicicletas" },
  { href: "/catalogo?categoria=urbanas", label: "Urbanas" },
  { href: "/catalogo?categoria=dobraveis", label: "Dobráveis" },
  { href: "/acompanhar-pedido", label: "Rastrear pedido" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
];

export function Header({ logoLightSrc }: HeaderProps) {
  const router = useRouter();
  const { totalItems, hydrated } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    setMenuOpen(false);
    if (trimmed) {
      router.push(`/catalogo?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/catalogo");
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0a0a0a] text-white border-b border-white/10">
      <div className="container-emotion h-16 md:h-[72px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 -ml-2 rounded-md text-white hover:bg-white/10"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <Link
            href="/"
            className="inline-flex items-center shrink-0 focus:outline-none"
            onClick={() => setMenuOpen(false)}
          >
            <BrandLogo variant="on-dark" officialSrc={logoLightSrc} />
          </Link>
        </div>

        <nav
          className="hidden lg:flex items-center gap-7"
          aria-label="Navegação principal"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-neutral-300 hover:text-white transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 md:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            className="inline-flex items-center justify-center w-10 h-10 rounded-md text-neutral-200 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Buscar produtos"
          >
            <Search size={19} strokeWidth={1.75} />
          </button>

          <Link
            href="/admin"
            className="inline-flex items-center justify-center w-10 h-10 rounded-md text-neutral-200 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Acesso administrativo"
            title="Administração"
          >
            <User size={19} strokeWidth={1.75} />
          </Link>

          <Link
            href="/carrinho"
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-md text-neutral-200 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Abrir carrinho"
          >
            <ShoppingBag size={19} strokeWidth={1.75} />
            {hydrated && totalItems > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0066ff] text-white text-[11px] font-semibold flex items-center justify-center leading-none">
                {totalItems}
              </span>
            )}
          </Link>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-white/10 bg-[#111113]">
          <form
            onSubmit={handleSearch}
            className="container-emotion py-3 flex items-center gap-2"
          >
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar modelo, categoria ou especificação..."
              className="w-full bg-white/5 border border-white/15 rounded-md px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-400 focus:border-[#0066ff] focus:outline-none"
              autoFocus
            />
            <button type="submit" className="btn-primary py-2.5 px-5 text-sm">
              Buscar
            </button>
          </form>
        </div>
      )}

      {menuOpen && (
        <nav
          className="lg:hidden border-t border-white/10 bg-[#0a0a0a]"
          aria-label="Menu mobile"
        >
          <div className="container-emotion py-4 flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="py-3 text-base font-medium text-neutral-200 hover:text-white border-b border-white/5 last:border-b-0"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}

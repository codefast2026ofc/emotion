"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

interface AdminLoginFormProps {
  authConfigured: boolean;
}

export function AdminLoginForm({ authConfigured }: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Falha ao autenticar.");
      } else {
        router.refresh();
      }
    } catch {
      setError("Erro de conexão.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#f5f6f8] py-16 md:py-24">
      <div className="container-emotion max-w-md">
        <div className="bg-white border border-[#e4e7ec] rounded-lg p-8 space-y-6">
          <div className="flex items-center gap-2.5">
            <Lock size={20} className="text-[#0066ff]" />
            <h1 className="text-2xl font-semibold text-[#0a0a0a]">
              Acesso administrativo
            </h1>
          </div>

          {!authConfigured && (
            <div className="p-3.5 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
              As variáveis de ambiente de autenticação ainda não estão
              configuradas (<code>ADMIN_EMAIL</code>,{" "}
              <code>ADMIN_PASSWORD_HASH</code> e <code>SESSION_SECRET</code>).
              Consulte <code>.env.example</code> para ativar o acesso.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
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

            <div>
              <label className="block text-sm font-medium text-[#0a0a0a] mb-1">
                Senha
              </label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
              />
            </div>

            {error && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-md p-3">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-dark w-full py-3"
            >
              {loading ? "Entrando..." : "Entrar"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

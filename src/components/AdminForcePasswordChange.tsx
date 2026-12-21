"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";

interface AdminForcePasswordChangeProps {
  adminEmail: string;
}

export function AdminForcePasswordChange({
  adminEmail,
}: AdminForcePasswordChangeProps) {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 8) {
      setError("A nova senha deve ter no mínimo 8 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("A confirmação da nova senha não confere.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Não foi possível alterar a senha.");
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
    <div className="bg-[#f5f6f8] min-h-[75vh] py-12 md:py-20 px-4">
      <div className="container-emotion max-w-md">
        <div className="bg-white border border-[#e4e7ec] rounded-lg p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2.5">
            <KeyRound size={20} className="text-[#0066ff] shrink-0" />
            <h1 className="text-xl sm:text-2xl font-semibold text-[#0a0a0a]">
              Alteração obrigatória de senha
            </h1>
          </div>

          <p className="text-sm text-[#525866] leading-relaxed">
            Este é o primeiro acesso da conta{" "}
            <strong className="text-[#0a0a0a]">{adminEmail}</strong>. Por
            segurança, defina uma nova senha pessoal (mínimo 8 caracteres) antes
            de acessar o painel.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#0a0a0a] mb-1">
                Senha atual
              </label>
              <input
                required
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0a0a0a] mb-1">
                Nova senha
              </label>
              <input
                required
                type="password"
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0a0a0a] mb-1">
                Confirmar nova senha
              </label>
              <input
                required
                type="password"
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
              className="btn-primary w-full py-3"
            >
              {loading ? "Salvando..." : "Salvar nova senha e continuar"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function formatBRL(cents: number | null | undefined): string {
  if (typeof cents !== "number" || Number.isNaN(cents)) {
    return "Sob consulta";
  }
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

export function formatInstallments(
  priceCents: number | null | undefined,
  maxInstallments: number | null | undefined,
  interestFree: boolean
): string | null {
  if (
    typeof priceCents !== "number" ||
    typeof maxInstallments !== "number" ||
    maxInstallments < 2
  ) {
    return null;
  }
  const value = formatBRL(Math.round(priceCents / maxInstallments));
  return `${maxInstallments}x de ${value}${interestFree ? " sem juros" : ""}`;
}

export function formatCep(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function formatCpf(raw: string): string {
  const d = raw.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

export function formatPhone(raw: string): string {
  const d = raw.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function availabilityLabel(
  status: "AVAILABLE" | "OUT_OF_STOCK" | "PENDING_VALIDATION" | "DISCONTINUED"
): string {
  switch (status) {
    case "AVAILABLE":
      return "Disponível";
    case "OUT_OF_STOCK":
      return "Esgotado";
    case "PENDING_VALIDATION":
      return "Cadastro em validação";
    case "DISCONTINUED":
      return "Fora de linha";
  }
}

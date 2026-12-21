import { getSiteUrl } from "./env";

export interface PaymentInitResult {
  configured: boolean;
  provider: string | null;
  status: "PENDING_INTEGRATION" | "CREATED" | "ERROR";
  externalId?: string;
  pixCopyPaste?: string | null;
  pixQrCode?: string | null;
  expiresAt?: string | null;
  message: string;
}

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function firstString(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

function isPixPayload(value: string): boolean {
  const compact = normalizePixPayload(value);
  return /^000201/.test(compact) && /6304[0-9A-F]{4}$/i.test(compact);
}

function normalizePixPayload(value: string): string {
  return value.trim().replace(/\s+/g, "");
}

function isImageValue(value: string): boolean {
  return /^(data:image\/|https?:\/\/)/i.test(value.trim());
}

function extractPix(data: unknown) {
  const root = record(data);
  const payload = record(root?.data) ?? root;
  const payment = record(payload?.payment) ?? payload;
  const pix = record(payment?.pix) ?? record(payload?.pix) ?? payment;
  const qr = record(pix?.qrCode) ?? record(pix?.qrcode) ?? record(pix?.qr_code);
  const directCopyPaste = firstString(
    pix?.copyPaste, pix?.copy_paste, pix?.emv, pix?.brCode, pix?.brcode,
    pix?.payload, pix?.qrCodeText, pix?.qrcode, pix?.qrCode,
    qr?.text, qr?.payload, qr?.copyPaste, qr?.emv,
    payment?.pixCode, payload?.pixCode, payload?.copyPaste, payload?.emv
  );
  const nestedCopyPaste: string[] = [];
  const nestedQrImages: string[] = [];
  const visited = new Set<object>();
  const visit = (value: unknown, path: string, depth: number) => {
    if (depth > 8 || !value || typeof value !== "object" || visited.has(value)) return;
    visited.add(value);
    if (Array.isArray(value)) {
      value.forEach((item, index) => visit(item, `${path}.${index}`, depth + 1));
      return;
    }
    for (const [key, child] of Object.entries(value)) {
      const normalizedKey = key.toLowerCase().replace(/[^a-z0-9]/g, "");
      const childPath = `${path}.${key}`.toLowerCase();
      if (typeof child === "string" && child.trim()) {
        const candidate = child.trim();
        if (isPixPayload(candidate)) nestedCopyPaste.push(normalizePixPayload(candidate));
        if (
          /(qrcode|qrimage|qrbase64|encodedimage)/.test(normalizedKey) &&
          !isPixPayload(candidate)
        ) {
          nestedQrImages.push(candidate);
        }
        if (
          /(copypaste|copyandpaste|pixcode|pixpayload|brcode|emv|qrcodetext|qrcodepayload|pixcopiaecola)/.test(normalizedKey) &&
          !isImageValue(candidate) &&
          !isPixPayload(candidate)
        ) {
          nestedCopyPaste.push(candidate);
        }
        if (
          /(^|\.)(pix|qr|qrcode)(\.|$)/.test(childPath) &&
          /(image|base64|url)/.test(normalizedKey) &&
          !isPixPayload(candidate)
        ) {
          nestedQrImages.push(candidate);
        }
      } else {
        visit(child, childPath, depth + 1);
      }
    }
  };
  visit(data, "", 0);
  const copyPaste = directCopyPaste && !isImageValue(directCopyPaste)
    ? directCopyPaste
    : firstString(...nestedCopyPaste);
  const qrValue = pix?.qrcodeImage ?? pix?.qrCodeImage ?? pix?.qrCodeBase64 ??
    pix?.image ?? pix?.imageUrl ?? pix?.qr_code_url ?? pix?.qrCodeUrl ??
    qr?.base64 ?? qr?.image ?? qr?.url ?? qr?.encodedImage ?? firstString(...nestedQrImages);
  const pixQrCode = typeof qrValue === "string" && qrValue.trim() && !isPixPayload(qrValue)
    ? qrValue.trim()
    : null;
  const externalId = firstString(payment?.id, payload?.id, root?.id, root?.paymentId, payload?.paymentId);
  const expiresAt = firstString(pix?.expiresAt, pix?.expirationDate, payment?.expiresAt, payload?.expiresAt);
  return { pixCopyPaste: copyPaste, pixQrCode, externalId, expiresAt };
}

export interface CreatePixParams {
  orderNumber: string;
  totalCents: number;
  customer: {
    fullName: string;
    cpf: string;
    email: string;
    phone: string;
  };
  shippingAddress: {
    cep: string;
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
  };
  items: {
    name: string;
    unitPriceCents: number;
    quantity: number;
  }[];
}

/**
 * Integração real com a API Pix da Masterfy Pagamentos (https://api.masterfypagamentos.com/v1/payment).
 */
export async function createPaymentIntent(
  params: CreatePixParams
): Promise<PaymentInitResult> {
  const provider = process.env.PAYMENT_PROVIDER?.trim() || "masterfy";
  const apiKey = process.env.PAYMENT_API_KEY?.trim() || null;

  if (!apiKey) {
    return {
      configured: false,
      provider: null,
      status: "PENDING_INTEGRATION",
      message: `Pedido ${params.orderNumber} registrado. A cobrança Pix será ativada assim que PAYMENT_API_KEY for configurada.`,
    };
  }

  const notificationUrl = `${getSiteUrl()}/api/webhooks/masterfy`;

  try {
    const res = await fetch("https://api.masterfypagamentos.com/v1/payment", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: params.totalCents,
        currency: "BRL",
        method: "PIX",
        description: `Pedido ${params.orderNumber} - E-MOTION`,
        notificationUrl,
        externalRef: params.orderNumber,
        payer: {
          name: params.customer.fullName,
          email: params.customer.email,
          taxId: params.customer.cpf,
          phone: params.customer.phone,
        },
        items: params.items.map((item) => ({
          name: item.name,
          price: item.unitPriceCents,
          quantity: item.quantity,
          type: "PHYSICAL",
        })),
        delivery: {
          fee: 0,
          address: {
            country: "BR",
            street: params.shippingAddress.street,
            number: params.shippingAddress.number,
            complement: params.shippingAddress.complement || "",
            district: params.shippingAddress.neighborhood,
            city: params.shippingAddress.city,
            state: params.shippingAddress.state,
            zipCode: params.shippingAddress.cep,
          },
        },
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return {
        configured: true,
        provider,
        status: "ERROR",
        message:
          data?.message ||
          `Não foi possível gerar a cobrança Pix na Masterfy (HTTP ${res.status}).`,
      };
    }

    const { pixCopyPaste, pixQrCode, externalId, expiresAt } = extractPix(data);
    if (!pixCopyPaste && !pixQrCode) {
      return {
        configured: true,
        provider,
        status: "ERROR",
        externalId: externalId || undefined,
        message: "A Masterfy respondeu sem os dados do Pix. A cobrança não foi exibida; entre em contato com a loja antes de tentar pagar novamente.",
      };
    }

    return {
      configured: true,
      provider,
      status: "CREATED",
      externalId: externalId || undefined,
      pixCopyPaste,
      pixQrCode,
      expiresAt,
      message: `Cobrança Pix gerada para o pedido ${params.orderNumber}.`,
    };
  } catch {
    return {
      configured: true,
      provider,
      status: "ERROR",
      message:
        "Erro de comunicação com o provedor Pix. Tente novamente ou acompanhe seu pedido.",
    };
  }
}


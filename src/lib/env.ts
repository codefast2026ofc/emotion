export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
    /\/$/,
    ""
  );
}

export function getWhatsAppNumber(): string | null {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "5511920886058";
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 10 ? digits : null;
}

export function buildWhatsAppLink(message: string): string | null {
  const num = getWhatsAppNumber();
  if (!num) return null;
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

export interface IntegrationStatus {
  payment: { configured: boolean; provider: string | null };
  loggi: { configured: boolean };
  sedex: { configured: boolean };
  whatsapp: { configured: boolean };
  ga4: { configured: boolean };
  metaPixel: { configured: boolean };
  gtm: { configured: boolean };
  adminAuth: { configured: boolean };
}

export function getIntegrationStatus(): IntegrationStatus {
  return {
    payment: {
      configured: Boolean(
        process.env.PAYMENT_PROVIDER && process.env.PAYMENT_API_KEY
      ),
      provider: process.env.PAYMENT_PROVIDER || null,
    },
    loggi: {
      configured: Boolean(
        process.env.LOGGI_CLIENT_ID && process.env.LOGGI_CLIENT_SECRET
      ),
    },
    sedex: {
      configured: Boolean(
        process.env.CORREIOS_SEDEX_TOKEN && process.env.CORREIOS_SEDEX_USER
      ),
    },
    whatsapp: {
      configured: Boolean(getWhatsAppNumber()),
    },
    ga4: {
      configured: Boolean(process.env.NEXT_PUBLIC_GA4_ID),
    },
    metaPixel: {
      configured: Boolean(process.env.NEXT_PUBLIC_META_PIXEL_ID),
    },
    gtm: {
      configured: Boolean(process.env.NEXT_PUBLIC_GTM_ID),
    },
    adminAuth: {
      configured: Boolean(
        process.env.SESSION_SECRET &&
          process.env.SESSION_SECRET.length >= 32 &&
          (process.env.DATABASE_URL ||
            (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD_HASH))
      ),
    },
  };
}

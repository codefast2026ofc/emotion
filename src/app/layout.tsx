import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AnalyticsScripts } from "@/components/AnalyticsScripts";
import { detectOfficialLogoFiles } from "@/lib/brand";
import { readDb } from "@/lib/store-db";
import { buildWhatsAppLink, getSiteUrl } from "@/lib/env";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a0a",
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "E-MOTION — Bicicletas Elétricas e Mobilidade Elétrica no Brasil",
    template: "%s | E-MOTION",
  },
  description:
    "Compre bicicletas elétricas e scooters elétricas na loja oficial E-MOTION. Modelos urbanos, dobráveis e de trilha com entrega para todo o Brasil, pagamento via Pix e parcelamento.",
  keywords: [
    "bicicleta elétrica",
    "bicicletas elétricas",
    "e-bike",
    "comprar bicicleta elétrica",
    "bicicleta elétrica urbana",
    "bicicleta elétrica dobrável",
    "scooter elétrica",
    "mobilidade elétrica",
    "E-MOTION",
    "bicicleta elétrica Brasil",
  ],
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/icon.png",
    apple: "/apple-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "E-MOTION",
    title: "E-MOTION — Bicicletas Elétricas e Mobilidade Elétrica no Brasil",
    description:
      "Bicicletas elétricas e scooters elétricas com especificações verificadas, garantia documentada e entrega para todo o Brasil.",
  },
  twitter: {
    card: "summary_large_image",
    title: "E-MOTION — Bicicletas Elétricas e Mobilidade",
    description:
      "Bicicletas elétricas e scooters elétricas com entrega para todo o Brasil.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const logos = detectOfficialLogoFiles();
  const db = await readDb();
  const whatsappHref = buildWhatsAppLink(
    "Olá, gostaria de informações sobre as bicicletas elétricas da E-MOTION."
  );

  const siteUrl = getSiteUrl();
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "E-MOTION",
        legalName: db.company.legalName,
        url: siteUrl,
        logo: `${siteUrl}/brand/logo-light.png`,
      },
      {
        "@type": "WebSite",
        name: "E-MOTION",
        url: siteUrl,
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteUrl}/catalogo?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <html lang="pt-BR">
      <body className="font-sans min-h-screen flex flex-col bg-white text-[#0a0a0a]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <AnalyticsScripts />
        <CartProvider>
          <Header logoLightSrc={logos.lightSrc} />
          <main className="flex-1">{children}</main>
          <Footer
            logoLightSrc={logos.lightSrc}
            company={db.company}
            whatsappHref={whatsappHref}
          />
        </CartProvider>
      </body>
    </html>
  );
}

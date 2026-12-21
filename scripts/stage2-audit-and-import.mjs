import fs from "fs";
import path from "path";
import crypto from "crypto";

const DATA_FILE = path.join(process.cwd(), "data", "store.json");

const NEW_UNIQUE_MODELS = [
  {
    url: "https://www.condorbike.com.br/bicicleta-eletrica-groove-e-ska-8-velocidades",
    categorySlug: "urbanas",
    variants: [],
  },
  {
    url: "https://www.condorbike.com.br/bicicletas/bicicleta-eletrica-oggi-29-8-0-acelerador-2024",
    categorySlug: "passeio-e-trilha",
    variants: [],
  },
  {
    url: "https://www.condorbike.com.br/bicicletas/bicicleta-eletrica-oggi-29-8-2-cues-10v-2025-110nm",
    categorySlug: "passeio-e-trilha",
    variants: [],
  },
  {
    url: "https://www.condorbike.com.br/bicicletas/bicicleta-eletrica-oggi-29-8-6-cuesxt",
    categorySlug: "passeio-e-trilha",
    variants: [],
  },
  {
    url: "https://www.condorbike.com.br/bicicletas/bicicleta-caloi-mtb-eletrica-e-explorer-2025-250w-504wh",
    categorySlug: "passeio-e-trilha",
    variants: [
      { label: "Preto", color: "Preto" },
      { label: "Verde", color: "Verde" },
      { label: "Vermelho", color: "Vermelho" },
    ],
  },
  {
    url: "https://www.condorbike.com.br/bicicletas/bicicleta-oggi-e-bike-potenza-sport-deore-2025",
    categorySlug: "passeio-e-trilha",
    variants: [],
  },
  {
    url: "https://www.condorbike.com.br/bicicleta-eletrica-aro-29-e-bike-caloi-rush-2025",
    categorySlug: "passeio-e-trilha",
    variants: [],
  },
  {
    url: "https://www.condorbike.com.br/bicicletas/bicicleta-eletrica-oggi-razzo-t130-840wh-130nm-2026",
    categorySlug: "passeio-e-trilha",
    variants: [],
  },
  {
    url: "https://www.condorbike.com.br/bicicleta-eletrica-caloi-e-vibe-lift-2026-full-suspension-500w",
    categorySlug: "passeio-e-trilha",
    variants: [],
  },
  {
    url: "https://www.condorbike.com.br/bicicleta-eletrica-oggi-big-wheel-8-4-2027-eagle-70-12v",
    categorySlug: "passeio-e-trilha",
    variants: [{ label: "Aro 29 SRAM Eagle 70 T-Type 12v" }],
  },
  {
    url: "https://www.condorbike.com.br/scooter-venture-600w-48v20ah",
    categorySlug: "scooters-eletricas",
    variants: [],
  },
  {
    url: "https://www.condorbike.com.br/scooter-eletrica-2025/scotter-urban-500w-48v12ah",
    categorySlug: "scooters-eletricas",
    variants: [],
  },
  {
    url: "https://www.condorbike.com.br/bicicletas/scooter-eletrica-evo-1000w-60v-20ah-preto",
    categorySlug: "scooters-eletricas",
    variants: [
      { label: "Preto", color: "Preto" },
      { label: "Cinza", color: "Cinza" },
    ],
  },
  {
    url: "https://www.condorbike.com.br/scooter-eletrica-yoyo-racing-n9-1000w-32kmh-bateria-removivel",
    categorySlug: "scooters-eletricas",
    variants: [],
  },
  {
    url: "https://www.condorbike.com.br/scooter-eletrica-gts-dongfeng-1000w-aro-14-48v-20ah",
    categorySlug: "scooters-eletricas",
    variants: [],
  },
  {
    url: "https://www.condorbike.com.br/scooter-eletrica-evo-pop-800w-aro-14-bateria-de-litio-removivel-48v-20ah-preta",
    categorySlug: "scooters-eletricas",
    variants: [],
  },
  {
    url: "https://www.condorbike.com.br/scooter-eletrica-gts-phantom-500w-preta-com-bateria-de-litio-removivel",
    categorySlug: "scooters-eletricas",
    variants: [],
  },
];

function decodeHtml(str) {
  return str
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&ccedil;/gi, "ç")
    .replace(/&atilde;/gi, "ã")
    .replace(/&otilde;/gi, "õ")
    .replace(/&aacute;/gi, "á")
    .replace(/&eacute;/gi, "é")
    .replace(/&iacute;/gi, "í")
    .replace(/&oacute;/gi, "ó")
    .replace(/&uacute;/gi, "ú")
    .replace(/&acirc;/gi, "â")
    .replace(/&ecirc;/gi, "ê")
    .replace(/&ocirc;/gi, "ô")
    .replace(/&agrave;/gi, "à");
}

function stripTags(html) {
  return decodeHtml(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>|<\/li>|<\/h\d>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
      .replace(/[ \t]+/g, " ")
      .replace(/\n\s*\n+/g, "\n")
      .trim()
  );
}

function slugify(input) {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 95);
}

function extractJsonLdProducts(html) {
  const matches = [
    ...html.matchAll(
      /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
    ),
  ];
  for (const m of matches) {
    try {
      const parsed = JSON.parse(m[1].trim());
      if (parsed && parsed["@type"] === "Product") return parsed;
      if (Array.isArray(parsed)) {
        const found = parsed.find((x) => x && x["@type"] === "Product");
        if (found) return found;
      }
      if (parsed && Array.isArray(parsed["@graph"])) {
        const found = parsed["@graph"].find(
          (x) => x && x["@type"] === "Product"
        );
        if (found) return found;
      }
    } catch {
      // ignora JSON-LD inválido
    }
  }
  return null;
}

function extractPowerWatts(text) {
  const m = text.match(/(\d{3,4})\s*W\b/i);
  return m ? Number(m[1]) : null;
}

function extractRangeKm(text) {
  const m = text.match(/autonomia[^\d]{0,25}(?:at[eé]\s*)?(\d{2,3})\s*km/i);
  return m ? Number(m[1]) : null;
}

function extractMaxSpeedKmh(text) {
  const m = text.match(
    /velocidade(?:\s+m[aá]x(?:ima|\.))?[^\d]{0,25}(\d{2})\s*km\/?h/i
  );
  return m ? Number(m[1]) : null;
}

function extractBattery(text) {
  const m = text.match(/(\d{2}V[\s,/]*\d+(?:[.,]\d+)?\s*Ah|\d{3,4}\s*Wh)/i);
  return m ? m[1].trim() : null;
}

function extractWeightKg(text) {
  const m = text.match(/peso[^\d]{0,20}(\d{1,2}(?:[.,]\d{1,2})?)\s*kg/i);
  return m ? Number(m[1].replace(",", ".")) : null;
}

function extractChargingTime(text) {
  const m = text.match(
    /(?:recarga|carregamento)[^\d]{0,25}(\d+\s*(?:a|-|–)\s*\d+\s*h(?:oras?)?|\d+\s*h(?:oras?)?)/i
  );
  return m ? m[1].trim() : null;
}

function detectBrand(name, rawBrand) {
  const isGeneric = !rawBrand || /^padr[aã]o$/i.test(rawBrand);
  const matched = [
    [/\bcaloi\b/i, "Caloi"],
    [/\boggi\b/i, "Oggi"],
    [/\bstreetgo\b/i, "Streetgo"],
    [/\bgts\b/i, "GTS"],
    [/\bkonnan\b|\bthunder\b/i, "Konnan"],
    [/\bgroove\b/i, "Groove"],
    [/\byoyo\b/i, "Yoyo"],
    [/\bevo\b/i, "Evo"],
    [/\bventure\b/i, "Venture"],
  ].find(([re]) => re.test(name))?.[1];
  if (isGeneric) return matched || "Marca pendente";
  return rawBrand.charAt(0).toUpperCase() + rawBrand.slice(1).toLowerCase();
}

async function fetchProduct(entry) {
  const res = await fetch(entry.url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; EMotionCatalogImporter/1.0)",
      Accept: "text/html,application/xhtml+xml",
    },
  });
  if (!res.ok) {
    return { ok: false, url: entry.url, reason: `HTTP ${res.status}` };
  }

  const buffer = await res.arrayBuffer();
  const contentType = res.headers.get("content-type") || "";
  const decoder = contentType.toLowerCase().includes("iso-8859-1")
    ? new TextDecoder("iso-8859-1")
    : new TextDecoder("utf-8");
  const html = decoder.decode(buffer);

  const ld = extractJsonLdProducts(html);
  const titleMatch = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const ogImgMatch = html.match(
    /<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i
  );
  const ogDescMatch = html.match(
    /<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i
  );

  const name = (
    ld?.name
      ? decodeHtml(String(ld.name))
      : titleMatch
      ? stripTags(titleMatch[1])
      : ""
  ).trim();
  if (!name) {
    return { ok: false, url: entry.url, reason: "Nome não encontrado" };
  }

  const rawDesc = ld?.description
    ? stripTags(String(ld.description))
    : ogDescMatch
    ? decodeHtml(ogDescMatch[1]).trim()
    : "";

  const fullText = `${name}\n${rawDesc}`;

  const rawImages = [];
  if (ld?.image) {
    if (Array.isArray(ld.image)) rawImages.push(...ld.image);
    else rawImages.push(String(ld.image));
  }
  if (ogImgMatch?.[1]) rawImages.push(ogImgMatch[1]);
  const uniqueImages = [
    ...new Set(rawImages.filter((u) => /^https?:\/\//i.test(u))),
  ].slice(0, 6);

  const refPriceRaw = ld?.offers?.price ?? ld?.offers?.[0]?.price ?? null;
  const refPriceCents =
    refPriceRaw != null &&
    !Number.isNaN(Number(String(refPriceRaw).replace(",", ".")))
      ? Math.round(Number(String(refPriceRaw).replace(",", ".")) * 100)
      : null;

  const sku = ld?.sku
    ? String(ld.sku).trim()
    : `CONDOR-${slugify(name).slice(0, 18).toUpperCase()}`;
  const manufacturer = detectBrand(
    name,
    ld?.brand?.name ? decodeHtml(String(ld.brand.name)).trim() : ""
  );

  const now = new Date().toISOString();
  const slug = slugify(name);

  return {
    ok: true,
    product: {
      id: crypto.randomUUID(),
      slug,
      sku,
      name,
      categorySlug: entry.categorySlug,
      shortDescription: rawDesc.slice(0, 220),
      description: rawDesc.slice(0, 4000),
      priceCents: null,
      promoPriceCents: null,
      costCents: null,
      supplierReferencePriceCents: refPriceCents,
      supplierSourceUrl: entry.url,
      supplierFulfillment: true,
      reviewStatus: "PENDING_REVIEW",
      reviewNotes:
        "Importado em modo rascunho na Etapa 2. Validar autorização de imagens/descrição, custo de atacado, preço E-MOTION, disponibilidade e garantia antes de publicar.",
      installmentsMax: null,
      installmentsInterestFree: false,
      stockQuantity: null,
      availability: "PENDING_VALIDATION",
      featured: false,
      published: false,
      dataValidated: false,
      manufacturer,
      variants: entry.variants,
      images: uniqueImages.map((url, idx) => ({
        url,
        alt: name,
        isPrimary: idx === 0,
      })),
      specs: {
        powerWatts: extractPowerWatts(fullText),
        battery: extractBattery(fullText),
        declaredRangeKm: extractRangeKm(fullText),
        rangeNote: null,
        maxSpeedKmh: extractMaxSpeedKmh(fullText),
        speedNote: null,
        chargingTimeHours: extractChargingTime(fullText),
        weightKg: extractWeightKg(fullText),
        dimensionsCm: null,
        frameMaterial: null,
        brakes: null,
        tires: null,
        maxLoadKg: null,
        warrantySummary: null,
        includedAccessories: null,
        lithiumShippingRestricted: true,
        packageWeightKg: null,
        packageDimensionsCm: null,
      },
      createdAt: now,
      updatedAt: now,
    },
  };
}

async function main() {
  const db = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));

  // 1. Auditar os 6 existentes
  const audit6 = db.products.map((p) => ({
    sku: p.sku,
    name: p.name,
    manufacturer: p.manufacturer,
    images: p.images.length,
    missingSpecs: [
      p.specs.powerWatts == null ? "potencia" : null,
      !p.specs.battery ? "bateria" : null,
      p.specs.declaredRangeKm == null ? "autonomia" : null,
      p.specs.maxSpeedKmh == null ? "velocidade_max" : null,
      !p.specs.chargingTimeHours ? "tempo_recarga" : null,
      p.specs.weightKg == null ? "peso" : null,
      !p.specs.warrantySummary ? "garantia" : null,
    ].filter(Boolean),
    published: p.published,
    priceCents: p.priceCents,
    costCents: p.costCents,
  }));

  // 2. Garantir categoria scooters-eletricas
  if (!db.categories.some((c) => c.slug === "scooters-eletricas")) {
    db.categories.push({
      id: "cat-scooters",
      slug: "scooters-eletricas",
      name: "Scooters elétricas",
      description:
        "Scooters elétricas urbanas sujeitas à legislação de trânsito aplicável.",
      active: true,
      order: 5,
    });
  }

  // 3. Agrupar variações da Konnan Thunder no produto já existente (SKU 4047)
  const thunder = db.products.find((p) => p.sku === "4047");
  if (thunder && (!thunder.variants || thunder.variants.length === 0)) {
    thunder.variants = [
      { label: "Preto/Laranja", color: "Preto/Laranja" },
      { label: "Preto/Branco", color: "Preto/Branco" },
      { label: "Branco", color: "Branco" },
      { label: "Cinza", color: "Cinza" },
    ];
  }

  // 4. Importar novos modelos únicos
  const imported = [];
  const skipped = [];

  for (const entry of NEW_UNIQUE_MODELS) {
    try {
      const res = await fetchProduct(entry);
      if (!res.ok) {
        skipped.push({ url: entry.url, reason: res.reason });
        continue;
      }
      const p = res.product;
      const dup = db.products.some(
        (ex) =>
          ex.slug === p.slug ||
          ex.sku === p.sku ||
          ex.supplierSourceUrl === p.supplierSourceUrl
      );
      if (dup) {
        skipped.push({ url: entry.url, reason: `Duplicado (SKU ${p.sku})` });
        continue;
      }
      db.products.push(p);
      imported.push({
        sku: p.sku,
        name: p.name,
        manufacturer: p.manufacturer,
        category: p.categorySlug,
        images: p.images.length,
        variants: p.variants.length,
      });
    } catch (err) {
      skipped.push({
        url: entry.url,
        reason: err instanceof Error ? err.message : String(err),
      });
    }
  }

  db.auditLogs.unshift({
    id: crypto.randomUUID(),
    at: new Date().toISOString(),
    actor: "IMPORTER_SCRIPT",
    action: "STAGE2_CATALOG_IMPORT",
    entity: "PRODUCT",
    metadata: {
      importedCount: imported.length,
      totalInDb: db.products.length,
    },
  });

  const tmp = `${DATA_FILE}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmp, DATA_FILE);

  console.log(
    JSON.stringify(
      {
        audit6,
        importedCount: imported.length,
        imported,
        skipped,
        totalProductsInDb: db.products.length,
        anyPublished: db.products.some((p) => p.published),
        anyWithPrice: db.products.some((p) => p.priceCents !== null),
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

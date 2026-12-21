import fs from "fs";
import path from "path";
import crypto from "crypto";

const DATA_FILE = path.join(process.cwd(), "data", "store.json");

// Amostra inicial representativa de modelos elétricos encontrados no sitemap da Condor Bike
const SAMPLE_URLS = [
  {
    url: "https://www.condorbike.com.br/bicicletas/bicicleta-eletrica-caloi-mobylette-r20-aro-20-500w-azul-2026",
    categorySlug: "urbanas",
  },
  {
    url: "https://www.condorbike.com.br/bicicletas/bicicleta-eletrica-streetgo-20-s12",
    categorySlug: "urbanas",
  },
  {
    url: "https://www.condorbike.com.br/bicicleta-eletrica-gts-black-fish-500w-para-mobilidade-urbana-pretabege-2026",
    categorySlug: "urbanas",
  },
  {
    url: "https://www.condorbike.com.br/bicicletas/bicicleta-eletrica-caloi-e-vibe-explorer-suv-10v-350w-630wh",
    categorySlug: "passeio-e-trilha",
  },
  {
    url: "https://www.condorbike.com.br/bicicletas/bicicleta-eletrica-oggi-8-3-cues-11v-2026-shimano-ep6-630wh",
    categorySlug: "passeio-e-trilha",
  },
  {
    url: "https://www.condorbike.com.br/bicicleta-eletrica-konnan-thunder-1000w-48v-182ah-fat-aro-20",
    categorySlug: "passeio-e-trilha",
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
  const matches = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  for (const m of matches) {
    try {
      const parsed = JSON.parse(m[1].trim());
      if (parsed && parsed["@type"] === "Product") return parsed;
      if (Array.isArray(parsed)) {
        const found = parsed.find((x) => x && x["@type"] === "Product");
        if (found) return found;
      }
      if (parsed && Array.isArray(parsed["@graph"])) {
        const found = parsed["@graph"].find((x) => x && x["@type"] === "Product");
        if (found) return found;
      }
    } catch {
      // ignora blocos JSON-LD inválidos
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
  const m = text.match(/velocidade(?:\s+m[aá]x(?:ima|\.))?[^\d]{0,25}(\d{2})\s*km\/?h/i);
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
  const m = text.match(/(?:recarga|carregamento)[^\d]{0,25}(\d+\s*(?:a|-|–)\s*\d+\s*h(?:oras?)?|\d+\s*h(?:oras?)?)/i);
  return m ? m[1].trim() : null;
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
  const ogImgMatch = html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i);
  const ogDescMatch = html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i);

  const name = (ld?.name ? decodeHtml(String(ld.name)) : titleMatch ? stripTags(titleMatch[1]) : "").trim();
  if (!name) {
    return { ok: false, url: entry.url, reason: "Nome do produto não encontrado" };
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
  const uniqueImages = [...new Set(rawImages.filter((u) => /^https?:\/\//i.test(u)))].slice(0, 6);

  const refPriceRaw = ld?.offers?.price ?? ld?.offers?.[0]?.price ?? null;
  const refPriceCents =
    refPriceRaw != null && !Number.isNaN(Number(String(refPriceRaw).replace(",", ".")))
      ? Math.round(Number(String(refPriceRaw).replace(",", ".")) * 100)
      : null;

  const sku = ld?.sku ? String(ld.sku).trim() : `CONDOR-${slugify(name).slice(0, 18).toUpperCase()}`;
  const rawBrand = ld?.brand?.name ? decodeHtml(String(ld.brand.name)).trim() : "";
  const isGenericBrand = !rawBrand || /^padr[aã]o$/i.test(rawBrand);
  const brandFromName = [
    [/\bcaloi\b/i, "Caloi"],
    [/\boggi\b/i, "Oggi"],
    [/\bstreetgo\b/i, "Streetgo"],
    [/\bgts\b/i, "GTS"],
    [/\bkonnan\b|\bthunder\b/i, "Konnan"],
    [/\bgroove\b/i, "Groove"],
  ].find(([re]) => re.test(name))?.[1];
  const manufacturer = isGenericBrand
    ? brandFromName || "Marca pendente"
    : rawBrand.charAt(0).toUpperCase() + rawBrand.slice(1).toLowerCase();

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
      // REGRA COMERCIAL: nunca usar preço público do fornecedor como preço final E-MOTION
      priceCents: null,
      promoPriceCents: null,
      costCents: null,
      supplierReferencePriceCents: refPriceCents,
      supplierSourceUrl: entry.url,
      supplierFulfillment: true,
      reviewStatus: "PENDING_REVIEW",
      reviewNotes:
        "Importado em modo rascunho a partir do site público da Condor Bike. Validar autorização de uso de imagens/descrições, custo real de atacado, preço de venda E-MOTION, disponibilidade e garantia antes de publicar.",
      installmentsMax: null,
      installmentsInterestFree: false,
      stockQuantity: null,
      availability: "PENDING_VALIDATION",
      featured: false,
      published: false,
      dataValidated: false,
      manufacturer,
      variants: [],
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
  if (!fs.existsSync(DATA_FILE)) {
    throw new Error(`Arquivo de banco não encontrado: ${DATA_FILE}`);
  }
  const db = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  const imported = [];
  const skipped = [];

  for (const entry of SAMPLE_URLS) {
    try {
      const result = await fetchProduct(entry);
      if (!result.ok) {
        skipped.push({ url: entry.url, reason: result.reason });
        continue;
      }
      const p = result.product;
      const exists = db.products.some(
        (existing) =>
          existing.slug === p.slug ||
          existing.sku === p.sku ||
          existing.supplierSourceUrl === p.supplierSourceUrl
      );
      if (exists) {
        skipped.push({ url: entry.url, reason: "Duplicado (já existe no banco)" });
        continue;
      }
      db.products.push(p);
      imported.push({
        name: p.name,
        sku: p.sku,
        manufacturer: p.manufacturer,
        imagesCount: p.images.length,
        hasRefPrice: p.supplierReferencePriceCents != null,
        powerWatts: p.specs.powerWatts,
        battery: p.specs.battery,
      });
    } catch (err) {
      skipped.push({ url: entry.url, reason: err instanceof Error ? err.message : String(err) });
    }
  }

  db.auditLogs.unshift({
    id: crypto.randomUUID(),
    at: new Date().toISOString(),
    actor: "IMPORTER_SCRIPT",
    action: "SUPPLIER_SAMPLE_IMPORTED",
    entity: "PRODUCT",
    metadata: { count: imported.length, source: "condorbike.com.br" },
  });

  const tmp = `${DATA_FILE}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmp, DATA_FILE);

  console.log(JSON.stringify({ importedCount: imported.length, imported, skipped }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

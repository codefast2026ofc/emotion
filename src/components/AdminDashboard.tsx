"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Pencil, Plus, Trash2, X } from "lucide-react";
import type { Category, CompanyInfo, Order, Product } from "@/types/store";
import type { IntegrationStatus } from "@/lib/env";
import { availabilityLabel, formatBRL } from "@/lib/format";

interface AdminDashboardProps {
  adminEmail: string;
  initialProducts: Product[];
  initialOrders: Order[];
  initialCompany: CompanyInfo;
  categories: Category[];
  integrations: IntegrationStatus;
}

function centsToInput(cents: number | null | undefined): string {
  if (typeof cents !== "number" || Number.isNaN(cents)) return "";
  return (cents / 100).toFixed(2);
}

function inputToCents(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s/g, "").replace(",", ".");
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (Number.isNaN(num) || num < 0) return null;
  return Math.round(num * 100);
}

function computeMargin(
  costCents: number | null | undefined,
  saleCents: number | null | undefined
): { profitCents: number; marginPct: number } | null {
  if (
    typeof costCents !== "number" ||
    typeof saleCents !== "number" ||
    saleCents <= 0
  ) {
    return null;
  }
  const profitCents = saleCents - costCents;
  const marginPct = (profitCents / saleCents) * 100;
  return { profitCents, marginPct };
}

export function AdminDashboard({
  adminEmail,
  initialProducts,
  initialOrders,
  initialCompany,
  categories,
  integrations,
}: AdminDashboardProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"produtos" | "pedidos" | "config">(
    "produtos"
  );
  const [productFilter, setProductFilter] = useState<
    "todos" | "pendentes" | "publicados" | "rascunhos"
  >("todos");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("TODOS");
  const [orderSearch, setOrderSearch] = useState("");
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [company, setCompany] = useState<CompanyInfo>(initialCompany);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Estado de edição/cadastro
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [sku, setSku] = useState("");
  const [categorySlug, setCategorySlug] = useState(
    categories[0]?.slug || "urbanas"
  );
  const [manufacturer, setManufacturer] = useState("Condor");
  const [costReais, setCostReais] = useState("");
  const [priceReais, setPriceReais] = useState("");
  const [promoPriceReais, setPromoPriceReais] = useState("");
  const [stockQuantity, setStockQuantity] = useState("");
  const [powerWatts, setPowerWatts] = useState("");
  const [battery, setBattery] = useState("");
  const [declaredRangeKm, setDeclaredRangeKm] = useState("");
  const [maxSpeedKmh, setMaxSpeedKmh] = useState("");
  const [chargingTimeHours, setChargingTimeHours] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [dimensionsCm, setDimensionsCm] = useState("");
  const [warrantySummary, setWarrantySummary] = useState("");
  const [includedAccessories, setIncludedAccessories] = useState("");
  const [imageUrlsText, setImageUrlsText] = useState("");
  const [variantsText, setVariantsText] = useState("");
  const [availability, setAvailability] = useState<Product["availability"]>(
    "PENDING_VALIDATION"
  );
  const [reviewStatus, setReviewStatus] = useState<
    NonNullable<Product["reviewStatus"]>
  >("PENDING_REVIEW");
  const [reviewNotes, setReviewNotes] = useState("");
  const [published, setPublished] = useState(false);
  const [featured, setFeatured] = useState(false);
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [supplierSourceUrl, setSupplierSourceUrl] = useState("");
  const [supplierRefReais, setSupplierRefReais] = useState("");
  const [supplierDiscountPct, setSupplierDiscountPct] = useState("40");
  const [costSource, setCostSource] = useState<
    "SUPPLIER_DISCOUNT_ESTIMATE" | "MANUAL" | null
  >(null);

  const liveMargin = useMemo(() => {
    const cost = inputToCents(costReais);
    const sale = inputToCents(promoPriceReais) ?? inputToCents(priceReais);
    return computeMargin(cost, sale);
  }, [costReais, priceReais, promoPriceReais]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (productFilter === "pendentes") {
        return (
          (p.reviewStatus || "PENDING_REVIEW") === "PENDING_REVIEW" ||
          !p.priceCents
        );
      }
      if (productFilter === "publicados") return p.published;
      if (productFilter === "rascunhos") return !p.published;
      return true;
    });
  }, [products, productFilter]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== "TODOS" && o.status !== orderStatusFilter) {
        return false;
      }
      if (q) {
        const hay = `${o.orderNumber} ${o.customer.fullName} ${o.customer.email}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, orderStatusFilter, orderSearch]);

  const pendingCount = useMemo(
    () =>
      products.filter(
        (p) =>
          (p.reviewStatus || "PENDING_REVIEW") === "PENDING_REVIEW" ||
          !p.priceCents
      ).length,
    [products]
  );

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setSku("");
    setCategorySlug(categories[0]?.slug || "urbanas");
    setManufacturer("Condor");
    setCostReais("");
    setPriceReais("");
    setPromoPriceReais("");
    setStockQuantity("");
    setPowerWatts("");
    setBattery("");
    setDeclaredRangeKm("");
    setMaxSpeedKmh("");
    setChargingTimeHours("");
    setWeightKg("");
    setDimensionsCm("");
    setWarrantySummary("");
    setIncludedAccessories("");
    setImageUrlsText("");
    setVariantsText("");
    setShortDescription("");
    setDescription("");
    setAvailability("PENDING_VALIDATION");
    setReviewStatus("PENDING_REVIEW");
    setReviewNotes("");
    setSupplierSourceUrl("");
    setSupplierRefReais("");
    setSupplierDiscountPct("40");
    setCostSource(null);
    setPublished(false);
    setFeatured(false);
  };

  const loadProductForEdit = (p: Product) => {
    setEditingId(p.id);
    setName(p.name);
    setSlug(p.slug);
    setSku(p.sku);
    setCategorySlug(p.categorySlug);
    setManufacturer(p.manufacturer);
    setCostReais(centsToInput(p.costCents));
    setPriceReais(centsToInput(p.priceCents));
    setPromoPriceReais(centsToInput(p.promoPriceCents));
    setStockQuantity(p.stockQuantity != null ? String(p.stockQuantity) : "");
    setPowerWatts(p.specs.powerWatts != null ? String(p.specs.powerWatts) : "");
    setBattery(p.specs.battery || "");
    setDeclaredRangeKm(
      p.specs.declaredRangeKm != null ? String(p.specs.declaredRangeKm) : ""
    );
    setMaxSpeedKmh(
      p.specs.maxSpeedKmh != null ? String(p.specs.maxSpeedKmh) : ""
    );
    setChargingTimeHours(p.specs.chargingTimeHours || "");
    setWeightKg(p.specs.weightKg != null ? String(p.specs.weightKg) : "");
    setDimensionsCm(p.specs.dimensionsCm || "");
    setWarrantySummary(p.specs.warrantySummary || "");
    setIncludedAccessories(p.specs.includedAccessories || "");
    setImageUrlsText(p.images.map((i) => i.url).join("\n"));
    setVariantsText((p.variants || []).map((v) => v.label).join("\n"));
    setShortDescription(p.shortDescription || "");
    setDescription(p.description || "");
    setAvailability(p.availability);
    setReviewStatus(p.reviewStatus || "PENDING_REVIEW");
    setReviewNotes(p.reviewNotes || "");
    setSupplierSourceUrl(p.supplierSourceUrl || "");
    setSupplierRefReais(centsToInput(p.supplierReferencePriceCents));
    setSupplierDiscountPct(
      p.supplierDiscountPercent != null
        ? String(p.supplierDiscountPercent)
        : "40"
    );
    setCostSource(p.costSource ?? null);
    setPublished(p.published);
    setFeatured(p.featured);
    setFeedback(null);
    setErrorMsg(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);

    const parsedCost = inputToCents(costReais);
    const parsedPrice = inputToCents(priceReais);
    const parsedPromo = inputToCents(promoPriceReais);
    const parsedRefPrice = inputToCents(supplierRefReais);
    const parsedDiscount = supplierDiscountPct.trim()
      ? Number(supplierDiscountPct.replace(",", "."))
      : 40;
    const parsedStock = stockQuantity.trim() ? Number(stockQuantity) : null;

    const images = imageUrlsText
      .split("\n")
      .map((u) => u.trim())
      .filter(Boolean)
      .map((url, idx) => ({
        url,
        alt: name.trim(),
        isPrimary: idx === 0,
      }));

    const variants = variantsText
      .split("\n")
      .map((v) => v.trim())
      .filter(Boolean)
      .map((label) => ({ label }));

    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(editingId ? { id: editingId } : {}),
        name,
        slug,
        sku,
        categorySlug,
        manufacturer,
        shortDescription,
        description: description || shortDescription,
        costCents: parsedCost,
        costSource: parsedCost != null ? costSource ?? "MANUAL" : null,
        supplierDiscountPercent: Number.isNaN(parsedDiscount)
          ? 40
          : parsedDiscount,
        priceCents: parsedPrice,
        promoPriceCents: parsedPromo,
        supplierReferencePriceCents: parsedRefPrice,
        supplierSourceUrl: supplierSourceUrl.trim() || null,
        supplierFulfillment: true,
        reviewStatus,
        reviewNotes: reviewNotes.trim() || null,
        stockQuantity:
          parsedStock !== null && !Number.isNaN(parsedStock)
            ? parsedStock
            : null,
        availability,
        published,
        featured,
        dataValidated:
          availability === "AVAILABLE" &&
          parsedPrice !== null &&
          reviewStatus === "APPROVED",
        variants,
        images,
        specs: {
          powerWatts: powerWatts.trim() ? Number(powerWatts) : null,
          battery: battery.trim() || null,
          declaredRangeKm: declaredRangeKm.trim()
            ? Number(declaredRangeKm)
            : null,
          maxSpeedKmh: maxSpeedKmh.trim() ? Number(maxSpeedKmh) : null,
          chargingTimeHours: chargingTimeHours.trim() || null,
          weightKg: weightKg.trim() ? Number(weightKg.replace(",", ".")) : null,
          dimensionsCm: dimensionsCm.trim() || null,
          warrantySummary: warrantySummary.trim() || null,
          includedAccessories: includedAccessories.trim() || null,
          lithiumShippingRestricted: true,
        },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Erro ao salvar produto.");
      return;
    }

    const saved = data.product as Product;
    setProducts((prev) =>
      editingId
        ? prev.map((p) => (p.id === saved.id ? saved : p))
        : [saved, ...prev]
    );
    resetForm();
    setFeedback(
      editingId
        ? "Produto atualizado com sucesso."
        : "Produto cadastrado como rascunho/configurado."
    );
  };

  const handleToggleStock = async (p: Product) => {
    setFeedback(null);
    setErrorMsg(null);
    const nextAvailability: Product["availability"] =
      p.availability === "OUT_OF_STOCK" ? "AVAILABLE" : "OUT_OF_STOCK";
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...p,
        availability: nextAvailability,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Não foi possível alterar disponibilidade.");
      return;
    }
    const saved = data.product as Product;
    setProducts((prev) => prev.map((x) => (x.id === saved.id ? saved : x)));
    setFeedback(
      nextAvailability === "OUT_OF_STOCK"
        ? `"${saved.name}" marcado como Esgotado.`
        : `"${saved.name}" marcado como Disponível.`
    );
  };

  const handleTogglePublish = async (p: Product) => {
    setFeedback(null);
    setErrorMsg(null);
    const nextPublished = !p.published;
    if (nextPublished && (!p.priceCents || p.priceCents <= 0)) {
      setErrorMsg(
        `Defina manualmente o preço de venda da E-MOTION para "${p.name}" antes de publicar.`
      );
      return;
    }
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...p,
        published: nextPublished,
        reviewStatus: nextPublished ? "APPROVED" : p.reviewStatus,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Não foi possível alterar publicação.");
      return;
    }
    const saved = data.product as Product;
    setProducts((prev) => prev.map((x) => (x.id === saved.id ? saved : x)));
    setFeedback(
      nextPublished
        ? `"${saved.name}" publicado na loja.`
        : `"${saved.name}" movido para rascunho.`
    );
  };

  const handleDeleteProduct = async (id: string) => {
    setFeedback(null);
    setErrorMsg(null);
    const res = await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      if (editingId === id) resetForm();
      setFeedback("Produto removido.");
    }
  };

  const handleUpdateOrder = async (
    id: string,
    payload: { status?: Order["status"]; trackingCode?: string | null }
  ) => {
    setFeedback(null);
    setErrorMsg(null);
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...payload }),
    });
    const data = await res.json();
    if (res.ok && data.order) {
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? (data.order as Order) : o))
      );
      setFeedback("Pedido atualizado.");
    } else {
      setErrorMsg(data.error || "Falha ao atualizar pedido.");
    }
  };

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(company),
    });
    const data = await res.json();
    if (res.ok) {
      setCompany(data.company as CompanyInfo);
      setFeedback("Dados institucionais atualizados.");
    } else {
      setErrorMsg(data.error || "Falha ao salvar dados da empresa.");
    }
  };

  return (
    <div className="bg-[#f5f6f8] min-h-[70vh] py-10">
      <div className="container-emotion space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-[#e4e7ec] rounded-lg p-5">
          <div>
            <h1 className="text-2xl font-semibold text-[#0a0a0a]">
              Painel Administrativo
            </h1>
            <p className="text-xs text-[#525866] mt-0.5">
              Sessão autenticada: {adminEmail} · Custos e margens são visíveis
              apenas nesta área interna.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="btn-secondary py-2 px-4 text-sm"
          >
            <LogOut size={15} />
            Sair
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ["produtos", `Produtos (${products.length})`],
              ["pedidos", `Pedidos (${orders.length})`],
              ["config", "Empresa e integrações"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTab(key);
                setFeedback(null);
                setErrorMsg(null);
              }}
              className={`px-4 py-2.5 rounded-md text-sm font-medium border ${
                tab === key
                  ? "bg-[#0a0a0a] text-white border-[#0a0a0a]"
                  : "bg-white text-[#0a0a0a] border-[#e4e7ec] hover:border-[#0a0a0a]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {feedback && (
          <div className="p-3.5 rounded-md bg-white border border-[#0066ff] text-sm text-[#0a0a0a]">
            {feedback}
          </div>
        )}
        {errorMsg && (
          <div className="p-3.5 rounded-md bg-red-50 border border-red-200 text-sm text-red-800">
            {errorMsg}
          </div>
        )}

        {tab === "produtos" && (
          <div className="space-y-6">
            <form
              onSubmit={handleSaveProduct}
              className="bg-white border border-[#e4e7ec] rounded-lg p-6 space-y-5"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  {editingId ? (
                    <Pencil size={18} className="text-[#0066ff]" />
                  ) : (
                    <Plus size={18} className="text-[#0066ff]" />
                  )}
                  <h2 className="text-lg font-semibold text-[#0a0a0a]">
                    {editingId
                      ? "Editar produto"
                      : "Cadastrar novo produto"}
                  </h2>
                </div>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#525866] hover:text-[#0a0a0a]"
                  >
                    <X size={14} />
                    Cancelar edição
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="lg:col-span-2">
                  <label className="block text-xs font-medium text-[#525866] mb-1">
                    Nome comercial
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525866] mb-1">
                    Slug da URL
                  </label>
                  <input
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase())}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525866] mb-1">
                    SKU
                  </label>
                  <input
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525866] mb-1">
                    Categoria
                  </label>
                  <select
                    value={categorySlug}
                    onChange={(e) => setCategorySlug(e.target.value)}
                    className="input-field"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525866] mb-1">
                    Marca / Fabricante
                  </label>
                  <input
                    value={manufacturer}
                    onChange={(e) => setManufacturer(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525866] mb-1">
                    Disponibilidade
                  </label>
                  <select
                    value={availability}
                    onChange={(e) =>
                      setAvailability(e.target.value as Product["availability"])
                    }
                    className="input-field"
                  >
                    <option value="PENDING_VALIDATION">
                      Cadastro em validação
                    </option>
                    <option value="AVAILABLE">Disponível</option>
                    <option value="OUT_OF_STOCK">Indisponível</option>
                    <option value="DISCONTINUED">Fora de linha</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525866] mb-1">
                    Status de revisão
                  </label>
                  <select
                    value={reviewStatus}
                    onChange={(e) =>
                      setReviewStatus(
                        e.target.value as NonNullable<Product["reviewStatus"]>
                      )
                    }
                    className="input-field"
                  >
                    <option value="PENDING_REVIEW">Pendente de revisão</option>
                    <option value="APPROVED">Aprovado</option>
                    <option value="REJECTED">Rejeitado</option>
                  </select>
                </div>
              </div>

              {/* Bloco financeiro interno */}
              <div className="p-4 rounded-md bg-[#f5f6f8] border border-[#e4e7ec] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0a0a0a]">
                    Precificação interna (custos e descontos não aparecem na
                    loja)
                  </p>
                  {costSource && (
                    <span
                      className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                        costSource === "SUPPLIER_DISCOUNT_ESTIMATE"
                          ? "bg-[#e8f1ff] text-[#0052cc]"
                          : "bg-amber-50 text-amber-800 border border-amber-200"
                      }`}
                    >
                      {costSource === "SUPPLIER_DISCOUNT_ESTIMATE"
                        ? `Custo estimado (${supplierDiscountPct || 40}% sobre referência)`
                        : "Custo informado manualmente"}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-medium text-[#525866] mb-1">
                      Preço público fornecedor (R$)
                    </label>
                    <input
                      placeholder="Ex: 5000.00"
                      value={supplierRefReais}
                      onChange={(e) => setSupplierRefReais(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#525866] mb-1">
                      Desconto negociado (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      value={supplierDiscountPct}
                      onChange={(e) => setSupplierDiscountPct(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const refCents = inputToCents(supplierRefReais);
                      const pct = Number(
                        supplierDiscountPct.replace(",", ".")
                      );
                      if (
                        refCents != null &&
                        !Number.isNaN(pct) &&
                        pct >= 0 &&
                        pct <= 100
                      ) {
                        const estimatedCents = Math.round(
                          refCents * (1 - pct / 100)
                        );
                        setCostReais(centsToInput(estimatedCents));
                        setCostSource("SUPPLIER_DISCOUNT_ESTIMATE");
                      }
                    }}
                    className="btn-dark py-2.5 px-4 text-xs"
                  >
                    Aplicar desconto ({supplierDiscountPct || 40}%)
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#525866] mb-1">
                      Custo de aquisição (R$)
                    </label>
                    <input
                      placeholder="Ex: 3000.00"
                      value={costReais}
                      onChange={(e) => {
                        setCostReais(e.target.value);
                        setCostSource(
                          e.target.value.trim() ? "MANUAL" : null
                        );
                      }}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#525866] mb-1">
                      Preço de venda E-MOTION (R$)
                    </label>
                    <input
                      placeholder="Definir manualmente"
                      value={priceReais}
                      onChange={(e) => setPriceReais(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#525866] mb-1">
                      Preço promocional (R$)
                    </label>
                    <input
                      placeholder="Opcional"
                      value={promoPriceReais}
                      onChange={(e) => setPromoPriceReais(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#525866] mb-1">
                      Estoque informado
                    </label>
                    <input
                      type="number"
                      min="0"
                      placeholder="Pendente"
                      value={stockQuantity}
                      onChange={(e) => setStockQuantity(e.target.value)}
                      className="input-field"
                    />
                  </div>
                </div>

                {liveMargin && (
                  <div className="flex flex-wrap gap-6 pt-1 text-sm">
                    <span className="text-[#344054]">
                      Lucro bruto estimado:{" "}
                      <strong
                        className={
                          liveMargin.profitCents >= 0
                            ? "text-[#0052cc]"
                            : "text-red-700"
                        }
                      >
                        {formatBRL(liveMargin.profitCents)}
                      </strong>
                    </span>
                    <span className="text-[#344054]">
                      Margem bruta:{" "}
                      <strong
                        className={
                          liveMargin.marginPct >= 0
                            ? "text-[#0052cc]"
                            : "text-red-700"
                        }
                      >
                        {liveMargin.marginPct.toFixed(1)}%
                      </strong>
                    </span>
                  </div>
                )}
              </div>

              {/* Especificações */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <input
                  type="number"
                  placeholder="Potência (W)"
                  value={powerWatts}
                  onChange={(e) => setPowerWatts(e.target.value)}
                  className="input-field"
                />
                <input
                  placeholder="Bateria (ex: 48V 15Ah)"
                  value={battery}
                  onChange={(e) => setBattery(e.target.value)}
                  className="input-field"
                />
                <input
                  type="number"
                  placeholder="Autonomia declarada (km)"
                  value={declaredRangeKm}
                  onChange={(e) => setDeclaredRangeKm(e.target.value)}
                  className="input-field"
                />
                <input
                  type="number"
                  placeholder="Velocidade máx. (km/h)"
                  value={maxSpeedKmh}
                  onChange={(e) => setMaxSpeedKmh(e.target.value)}
                  className="input-field"
                />
                <input
                  placeholder="Tempo de recarga"
                  value={chargingTimeHours}
                  onChange={(e) => setChargingTimeHours(e.target.value)}
                  className="input-field"
                />
                <input
                  placeholder="Peso (kg)"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="input-field"
                />
                <input
                  placeholder="Dimensões"
                  value={dimensionsCm}
                  onChange={(e) => setDimensionsCm(e.target.value)}
                  className="input-field"
                />
                <input
                  placeholder="Acessórios inclusos"
                  value={includedAccessories}
                  onChange={(e) => setIncludedAccessories(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#525866] mb-1">
                    Descrição comercial curta
                  </label>
                  <input
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525866] mb-1">
                    Garantia oficial
                  </label>
                  <input
                    value={warrantySummary}
                    onChange={(e) => setWarrantySummary(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525866] mb-1">
                    URLs das imagens (uma por linha; a primeira é principal)
                  </label>
                  <textarea
                    rows={3}
                    value={imageUrlsText}
                    onChange={(e) => setImageUrlsText(e.target.value)}
                    className="input-field font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525866] mb-1">
                    Variações / cores (uma por linha)
                  </label>
                  <textarea
                    rows={3}
                    value={variantsText}
                    onChange={(e) => setVariantsText(e.target.value)}
                    className="input-field text-xs"
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-xs font-medium text-[#525866] mb-1">
                    Descrição completa
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-xs font-medium text-[#525866] mb-1">
                    Observações internas de revisão / fonte do fornecedor
                  </label>
                  <input
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    placeholder="Ex: Conferir autorização de uso de fotos e custo de atacado"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#e4e7ec]">
                <div className="flex flex-wrap gap-5 text-sm">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={published}
                      onChange={(e) => setPublished(e.target.checked)}
                      className="accent-[#0066ff]"
                    />
                    Publicar na loja
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                      className="accent-[#0066ff]"
                    />
                    Destaque na Home
                  </label>
                </div>
                <button
                  type="submit"
                  className="btn-primary py-2.5 px-6 text-sm"
                >
                  {editingId ? "Salvar alterações" : "Salvar produto"}
                </button>
              </div>
            </form>

            {/* Filtros da tabela */}
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["todos", `Todos (${products.length})`],
                  ["pendentes", `Pendentes de revisão (${pendingCount})`],
                  [
                    "publicados",
                    `Publicados (${products.filter((p) => p.published).length})`,
                  ],
                  [
                    "rascunhos",
                    `Rascunhos (${products.filter((p) => !p.published).length})`,
                  ],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setProductFilter(key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border ${
                    productFilter === key
                      ? "bg-[#0066ff] text-white border-[#0066ff]"
                      : "bg-white text-[#344054] border-[#e4e7ec] hover:border-[#0a0a0a]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="bg-white border border-[#e4e7ec] rounded-lg overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#f9fafb] border-b border-[#e4e7ec] text-xs uppercase text-[#525866]">
                  <tr>
                    <th className="py-3 px-4">Produto</th>
                    <th className="py-3 px-4">Custo</th>
                    <th className="py-3 px-4">Venda</th>
                    <th className="py-3 px-4">Margem</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e4e7ec]">
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-8 px-4 text-center text-[#525866]"
                      >
                        Nenhum produto neste filtro.
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((p) => {
                      const sale = p.promoPriceCents ?? p.priceCents;
                      const margin = computeMargin(p.costCents, sale);
                      return (
                        <tr key={p.id}>
                          <td className="py-3 px-4">
                            <div className="font-medium text-[#0a0a0a]">
                              {p.name}
                            </div>
                            <div className="text-xs text-[#525866]">
                              {p.manufacturer} · SKU {p.sku}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs text-[#525866]">
                            <div>
                              {p.costCents != null
                                ? formatBRL(p.costCents)
                                : "Pendente"}
                            </div>
                            {p.costSource && (
                              <span className="text-[10px] text-[#8c93a3]">
                                {p.costSource === "SUPPLIER_DISCOUNT_ESTIMATE"
                                  ? `Estimado (-${p.supplierDiscountPercent ?? 40}%)`
                                  : "Manual"}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-xs font-medium text-[#0a0a0a]">
                            {sale != null ? formatBRL(sale) : "Não definido"}
                          </td>
                          <td className="py-3 px-4 text-xs">
                            {margin ? (
                              <span
                                className={
                                  margin.profitCents >= 0
                                    ? "text-[#0052cc] font-medium"
                                    : "text-red-700 font-medium"
                                }
                              >
                                {formatBRL(margin.profitCents)} (
                                {margin.marginPct.toFixed(1)}%)
                              </span>
                            ) : (
                              <span className="text-[#8c93a3]">—</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex flex-col gap-1">
                              <span
                                className={`inline-block w-fit px-2 py-0.5 rounded-full text-[11px] font-medium ${
                                  p.published
                                    ? "bg-[#e8f1ff] text-[#0052cc]"
                                    : "bg-[#f2f4f7] text-[#475467]"
                                }`}
                              >
                                {p.published ? "Publicado" : "Rascunho"}
                              </span>
                              <span className="text-[11px] text-[#525866]">
                                {availabilityLabel(p.availability)}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap space-x-3">
                            <button
                              type="button"
                              onClick={() => loadProductForEdit(p)}
                              className="text-[#0a0a0a] hover:text-[#0066ff] text-xs font-medium"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleStock(p)}
                              className={`text-xs font-medium hover:underline ${
                                p.availability === "OUT_OF_STOCK"
                                  ? "text-emerald-700"
                                  : "text-amber-700"
                              }`}
                            >
                              {p.availability === "OUT_OF_STOCK"
                                ? "Reativar estoque"
                                : "Marcar Esgotado"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTogglePublish(p)}
                              className="text-[#0066ff] hover:underline text-xs font-medium"
                            >
                              {p.published ? "Despublicar" : "Publicar"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p.id)}
                              className="text-red-700 hover:underline inline-flex items-center gap-1 text-xs"
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "pedidos" && (
          <div className="space-y-4">
            <div className="bg-white border border-[#e4e7ec] rounded-lg p-4 flex flex-col sm:flex-row gap-3">
              <input
                type="search"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Buscar por nº do pedido, cliente ou e-mail..."
                className="input-field flex-1"
              />
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="input-field sm:w-56"
              >
                <option value="TODOS">Todos os status</option>
                <option value="AWAITING_PAYMENT">Aguardando pagamento</option>
                <option value="PAYMENT_CONFIRMED">Pagamento confirmado</option>
                <option value="PREPARING_DISPATCH">Em preparação</option>
                <option value="SHIPPED">Enviado</option>
                <option value="DELIVERED">Entregue</option>
                <option value="CANCELLED">Cancelado</option>
              </select>
            </div>

            <div className="bg-white border border-[#e4e7ec] rounded-lg overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#f9fafb] border-b border-[#e4e7ec] text-xs uppercase text-[#525866]">
                  <tr>
                    <th className="py-3 px-4">Pedido</th>
                    <th className="py-3 px-4">Cliente</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Rastreamento</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e4e7ec]">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-8 px-4 text-center text-[#525866]"
                      >
                        Nenhum pedido encontrado.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="py-3 px-4 font-medium">
                        {order.orderNumber}
                      </td>
                      <td className="py-3 px-4">
                        <div>{order.customer.fullName}</div>
                        <div className="text-xs text-[#525866]">
                          {order.customer.email}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium">
                        {formatBRL(order.totalCents)}
                      </td>
                      <td className="py-3 px-4 space-y-2">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleUpdateOrder(order.id, {
                              status: e.target.value as Order["status"],
                            })
                          }
                          className="input-field py-1.5 text-xs"
                        >
                          <option value="AWAITING_PAYMENT">
                            Aguardando pagamento / Análise
                          </option>
                          <option value="PAYMENT_CONFIRMED">
                            Pagamento confirmado
                          </option>
                          <option value="PREPARING_DISPATCH">
                            Em preparação
                          </option>
                          <option value="SHIPPED">Enviado</option>
                          <option value="DELIVERED">Entregue</option>
                          <option value="CANCELLED">Recusado / Cancelado</option>
                        </select>
                        {order.status === "AWAITING_PAYMENT" && (
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateOrder(order.id, {
                                  status: "PAYMENT_CONFIRMED",
                                })
                              }
                              className="px-2 py-1 rounded bg-emerald-600 text-white text-[11px] font-medium hover:bg-emerald-700"
                            >
                              Aprovar
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateOrder(order.id, {
                                  status: "CANCELLED",
                                })
                              }
                              className="px-2 py-1 rounded bg-red-600 text-white text-[11px] font-medium hover:bg-red-700"
                            >
                              Recusar
                            </button>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          defaultValue={order.trackingCode || ""}
                          placeholder="Código"
                          onBlur={(e) =>
                            handleUpdateOrder(order.id, {
                              trackingCode: e.target.value.trim() || null,
                            })
                          }
                          className="input-field py-1.5 text-xs"
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          </div>
        )}

        {tab === "config" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleSaveCompany}
              className="lg:col-span-7 bg-white border border-[#e4e7ec] rounded-lg p-6 space-y-4"
            >
              <h2 className="text-lg font-semibold text-[#0a0a0a]">
                Dados empresariais
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#525866] mb-1">
                    Razão social
                  </label>
                  <input
                    value={company.legalName}
                    onChange={(e) =>
                      setCompany({ ...company, legalName: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525866] mb-1">
                    CNPJ
                  </label>
                  <input
                    value={company.cnpj || ""}
                    onChange={(e) =>
                      setCompany({ ...company, cnpj: e.target.value || null })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525866] mb-1">
                    E-mail comercial
                  </label>
                  <input
                    type="email"
                    value={company.email || ""}
                    onChange={(e) =>
                      setCompany({ ...company, email: e.target.value || null })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525866] mb-1">
                    Telefone
                  </label>
                  <input
                    value={company.phone || ""}
                    onChange={(e) =>
                      setCompany({ ...company, phone: e.target.value || null })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525866] mb-1">
                    Horário de atendimento
                  </label>
                  <input
                    value={company.businessHours || ""}
                    onChange={(e) =>
                      setCompany({
                        ...company,
                        businessHours: e.target.value || null,
                      })
                    }
                    className="input-field"
                  />
                </div>
              </div>
              <button type="submit" className="btn-dark py-2.5 px-5 text-sm">
                Salvar dados
              </button>
            </form>

            <div className="lg:col-span-5 bg-white border border-[#e4e7ec] rounded-lg p-6 space-y-4">
              <h2 className="text-lg font-semibold text-[#0a0a0a]">
                Status das integrações
              </h2>
              <ul className="divide-y divide-[#e4e7ec] text-sm">
                {[
                  ["Gateway de pagamento", integrations.payment.configured],
                  ["Loggi (frete)", integrations.loggi.configured],
                  ["Sedex (frete)", integrations.sedex.configured],
                  ["WhatsApp comercial", integrations.whatsapp.configured],
                  ["Google Analytics 4", integrations.ga4.configured],
                  ["Meta Pixel", integrations.metaPixel.configured],
                  ["Google Tag Manager", integrations.gtm.configured],
                  ["Autenticação Admin", integrations.adminAuth.configured],
                ].map(([label, ok]) => (
                  <li
                    key={String(label)}
                    className="py-2.5 flex items-center justify-between gap-2"
                  >
                    <span className="text-[#0a0a0a]">{label}</span>
                    <span
                      className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
                        ok
                          ? "bg-[#e8f1ff] text-[#0052cc]"
                          : "bg-[#f2f4f7] text-[#475467]"
                      }`}
                    >
                      {ok ? "Configurado" : "Pendente"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import { NextResponse } from "next/server";
import crypto from "crypto";
import { getAdminSession } from "@/lib/auth";
import { productUpsertSchema } from "@/lib/validation";
import { appendAuditLog, readDb, writeDb } from "@/lib/store-db";
import type { Product } from "@/types/store";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  const db = await readDb();
  return NextResponse.json({ products: db.products });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = productUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Dados inválidos para cadastro de produto.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const db = await readDb();
    const now = new Date().toISOString();

    const duplicate = db.products.find(
      (p) => (p.slug === data.slug || p.sku === data.sku) && p.id !== data.id
    );
    if (duplicate) {
      return NextResponse.json(
        { error: "Já existe um produto com este slug ou SKU." },
        { status: 409 }
      );
    }

    if (data.id) {
      const idx = db.products.findIndex((p) => p.id === data.id);
      if (idx === -1) {
        return NextResponse.json(
          { error: "Produto não encontrado." },
          { status: 404 }
        );
      }
      const existing = db.products[idx];
      const updated: Product = {
        ...existing,
        ...data,
        id: existing.id,
        priceCents: data.priceCents ?? null,
        promoPriceCents: data.promoPriceCents ?? null,
        costCents: data.costCents ?? null,
        costSource: data.costSource ?? existing.costSource ?? null,
        supplierDiscountPercent:
          data.supplierDiscountPercent ??
          existing.supplierDiscountPercent ??
          40,
        supplierReferencePriceCents:
          data.supplierReferencePriceCents ??
          existing.supplierReferencePriceCents ??
          null,
        supplierSourceUrl:
          data.supplierSourceUrl ?? existing.supplierSourceUrl ?? null,
        supplierFulfillment:
          data.supplierFulfillment ?? existing.supplierFulfillment ?? true,
        reviewStatus:
          data.reviewStatus ?? existing.reviewStatus ?? "PENDING_REVIEW",
        reviewNotes: data.reviewNotes ?? existing.reviewNotes ?? null,
        installmentsMax: data.installmentsMax ?? null,
        stockQuantity: data.stockQuantity ?? null,
        updatedAt: now,
      };
      // Regra comercial: não publicar sem preço de venda definido
      if (updated.published && (!updated.priceCents || updated.priceCents <= 0)) {
        return NextResponse.json(
          {
            error:
              "Defina manualmente o preço de venda da E-MOTION antes de publicar o produto.",
          },
          { status: 400 }
        );
      }
      db.products[idx] = updated;
      appendAuditLog(db, {
        actor: session.email,
        action: "PRODUCT_UPDATED",
        entity: "PRODUCT",
        entityId: updated.id,
        metadata: { sku: updated.sku, published: updated.published },
      });
      await writeDb(db);
      return NextResponse.json({ product: updated });
    }

    const created: Product = {
      ...data,
      id: crypto.randomUUID(),
      priceCents: data.priceCents ?? null,
      promoPriceCents: data.promoPriceCents ?? null,
      costCents: data.costCents ?? null,
      costSource: data.costSource ?? null,
      supplierDiscountPercent: data.supplierDiscountPercent ?? 40,
      supplierReferencePriceCents: data.supplierReferencePriceCents ?? null,
      supplierSourceUrl: data.supplierSourceUrl ?? null,
      supplierFulfillment: data.supplierFulfillment ?? true,
      reviewStatus: data.reviewStatus ?? "PENDING_REVIEW",
      reviewNotes: data.reviewNotes ?? null,
      installmentsMax: data.installmentsMax ?? null,
      stockQuantity: data.stockQuantity ?? null,
      createdAt: now,
      updatedAt: now,
    };
    if (created.published && (!created.priceCents || created.priceCents <= 0)) {
      return NextResponse.json(
        {
          error:
            "Defina manualmente o preço de venda da E-MOTION antes de publicar o produto.",
        },
        { status: 400 }
      );
    }
    db.products.unshift(created);
    appendAuditLog(db, {
      actor: session.email,
      action: "PRODUCT_CREATED",
      entity: "PRODUCT",
      entityId: created.id,
      metadata: { sku: created.sku },
    });
    await writeDb(db);
    return NextResponse.json({ product: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro interno ao salvar produto." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });
  }
  const db = await readDb();
  const idx = db.products.findIndex((p) => p.id === id);
  if (idx === -1) {
    return NextResponse.json(
      { error: "Produto não encontrado." },
      { status: 404 }
    );
  }
  const [removed] = db.products.splice(idx, 1);
  appendAuditLog(db, {
    actor: session.email,
    action: "PRODUCT_DELETED",
    entity: "PRODUCT",
    entityId: removed.id,
    metadata: { sku: removed.sku },
  });
  await writeDb(db);
  return NextResponse.json({ ok: true });
}

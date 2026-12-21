import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { appendAuditLog, readDb, writeDb } from "@/lib/store-db";

const updateOrderSchema = z.object({
  id: z.string().min(1),
  status: z
    .enum([
      "AWAITING_PAYMENT",
      "PAYMENT_CONFIRMED",
      "PREPARING_DISPATCH",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ])
    .optional(),
  trackingCode: z.string().trim().max(120).nullable().optional(),
  trackingUrl: z.string().trim().max(300).nullable().optional(),
  shippingCarrier: z.string().trim().max(80).nullable().optional(),
  shippingCents: z.number().int().min(0).nullable().optional(),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  const db = await readDb();
  return NextResponse.json({ orders: db.orders });
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  try {
    const body = await req.json();
    const parsed = updateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados de atualização inválidos." },
        { status: 400 }
      );
    }

    const db = await readDb();
    const order = db.orders.find((o) => o.id === parsed.data.id);
    if (!order) {
      return NextResponse.json(
        { error: "Pedido não encontrado." },
        { status: 404 }
      );
    }

    const now = new Date().toISOString();
    if (parsed.data.status && parsed.data.status !== order.status) {
      order.status = parsed.data.status;
      order.events.push({
        at: now,
        type: "STATUS_UPDATED",
        message: `Status atualizado para ${parsed.data.status}.`,
        actor: "ADMIN",
      });
    }
    if (parsed.data.trackingCode !== undefined) {
      order.trackingCode = parsed.data.trackingCode;
      if (parsed.data.trackingCode) {
        order.events.push({
          at: now,
          type: "TRACKING_ADDED",
          message: `Código de rastreamento registrado: ${parsed.data.trackingCode}.`,
          actor: "ADMIN",
        });
      }
    }
    if (parsed.data.trackingUrl !== undefined) {
      order.trackingUrl = parsed.data.trackingUrl;
    }
    if (parsed.data.shippingCarrier !== undefined) {
      order.shippingCarrier = parsed.data.shippingCarrier;
    }
    if (parsed.data.shippingCents !== undefined) {
      order.shippingCents = parsed.data.shippingCents;
      order.shippingPendingQuote = parsed.data.shippingCents === null;
      order.totalCents =
        order.subtotalCents -
        order.discountCents +
        (order.shippingCents ?? 0);
    }
    order.updatedAt = now;

    appendAuditLog(db, {
      actor: session.email,
      action: "ORDER_UPDATED",
      entity: "ORDER",
      entityId: order.id,
      metadata: { orderNumber: order.orderNumber, status: order.status },
    });
    await writeDb(db);
    return NextResponse.json({ order });
  } catch {
    return NextResponse.json(
      { error: "Erro ao atualizar pedido." },
      { status: 500 }
    );
  }
}

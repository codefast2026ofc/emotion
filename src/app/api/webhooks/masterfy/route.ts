import { NextResponse } from "next/server";
import { appendAuditLog, readDb, writeDb } from "@/lib/store-db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const externalId = String(
      body?.id || body?.paymentId || body?.data?.id || ""
    ).trim();
    const orderNumber = String(
      body?.externalRef || body?.data?.externalRef || ""
    )
      .trim()
      .toUpperCase();
    const status = String(
      body?.status || body?.data?.status || ""
    )
      .trim()
      .toUpperCase();

    if (!externalId && !orderNumber) {
      return NextResponse.json({ received: true }, { status: 200 });
    }

    const db = await readDb();
    const order = db.orders.find(
      (o) =>
        (externalId && o.paymentExternalId === externalId) ||
        (orderNumber && o.orderNumber === orderNumber)
    );

    if (!order) {
      return NextResponse.json({ received: true }, { status: 200 });
    }

    const now = new Date().toISOString();
    const isPaid =
      status === "PAID" ||
      status === "APPROVED" ||
      status === "AUTHORIZED" ||
      status === "COMPLETED";

    if (isPaid && order.paymentStatus !== "PAID") {
      order.paymentStatus = "PAID";
      order.status = "PAYMENT_CONFIRMED";
      order.updatedAt = now;
      order.events.push({
        at: now,
        type: "PAYMENT_CONFIRMED",
        message: "Pagamento Pix confirmado via webhook Masterfy.",
        actor: "PAYMENT_WEBHOOK",
      });

      appendAuditLog(db, {
        actor: "MASTERFY_WEBHOOK",
        action: "PAYMENT_CONFIRMED",
        entity: "ORDER",
        entityId: order.id,
        metadata: { orderNumber: order.orderNumber, externalId },
      });

      await writeDb(db);
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch {
    return NextResponse.json({ received: true }, { status: 200 });
  }
}

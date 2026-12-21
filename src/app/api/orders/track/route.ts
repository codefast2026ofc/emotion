import { NextResponse } from "next/server";
import { findOrderByNumber } from "@/lib/store-db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orderNumber = searchParams.get("numero")?.trim();
  const email = searchParams.get("email")?.trim().toLowerCase();

  if (!orderNumber || !email) {
    return NextResponse.json(
      { error: "Informe o número do pedido e o e-mail utilizado na compra." },
      { status: 400 }
    );
  }

  const order = await findOrderByNumber(orderNumber);
  if (!order || order.customer.email.toLowerCase() !== email) {
    return NextResponse.json(
      { error: "Pedido não encontrado para os dados informados." },
      { status: 404 }
    );
  }

  // Retorna apenas dados não sensíveis (sem CPF completo, sem dados internos)
  return NextResponse.json({
    order: {
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      subtotalCents: order.subtotalCents,
      discountCents: order.discountCents,
      shippingCents: order.shippingCents,
      shippingPendingQuote: order.shippingPendingQuote,
      shippingCarrier: order.shippingCarrier,
      shippingDeadlineDays: order.shippingDeadlineDays,
      totalCents: order.totalCents,
      trackingCode: order.trackingCode,
      trackingUrl: order.trackingUrl,
      items: order.items,
      events: order.events,
      cityState: `${order.shippingAddress.city} - ${order.shippingAddress.state}`,
    },
  });
}

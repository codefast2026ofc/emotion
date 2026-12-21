import { NextResponse } from "next/server";
import { CUSTOMER_COOKIE, ensureCustomerTables, verifyCustomerSession } from "@/lib/customer-auth";
import { cookies } from "next/headers";
import { readDb } from "@/lib/store-db";

export async function GET() {
  try {
    const store = await cookies();
    const session = verifyCustomerSession(store.get(CUSTOMER_COOKIE)?.value);
    if (!session) return NextResponse.json({ error: "Entre na sua conta." }, { status: 401 });
    const pool = await ensureCustomerTables();
    const verified = await pool.query("SELECT 1 FROM emotion_customers WHERE email = $1 AND email_verified_at IS NOT NULL", [session.email]);
    if (!verified.rowCount) return NextResponse.json({ error: "Conta não verificada." }, { status: 401 });
    const db = await readDb();
    const orders = db.orders.filter((order) => order.customer.email.toLowerCase() === session.email).map((order) => ({
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      createdAt: order.createdAt,
      totalCents: order.totalCents,
      trackingCode: order.trackingCode,
      trackingUrl: order.trackingUrl,
      shippingCarrier: order.shippingCarrier,
      items: order.items.map(({ name, quantity }) => ({ name, quantity })),
    }));
    return NextResponse.json({ email: session.email, orders });
  } catch {
    return NextResponse.json({ error: "Não foi possível carregar seus pedidos." }, { status: 503 });
  }
}

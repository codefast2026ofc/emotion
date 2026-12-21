import crypto from "crypto";
import { NextResponse } from "next/server";
import { createCustomerSession, CUSTOMER_COOKIE, ensureCustomerTables } from "@/lib/customer-auth";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  if (!token) return NextResponse.redirect(new URL("/pedidos?auth=invalid", request.url));
  try {
    const pool = await ensureCustomerTables();
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const result = await pool.query<{ email: string }>(
      "SELECT email FROM emotion_customer_verifications WHERE token_hash = $1 AND expires_at > NOW() LIMIT 1", [tokenHash]
    );
    const email = result.rows[0]?.email;
    if (!email) return NextResponse.redirect(new URL("/pedidos?auth=expired", request.url));
    await pool.query("UPDATE emotion_customers SET email_verified_at = NOW() WHERE email = $1", [email]);
    await pool.query("DELETE FROM emotion_customer_verifications WHERE email = $1", [email]);
    const response = NextResponse.redirect(new URL("/pedidos?auth=verified", request.url));
    response.cookies.set(CUSTOMER_COOKIE, createCustomerSession(email), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
    return response;
  } catch {
    return NextResponse.redirect(new URL("/pedidos?auth=error", request.url));
  }
}

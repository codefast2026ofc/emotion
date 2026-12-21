import { NextResponse } from "next/server";
import { z } from "zod";
import { comparePassword, createCustomerSession, CUSTOMER_COOKIE, ensureCustomerTables } from "@/lib/customer-auth";

const schema = z.object({ email: z.string().trim().email(), password: z.string().min(1).max(128) });

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Confira o e-mail e a senha." }, { status: 400 });
    const email = parsed.data.email.toLowerCase();
    const pool = await ensureCustomerTables();
    const result = await pool.query<{ password_hash: string | null; email_verified_at: Date | null }>(
      "SELECT password_hash, email_verified_at FROM emotion_customers WHERE email = $1", [email]
    );
    const user = result.rows[0];
    if (!user?.password_hash || !await comparePassword(parsed.data.password, user.password_hash)) {
      return NextResponse.json({ error: "E-mail ou senha incorretos." }, { status: 401 });
    }
    if (!user.email_verified_at) return NextResponse.json({ error: "Confirme seu e-mail antes de entrar." }, { status: 403 });
    const response = NextResponse.json({ email });
    response.cookies.set(CUSTOMER_COOKIE, createCustomerSession(email), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
    return response;
  } catch (error) {
    console.error("Customer login failed", error);
    return NextResponse.json({ error: "Não foi possível entrar agora." }, { status: 503 });
  }
}

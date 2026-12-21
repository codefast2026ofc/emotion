import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ensureCustomerTables, hashPassword, sendVerificationEmail } from "@/lib/customer-auth";

const schema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(128),
});

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Informe um e-mail válido e senha com pelo menos 8 caracteres." }, { status: 400 });
    const email = parsed.data.email.toLowerCase();
    const pool = await ensureCustomerTables();
    const exists = await pool.query("SELECT email_verified_at FROM emotion_customers WHERE email = $1", [email]);
    if (exists.rows[0]?.email_verified_at) return NextResponse.json({ error: "Já existe uma conta com este e-mail. Entre ou recupere sua senha." }, { status: 409 });
    const passwordHash = await hashPassword(parsed.data.password);
    await pool.query(
      `INSERT INTO emotion_customers (email, password_hash) VALUES ($1, $2)
       ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
      [email, passwordHash]
    );
    const token = crypto.randomBytes(32).toString("base64url");
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    await pool.query(
      `INSERT INTO emotion_customer_verifications (email, token_hash, expires_at)
       VALUES ($1, $2, NOW() + INTERVAL '30 minutes')
       ON CONFLICT (email) DO UPDATE SET token_hash = EXCLUDED.token_hash, expires_at = EXCLUDED.expires_at`,
      [email, tokenHash]
    );
    await sendVerificationEmail(email, token);
    return NextResponse.json({ message: "Enviamos um link de confirmação para seu e-mail." }, { status: 201 });
  } catch (error) {
    console.error("Customer registration failed", error);
    return NextResponse.json({ error: "Não foi possível criar a conta agora. Tente novamente." }, { status: 503 });
  }
}

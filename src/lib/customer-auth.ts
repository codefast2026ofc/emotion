import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { getPgPool } from "@/lib/pg";

export const CUSTOMER_COOKIE = "emotion_customer_session";
const SESSION_TTL = 1000 * 60 * 60 * 24 * 30;

export async function ensureCustomerTables() {
  const pool = getPgPool();
  if (!pool) throw new Error("Banco de dados não configurado.");
  await pool.query(`
    CREATE TABLE IF NOT EXISTS emotion_customers (
      email TEXT PRIMARY KEY,
      password_hash TEXT,
      google_sub TEXT UNIQUE,
      email_verified_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS emotion_customer_verifications (
      email TEXT PRIMARY KEY REFERENCES emotion_customers(email) ON DELETE CASCADE,
      token_hash TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL
    );
  `);
  return pool;
}

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET não configurado.");
  return value;
}

function signature(value: string) {
  return crypto.createHmac("sha256", secret()).update(value).digest("base64url");
}

export function createCustomerSession(email: string) {
  const payload = Buffer.from(JSON.stringify({
    email: email.trim().toLowerCase(),
    exp: Date.now() + SESSION_TTL,
  })).toString("base64url");
  return `${payload}.${signature(payload)}`;
}

export function verifyCustomerSession(token?: string) {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = signature(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString()) as { email: string; exp: number };
    return parsed.email && parsed.exp > Date.now() ? parsed : null;
  } catch {
    return null;
  }
}

export async function getCustomerEmail() {
  const store = await cookies();
  return verifyCustomerSession(store.get(CUSTOMER_COOKIE)?.value)?.email ?? null;
}

export async function sendVerificationEmail(email: string, token: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "vendas@emotionbr.com";
  if (!apiKey) throw new Error("E-mail de verificação ainda não configurado.");
  const url = `${process.env.NEXT_PUBLIC_SITE_URL || "https://emotionbr.com"}/api/customer-auth/verify?token=${encodeURIComponent(token)}`;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: `E-MOTION <${from}>`,
      to: [email],
      subject: "Confirme seu e-mail na E-MOTION",
      html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#111"><h1>Confirme seu e-mail</h1><p>Use o botão abaixo para ativar sua conta E-MOTION e acompanhar seus pedidos.</p><p><a href="${url}" style="display:inline-block;padding:14px 22px;background:#0066ff;color:#fff;text-decoration:none;border-radius:6px;font-weight:bold">Confirmar e-mail</a></p><p>Este link expira em 30 minutos. Se você não criou uma conta, ignore esta mensagem.</p></div>`,
    }),
  });
  if (!response.ok) throw new Error("Não foi possível enviar o e-mail de confirmação.");
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function comparePassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

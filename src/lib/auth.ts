import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { getPgPool } from "./pg";

export const SESSION_COOKIE_NAME = "emotion_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

export interface SessionPayload {
  email: string;
  role: "ADMIN";
  mustChangePassword: boolean;
  exp: number;
}

function getSessionSecret(): string | null {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return null;
  return secret;
}

function sign(data: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(data).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function verifyAdminCredentials(
  email: string,
  password: string
): Promise<{ ok: boolean; mustChangePassword?: boolean; reason?: string }> {
  const secret = getSessionSecret();
  if (!secret) {
    return {
      ok: false,
      reason:
        "SESSION_SECRET não configurado (mínimo 32 caracteres) nas variáveis de ambiente.",
    };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const pool = getPgPool();

  if (pool) {
    const res = await pool.query<{
      email: string;
      password_hash: string;
      must_change_password: boolean;
    }>(
      `SELECT email, password_hash, must_change_password FROM emotion_admin_users WHERE email = $1 LIMIT 1`,
      [normalizedEmail]
    );
    const user = res.rows[0];
    if (!user) {
      return { ok: false, reason: "Credenciais inválidas." };
    }
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return { ok: false, reason: "Credenciais inválidas." };
    }
    return { ok: true, mustChangePassword: user.must_change_password };
  }

  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const configuredHash = process.env.ADMIN_PASSWORD_HASH?.trim();

  if (!configuredEmail || !configuredHash) {
    return {
      ok: false,
      reason:
        "Autenticação administrativa não configurada. Defina DATABASE_URL ou ADMIN_EMAIL/ADMIN_PASSWORD_HASH.",
    };
  }

  if (normalizedEmail !== configuredEmail) {
    return { ok: false, reason: "Credenciais inválidas." };
  }

  const valid = await bcrypt.compare(password, configuredHash);
  if (!valid) {
    return { ok: false, reason: "Credenciais inválidas." };
  }

  return { ok: true, mustChangePassword: false };
}

export async function updateAdminPassword(
  email: string,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: boolean; reason?: string }> {
  const pool = getPgPool();
  if (!pool) {
    return {
      ok: false,
      reason: "Alteração de senha requer banco de dados conectado.",
    };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const res = await pool.query<{ password_hash: string }>(
    `SELECT password_hash FROM emotion_admin_users WHERE email = $1 LIMIT 1`,
    [normalizedEmail]
  );
  const user = res.rows[0];
  if (!user) {
    return { ok: false, reason: "Usuário não encontrado." };
  }

  const valid = await bcrypt.compare(currentPassword, user.password_hash);
  if (!valid) {
    return { ok: false, reason: "Senha atual incorreta." };
  }

  if (newPassword === currentPassword) {
    return {
      ok: false,
      reason: "A nova senha deve ser diferente da senha padrão.",
    };
  }

  const newHash = await bcrypt.hash(newPassword, 12);
  await pool.query(
    `UPDATE emotion_admin_users SET password_hash = $1, must_change_password = FALSE, updated_at = NOW() WHERE email = $2`,
    [newHash, normalizedEmail]
  );

  return { ok: true };
}

export function createSessionToken(
  email: string,
  mustChangePassword = false
): string {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error("SESSION_SECRET não configurado.");
  }
  const payload: SessionPayload = {
    email: email.trim().toLowerCase(),
    role: "ADMIN",
    mustChangePassword,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = sign(encoded, secret);
  return `${encoded}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined
): SessionPayload | null {
  if (!token) return null;
  const secret = getSessionSecret();
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expected = sign(encoded, secret);
  if (!safeEqual(sig, expected)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;
    if (
      !parsed ||
      parsed.role !== "ADMIN" ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Date.now()
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireAdminSession(): Promise<SessionPayload> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

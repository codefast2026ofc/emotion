import { NextResponse } from "next/server";
import { adminLoginSchema } from "@/lib/validation";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  verifyAdminCredentials,
} from "@/lib/auth";
import { appendAuditLog, readDb, writeDb } from "@/lib/store-db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "E-mail ou senha em formato inválido." },
        { status: 400 }
      );
    }

    const result = await verifyAdminCredentials(
      parsed.data.email,
      parsed.data.password
    );
    if (!result.ok) {
      return NextResponse.json(
        { error: result.reason || "Credenciais inválidas." },
        { status: 401 }
      );
    }

    const token = createSessionToken(
      parsed.data.email,
      Boolean(result.mustChangePassword)
    );
    const db = await readDb();
    appendAuditLog(db, {
      actor: parsed.data.email.toLowerCase(),
      action: "ADMIN_LOGIN",
      entity: "SESSION",
    });
    await writeDb(db);

    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Não foi possível processar o login." },
      { status: 500 }
    );
  }
}

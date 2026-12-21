import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createSessionToken,
  getAdminSession,
  SESSION_COOKIE_NAME,
  updateAdminPassword,
} from "@/lib/auth";
import { appendAuditLog, readDb, writeDb } from "@/lib/store-db";

const changePasswordSchema = z.object({
  currentPassword: z.string().min(6, "Informe a senha atual."),
  newPassword: z
    .string()
    .min(8, "A nova senha deve ter no mínimo 8 caracteres.")
    .max(120),
});

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Dados inválidos para alteração de senha.",
        },
        { status: 400 }
      );
    }

    const result = await updateAdminPassword(
      session.email,
      parsed.data.currentPassword,
      parsed.data.newPassword
    );

    if (!result.ok) {
      return NextResponse.json(
        { error: result.reason || "Não foi possível alterar a senha." },
        { status: 400 }
      );
    }

    const db = await readDb();
    appendAuditLog(db, {
      actor: session.email,
      action: "ADMIN_PASSWORD_CHANGED",
      entity: "ADMIN_USER",
    });
    await writeDb(db);

    const newToken = createSessionToken(session.email, false);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE_NAME, newToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Erro interno ao alterar senha." },
      { status: 500 }
    );
  }
}

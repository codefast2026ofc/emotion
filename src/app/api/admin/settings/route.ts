import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { appendAuditLog, readDb, writeDb } from "@/lib/store-db";

const companySchema = z.object({
  legalName: z.string().trim().min(2).max(200),
  cnpj: z.string().trim().max(30).nullable().optional(),
  stateRegistration: z.string().trim().max(40).nullable().optional(),
  email: z.string().trim().email().nullable().optional().or(z.literal("")),
  phone: z.string().trim().max(40).nullable().optional(),
  whatsapp: z.string().trim().max(40).nullable().optional(),
  address: z.string().trim().max(300).nullable().optional(),
  businessHours: z.string().trim().max(160).nullable().optional(),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  const db = await readDb();
  return NextResponse.json({
    company: db.company,
    categories: db.categories,
    coupons: db.coupons,
    banners: db.banners,
    auditLogs: db.auditLogs.slice(0, 50),
  });
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  try {
    const body = await req.json();
    const parsed = companySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Verifique os dados institucionais informados." },
        { status: 400 }
      );
    }

    const db = await readDb();
    db.company = {
      ...db.company,
      legalName: parsed.data.legalName,
      cnpj: parsed.data.cnpj || null,
      stateRegistration: parsed.data.stateRegistration || null,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
      whatsapp: parsed.data.whatsapp || null,
      address: parsed.data.address || null,
      businessHours: parsed.data.businessHours || null,
    };

    appendAuditLog(db, {
      actor: session.email,
      action: "COMPANY_UPDATED",
      entity: "COMPANY",
    });
    await writeDb(db);
    return NextResponse.json({ company: db.company });
  } catch {
    return NextResponse.json(
      { error: "Erro ao atualizar dados da empresa." },
      { status: 500 }
    );
  }
}

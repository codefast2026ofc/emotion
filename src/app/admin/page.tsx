import React from "react";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { getIntegrationStatus } from "@/lib/env";
import { getCategories, readDb } from "@/lib/store-db";
import { AdminLoginForm } from "@/components/AdminLoginForm";
import { AdminForcePasswordChange } from "@/components/AdminForcePasswordChange";
import { AdminDashboard } from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Administração",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();
  const integrations = getIntegrationStatus();

  if (!session) {
    return (
      <AdminLoginForm authConfigured={integrations.adminAuth.configured} />
    );
  }

  if (session.mustChangePassword) {
    return <AdminForcePasswordChange adminEmail={session.email} />;
  }

  const [db, categories] = await Promise.all([readDb(), getCategories()]);

  return (
    <AdminDashboard
      adminEmail={session.email}
      initialProducts={db.products}
      initialOrders={db.orders}
      initialCompany={db.company}
      categories={categories}
      integrations={integrations}
    />
  );
}

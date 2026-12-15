export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { getAdminContext } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Masuk ruang kelola â€” Katalog UMKM Padurenan",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function Page() {
  const admin = await getAdminContext();
  if (admin) redirect("/admin");
  return <LoginForm />;
}


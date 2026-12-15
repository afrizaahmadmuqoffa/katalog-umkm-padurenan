export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { AdminList } from "@/components/admin/admin-list";
import { requireAdminContext } from "@/lib/auth";
import { listAdminBusinesses } from "@/lib/businesses";

export const metadata: Metadata = {
  title: "Daftar usaha â€” Ruang Kelola Padurenan",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function Page() {
  const { supabase } = await requireAdminContext();
  const businesses = await listAdminBusinesses(supabase);
  return <AdminList businesses={businesses} />;
}


export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { BusinessForm } from "@/components/admin/business-form";
import { requireAdminContext } from "@/lib/auth";
import { listBusinessSlugs } from "@/lib/businesses";

export const metadata: Metadata = {
  title: "Tambah usaha â€” Ruang Kelola Padurenan",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function Page() {
  const { supabase } = await requireAdminContext();
  const slugs = await listBusinessSlugs(supabase);
  return <BusinessForm id={null} business={null} slugs={slugs} />;
}


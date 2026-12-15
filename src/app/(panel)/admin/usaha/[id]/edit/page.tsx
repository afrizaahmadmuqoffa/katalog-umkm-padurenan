export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { BusinessForm } from "@/components/admin/business-form";
import { requireAdminContext } from "@/lib/auth";
import { getBusinessById, listBusinessSlugs } from "@/lib/businesses";

export const metadata: Metadata = {
  title: "Edit usaha â€” Ruang Kelola Padurenan",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdminContext();
  const [business, slugs] = await Promise.all([
    getBusinessById(supabase, id),
    listBusinessSlugs(supabase),
  ]);
  return <BusinessForm key={id} id={id} business={business} slugs={slugs} />;
}


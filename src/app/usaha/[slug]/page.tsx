export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BusinessDetail } from "@/components/public/business-detail";
import { getPublishedBusinessBySlug } from "@/lib/businesses";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const business = await getPublishedBusinessBySlug(supabase, slug);

  if (!business) return { title: "Halaman tidak ditemukan â€” Katalog UMKM Padurenan" };

  return {
    title: `${business.name} â€” Katalog UMKM Padurenan`,
    description:
      business.description ||
      `Lihat informasi ${business.name} di Katalog UMKM Desa Padurenan.`,
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const business = await getPublishedBusinessBySlug(supabase, slug);

  if (!business) notFound();

  return <BusinessDetail business={business} />;
}


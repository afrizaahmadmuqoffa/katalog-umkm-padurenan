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

  if (!business) return { title: "Halaman tidak ditemukan | KABORNAN" };

  return {
    title: `${business.name} | KABORNAN`,
    description:
      business.description ||
      `Lihat informasi ${business.name} di KABORNAN, katalog bordir dan konveksi Desa Padurenan.`,
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const business = await getPublishedBusinessBySlug(supabase, slug);

  if (!business) notFound();

  return <BusinessDetail business={business} />;
}


export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { HomePage } from "@/components/public/home-page";
import { listPublishedBusinesses } from "@/lib/businesses";
import { createClient } from "@/lib/supabase/server";
import type { CategoryFilter } from "@/types";

export const metadata: Metadata = {
  title: "KABORNAN | Katalog Bordir dan Konveksi Desa Padurenan",
  description:
    "KABORNAN, katalog bordir dan konveksi warga Desa Padurenan. Cari lapak, lihat detail, lalu hubungi langsung melalui WhatsApp atau Google Maps.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "";
  const rawCategory = typeof params.kategori === "string" ? params.kategori : "";
  const category: CategoryFilter = ["bordir", "konveksi"].includes(rawCategory)
    ? (rawCategory as CategoryFilter)
    : "semua";
  const rawPage = typeof params.halaman === "string" ? Number.parseInt(params.halaman, 10) : 1;
  const initialPage = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  const supabase = await createClient();
  const businesses = await listPublishedBusinesses(supabase);

  return (
    <HomePage
      initialQuery={query}
      initialCategory={category}
      initialPage={initialPage}
      businesses={businesses}
    />
  );
}


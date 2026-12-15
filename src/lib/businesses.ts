import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import type { Business, BusinessSlug, Category } from "@/types";

export const PHOTO_BUCKET = "usaha-foto";

type BusinessRow = Database["public"]["Tables"]["businesses"]["Row"];
type Client = SupabaseClient<Database>;

function categoriesFrom(row: BusinessRow): Category[] {
  return row.categories.filter(
    (category): category is Category => category === "bordir" || category === "konveksi"
  );
}

export function toBusiness(row: BusinessRow, supabase: Client): Business {
  const photoPath = row.photo_path || "";
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description || "",
    address: row.address || "",
    maps_url: row.maps_url || "",
    phone: row.phone || "",
    whatsapp_number: row.whatsapp_number || "",
    photo_path: photoPath,
    photo_url: photoPath
      ? supabase.storage.from(PHOTO_BUCKET).getPublicUrl(photoPath).data.publicUrl
      : "",
    categories: categoriesFrom(row),
    status: row.status === "published" ? "published" : "draft",
    published_at: row.published_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export async function listPublishedBusinesses(supabase: Client): Promise<Business[]> {
  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .eq("status", "published")
    .order("name", { ascending: true });

  if (error) throw new Error(`Gagal memuat daftar usaha: ${error.message}`);
  return (data || []).map((row) => toBusiness(row, supabase));
}

export async function getPublishedBusinessBySlug(
  supabase: Client,
  slug: string
): Promise<Business | null> {
  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) throw new Error(`Gagal memuat detail usaha: ${error.message}`);
  return data ? toBusiness(data, supabase) : null;
}

export async function listAdminBusinesses(supabase: Client): Promise<Business[]> {
  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .order("name", { ascending: true });

  if (error) throw new Error(`Gagal memuat data admin: ${error.message}`);
  return (data || []).map((row) => toBusiness(row, supabase));
}

export async function getBusinessById(
  supabase: Client,
  id: string
): Promise<Business | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`Gagal memuat data usaha: ${error.message}`);
  return data ? toBusiness(data, supabase) : null;
}

export async function listBusinessSlugs(supabase: Client): Promise<BusinessSlug[]> {
  const { data, error } = await supabase.from("businesses").select("id, slug");
  if (error) throw new Error(`Gagal memuat slug usaha: ${error.message}`);
  return data || [];
}

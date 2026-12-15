export type Category = "bordir" | "konveksi";

export type BusinessStatus = "draft" | "published";

export interface Business {
  id: string;
  name: string;
  slug: string;
  description: string;
  address: string;
  maps_url: string;
  phone: string;
  whatsapp_number: string;
  photo_path: string;
  photo_url: string;
  categories: Category[];
  status: BusinessStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface BusinessSlug {
  id: string;
  slug: string;
}

export type CategoryFilter = Category | "semua";

export type AdminStatusFilter = "all" | BusinessStatus | "incomplete";

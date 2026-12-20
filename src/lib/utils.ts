import type { AdminStatusFilter, Business, Category, CategoryFilter } from "@/types";

export function categoryLabel(category: Category): string {
  return category === "bordir" ? "Bordir" : "Konveksi";
}

export function missingFields(
  business: Pick<
    Business,
    "categories" | "description" | "address" | "phone" | "whatsapp_number" | "maps_url" | "photo_path"
  >
): string[] {
  const missing: string[] = [];
  if (!business.categories || business.categories.length === 0) missing.push("Kategori");
  if (!business.description || !business.description.trim()) missing.push("Deskripsi");
  if (!business.address || !business.address.trim()) missing.push("Alamat");
  if (!business.whatsapp_number || !business.phone) missing.push("Nomor HP");
  if (!business.maps_url || !business.maps_url.trim()) missing.push("Tautan Google Maps");
  if (!business.photo_path) missing.push("Foto");
  return missing;
}

export function normalizePhone(raw: string): { whatsapp: string; local: string } | null {
  const digits = String(raw || "").replace(/\D/g, "");
  let normalized = "";
  if (digits.startsWith("62")) normalized = digits;
  else if (digits.startsWith("0")) normalized = "62" + digits.slice(1);
  else if (digits.startsWith("8")) normalized = "62" + digits;
  if (!/^628[1-9][0-9]{6,10}$/.test(normalized)) return null;
  const localDigits = "0" + normalized.slice(2);
  return {
    whatsapp: normalized,
    local: localDigits.replace(/^(\d{4})(\d{4})(\d+)$/, "$1-$2-$3"),
  };
}

export function isValidMapsUrl(url: string): boolean {
  const value = String(url || "").trim();
  return (
    value.startsWith("https://maps.app.goo.gl/") ||
    value.startsWith("https://www.google.com/maps/") ||
    value.startsWith("https://goo.gl/maps/")
  );
}

export function slugify(name: string): string {
  return (
    String(name || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/&/g, " dan ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || "usaha"
  );
}

export function uniqueSlug(
  name: string,
  businesses: Array<Pick<Business, "id" | "slug">>,
  ignoreId?: string | null
): string {
  const base = slugify(name);
  let candidate = base;
  let number = 2;
  const taken = new Set(
    businesses.filter((business) => business.id !== ignoreId).map((business) => business.slug)
  );
  while (taken.has(candidate)) {
    candidate = `${base}-${number}`;
    number += 1;
  }
  return candidate;
}

export function publishedBusinesses(businesses: Business[]): Business[] {
  return businesses
    .filter((business) => business.status === "published")
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
}

export function countByCategory(businesses: Business[], category: Category): number {
  return publishedBusinesses(businesses).filter((business) =>
    business.categories.includes(category)
  ).length;
}

export function filterPublic(
  list: Business[],
  query: string,
  category: CategoryFilter
): Business[] {
  const normalizedQuery = String(query || "").trim().toLocaleLowerCase("id-ID");
  return list.filter((business) => {
    const nameMatch =
      !normalizedQuery || business.name.toLocaleLowerCase("id-ID").includes(normalizedQuery);
    const categoryMatch = category === "semua" || business.categories.includes(category);
    return nameMatch && categoryMatch;
  });
}

export function filterAdminBusinesses(
  list: Business[],
  query: string,
  status: AdminStatusFilter
): Business[] {
  const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");
  return list
    .filter((business) => {
      const queryMatch =
        !normalizedQuery || business.name.toLocaleLowerCase("id-ID").includes(normalizedQuery);
      const statusMatch =
        status === "all" ||
        (status === "incomplete"
          ? business.status === "published" && missingFields(business).length > 0
          : business.status === status);
      return queryMatch && statusMatch;
    })
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
}

export const PAGE_SIZE = 12;

export interface PaginatedResult<T> {
  items: T[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
}

export function paginateItems<T>(
  list: T[],
  page: number,
  pageSize = PAGE_SIZE
): PaginatedResult<T> {
  const safeSize = Math.max(1, Math.floor(pageSize));
  const totalItems = list.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const parsedPage = Number.isFinite(page) ? Math.floor(page) : 1;
  const currentPage = Math.min(Math.max(1, parsedPage), totalPages);
  const start = (currentPage - 1) * safeSize;
  const end = Math.min(start + safeSize, totalItems);

  return {
    items: list.slice(start, end),
    currentPage,
    totalPages,
    totalItems,
    startIndex: totalItems === 0 ? 0 : start + 1,
    endIndex: end,
  };
}

export function paginationRange(
  currentPage: number,
  totalPages: number
): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: Array<number | "ellipsis"> = [1];
  const left = Math.max(2, currentPage - 1);
  const right = Math.min(totalPages - 1, currentPage + 1);

  if (left > 2) pages.push("ellipsis");
  for (let page = left; page <= right; page += 1) {
    pages.push(page);
  }
  if (right < totalPages - 1) pages.push("ellipsis");
  pages.push(totalPages);

  return pages;
}

export function joinClasses(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

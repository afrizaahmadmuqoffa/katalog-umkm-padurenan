import assert from "node:assert/strict";
import test from "node:test";
import type { Business } from "../types/index.ts";
import {
  filterAdminBusinesses,
  filterPublic,
  isValidMapsUrl,
  missingFields,
  normalizePhone,
  PAGE_SIZE,
  paginateItems,
  paginationRange,
  publishedBusinesses,
  slugify,
  uniqueSlug,
} from "./utils.ts";

function business(overrides: Partial<Business>): Business {
  return {
    id: "b-1",
    name: "Bordir Sekar Ayu",
    slug: "bordir-sekar-ayu",
    description: "Sulam bunga.",
    address: "Dusun Krajan",
    maps_url: "https://maps.app.goo.gl/abc",
    phone: "0812-3456-7890",
    whatsapp_number: "6281234567890",
    photo_path: "businesses/00000000-0000-0000-0000-000000000000.jpg",
    photo_url: "https://example.supabase.co/storage/v1/object/public/usaha-foto/foto.jpg",
    categories: ["bordir"],
    status: "published",
    published_at: "2026-11-02T08:15:00.000Z",
    created_at: "2026-10-28T09:00:00.000Z",
    updated_at: "2026-11-02T08:15:00.000Z",
    ...overrides,
  };
}

test("normalizePhone converts local and international formats", () => {
  assert.deepEqual(normalizePhone("0812-3456-7890"), {
    whatsapp: "6281234567890",
    local: "0812-3456-7890",
  });
  assert.deepEqual(normalizePhone("+62 812 3456 7890"), {
    whatsapp: "6281234567890",
    local: "0812-3456-7890",
  });
  assert.equal(normalizePhone("123"), null);
});

test("slugify and uniqueSlug produce stable unique slugs", () => {
  assert.equal(slugify("Bordir & Konveksi Pak Slamet"), "bordir-dan-konveksi-pak-slamet");
  assert.equal(slugify("  "), "usaha");
  const list = [business({ id: "a" }), business({ id: "b", slug: "bordir-sekar-ayu" })];
  assert.equal(uniqueSlug("Bordir Sekar Ayu", list, "a"), "bordir-sekar-ayu-2");
});

test("maps URL and completeness validation", () => {
  assert.equal(isValidMapsUrl("https://goo.gl/maps/abc"), true);
  assert.equal(isValidMapsUrl("https://example.com"), false);
  assert.deepEqual(
    missingFields(
      business({
        categories: [],
        description: "",
        address: "",
        phone: "",
        whatsapp_number: "",
        maps_url: "",
        photo_path: "",
      })
    ),
    ["Kategori", "Deskripsi", "Alamat", "Nomor HP", "Tautan Google Maps", "Foto"]
  );
});

test("public filtering only includes published and matches query plus category", () => {
  const list = [
    business({ id: "a", name: "Bordir Melati", categories: ["bordir"] }),
    business({ id: "b", name: "Konveksi Yati", categories: ["konveksi"] }),
    business({ id: "c", name: "Hidden", status: "draft" }),
  ];
  assert.deepEqual(
    publishedBusinesses(list).map((item) => item.id),
    ["a", "b"]
  );
  assert.deepEqual(
    filterPublic(publishedBusinesses(list), "melati", "bordir").map((item) => item.id),
    ["a"]
  );
});

test("admin filtering supports status and incomplete modes", () => {
  const list = [
    business({ id: "a" }),
    business({ id: "b", status: "draft" }),
    business({ id: "c", description: "" }),
  ];
  assert.deepEqual(
    filterAdminBusinesses(list, "", "incomplete").map((item) => item.id),
    ["c"]
  );
  assert.deepEqual(
    filterAdminBusinesses(list, "", "draft").map((item) => item.id),
    ["b"]
  );
});

test("paginateItems limits each page to 12 items and clamps page bounds", () => {
  assert.equal(PAGE_SIZE, 12);
  const items = Array.from({ length: 23 }, (_, index) => index + 1);

  const page1 = paginateItems(items, 1);
  assert.deepEqual(page1.items, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.equal(page1.currentPage, 1);
  assert.equal(page1.totalPages, 2);
  assert.equal(page1.startIndex, 1);
  assert.equal(page1.endIndex, 12);

  const page3 = paginateItems(items, 99);
  assert.deepEqual(page3.items, [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]);
  assert.equal(page3.currentPage, 2);
  assert.equal(page3.startIndex, 13);
  assert.equal(page3.endIndex, 23);

  const empty = paginateItems([], 2);
  assert.deepEqual(empty.items, []);
  assert.equal(empty.currentPage, 1);
  assert.equal(empty.totalPages, 1);
  assert.equal(empty.startIndex, 0);
  assert.equal(empty.endIndex, 0);
});

test("paginationRange returns compact ranges with ellipsis when needed", () => {
  assert.deepEqual(paginationRange(1, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(paginationRange(5, 10), [1, "ellipsis", 4, 5, 6, "ellipsis", 10]);
  assert.deepEqual(paginationRange(1, 10), [1, 2, "ellipsis", 10]);
});

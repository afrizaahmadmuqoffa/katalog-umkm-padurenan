"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getAdminContext } from "@/lib/auth";
import { listBusinessSlugs, PHOTO_BUCKET } from "@/lib/businesses";
import { businessFormSchema, type BusinessFormValues } from "@/lib/validation/business";
import { normalizePhone, uniqueSlug } from "@/lib/utils";
import type { BusinessStatus } from "@/types";
import type { Database } from "@/types/database";

type Client = SupabaseClient<Database>;
type BusinessInsert = Database["public"]["Tables"]["businesses"]["Insert"];

export type SaveBusinessResult =
  | { ok: true; id: string; slug: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };
export type SimpleActionResult = { ok: true } | { ok: false; error: string };

const idSchema = z.string().uuid();
const statusSchema = z.enum(["draft", "published"]);

async function removeStoredPhoto(supabase: Client, path: string | null) {
  if (!path) return;
  const { error } = await supabase.storage.from(PHOTO_BUCKET).remove([path]);
  if (error) console.error("Failed to remove photo:", path, error.message);
}

function revalidateBusinessPaths(slug?: string) {
  revalidatePath("/");
  revalidatePath("/admin");
  if (slug) revalidatePath(`/usaha/${slug}`);
}

export async function saveBusiness(
  values: BusinessFormValues & { id: string | null; status: BusinessStatus }
): Promise<SaveBusinessResult> {
  const context = await getAdminContext();
  if (!context) {
    return { ok: false, error: "Sesi admin sudah berakhir. Silakan masuk ulang." };
  }

  const parsed = businessFormSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Periksa kembali field yang ditandai.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  if (values.id && !idSchema.safeParse(values.id).success) {
    return { ok: false, error: "ID usaha tidak valid." };
  }
  if (!statusSchema.safeParse(values.status).success) {
    return { ok: false, error: "Status usaha tidak valid." };
  }

  const { supabase } = context;
  const input = parsed.data;
  const existingId = values.id || null;
  let existing:
    | {
        slug: string;
        photo_path: string | null;
        published_at: string | null;
      }
    | null = null;

  try {
    if (existingId) {
      const { data, error } = await supabase
        .from("businesses")
        .select("slug, photo_path, published_at")
        .eq("id", existingId)
        .maybeSingle();
      if (error) throw error;
      if (!data) return { ok: false, error: "Data usaha tidak ditemukan." };
      existing = data;
    }

    const phone = input.phone ? normalizePhone(input.phone) : null;
    const now = new Date().toISOString();
    const publishedAt =
      values.status === "published" ? existing?.published_at || now : null;
    const categories = Array.from(new Set(input.categories));
    const baseRecord: Omit<BusinessInsert, "slug"> = {
      name: input.name,
      description: input.description || null,
      address: input.address || null,
      maps_url: input.maps_url || null,
      phone: phone?.local || null,
      whatsapp_number: phone?.whatsapp || null,
      photo_path: input.photo_path || null,
      categories,
      status: values.status,
      published_at: publishedAt,
    };

    const slugs = await listBusinessSlugs(supabase);
    let saved: { id: string; slug: string } | null = null;
    let lastError: { code?: string; message: string } | null = null;

    for (let attempt = 0; attempt < 3; attempt += 1) {
      const slug = uniqueSlug(input.name, slugs, existingId);
      const record = { ...baseRecord, slug };
      const query = existingId
        ? supabase.from("businesses").update(record).eq("id", existingId)
        : supabase.from("businesses").insert(record);
      const { data, error } = await query.select("id, slug").single();

      if (!error && data) {
        saved = data;
        break;
      }
      lastError = error;
      if (error?.code !== "23505") break;
      slugs.push(...(await listBusinessSlugs(supabase)));
    }

    if (!saved) {
      console.error("Save business failed:", lastError);
      return {
        ok: false,
        error: "Data usaha gagal disimpan. Coba lagi beberapa saat lagi.",
      };
    }

    if (existing?.photo_path && existing.photo_path !== baseRecord.photo_path) {
      await removeStoredPhoto(supabase, existing.photo_path);
    }

    revalidateBusinessPaths(saved.slug);
    if (existing && existing.slug !== saved.slug) {
      revalidatePath(`/usaha/${existing.slug}`);
    }
    revalidatePath(`/admin/usaha/${saved.id}/edit`);

    return { ok: true, id: saved.id, slug: saved.slug };
  } catch (error) {
    console.error("Save business failed:", error);
    return {
      ok: false,
      error: "Data usaha gagal disimpan. Periksa koneksi lalu coba lagi.",
    };
  }
}

export async function setBusinessStatus(
  id: string,
  status: BusinessStatus
): Promise<SimpleActionResult> {
  if (!idSchema.safeParse(id).success || !statusSchema.safeParse(status).success) {
    return { ok: false, error: "Data status tidak valid." };
  }

  const context = await getAdminContext();
  if (!context) {
    return { ok: false, error: "Sesi admin sudah berakhir. Silakan masuk ulang." };
  }

  try {
    const { data: existing, error: fetchError } = await context.supabase
      .from("businesses")
      .select("slug, published_at")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!existing) return { ok: false, error: "Data usaha tidak ditemukan." };

    const { data: updated, error } = await context.supabase
      .from("businesses")
      .update({
        status,
        published_at:
          status === "published" ? existing.published_at || new Date().toISOString() : null,
      })
      .eq("id", id)
      .select("id")
      .single();

    if (error || !updated) throw error || new Error("update rejected");

    revalidateBusinessPaths(existing.slug);
    return { ok: true };
  } catch (error) {
    console.error("Set business status failed:", error);
    return { ok: false, error: "Status usaha gagal diubah. Coba lagi." };
  }
}

export async function deleteBusiness(id: string): Promise<SimpleActionResult> {
  if (!idSchema.safeParse(id).success) {
    return { ok: false, error: "ID usaha tidak valid." };
  }

  const context = await getAdminContext();
  if (!context) {
    return { ok: false, error: "Sesi admin sudah berakhir. Silakan masuk ulang." };
  }

  try {
    const { data: existing, error: fetchError } = await context.supabase
      .from("businesses")
      .select("slug, photo_path")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!existing) return { ok: false, error: "Data usaha tidak ditemukan." };

    const { data: deleted, error } = await context.supabase
      .from("businesses")
      .delete()
      .eq("id", id)
      .select("id")
      .single();
    if (error || !deleted) throw error || new Error("delete rejected");

    await removeStoredPhoto(context.supabase, existing.photo_path);
    revalidateBusinessPaths(existing.slug);
    return { ok: true };
  } catch (error) {
    console.error("Delete business failed:", error);
    return { ok: false, error: "Data usaha gagal dihapus. Coba lagi." };
  }
}

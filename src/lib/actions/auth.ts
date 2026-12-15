"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z.string().trim().email("Format email belum benar."),
  password: z.string().min(1, "Password wajib diisi."),
});

export type LoginResult = { ok: true } | { ok: false; error: string };

export async function signInAdmin(values: {
  email: string;
  password: string;
}): Promise<LoginResult> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ||
        "Email dan password wajib diisi dengan benar.",
    };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      return {
        ok: false,
        error: "Email atau password salah. Periksa kembali lalu coba lagi.",
      };
    }

    const { data: admin, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (adminError || !admin) {
      await supabase.auth.signOut();
      console.error("Admin login rejected:", adminError?.message || "not registered");
      return {
        ok: false,
        error: "Akun ini tidak memiliki akses ruang kelola desa.",
      };
    }

    revalidatePath("/admin");
    return { ok: true };
  } catch (error) {
    console.error("Supabase login failed:", error);
    return {
      ok: false,
      error: "Layanan login sedang tidak tersedia. Coba lagi nanti.",
    };
  }
}

export async function signOutAdmin(): Promise<{ ok: boolean }> {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    revalidatePath("/admin");
    return { ok: true };
  } catch (error) {
    console.error("Supabase logout failed:", error);
    return { ok: false };
  }
}

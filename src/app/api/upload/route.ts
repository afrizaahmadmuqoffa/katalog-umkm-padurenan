import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/auth";
import { PHOTO_BUCKET } from "@/lib/businesses";

export const runtime = "nodejs";

const MAX_SIZE = 2 * 1024 * 1024;
const PHOTO_PATH = /^businesses\/[0-9a-f-]+\.(?:jpe?g|png)$/i;

function detectImageType(bytes: Uint8Array): "image/jpeg" | "image/png" | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  return null;
}

export async function POST(request: Request) {
  const context = await getAdminContext();
  if (!context) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File foto tidak ditemukan." }, { status: 400 });
    }
    if (file.size <= 0 || file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: "Ukuran foto maksimal 2 MB." },
        { status: 400 }
      );
    }
    if (!["image/jpeg", "image/png"].includes(file.type)) {
      return NextResponse.json(
        { error: "Format file harus JPG atau PNG." },
        { status: 400 }
      );
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const actualType = detectImageType(bytes);
    if (!actualType || actualType !== file.type) {
      return NextResponse.json(
        { error: "Isi file tidak cocok dengan format JPG atau PNG." },
        { status: 400 }
      );
    }

    const extension = actualType === "image/png" ? "png" : "jpg";
    const objectPath = `businesses/${crypto.randomUUID()}.${extension}`;
    const { error } = await context.supabase.storage
      .from(PHOTO_BUCKET)
      .upload(objectPath, bytes, {
        contentType: actualType,
        cacheControl: "31536000",
        upsert: false,
      });

    if (error) {
      console.error("Photo upload failed:", error.message);
      return NextResponse.json(
        { error: "Foto gagal diunggah. Coba lagi." },
        { status: 500 }
      );
    }

    const url = context.supabase.storage
      .from(PHOTO_BUCKET)
      .getPublicUrl(objectPath).data.publicUrl;

    return NextResponse.json({ path: objectPath, url });
  } catch (error) {
    console.error("Photo upload request failed:", error);
    return NextResponse.json(
      { error: "Foto gagal diproses. Coba file lain." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const context = await getAdminContext();
  if (!context) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { path?: unknown };
    if (typeof body.path !== "string" || !PHOTO_PATH.test(body.path)) {
      return NextResponse.json({ error: "Path foto tidak valid." }, { status: 400 });
    }

    const { error } = await context.supabase.storage
      .from(PHOTO_BUCKET)
      .remove([body.path]);
    if (error) {
      console.error("Photo cleanup failed:", error.message);
      return NextResponse.json({ error: "Foto gagal dibersihkan." }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Photo cleanup request failed:", error);
    return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 });
  }
}

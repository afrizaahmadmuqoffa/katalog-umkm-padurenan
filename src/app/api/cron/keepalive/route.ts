import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");

  if (!secret) {
    console.error("CRON_SECRET is not configured.");
    return Response.json(
      { error: "Cron belum dikonfigurasi." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (authorization !== `Bearer ${secret}`) {
    return Response.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    return Response.json(
      { error: "Supabase belum dikonfigurasi." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const supabase = createClient(url, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });

    const { data, error } = await supabase
      .from("businesses")
      .select("id")
      .limit(1);

    if (error) {
      console.error("Supabase keepalive query failed:", error.message);
      return Response.json(
        { ok: false, error: "Supabase tidak merespons." },
        { status: 502, headers: { "Cache-Control": "no-store" } }
      );
    }

    return Response.json(
      {
        ok: true,
        checkedAt: new Date().toISOString(),
        rows: data?.length ?? 0,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Supabase keepalive failed:", error);
    return Response.json(
      { ok: false, error: "Supabase tidak merespons." },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}

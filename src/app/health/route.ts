import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { readSupabaseConfig } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = readSupabaseConfig();
  const ready =
    config && (await checkDatabase(config.url, config.publishableKey));

  return NextResponse.json(
    { status: ready ? "ready" : "unavailable" },
    {
      status: ready ? 200 : 503,
      headers: { "Cache-Control": "no-store" },
    },
  );
}

async function checkDatabase(url: string, key: string) {
  try {
    const supabase = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
    const signal = AbortSignal.timeout(4500);
    const [posts, engagement] = await Promise.all([
      supabase
        .from("problems")
        .select("id,skill_keys,cover_version", { head: true })
        .limit(1)
        .abortSignal(signal),
      supabase.rpc("problem_engagement", { targets: [] }).abortSignal(signal),
    ]);
    return !posts.error && !engagement.error;
  } catch {
    return false;
  }
}

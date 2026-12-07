import { NextResponse } from "next/server";
import { config } from "@/lib/config";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export async function GET() {
  const supabaseReady = config.useSupabase;
  let supabasePing: string | null = null;
  if (config.hasSupabase) {
    try {
      const sb = getSupabaseAdmin();
      if (sb) {
        const { error } = await sb.from("projects").select("id").limit(1);
        supabasePing = error ? `error: ${error.message}` : "ok";
      }
    } catch (e) {
      supabasePing = e instanceof Error ? e.message : String(e);
    }
  }

  return NextResponse.json({
    ok: true,
    envFile: "lintel/web/.env  (plantilla: .env.example)",
    anthropic: config.hasAnthropic,
    model: config.anthropicModel,
    dataBackend: config.dataBackend,
    supabaseConfigured: config.hasSupabase,
    supabaseActive: supabaseReady,
    supabasePing,
    ocrPdfMaxPages: config.ocrPdfMaxPages,
  });
}

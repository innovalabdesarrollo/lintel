import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { config } from "@/lib/config";

let cached: SupabaseClient | null = null;

/** Cliente servidor (service_role si existe; si no, anon). Null si no hay env. */
export function getSupabaseAdmin(): SupabaseClient | null {
  if (!config.hasSupabase) return null;
  if (cached) return cached;
  const key = config.supabaseServiceRoleKey || config.supabaseAnonKey;
  cached = createClient(config.supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cached;
}

export async function uploadToSupabaseStorage(
  storagePath: string,
  body: Buffer,
  contentType: string,
): Promise<{ ok: true; path: string } | { ok: false; error: string }> {
  const sb = getSupabaseAdmin();
  if (!sb) return { ok: false, error: "Supabase no configurado" };
  const { error } = await sb.storage.from(config.supabaseBucket).upload(storagePath, body, {
    contentType,
    upsert: true,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true, path: storagePath };
}

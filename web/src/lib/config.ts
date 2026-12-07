/**
 * Configuración central (lee lintel/web/.env).
 * Getters leen process.env en cada acceso (útil en tests).
 */
export const config = {
  get anthropicApiKey() {
    return process.env.ANTHROPIC_API_KEY || "";
  },
  get anthropicModel() {
    return process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514";
  },
  get dataBackend() {
    return (process.env.DATA_BACKEND || "local").toLowerCase() as "local" | "supabase";
  },
  get supabaseUrl() {
    return process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  },
  get supabaseAnonKey() {
    return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  },
  get supabaseServiceRoleKey() {
    return process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  },
  get supabaseBucket() {
    return process.env.SUPABASE_STORAGE_BUCKET || "rfp-files";
  },
  get ocrPdfMaxPages() {
    return Math.max(1, Number(process.env.OCR_PDF_MAX_PAGES || 8) || 8);
  },
  get hasAnthropic() {
    return Boolean(this.anthropicApiKey.trim());
  },
  get hasSupabase() {
    return Boolean(
      this.supabaseUrl.trim() &&
        (this.supabaseServiceRoleKey.trim() || this.supabaseAnonKey.trim()),
    );
  },
  get useSupabase() {
    return this.dataBackend === "supabase" && this.hasSupabase;
  },
};

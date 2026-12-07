import { createClient } from "@supabase/supabase-js";

/**
 * Client khusus server-only menggunakan Service Role Key.
 * Dipakai untuk membaca tabel question_solutions (kunci & pembahasan)
 * dan menyimpan hasil ujian terverifikasi. JANGAN diimpor dari Client Component.
 */
export function createSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY."
    );
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

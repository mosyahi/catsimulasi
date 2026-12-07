import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function verifyAdminRequest(): Promise<
  | { ok: true; userId: string }
  | { ok: false; status: number; error: string }
> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return {
      ok: false,
      status: 503,
      error: "Supabase belum dikonfigurasi pada server.",
    };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { ok: false, status: 401, error: "Silakan login sebagai admin." };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin") {
      return {
        ok: false,
        status: 403,
        error: "Akses ditolak. Akun ini tidak memiliki role admin.",
      };
    }

    return { ok: true, userId: user.id };
  } catch {
    return { ok: false, status: 500, error: "Gagal memverifikasi sesi admin." };
  }
}

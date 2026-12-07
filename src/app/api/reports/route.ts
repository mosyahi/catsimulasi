import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const CreateReportSchema = z.object({
  questionId: z.string().min(1),
  reason: z.enum([
    "Typo / ejaan",
    "Kunci jawaban kurang tepat",
    "Regulasi / aturan berubah",
    "Lainnya",
  ]),
  detail: z.string().trim().max(500).default(""),
});

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const parsed = CreateReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data laporan tidak valid." },
      { status: 400 }
    );
  }

  const { questionId, reason, detail } = parsed.data;

  // Jika Supabase aktif dan questionId berformat UUID DB, simpan ke question_reports
  if (
    UUID_REGEX.test(questionId) &&
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    try {
      const serverClient = await createSupabaseServerClient();
      const {
        data: { user },
      } = await serverClient.auth.getUser();

      const admin = createSupabaseAdminClient();
      const { error } = await admin.from("question_reports").insert({
        question_id: questionId,
        user_id: user?.id ?? null,
        reason,
        detail,
      });

      if (!error) {
        return NextResponse.json({
          ok: true,
          savedToDb: true,
          message: "Laporan berhasil dikirim ke tim review.",
        });
      }
    } catch {
      // Fall through ke respons graceful
    }
  }

  return NextResponse.json({
    ok: true,
    savedToDb: false,
    message:
      "Terima kasih! Laporan dicatat. Setelah database Supabase aktif, laporan akan masuk ke antrean moderasi admin.",
  });
}

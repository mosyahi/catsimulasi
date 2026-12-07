import { NextResponse } from "next/server";
import { BulkPackageImportSchema } from "@/features/admin-bank/schemas";
import { verifyAdminRequest } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Format JSON tidak valid." }, { status: 400 });
  }

  const parsed = BulkPackageImportSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validasi struktur paket soal gagal.",
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  const payload = parsed.data;
  const admin = createSupabaseAdminClient();

  const { data: pkg, error: pkgErr } = await admin
    .from("exam_packages")
    .upsert(
      {
        slug: payload.slug,
        title: payload.title,
        description: payload.description,
        exam_type: payload.examType,
        year_standard: payload.yearStandard,
        duration_minutes: payload.durationMinutes,
        is_published: payload.isPublished,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "slug" }
    )
    .select("id, slug")
    .single();

  if (pkgErr || !pkg) {
    return NextResponse.json(
      { error: pkgErr?.message ?? "Gagal menyimpan paket." },
      { status: 500 }
    );
  }

  // Hapus soal lama pada paket ini agar import ulang bersih tanpa duplikasi
  await admin.from("questions").delete().eq("package_id", pkg.id);

  const questionRows = payload.questions.map((q, idx) => ({
    package_id: pkg.id,
    subtest: q.subtest,
    topic: q.topic,
    order_index: idx + 1,
    stem: q.stem,
    image_url: q.imageUrl ?? null,
    options: q.options,
    is_active: true,
  }));

  const { data: insertedQuestions, error: qErr } = await admin
    .from("questions")
    .insert(questionRows)
    .select("id, order_index");

  if (qErr || !insertedQuestions) {
    return NextResponse.json(
      { error: qErr?.message ?? "Gagal menyimpan soal." },
      { status: 500 }
    );
  }

  const idByOrder = new Map<number, string>();
  for (const row of insertedQuestions) {
    idByOrder.set(Number(row.order_index), row.id as string);
  }

  const solutionRows = payload.questions.map((q, idx) => ({
    question_id: idByOrder.get(idx + 1)!,
    correct_option: q.correctOption ?? null,
    option_scores: q.optionScores,
    explanation: q.explanation,
    reference_source: q.referenceSource ?? null,
  }));

  const { error: solErr } = await admin
    .from("question_solutions")
    .insert(solutionRows);

  if (solErr) {
    return NextResponse.json({ error: solErr.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    packageSlug: pkg.slug,
    importedQuestions: insertedQuestions.length,
  });
}

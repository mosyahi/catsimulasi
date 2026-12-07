import { NextResponse } from "next/server";
import { SEED_PACKAGES } from "@/data/seed/packages";
import { verifyAdminRequest } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function POST() {
  const auth = await verifyAdminRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createSupabaseAdminClient();
  let totalPackages = 0;
  let totalQuestions = 0;

  for (const seedPkg of SEED_PACKAGES) {
    const { data: pkg, error: pkgErr } = await admin
      .from("exam_packages")
      .upsert(
        {
          slug: seedPkg.slug,
          title: seedPkg.title,
          description: seedPkg.description,
          exam_type: seedPkg.examType,
          year_standard: seedPkg.yearStandard,
          duration_minutes: seedPkg.durationMinutes,
          is_published: true,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "slug" }
      )
      .select("id")
      .single();

    if (pkgErr || !pkg) {
      return NextResponse.json(
        { error: pkgErr?.message ?? `Gagal seed paket ${seedPkg.slug}` },
        { status: 500 }
      );
    }

    await admin.from("questions").delete().eq("package_id", pkg.id);

    const qRows = seedPkg.questions.map((q, idx) => ({
      package_id: pkg.id,
      subtest: q.subtest,
      topic: q.topic,
      order_index: idx + 1,
      stem: q.stem,
      image_url: q.imageUrl ?? null,
      options: q.options,
      is_active: true,
    }));

    const { data: insertedQs, error: qErr } = await admin
      .from("questions")
      .insert(qRows)
      .select("id, order_index");

    if (qErr || !insertedQs) {
      return NextResponse.json(
        { error: qErr?.message ?? `Gagal seed soal ${seedPkg.slug}` },
        { status: 500 }
      );
    }

    const idByOrder = new Map<number, string>();
    for (const row of insertedQs) {
      idByOrder.set(Number(row.order_index), row.id as string);
    }

    const solRows = seedPkg.questions.map((q, idx) => ({
      question_id: idByOrder.get(idx + 1)!,
      correct_option: q.correctOption,
      option_scores: q.optionScores,
      explanation: q.explanation,
      reference_source: q.referenceSource,
    }));

    const { error: solErr } = await admin
      .from("question_solutions")
      .insert(solRows);

    if (solErr) {
      return NextResponse.json({ error: solErr.message }, { status: 500 });
    }

    totalPackages += 1;
    totalQuestions += insertedQs.length;
  }

  return NextResponse.json({
    ok: true,
    totalPackages,
    totalQuestions,
    message: `Berhasil seed ${totalPackages} paket (${totalQuestions} soal) ke Supabase.`,
  });
}

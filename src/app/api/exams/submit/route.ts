import { randomUUID } from "crypto";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { getServerPackageWithSolutions } from "@/lib/exam-repository";
import { gradeExamSubmission } from "@/lib/scoring";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  SubmitExamRequestSchema,
  type QuestionReviewItem,
  type SubmitExamResponse,
} from "@/types/exam";

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Format payload JSON tidak valid." },
      { status: 400 }
    );
  }

  const parsed = SubmitExamRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Data pengiriman ujian tidak valid.",
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  const { packageSlug, track, durationSeconds, answers } = parsed.data;
  const loaded = await getServerPackageWithSolutions(packageSlug);

  if (!loaded) {
    return NextResponse.json(
      { error: "Paket tryout tidak ditemukan." },
      { status: 404 }
    );
  }

  const { pkg, questions, solutionsByQuestionId } = loaded;

  const report = gradeExamSubmission({
    track,
    questions,
    solutionsByQuestionId,
    answers,
  });

  const reviewItems: QuestionReviewItem[] = questions.map((q) => {
    const sol = solutionsByQuestionId.get(q.id);
    const chosen = answers[q.id] ?? null;
    const optionScores = sol?.optionScores ?? {
      A: 0,
      B: 0,
      C: 0,
      D: 0,
      E: 0,
    };
    const earnedScore = chosen ? (optionScores[chosen] ?? 0) : 0;

    return {
      questionId: q.id,
      orderIndex: q.orderIndex,
      subtest: q.subtest,
      topic: q.topic,
      stem: q.stem,
      options: q.options,
      chosenOption: chosen,
      correctOption: sol?.correctOption ?? null,
      optionScores,
      earnedScore,
      maxScore: 5,
      explanation: sol?.explanation ?? "Pembahasan belum tersedia.",
      referenceSource: sol?.referenceSource ?? null,
    };
  });

  let attemptId: string = randomUUID();
  let savedToCloud = false;

  // Simpan otomatis ke Supabase jika user sudah login dan paket bersumber dari Supabase
  if (
    pkg.source === "supabase" &&
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    try {
      const serverClient = await createSupabaseServerClient();
      const {
        data: { user },
      } = await serverClient.auth.getUser();

      if (user) {
        const admin = createSupabaseAdminClient();
        const { data: inserted, error: insertErr } = await admin
          .from("exam_attempts")
          .insert({
            user_id: user.id,
            package_id: pkg.id,
            track,
            score_twk: report.scoreTwk,
            score_tiu: report.scoreTiu,
            score_tkp: report.scoreTkp,
            total_score: report.totalScore,
            is_passed: report.isPassed,
            duration_seconds: durationSeconds,
            topic_breakdown: report.topicBreakdown,
            wrong_question_ids: report.wrongQuestionIds,
          })
          .select("id")
          .single();

        if (!insertErr && inserted?.id) {
          attemptId = inserted.id as string;
          savedToCloud = true;
        }
      }
    } catch {
      // Tetap kembalikan hasil ujian walau simpan cloud gagal
    }
  }

  // Catat counter simulasi selesai secara global (termasuk Guest Mode)
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (supabaseUrl && supabaseKey) {
    try {
      const counterClient = createClient(supabaseUrl, supabaseKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      await counterClient.rpc("increment_exam_submission");
    } catch {
      // Best-effort counter — jangan blokir hasil ujian
    }
  }

  const responsePayload: SubmitExamResponse = {
    attemptId,
    packageSlug: pkg.slug,
    packageTitle: pkg.title,
    submittedAt: new Date().toISOString(),
    durationSeconds,
    savedToCloud,
    report,
    reviewItems,
  };

  return NextResponse.json(responsePayload);
}

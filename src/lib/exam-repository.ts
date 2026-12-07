import { cacheLife, cacheTag } from "next/cache";
import type { SubtestCode } from "@/config/exam-rules";
import { getSeedPackageBySlug, SEED_PACKAGES } from "@/data/seed/packages";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type {
  ExamPackageSummary,
  OptionKey,
  QuestionOption,
  QuestionSolution,
  SanitizedQuestion,
} from "@/types/exam";

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

function countSubtests(
  items: Array<{ subtest: SubtestCode }>
): Record<SubtestCode, number> {
  const counts: Record<SubtestCode, number> = { TWK: 0, TIU: 0, TKP: 0 };
  for (const item of items) {
    counts[item.subtest] += 1;
  }
  return counts;
}

export async function listPublishedPackages(): Promise<ExamPackageSummary[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("exam-packages");

  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabaseAdminClient();
      const { data: pkgs, error } = await supabase
        .from("exam_packages")
        .select(
          "id, slug, title, description, exam_type, year_standard, duration_minutes, questions(subtest, is_active)"
        )
        .eq("is_published", true)
        .order("created_at", { ascending: true });

      if (!error && pkgs && pkgs.length > 0) {
        return pkgs.map((pkg) => {
          const activeQs = (
            (pkg.questions as Array<{ subtest: SubtestCode; is_active: boolean }>) ??
            []
          ).filter((q) => q.is_active);
          return {
            id: pkg.id as string,
            slug: pkg.slug as string,
            title: pkg.title as string,
            description: (pkg.description as string) ?? "",
            examType: pkg.exam_type as ExamPackageSummary["examType"],
            yearStandard: Number(pkg.year_standard),
            durationMinutes: Number(pkg.duration_minutes),
            totalQuestions: activeQs.length,
            countsBySubtest: countSubtests(activeQs),
            source: "supabase" as const,
          };
        });
      }
    } catch {
      // Fallback ke seed lokal bila Supabase belum dimigrasi/diisi
    }
  }

  return SEED_PACKAGES.map((pkg) => ({
    id: pkg.id,
    slug: pkg.slug,
    title: pkg.title,
    description: pkg.description,
    examType: pkg.examType,
    yearStandard: pkg.yearStandard,
    durationMinutes: pkg.durationMinutes,
    totalQuestions: pkg.questions.length,
    countsBySubtest: countSubtests(pkg.questions),
    source: "seed" as const,
  }));
}

export async function getPackageSummaryBySlug(
  slug: string
): Promise<ExamPackageSummary | null> {
  const all = await listPublishedPackages();
  return all.find((pkg) => pkg.slug === slug) ?? null;
}

export async function getSanitizedPackageQuestions(slug: string): Promise<{
  pkg: ExamPackageSummary;
  questions: SanitizedQuestion[];
} | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("exam-packages", `exam-package-${slug}`);

  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabaseAdminClient();
      const { data: pkg, error: pkgErr } = await supabase
        .from("exam_packages")
        .select(
          "id, slug, title, description, exam_type, year_standard, duration_minutes"
        )
        .eq("slug", slug)
        .eq("is_published", true)
        .single();

      if (!pkgErr && pkg) {
        const { data: rows, error: qErr } = await supabase
          .from("questions")
          .select("id, package_id, subtest, topic, order_index, stem, image_url, options")
          .eq("package_id", pkg.id)
          .eq("is_active", true)
          .order("order_index", { ascending: true });

        if (!qErr && rows && rows.length > 0) {
          const questions: SanitizedQuestion[] = rows.map((row) => ({
            id: row.id as string,
            packageId: row.package_id as string,
            subtest: row.subtest as SubtestCode,
            topic: row.topic as string,
            orderIndex: Number(row.order_index),
            stem: row.stem as string,
            imageUrl: (row.image_url as string | null) ?? null,
            options: row.options as QuestionOption[],
          }));

          return {
            pkg: {
              id: pkg.id as string,
              slug: pkg.slug as string,
              title: pkg.title as string,
              description: (pkg.description as string) ?? "",
              examType: pkg.exam_type as ExamPackageSummary["examType"],
              yearStandard: Number(pkg.year_standard),
              durationMinutes: Number(pkg.duration_minutes),
              totalQuestions: questions.length,
              countsBySubtest: countSubtests(questions),
              source: "supabase",
            },
            questions,
          };
        }
      }
    } catch {
      // Fallback ke seed
    }
  }

  const seedPkg = getSeedPackageBySlug(slug);
  if (!seedPkg) return null;

  const questions: SanitizedQuestion[] = seedPkg.questions.map((q, idx) => ({
    id: q.id,
    packageId: seedPkg.id,
    subtest: q.subtest,
    topic: q.topic,
    orderIndex: idx + 1,
    stem: q.stem,
    imageUrl: q.imageUrl ?? null,
    options: q.options,
  }));

  return {
    pkg: {
      id: seedPkg.id,
      slug: seedPkg.slug,
      title: seedPkg.title,
      description: seedPkg.description,
      examType: seedPkg.examType,
      yearStandard: seedPkg.yearStandard,
      durationMinutes: seedPkg.durationMinutes,
      totalQuestions: questions.length,
      countsBySubtest: countSubtests(questions),
      source: "seed",
    },
    questions,
  };
}

/**
 * KHUSUS SERVER-ONLY: Mengambil soal beserta kunci jawaban & pembahasan
 * untuk proses penilaian (grading) setelah peserta selesai ujian.
 */
export async function getServerPackageWithSolutions(slug: string): Promise<{
  pkg: ExamPackageSummary;
  questions: SanitizedQuestion[];
  solutionsByQuestionId: Map<string, QuestionSolution>;
} | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createSupabaseAdminClient();
      const { data: pkg, error: pkgErr } = await supabase
        .from("exam_packages")
        .select(
          "id, slug, title, description, exam_type, year_standard, duration_minutes"
        )
        .eq("slug", slug)
        .eq("is_published", true)
        .single();

      if (!pkgErr && pkg) {
        const { data: rows, error: qErr } = await supabase
          .from("questions")
          .select(
            "id, package_id, subtest, topic, order_index, stem, image_url, options, question_solutions(correct_option, option_scores, explanation, reference_source)"
          )
          .eq("package_id", pkg.id)
          .eq("is_active", true)
          .order("order_index", { ascending: true });

        if (!qErr && rows && rows.length > 0) {
          const questions: SanitizedQuestion[] = [];
          const solutionsByQuestionId = new Map<string, QuestionSolution>();

          for (const row of rows) {
            const qId = row.id as string;
            questions.push({
              id: qId,
              packageId: row.package_id as string,
              subtest: row.subtest as SubtestCode,
              topic: row.topic as string,
              orderIndex: Number(row.order_index),
              stem: row.stem as string,
              imageUrl: (row.image_url as string | null) ?? null,
              options: row.options as QuestionOption[],
            });

            const rawSol = Array.isArray(row.question_solutions)
              ? row.question_solutions[0]
              : row.question_solutions;

            if (rawSol) {
              solutionsByQuestionId.set(qId, {
                questionId: qId,
                correctOption: (rawSol.correct_option as OptionKey | null) ?? null,
                optionScores: rawSol.option_scores as Record<OptionKey, number>,
                explanation: rawSol.explanation as string,
                referenceSource: (rawSol.reference_source as string | null) ?? null,
              });
            }
          }

          return {
            pkg: {
              id: pkg.id as string,
              slug: pkg.slug as string,
              title: pkg.title as string,
              description: (pkg.description as string) ?? "",
              examType: pkg.exam_type as ExamPackageSummary["examType"],
              yearStandard: Number(pkg.year_standard),
              durationMinutes: Number(pkg.duration_minutes),
              totalQuestions: questions.length,
              countsBySubtest: countSubtests(questions),
              source: "supabase",
            },
            questions,
            solutionsByQuestionId,
          };
        }
      }
    } catch {
      // Fallback ke seed
    }
  }

  const seedPkg = getSeedPackageBySlug(slug);
  if (!seedPkg) return null;

  const questions: SanitizedQuestion[] = [];
  const solutionsByQuestionId = new Map<string, QuestionSolution>();

  seedPkg.questions.forEach((q, idx) => {
    questions.push({
      id: q.id,
      packageId: seedPkg.id,
      subtest: q.subtest,
      topic: q.topic,
      orderIndex: idx + 1,
      stem: q.stem,
      imageUrl: q.imageUrl ?? null,
      options: q.options,
    });

    solutionsByQuestionId.set(q.id, {
      questionId: q.id,
      correctOption: q.correctOption,
      optionScores: q.optionScores,
      explanation: q.explanation,
      referenceSource: q.referenceSource,
    });
  });

  return {
    pkg: {
      id: seedPkg.id,
      slug: seedPkg.slug,
      title: seedPkg.title,
      description: seedPkg.description,
      examType: seedPkg.examType,
      yearStandard: seedPkg.yearStandard,
      durationMinutes: seedPkg.durationMinutes,
      totalQuestions: questions.length,
      countsBySubtest: countSubtests(questions),
      source: "seed",
    },
    questions,
    solutionsByQuestionId,
  };
}

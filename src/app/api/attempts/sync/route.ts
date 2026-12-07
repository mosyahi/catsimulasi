import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const LocalAttemptSyncItemSchema = z.object({
  packageSlug: z.string().min(1),
  track: z.enum([
    "umum",
    "cumlaude",
    "disabilitas",
    "papua",
    "diaspora",
    "kalimantan",
  ]),
  scoreTwk: z.number().int().min(0).max(150),
  scoreTiu: z.number().int().min(0).max(175),
  scoreTkp: z.number().int().min(0).max(225),
  totalScore: z.number().int().min(0).max(550),
  isPassed: z.boolean(),
  durationSeconds: z.number().int().min(0).max(14400),
  submittedAt: z.string().min(1),
});

const SyncAttemptsPayloadSchema = z.object({
  attempts: z.array(LocalAttemptSyncItemSchema).min(1).max(25),
});

export async function POST(request: Request) {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi di server." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const parsed = SyncAttemptsPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Format riwayat tidak valid." },
      { status: 400 }
    );
  }

  const serverClient = await createSupabaseServerClient();
  const {
    data: { user },
  } = await serverClient.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  const slugs = Array.from(
    new Set(parsed.data.attempts.map((a) => a.packageSlug))
  );

  const { data: dbPackages, error: pkgErr } = await admin
    .from("exam_packages")
    .select("id, slug")
    .in("slug", slugs);

  if (pkgErr) {
    return NextResponse.json({ error: pkgErr.message }, { status: 500 });
  }

  const slugToId = new Map<string, string>();
  for (const row of dbPackages ?? []) {
    slugToId.set(row.slug as string, row.id as string);
  }

  const rowsToInsert = parsed.data.attempts
    .filter((a) => slugToId.has(a.packageSlug))
    .map((a) => ({
      user_id: user.id,
      package_id: slugToId.get(a.packageSlug)!,
      track: a.track,
      score_twk: a.scoreTwk,
      score_tiu: a.scoreTiu,
      score_tkp: a.scoreTkp,
      total_score: a.totalScore,
      is_passed: a.isPassed,
      duration_seconds: a.durationSeconds,
      created_at: a.submittedAt,
    }));

  if (rowsToInsert.length === 0) {
    return NextResponse.json({
      syncedCount: 0,
      message:
        "Paket tryout belum di-seed ke tabel exam_packages di Supabase.",
    });
  }

  const { error: insertErr } = await admin
    .from("exam_attempts")
    .insert(rowsToInsert);

  if (insertErr) {
    return NextResponse.json({ error: insertErr.message }, { status: 500 });
  }

  return NextResponse.json({
    syncedCount: rowsToInsert.length,
    message: `${rowsToInsert.length} riwayat tryout berhasil disinkronkan ke cloud.`,
  });
}

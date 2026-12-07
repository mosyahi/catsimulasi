"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { EXAM_TRACK_RULES, type ExamTrack } from "@/config/exam-rules";
import { cn } from "@/lib/utils";
import type { ExamPackageSummary, SanitizedQuestion } from "@/types/exam";
import { formatDateId } from "../format";
import { prepareExamQuestions } from "../shuffle";
import { useCatExamStore, useIsHydrated } from "../store";

interface BriefingClientProps {
  pkg: ExamPackageSummary;
}

const TRACK_LIST: ExamTrack[] = [
  "umum",
  "cumlaude",
  "diaspora",
  "disabilitas",
  "papua",
  "kalimantan",
];

export function BriefingClient({ pkg }: BriefingClientProps) {
  const router = useRouter();
  const activeSession = useCatExamStore((s) => s.activeSession);
  const completedAttempts = useCatExamStore((s) => s.completedAttempts);
  const startSession = useCatExamStore((s) => s.startSession);

  const hydrated = useIsHydrated();
  const [selectedTrack, setSelectedTrack] = useState<ExamTrack>("umum");
  const [shuffleEnabled, setShuffleEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasResumableSession =
    hydrated && activeSession && activeSession.packageSlug === pkg.slug;

  const pkgAttempts = hydrated
    ? completedAttempts.filter((a) => a.packageSlug === pkg.slug)
    : [];

  const effectiveDurationMinutes =
    pkg.totalQuestions >= 100 && selectedTrack === "disabilitas"
      ? 130
      : pkg.durationMinutes;

  async function handleStartNewExam() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/packages/${pkg.slug}/questions`);
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? "Gagal memuat paket soal.");
      }

      const data = (await res.json()) as {
        package: ExamPackageSummary;
        questions: SanitizedQuestion[];
      };

      const prepared = prepareExamQuestions(data.questions, {
        shuffleQuestions: shuffleEnabled,
        shuffleOptions: shuffleEnabled,
      });

      startSession({
        packageSlug: pkg.slug,
        packageTitle: pkg.title,
        track: selectedTrack,
        startedAtMs: Date.now(),
        durationMinutes: effectiveDurationMinutes,
        shuffleEnabled,
        questions: prepared,
      });

      router.push(`/tryout/${pkg.slug}/exam`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat memulai ujian."
      );
      setLoading(false);
    }
  }

  return (
    <main className="px-4 py-6 text-slate-900 sm:py-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </Link>

        {hasResumableSession && activeSession && (
          <div className="flex flex-col justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 sm:flex-row sm:items-center">
            <div className="text-sm">
              <div className="font-semibold text-amber-950">
                Ada sesi yang belum selesai
              </div>
              <p className="text-xs text-amber-800">
                Terjawab {Object.keys(activeSession.answers).length}/
                {activeSession.questions.length} soal ·{" "}
                {EXAM_TRACK_RULES[activeSession.track].label}
              </p>
            </div>
            <Link
              href={`/tryout/${pkg.slug}/exam`}
              className="shrink-0 rounded-md bg-amber-700 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-amber-800"
            >
              Lanjutkan Ujian
            </Link>
          </div>
        )}

        <section className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs">
          <div className="flex h-1 w-full">
            <div className="w-3/5 bg-[#13315C]" />
            <div className="w-1/4 bg-[#1B9A8B]" />
            <div className="w-[15%] bg-[#F2921D]" />
          </div>
          <div className="p-5 sm:p-6">
          <div className="border-b border-slate-200 pb-4">
            <h1 className="text-xl font-extrabold tracking-tight text-[#13315C] sm:text-2xl">
              {pkg.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{pkg.description}</p>
          </div>

          {/* Info Ringkas */}
          <dl className="grid grid-cols-2 gap-4 border-b border-slate-200 py-4 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-xs text-slate-500">Jumlah Soal</dt>
              <dd className="mt-0.5 font-semibold">{pkg.totalQuestions} soal</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Waktu</dt>
              <dd className="mt-0.5 font-semibold">
                {effectiveDurationMinutes} menit
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Komposisi</dt>
              <dd className="mt-0.5 font-semibold">
                {pkg.countsBySubtest.TWK} TWK · {pkg.countsBySubtest.TIU} TIU ·{" "}
                {pkg.countsBySubtest.TKP} TKP
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Nilai Salah</dt>
              <dd className="mt-0.5 font-semibold">Tidak minus</dd>
            </div>
          </dl>

          {/* Pilih Jalur */}
          <div className="mt-5 space-y-2.5">
            <label className="block text-sm font-semibold text-slate-900">
              Pilih Jalur Ambang Batas (Passing Grade)
            </label>
            <div className="grid gap-2 sm:grid-cols-2">
              {TRACK_LIST.map((trackCode) => {
                const rule = EXAM_TRACK_RULES[trackCode];
                const active = selectedTrack === trackCode;
                return (
                  <button
                    key={trackCode}
                    type="button"
                    onClick={() => setSelectedTrack(trackCode)}
                    className={cn(
                      "rounded-lg border p-3 text-left transition-colors",
                      active
                        ? "border-[#13315C] bg-[#13315C]/5"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    )}
                  >
                    <div className="text-sm font-semibold text-slate-900">
                      {rule.label}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {rule.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Opsi Acak */}
          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-md border border-slate-200 bg-slate-50 p-3.5 text-sm">
            <input
              type="checkbox"
              checked={shuffleEnabled}
              onChange={(e) => setShuffleEnabled(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#13315C]"
            />
            <span>
              <span className="block font-medium text-slate-900">
                Acak urutan soal dan opsi jawaban (A–E)
              </span>
              <span className="text-xs text-slate-600">
                Cocok jika ingin mengulang paket yang sama tanpa menghafal huruf
                jawaban.
              </span>
            </span>
          </label>

          {error && (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Progres otomatis tersimpan di browser jika halaman ter-refresh.
            </p>
            <button
              type="button"
              disabled={loading}
              onClick={() => void handleStartNewExam()}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#13315C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0D2445] disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Memuat soal..." : "Mulai Ujian"}
            </button>
          </div>
          </div>
        </section>

        {pkgAttempts.length > 0 && (
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-bold text-slate-900">
              Riwayat Percobaan ({pkgAttempts.length})
            </h2>
            <div className="divide-y divide-slate-200">
              {pkgAttempts.map((item, idx) => (
                <div
                  key={item.attemptId}
                  className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <div>
                    <span className="font-medium text-slate-900">
                      Percobaan #{pkgAttempts.length - idx}
                    </span>
                    <span
                      className={cn(
                        "ml-2 text-xs font-semibold",
                        item.report.isPassed
                          ? "text-emerald-700"
                          : "text-red-600"
                      )}
                    >
                      {item.report.isPassed ? "Lulus PG" : "Belum Lulus"}
                    </span>
                    <div className="text-xs text-slate-500">
                      TWK {item.report.scoreTwk} · TIU {item.report.scoreTiu} ·
                      TKP {item.report.scoreTkp} ·{" "}
                      {formatDateId(item.submittedAt)}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold">
                      {item.report.totalScore}
                    </span>
                    <Link
                      href={`/tryout/${pkg.slug}/result/${item.attemptId}`}
                      className="text-xs font-semibold text-[#13315C] hover:text-[#1B9A8B] hover:underline"
                    >
                      Pembahasan
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

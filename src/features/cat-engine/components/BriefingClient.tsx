"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  History,
  Loader2,
  Play,
  ShieldCheck,
  Shuffle,
  XCircle,
} from "lucide-react";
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
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-4xl space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Paket
        </Link>

        {/* Resume Banner */}
        {hasResumableSession && activeSession && (
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50 p-5 sm:flex-row sm:items-center dark:border-amber-800 dark:bg-amber-950/50">
            <div className="space-y-1">
              <div className="text-sm font-bold text-amber-950 dark:text-amber-200">
                Kamu masih punya sesi ujian yang belum selesai
              </div>
              <p className="text-xs text-amber-800 dark:text-amber-300">
                Terjawab {Object.keys(activeSession.answers).length} dari{" "}
                {activeSession.questions.length} soal · Jalur{" "}
                {EXAM_TRACK_RULES[activeSession.track].label}
              </p>
            </div>
            <Link
              href={`/tryout/${pkg.slug}/exam`}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
            >
              <Play className="h-4 w-4" />
              Lanjutkan Ujian
            </Link>
          </div>
        )}

        {/* Main Briefing Card */}
        <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="space-y-2 border-b border-zinc-100 pb-6 dark:border-zinc-800">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Standar SKD BKN {pkg.yearStandard}
            </span>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {pkg.title}
            </h1>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {pkg.description}
            </p>
          </div>

          {/* Package Stats */}
          <div className="grid grid-cols-2 gap-3 py-6 sm:grid-cols-4">
            <div className="rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-950">
              <div className="text-xs text-zinc-500">Total Soal</div>
              <div className="mt-1 text-xl font-bold">{pkg.totalQuestions}</div>
            </div>
            <div className="rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-950">
              <div className="text-xs text-zinc-500">Durasi Ujian</div>
              <div className="mt-1 flex items-center gap-1.5 text-xl font-bold">
                <Clock className="h-4 w-4 text-emerald-600" />
                {effectiveDurationMinutes} mnt
              </div>
            </div>
            <div className="rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-950">
              <div className="text-xs text-zinc-500">Komposisi</div>
              <div className="mt-1 text-sm font-bold">
                {pkg.countsBySubtest.TWK} TWK · {pkg.countsBySubtest.TIU} TIU ·{" "}
                {pkg.countsBySubtest.TKP} TKP
              </div>
            </div>
            <div className="rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-950">
              <div className="text-xs text-zinc-500">Sistem Nilai</div>
              <div className="mt-1 text-sm font-bold">Tanpa Minus</div>
            </div>
          </div>

          {/* Track Selection */}
          <div className="space-y-3">
            <label className="block text-sm font-bold text-zinc-900 dark:text-zinc-100">
              1. Pilih Jalur Passing Grade
            </label>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {TRACK_LIST.map((trackCode) => {
                const rule = EXAM_TRACK_RULES[trackCode];
                const active = selectedTrack === trackCode;
                return (
                  <button
                    key={trackCode}
                    type="button"
                    onClick={() => setSelectedTrack(trackCode)}
                    className={cn(
                      "rounded-2xl border p-4 text-left transition",
                      active
                        ? "border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600 dark:border-emerald-500 dark:bg-emerald-950/40"
                        : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/40"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold">{rule.label}</span>
                      {active && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {rule.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Replay / Shuffle Option */}
          <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
            <div className="flex items-start gap-3">
              <Shuffle className="mt-0.5 h-5 w-5 text-emerald-600" />
              <div>
                <div className="text-sm font-semibold">
                  Acak Urutan Soal &amp; Opsi Jawaban (A–E)
                </div>
                <p className="text-xs text-zinc-500">
                  Direkomendasikan agar paket bisa diulang berkali-kali tanpa
                  sekadar menghafal posisi huruf jawaban.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={shuffleEnabled}
              onClick={() => setShuffleEnabled((v) => !v)}
              className={cn(
                "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition",
                shuffleEnabled
                  ? "bg-emerald-600"
                  : "bg-zinc-300 dark:bg-zinc-700"
              )}
            >
              <span
                className={cn(
                  "inline-block h-4 w-4 transform rounded-full bg-white transition",
                  shuffleEnabled ? "translate-x-6" : "translate-x-1"
                )}
              />
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300">
              {error}
            </div>
          )}

          {/* Start CTA */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-zinc-500">
              Mode Tamu aktif: langsung ujian tanpa wajib login. Timer mulai
              berjalan begitu kamu klik tombol mulai.
            </p>
            <button
              type="button"
              disabled={loading}
              onClick={() => void handleStartNewExam()}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              {loading ? "Menyiapkan Soal..." : "Mulai Simulasi CAT Sekarang"}
            </button>
          </div>
        </section>

        {/* Attempt History for this Package */}
        {pkgAttempts.length > 0 && (
          <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <div className="mb-4 flex items-center gap-2">
              <History className="h-4 w-4 text-emerald-600" />
              <h2 className="text-sm font-bold">
                Riwayat Percobaanmu di Paket Ini ({pkgAttempts.length})
              </h2>
            </div>

            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {pkgAttempts.map((item, idx) => (
                <div
                  key={item.attemptId}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 font-semibold">
                      <span>Percobaan #{pkgAttempts.length - idx}</span>
                      {item.report.isPassed ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" /> Lulus PG
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                          <XCircle className="h-3 w-3" /> Belum Lulus
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-500">
                      TWK {item.report.scoreTwk} · TIU {item.report.scoreTiu} ·
                      TKP {item.report.scoreTkp} ·{" "}
                      {formatDateId(item.submittedAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-base font-extrabold">
                      {item.report.totalScore}
                    </span>
                    <Link
                      href={`/tryout/${pkg.slug}/result/${item.attemptId}`}
                      className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                      Lihat Pembahasan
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

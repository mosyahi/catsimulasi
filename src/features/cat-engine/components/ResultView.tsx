"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  RotateCcw,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { EXAM_TRACK_RULES, type SubtestCode } from "@/config/exam-rules";
import { cn } from "@/lib/utils";
import { formatDateId, formatDurationReadable } from "../format";
import { useCatExamStore, useIsHydrated } from "../store";

interface ResultViewProps {
  packageSlug: string;
  attemptId: string;
}

type ReviewFilter = "ALL" | "WEAK" | SubtestCode;

export function ResultView({ packageSlug, attemptId }: ResultViewProps) {
  const completedAttempts = useCatExamStore((s) => s.completedAttempts);
  const hydrated = useIsHydrated();
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("ALL");

  const attempt = useMemo(
    () => completedAttempts.find((a) => a.attemptId === attemptId),
    [attemptId, completedAttempts]
  );

  const previousAttempt = useMemo(() => {
    const samePkg = completedAttempts.filter(
      (a) => a.packageSlug === packageSlug
    );
    const idx = samePkg.findIndex((a) => a.attemptId === attemptId);
    if (idx >= 0 && idx + 1 < samePkg.length) {
      return samePkg[idx + 1];
    }
    return null;
  }, [attemptId, completedAttempts, packageSlug]);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500 dark:bg-zinc-950">
        Memuat rapor hasil tryout...
      </div>
    );
  }

  if (!attempt) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-6 text-center dark:bg-zinc-950">
        <div className="max-w-md space-y-4 rounded-2xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <h1 className="text-xl font-bold">Riwayat Hasil Tidak Ditemukan</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Hasil ujian untuk mode tamu disimpan secara lokal di browser ini.
            Silakan mulai ulang simulasi untuk mendapatkan rapor baru.
          </p>
          <Link
            href={`/tryout/${packageSlug}`}
            className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Kembali ke Paket Tryout
          </Link>
        </div>
      </main>
    );
  }

  const { report } = attempt;
  const trackRule = EXAM_TRACK_RULES[report.track];
  const scoreDelta = previousAttempt
    ? report.totalScore - previousAttempt.report.totalScore
    : null;

  const sortedTopics = [...report.topicBreakdown].sort(
    (a, b) => a.earned / Math.max(1, a.maxScore) - b.earned / Math.max(1, b.maxScore)
  );

  const filteredReview = attempt.reviewItems.filter((item) => {
    if (reviewFilter === "ALL") return true;
    if (reviewFilter === "WEAK") {
      return item.subtest === "TKP" ? item.earnedScore < 4 : item.earnedScore < 5;
    }
    return item.subtest === reviewFilter;
  });

  const subtestCards = [
    {
      code: "TWK" as const,
      name: "Tes Wawasan Kebangsaan",
      score: report.scoreTwk,
      max: report.maxTwk,
      min: report.minTwk,
      passed: report.passedTwk,
    },
    {
      code: "TIU" as const,
      name: "Tes Intelegensi Umum",
      score: report.scoreTiu,
      max: report.maxTiu,
      min: report.minTiu,
      passed: report.passedTiu,
    },
    {
      code: "TKP" as const,
      name: "Tes Karakteristik Pribadi",
      score: report.scoreTkp,
      max: report.maxTkp,
      min: report.minTkp,
      passed: report.passedTkp,
    },
  ].filter((sub) => sub.max > 0);

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Top Nav */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <ArrowLeft className="h-4 w-4" />
            Beranda CATSimulasi
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {report.wrongQuestionIds.length > 0 && (
              <Link
                href="/remedial"
                className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
              >
                Remedial ({report.wrongQuestionIds.length} Soal)
              </Link>
            )}
            <Link
              href={`/tryout/${packageSlug}`}
              className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
            >
              <RotateCcw className="h-4 w-4" />
              Ulangi Tryout (Soal Diacak)
            </Link>
          </div>
        </div>

        {/* Hero Status Banner */}
        <section
          className={cn(
            "rounded-3xl border p-6 sm:p-8",
            report.isPassed
              ? "border-emerald-200 bg-gradient-to-br from-emerald-50 to-white dark:border-emerald-900 dark:from-emerald-950/50 dark:to-zinc-900"
              : "border-rose-200 bg-gradient-to-br from-rose-50 to-white dark:border-rose-900 dark:from-rose-950/40 dark:to-zinc-900"
          )}
        >
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-bold tracking-wide uppercase shadow-2xs dark:bg-zinc-900">
                {report.isPassed ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span className="text-emerald-700 dark:text-emerald-400">
                      Lulus Passing Grade
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-rose-600" />
                    <span className="text-rose-700 dark:text-rose-400">
                      Belum Lulus Passing Grade
                    </span>
                  </>
                )}
              </div>

              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {attempt.packageTitle}
              </h1>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                <span>Jalur: {trackRule.label}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  Durasi: {formatDurationReadable(attempt.durationSeconds)}
                </span>
                <span>Selesai: {formatDateId(attempt.submittedAt)}</span>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-950">
              <Award
                className={cn(
                  "h-10 w-10",
                  report.isPassed ? "text-emerald-600" : "text-rose-500"
                )}
              />
              <div>
                <div className="text-xs font-medium text-zinc-500">
                  Total Skor SKD
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold">
                    {report.totalScore}
                  </span>
                  <span className="text-sm text-zinc-400">
                    / {report.maxTotal}
                  </span>
                </div>
                {scoreDelta !== null && (
                  <div
                    className={cn(
                      "mt-0.5 inline-flex items-center gap-1 text-xs font-semibold",
                      scoreDelta >= 0 ? "text-emerald-600" : "text-rose-600"
                    )}
                  >
                    <TrendingUp className="h-3.5 w-3.5" />
                    {scoreDelta >= 0 ? `+${scoreDelta}` : scoreDelta} poin vs
                    percobaan sebelumnya
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Subtest Cards */}
        <section className="grid gap-4 sm:grid-cols-3">
          {subtestCards.map((sub) => {
            const pct = sub.max > 0 ? Math.round((sub.score / sub.max) * 100) : 0;
            return (
              <div
                key={sub.code}
                className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider text-zinc-500 uppercase">
                    {sub.code}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                      sub.passed
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                        : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                    )}
                  >
                    {sub.passed ? "Memenuhi PG" : "Di bawah PG"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-500">{sub.name}</p>
                <div className="mt-4 flex items-baseline justify-between">
                  <div className="text-2xl font-extrabold">
                    {sub.score}
                    <span className="text-sm font-normal text-zinc-400">
                      {" "}
                      / {sub.max}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-zinc-500">
                    {sub.min > 0 ? `Ambang ≥ ${sub.min}` : "Ikut kumulatif"}
                  </div>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      sub.passed ? "bg-emerald-500" : "bg-rose-500"
                    )}
                    style={{ width: `${Math.min(100, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </section>

        {/* Topic Breakdown */}
        <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold">
                Analisis Kekuatan &amp; Kelemahan Per Topik
              </h2>
              <p className="text-xs text-zinc-500">
                Diurutkan dari topik yang paling perlu ditingkatkan terlebih
                dahulu.
              </p>
            </div>
            <span className="rounded-lg bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              {report.wrongQuestionIds.length} soal perlu diperbaiki
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {sortedTopics.map((item) => {
              const pct = Math.round(
                (item.earned / Math.max(1, item.maxScore)) * 100
              );
              return (
                <div
                  key={`${item.subtest}-${item.topic}`}
                  className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                      <span className="mr-1.5 rounded bg-zinc-200 px-1.5 py-0.5 text-[10px] font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        {item.subtest}
                      </span>
                      {item.topic}
                    </span>
                    <span className="font-mono font-bold text-zinc-700 dark:text-zinc-300">
                      {item.earned}/{item.maxScore} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        pct >= 80
                          ? "bg-emerald-500"
                          : pct >= 60
                            ? "bg-amber-500"
                            : "bg-rose-500"
                      )}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Pembahasan Lengkap */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-emerald-600" />
              <h2 className="text-lg font-bold">
                Pembahasan Lengkap ({filteredReview.length} Soal)
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "ALL", label: "Semua" },
                  { id: "WEAK", label: "Perlu Diperbaiki" },
                  { id: "TWK", label: "TWK" },
                  { id: "TIU", label: "TIU" },
                  { id: "TKP", label: "TKP" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewFilter(tab.id)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                    reviewFilter === tab.id
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                      : "border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredReview.map((item) => {
              const isOptimal = item.earnedScore === 5;
              return (
                <article
                  key={item.questionId}
                  className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-zinc-900 dark:text-zinc-100">
                        No. {item.orderIndex}
                      </span>
                      <span className="rounded bg-zinc-100 px-2 py-0.5 font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        {item.subtest} · {item.topic}
                      </span>
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-bold",
                        isOptimal
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                          : item.earnedScore > 0
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                            : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                      )}
                    >
                      Skor: +{item.earnedScore} / 5
                    </span>
                  </div>

                  <p className="whitespace-pre-line text-sm leading-relaxed font-medium text-zinc-900 sm:text-base dark:text-zinc-100">
                    {item.stem}
                  </p>

                  <div className="mt-4 space-y-2">
                    {item.options.map((opt) => {
                      const pts = item.optionScores[opt.key] ?? 0;
                      const isChosen = item.chosenOption === opt.key;
                      const isBest =
                        item.correctOption === opt.key || pts === 5;

                      return (
                        <div
                          key={opt.key}
                          className={cn(
                            "flex items-start justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm",
                            isBest
                              ? "border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/40"
                              : isChosen
                                ? "border-rose-300 bg-rose-50/70 dark:border-rose-900 dark:bg-rose-950/40"
                                : "border-zinc-100 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-950/30"
                          )}
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="font-bold">{opt.key}.</span>
                            <span>{opt.text}</span>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5 text-xs font-semibold">
                            {isChosen && (
                              <span className="rounded bg-zinc-900 px-1.5 py-0.5 text-[10px] text-white dark:bg-zinc-100 dark:text-zinc-900">
                                Pilihanmu
                              </span>
                            )}
                            <span
                              className={cn(
                                "rounded px-1.5 py-0.5",
                                pts === 5
                                  ? "bg-emerald-600 text-white"
                                  : pts > 0
                                    ? "bg-amber-200 text-amber-900 dark:bg-amber-900 dark:text-amber-100"
                                    : "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                              )}
                            >
                              +{pts}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 rounded-xl bg-zinc-50 p-4 text-sm leading-relaxed text-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                    <div className="mb-1 text-xs font-bold tracking-wide text-zinc-500 uppercase">
                      Pembahasan
                    </div>
                    <p>{item.explanation}</p>
                    {item.referenceSource && (
                      <p className="mt-2 text-xs text-zinc-500">
                        Rujukan: {item.referenceSource}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}

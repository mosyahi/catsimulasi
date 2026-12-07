"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { EXAM_TRACK_RULES, type SubtestCode } from "@/config/exam-rules";
import {
  buildWhatsappSummaryText,
  downloadScoreCardPng,
} from "@/features/analytics/score-card";
import { cn } from "@/lib/utils";
import { formatDateId, formatDurationReadable } from "../format";
import { useCatExamStore, useIsHydrated } from "../store";
import { ReportQuestionInline } from "./ReportQuestionInline";

interface ResultViewProps {
  packageSlug: string;
  attemptId: string;
}

type ReviewFilter = "ALL" | "WEAK" | SubtestCode;

export function ResultView({ packageSlug, attemptId }: ResultViewProps) {
  const completedAttempts = useCatExamStore((s) => s.completedAttempts);
  const hydrated = useIsHydrated();
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("ALL");
  const [copiedText, setCopiedText] = useState(false);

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
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
        Memuat hasil ujian...
      </div>
    );
  }

  if (!attempt) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md space-y-4 rounded-xl border border-slate-200 bg-white p-6 text-center shadow-xs">
          <h1 className="text-lg font-bold text-[#13315C]">
            Hasil Tidak Ditemukan
          </h1>
          <p className="text-sm text-slate-600">
            Riwayat mode tamu tersimpan lokal di browser ini.
          </p>
          <Link
            href={`/tryout/${packageSlug}`}
            className="inline-block rounded-lg bg-[#13315C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0D2445]"
          >
            Kembali ke Paket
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
    (a, b) =>
      a.earned / Math.max(1, a.maxScore) - b.earned / Math.max(1, b.maxScore)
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
      name: "Wawasan Kebangsaan",
      score: report.scoreTwk,
      max: report.maxTwk,
      min: report.minTwk,
      passed: report.passedTwk,
    },
    {
      code: "TIU" as const,
      name: "Intelegensi Umum",
      score: report.scoreTiu,
      max: report.maxTiu,
      min: report.minTiu,
      passed: report.passedTiu,
    },
    {
      code: "TKP" as const,
      name: "Karakteristik Pribadi",
      score: report.scoreTkp,
      max: report.maxTkp,
      min: report.minTkp,
      passed: report.passedTkp,
    },
  ].filter((sub) => sub.max > 0);

  return (
    <main className="px-4 py-6 text-slate-900 sm:py-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Beranda
          </Link>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void downloadScoreCardPng(attempt)}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Unduh Kartu Skor (PNG)
            </button>
            <button
              type="button"
              onClick={() => {
                const text = buildWhatsappSummaryText(attempt);
                void navigator.clipboard?.writeText(text).then(() => {
                  setCopiedText(true);
                  window.setTimeout(() => setCopiedText(false), 2000);
                });
              }}
              className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {copiedText ? "Tersalin!" : "Salin Teks"}
            </button>
            {report.wrongQuestionIds.length > 0 && (
              <Link
                href="/remedial"
                className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Remedial ({report.wrongQuestionIds.length} Soal)
              </Link>
            )}
            <Link
              href={`/tryout/${packageSlug}`}
              className="rounded-lg bg-[#13315C] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0D2445]"
            >
              Ulangi Tryout
            </Link>
          </div>
        </div>

        {/* Ringkasan Skor */}
        <section className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs">
          <div className="flex h-1 w-full">
            <div className="w-3/5 bg-[#13315C]" />
            <div className="w-1/4 bg-[#1B9A8B]" />
            <div className="w-[15%] bg-[#F2921D]" />
          </div>
          <div className="p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
            <div>
              <div
                className={cn(
                  "text-xs font-bold tracking-wide uppercase",
                  report.isPassed ? "text-emerald-700" : "text-red-600"
                )}
              >
                {report.isPassed
                  ? "Lulus Passing Grade"
                  : "Belum Lulus Passing Grade"}
              </div>
              <h1 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
                {attempt.packageTitle}
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                {trackRule.label} · Durasi{" "}
                {formatDurationReadable(attempt.durationSeconds)} ·{" "}
                {formatDateId(attempt.submittedAt)}
              </p>
            </div>

            <div className="sm:text-right">
              <div className="text-xs text-slate-500">Total Skor</div>
              <div className="font-mono text-3xl font-bold text-slate-900">
                {report.totalScore}
                <span className="text-base font-normal text-slate-400">
                  /{report.maxTotal}
                </span>
              </div>
              {scoreDelta !== null && (
                <div
                  className={cn(
                    "text-xs font-medium",
                    scoreDelta >= 0 ? "text-emerald-700" : "text-red-600"
                  )}
                >
                  {scoreDelta >= 0 ? `+${scoreDelta}` : scoreDelta} dari
                  percobaan sebelumnya
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-4 pt-5 sm:grid-cols-3">
            {subtestCards.map((sub) => (
              <div
                key={sub.code}
                className="rounded-md border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700">{sub.code}</span>
                  <span
                    className={
                      sub.passed
                        ? "font-semibold text-emerald-700"
                        : "font-semibold text-red-600"
                    }
                  >
                    {sub.passed ? "Lulus" : "Kurang"}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="font-mono text-2xl font-bold text-slate-900">
                    {sub.score}
                    <span className="text-xs font-normal text-slate-400">
                      /{sub.max}
                    </span>
                  </span>
                  <span className="text-xs text-slate-500">
                    {sub.min > 0 ? `PG ≥ ${sub.min}` : "Kumulatif"}
                  </span>
                </div>
              </div>
            ))}
          </div>
          </div>
        </section>

        {/* Evaluasi Topik */}
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-sm font-bold text-slate-900">
            Ringkasan Per Topik (Terlemah di Atas)
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {sortedTopics.map((item) => {
              const pct = Math.round(
                (item.earned / Math.max(1, item.maxScore)) * 100
              );
              return (
                <div
                  key={`${item.subtest}-${item.topic}`}
                  className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2 text-xs"
                >
                  <span className="text-slate-800">
                    <strong className="mr-1.5 text-slate-500">
                      {item.subtest}
                    </strong>
                    {item.topic}
                  </span>
                  <span
                    className={cn(
                      "font-mono font-semibold",
                      pct >= 80
                        ? "text-emerald-700"
                        : pct >= 60
                          ? "text-amber-700"
                          : "text-red-600"
                    )}
                  >
                    {item.earned}/{item.maxScore} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Pembahasan */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">
              Pembahasan ({filteredReview.length} soal)
            </h2>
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
                    "rounded-md border px-2.5 py-1 text-xs font-medium",
                    reviewFilter === tab.id
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredReview.map((item) => (
              <article
                key={item.questionId}
                className="rounded-lg border border-slate-200 bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 text-xs">
                  <span className="font-semibold text-slate-700">
                    No. {item.orderIndex} · {item.subtest} ({item.topic})
                  </span>
                  <span
                    className={cn(
                      "font-mono font-bold",
                      item.earnedScore === 5
                        ? "text-emerald-700"
                        : item.earnedScore > 0
                          ? "text-amber-700"
                          : "text-red-600"
                    )}
                  >
                    Skor +{item.earnedScore}/5
                  </span>
                </div>

                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-900">
                  {item.stem}
                </p>

                <div className="mt-3 space-y-1.5">
                  {item.options.map((opt) => {
                    const pts = item.optionScores[opt.key] ?? 0;
                    const isChosen = item.chosenOption === opt.key;
                    const isBest =
                      item.correctOption === opt.key || pts === 5;

                    return (
                      <div
                        key={opt.key}
                        className={cn(
                          "flex items-start justify-between gap-3 rounded-md border px-3 py-2 text-sm",
                          isBest
                            ? "border-emerald-300 bg-emerald-50"
                            : isChosen
                              ? "border-red-300 bg-red-50"
                              : "border-slate-200 bg-white"
                        )}
                      >
                        <div>
                          <span className="mr-1.5 font-semibold">
                            {opt.key}.
                          </span>
                          <span>{opt.text}</span>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5 text-xs">
                          {isChosen && (
                            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-white">
                              Pilihanmu
                            </span>
                          )}
                          <span className="font-mono font-semibold text-slate-600">
                            +{pts}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 rounded-md bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                  <strong className="text-slate-900">Pembahasan: </strong>
                  {item.explanation}
                  {item.referenceSource && (
                    <div className="mt-1 text-slate-500">
                      Sumber: {item.referenceSource}
                    </div>
                  )}
                </div>

                <ReportQuestionInline questionId={item.questionId} />
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

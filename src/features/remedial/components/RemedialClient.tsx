"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { SubtestCode } from "@/config/exam-rules";
import { useCatExamStore, useIsHydrated } from "@/features/cat-engine/store";
import { cn } from "@/lib/utils";
import type { OptionKey, QuestionOption, QuestionReviewItem } from "@/types/exam";

const DISPLAY_KEYS: OptionKey[] = ["A", "B", "C", "D", "E"];

function rotateOptionsDeterministically(
  options: QuestionOption[],
  seedNumber: number
): Array<{ displayKey: OptionKey; originalKey: OptionKey; text: string }> {
  const len = options.length;
  if (len === 0) return [];
  const shift = seedNumber % len;
  const rotated = [...options.slice(shift), ...options.slice(0, shift)];
  return rotated.map((opt, idx) => ({
    displayKey: DISPLAY_KEYS[idx] ?? opt.key,
    originalKey: opt.key,
    text: opt.text,
  }));
}

export function RemedialClient() {
  const hydrated = useIsHydrated();
  const completedAttempts = useCatExamStore((s) => s.completedAttempts);
  const masteredRemedialIds = useCatExamStore((s) => s.masteredRemedialIds);
  const markRemedialMastered = useCatExamStore((s) => s.markRemedialMastered);
  const resetRemedialMastered = useCatExamStore((s) => s.resetRemedialMastered);

  const [filterSubtest, setFilterSubtest] = useState<"ALL" | SubtestCode>("ALL");
  const [cursorIndex, setCursorIndex] = useState(0);
  const [chosenOriginalKey, setChosenOriginalKey] = useState<OptionKey | null>(
    null
  );
  const [sessionMasteredCount, setSessionMasteredCount] = useState(0);

  // Kumpulkan semua soal unik yang masih lemah dari riwayat percobaan (hasil terbaru menang)
  const weakPool = useMemo(() => {
    if (!hydrated) return [] as QuestionReviewItem[];

    const latestByQuestionId = new Map<string, QuestionReviewItem>();
    // completedAttempts diurutkan terbaru -> terlama, jadi yang pertama ditemui adalah yang terbaru
    for (const attempt of completedAttempts) {
      for (const item of attempt.reviewItems) {
        if (!latestByQuestionId.has(item.questionId)) {
          latestByQuestionId.set(item.questionId, item);
        }
      }
    }

    const masteredSet = new Set(masteredRemedialIds);
    const result: QuestionReviewItem[] = [];

    for (const item of latestByQuestionId.values()) {
      const isWeak =
        item.subtest === "TKP" ? item.earnedScore < 4 : item.earnedScore < 5;
      if (isWeak && !masteredSet.has(item.questionId)) {
        result.push(item);
      }
    }

    return result;
  }, [completedAttempts, hydrated, masteredRemedialIds]);

  const counts = useMemo(() => {
    const c: Record<SubtestCode, number> = { TWK: 0, TIU: 0, TKP: 0 };
    for (const item of weakPool) {
      c[item.subtest] += 1;
    }
    return c;
  }, [weakPool]);

  const filteredPool = useMemo(
    () =>
      weakPool.filter(
        (item) => filterSubtest === "ALL" || item.subtest === filterSubtest
      ),
    [filterSubtest, weakPool]
  );

  const safeIndex =
    filteredPool.length > 0 ? cursorIndex % filteredPool.length : 0;
  const activeItem = filteredPool[safeIndex] ?? null;

  const displayOptions = useMemo(() => {
    if (!activeItem) return [];
    return rotateOptionsDeterministically(
      activeItem.options,
      activeItem.orderIndex + sessionMasteredCount + 2
    );
  }, [activeItem, sessionMasteredCount]);

  function handleAnswer(originalKey: OptionKey) {
    if (!activeItem || chosenOriginalKey) return;
    setChosenOriginalKey(originalKey);
  }

  function handleNext() {
    if (!activeItem) return;
    const earned = chosenOriginalKey
      ? (activeItem.optionScores[chosenOriginalKey] ?? 0)
      : 0;
    const isNowMastered =
      activeItem.subtest === "TKP" ? earned >= 4 : earned === 5;

    setChosenOriginalKey(null);
    if (isNowMastered) {
      markRemedialMastered(activeItem.questionId);
      setSessionMasteredCount((n) => n + 1);
      // Karena item keluar dari pool, indeks tetap agar langsung menunjuk soal berikutnya
    } else {
      setCursorIndex((idx) => idx + 1);
    }
  }

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500 dark:bg-zinc-950">
        Memuat daftar soal remedial...
      </div>
    );
  }

  const chosenScore =
    activeItem && chosenOriginalKey
      ? (activeItem.optionScores[chosenOriginalKey] ?? 0)
      : 0;
  const isChosenOptimal = activeItem
    ? activeItem.subtest === "TKP"
      ? chosenScore >= 4
      : chosenScore === 5
    : false;

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <ArrowLeft className="h-4 w-4" />
            Beranda CATSimulasi
          </Link>

          {masteredRemedialIds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                resetRemedialMastered();
                setCursorIndex(0);
                setChosenOriginalKey(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Status Tuntas ({masteredRemedialIds.length})
            </button>
          )}
        </div>

        {/* Header */}
        <section className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-6 dark:border-amber-900 dark:from-amber-950/40 dark:to-zinc-900">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                <ClipboardCheck className="h-3.5 w-3.5" />
                Mode Remedial Otomatis
              </span>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight">
                Ulang Khusus Soal yang Pernah Salah
              </h1>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                Fokus menuntaskan soal TWK/TIU yang salah dan TKP dengan skor di
                bawah 4. Jawab benar sekali untuk menandainya{" "}
                <strong>Tuntas</strong>.
              </p>
            </div>

            <div className="flex gap-2">
              <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-center dark:border-zinc-800 dark:bg-zinc-950">
                <div className="text-xs text-zinc-500">Tersisa</div>
                <div className="font-mono text-xl font-extrabold text-amber-600">
                  {weakPool.length}
                </div>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-center dark:border-zinc-800 dark:bg-zinc-950">
                <div className="text-xs text-zinc-500">Tuntas</div>
                <div className="font-mono text-xl font-extrabold text-emerald-600">
                  {masteredRemedialIds.length}
                </div>
              </div>
            </div>
          </div>

          {weakPool.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {(["ALL", "TWK", "TIU", "TKP"] as const).map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => {
                    setFilterSubtest(sub);
                    setCursorIndex(0);
                    setChosenOriginalKey(null);
                  }}
                  className={cn(
                    "rounded-xl px-3.5 py-1.5 text-xs font-semibold transition",
                    filterSubtest === sub
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                      : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                  )}
                >
                  {sub === "ALL"
                    ? `Semua (${weakPool.length})`
                    : `${sub} (${counts[sub]})`}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Empty / Completed State */}
        {completedAttempts.length === 0 ? (
          <section className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-10 text-center shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <Sparkles className="mx-auto h-10 w-10 text-emerald-600" />
            <h2 className="text-xl font-bold">Belum Ada Riwayat Ujian</h2>
            <p className="mx-auto max-w-md text-sm text-zinc-600 dark:text-zinc-400">
              Kerjakan minimal 1 paket tryout (bisa mulai dari Simulasi Cepat 15
              soal). Soal-soal yang belum tepat akan otomatis terkumpul di sini
              untuk dilatih ulang.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/tryout/skd-mini-15"
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                Mulai Simulasi Cepat (15 Soal)
              </Link>
              <Link
                href="/drill"
                className="rounded-xl border border-zinc-300 bg-white px-5 py-2.5 text-sm font-bold text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              >
                Buka Hub Latihan
              </Link>
            </div>
          </section>
        ) : !activeItem ? (
          <section className="space-y-4 rounded-3xl border border-emerald-200 bg-emerald-50/60 p-10 text-center dark:border-emerald-900 dark:bg-emerald-950/30">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
            <h2 className="text-xl font-extrabold text-emerald-900 dark:text-emerald-200">
              Semua Soal Remedial di Kategori Ini Sudah Tuntas!
            </h2>
            <p className="mx-auto max-w-md text-sm text-emerald-800 dark:text-emerald-300">
              Mantap! Kamu sudah menuntaskan soal-soal lemahmu. Siap mencoba
              tryout ulang untuk menguji peningkatan skormu?
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/tryout/skd-paket-1"
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                Ulangi Tryout SKD Penuh
              </Link>
              <Link
                href="/drill/tiu-unlimited"
                className="rounded-xl border border-emerald-300 bg-white px-5 py-2.5 text-sm font-bold text-emerald-800 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-zinc-900 dark:text-emerald-300"
              >
                Latihan TIU Tanpa Batas
              </Link>
            </div>
          </section>
        ) : (
          <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-4 dark:border-zinc-800">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-lg bg-zinc-900 px-2.5 py-1 font-bold text-white dark:bg-zinc-100 dark:text-zinc-900">
                  Soal {safeIndex + 1} / {filteredPool.length}
                </span>
                <span className="rounded-lg bg-amber-100 px-2.5 py-1 font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                  {activeItem.subtest} · {activeItem.topic}
                </span>
              </div>

              {chosenOriginalKey && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold",
                    isChosenOptimal
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                      : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                  )}
                >
                  {isChosenOptimal ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Tuntas! (+
                      {chosenScore} poin)
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3.5 w-3.5" /> Belum Optimal (+
                      {chosenScore} poin)
                    </>
                  )}
                </span>
              )}
            </div>

            <p className="mt-5 whitespace-pre-line text-base leading-relaxed font-medium sm:text-lg">
              {activeItem.stem}
            </p>

            <div className="mt-5 space-y-2.5">
              {displayOptions.map((opt) => {
                const pts = activeItem.optionScores[opt.originalKey] ?? 0;
                const isSelected = chosenOriginalKey === opt.originalKey;
                const isBest =
                  activeItem.correctOption === opt.originalKey || pts === 5;

                return (
                  <button
                    key={opt.originalKey}
                    type="button"
                    disabled={Boolean(chosenOriginalKey)}
                    onClick={() => handleAnswer(opt.originalKey)}
                    className={cn(
                      "flex w-full items-start justify-between gap-3 rounded-xl border p-4 text-left transition",
                      chosenOriginalKey
                        ? isBest
                          ? "border-emerald-500 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/50"
                          : isSelected
                            ? "border-rose-400 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/50"
                            : "border-zinc-100 bg-zinc-50/50 opacity-70 dark:border-zinc-800 dark:bg-zinc-950/30"
                        : "border-zinc-200 bg-white hover:border-amber-400 hover:bg-amber-50/40 dark:border-zinc-800 dark:bg-zinc-950/40"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={cn(
                          "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold",
                          chosenOriginalKey && isBest
                            ? "bg-emerald-600 text-white"
                            : chosenOriginalKey && isSelected
                              ? "bg-rose-600 text-white"
                              : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                        )}
                      >
                        {opt.displayKey}
                      </span>
                      <span className="text-sm leading-relaxed sm:text-base">
                        {opt.text}
                      </span>
                    </div>

                    {chosenOriginalKey && (
                      <span
                        className={cn(
                          "shrink-0 rounded px-2 py-0.5 text-xs font-bold",
                          pts === 5
                            ? "bg-emerald-600 text-white"
                            : pts > 0
                              ? "bg-amber-200 text-amber-900 dark:bg-amber-900 dark:text-amber-100"
                              : "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                        )}
                      >
                        +{pts}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {chosenOriginalKey && (
              <div className="mt-6 space-y-4">
                <div className="rounded-2xl bg-zinc-50 p-4 text-sm leading-relaxed text-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                  <div className="mb-1 text-xs font-bold tracking-wide text-zinc-500 uppercase">
                    Pembahasan
                  </div>
                  <p>{activeItem.explanation}</p>
                  {activeItem.referenceSource && (
                    <p className="mt-2 text-xs text-zinc-500">
                      Rujukan: {activeItem.referenceSource}
                    </p>
                  )}
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    {isChosenOptimal
                      ? "Tandai Tuntas & Lanjut"
                      : "Simpan di Antrean & Lanjut"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}

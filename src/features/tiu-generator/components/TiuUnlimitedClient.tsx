"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flame,
  Infinity as InfinityIcon,
  RotateCcw,
  Timer,
  Trophy,
  XCircle,
} from "lucide-react";
import { formatClock } from "@/features/cat-engine/format";
import { useCatExamStore, useIsHydrated } from "@/features/cat-engine/store";
import { cn } from "@/lib/utils";
import type { OptionKey } from "@/types/exam";
import {
  generateTiuQuestion,
  type GeneratedTiuQuestion,
  type TiuCategory,
} from "../generator";

const CATEGORIES: Array<{ id: TiuCategory; label: string }> = [
  { id: "ALL", label: "Semua Topik TIU" },
  { id: "DERET", label: "Deret Angka" },
  { id: "PERSEN", label: "Persen & Pecahan" },
  { id: "ALJABAR", label: "Aljabar Cepat" },
  { id: "CERITA", label: "Soal Cerita" },
];

type DrillMode = "endless" | "sprint10";

export function TiuUnlimitedClient() {
  const hydrated = useIsHydrated();
  const tiuBestStreak = useCatExamStore((s) => s.tiuBestStreak);
  const updateTiuBestStreak = useCatExamStore((s) => s.updateTiuBestStreak);

  const [category, setCategory] = useState<TiuCategory>("ALL");
  const [mode, setMode] = useState<DrillMode>("endless");
  const [question, setQuestion] = useState<GeneratedTiuQuestion | null>(null);
  const [selected, setSelected] = useState<OptionKey | null>(null);

  const [answeredCount, setAnsweredCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [sprintFinished, setSprintFinished] = useState(false);

  const loadNext = useCallback(
    (nextCategory: TiuCategory) => {
      setQuestion(generateTiuQuestion(nextCategory));
      setSelected(null);
    },
    []
  );

  // Inisialisasi soal pertama hanya di sisi client agar tidak terjadi hydration mismatch
  useEffect(() => {
    if (!hydrated) return;
    if (!question) {
      // Gunakan microtask agar tidak memicu lint setState synchronous
      const id = window.setTimeout(() => {
        setQuestion(generateTiuQuestion(category));
      }, 0);
      return () => window.clearTimeout(id);
    }
  }, [category, hydrated, question]);

  // Stopwatch untuk mode Sprint 10 Soal
  useEffect(() => {
    if (mode !== "sprint10" || sprintFinished || !question) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, question, sprintFinished]);

  function handleSelectOption(key: OptionKey) {
    if (!question || selected) return;
    setSelected(key);

    const isCorrect = key === question.correctOption;
    const nextAnswered = answeredCount + 1;
    setAnsweredCount(nextAnswered);

    if (isCorrect) {
      const nextStreak = streak + 1;
      setCorrectCount((c) => c + 1);
      setStreak(nextStreak);
      updateTiuBestStreak(nextStreak);
    } else {
      setStreak(0);
    }
  }

  function handleNextQuestion() {
    if (mode === "sprint10" && answeredCount >= 10) {
      setSprintFinished(true);
      return;
    }
    loadNext(category);
  }

  function handleResetSession(nextMode: DrillMode, nextCategory: TiuCategory) {
    setMode(nextMode);
    setCategory(nextCategory);
    setAnsweredCount(0);
    setCorrectCount(0);
    setStreak(0);
    setElapsedSec(0);
    setSprintFinished(false);
    loadNext(nextCategory);
  }

  const accuracy =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/drill"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <ArrowLeft className="h-4 w-4" />
            Hub Latihan
          </Link>

          <div className="inline-flex rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900">
            <button
              type="button"
              onClick={() => handleResetSession("endless", category)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                mode === "endless"
                  ? "bg-purple-600 text-white"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400"
              )}
            >
              <InfinityIcon className="h-3.5 w-3.5" />
              Santai Tanpa Batas
            </button>
            <button
              type="button"
              onClick={() => handleResetSession("sprint10", category)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                mode === "sprint10"
                  ? "bg-purple-600 text-white"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400"
              )}
            >
              <Timer className="h-3.5 w-3.5" />
              Sprint 10 Soal
            </button>
          </div>
        </div>

        {/* Header & Live Stats */}
        <section className="rounded-3xl border border-purple-200 bg-gradient-to-br from-purple-50 to-white p-6 dark:border-purple-900 dark:from-purple-950/40 dark:to-zinc-900">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">
                Generator TIU Numerik Tanpa Batas
              </h1>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                Angka di-generate otomatis tiap soal agar kamu bisa melatih
                kecepatan hitung berulang kali tanpa hafal mati.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <div className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-center dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-center gap-1 text-xs text-zinc-500">
                  <Flame className="h-3.5 w-3.5 text-amber-500" /> Streak
                </div>
                <div className="font-mono text-base font-extrabold">
                  {streak}
                </div>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-center dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-center gap-1 text-xs text-zinc-500">
                  <Trophy className="h-3.5 w-3.5 text-purple-600" /> Rekor
                </div>
                <div className="font-mono text-base font-extrabold">
                  {hydrated ? tiuBestStreak : 0}
                </div>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-center dark:border-zinc-800 dark:bg-zinc-950">
                <div className="text-xs text-zinc-500">Akurasi</div>
                <div className="font-mono text-base font-extrabold">
                  {accuracy}%
                </div>
              </div>
              {mode === "sprint10" && (
                <div className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-center dark:border-zinc-800 dark:bg-zinc-950">
                  <div className="text-xs text-zinc-500">Waktu</div>
                  <div className="font-mono text-base font-extrabold">
                    {formatClock(elapsedSec)}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Category Pills */}
          <div className="mt-5 flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleResetSession(mode, cat.id)}
                className={cn(
                  "rounded-xl px-3.5 py-1.5 text-xs font-semibold transition",
                  category === cat.id
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </section>

        {/* Sprint Finished Summary */}
        {sprintFinished ? (
          <section className="space-y-5 rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <Trophy className="mx-auto h-12 w-12 text-amber-500" />
            <div className="space-y-1">
              <h2 className="text-2xl font-extrabold">
                Sprint 10 Soal TIU Selesai!
              </h2>
              <p className="text-sm text-zinc-500">
                Skor kamu: <strong>{correctCount * 5} / 50</strong> ({correctCount}{" "}
                benar dari 10 soal) dalam waktu{" "}
                <strong>{formatClock(elapsedSec)}</strong>.
              </p>
            </div>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => handleResetSession("sprint10", category)}
                className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-purple-700"
              >
                <RotateCcw className="h-4 w-4" />
                Main Sprint Lagi (Angka Baru)
              </button>
            </div>
          </section>
        ) : question ? (
          <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-4 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-purple-100 px-2.5 py-1 text-xs font-bold text-purple-800 dark:bg-purple-950 dark:text-purple-300">
                  {question.topicLabel}
                </span>
                <span className="text-xs font-medium text-zinc-500">
                  {mode === "sprint10"
                    ? `Soal ${Math.min(10, answeredCount + (selected ? 0 : 1))} / 10`
                    : `Soal #${answeredCount + (selected ? 0 : 1)}`}
                </span>
              </div>

              {selected && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold",
                    selected === question.correctOption
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                      : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                  )}
                >
                  {selected === question.correctOption ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Benar (+5)
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3.5 w-3.5" /> Salah (Kunci:{" "}
                      {question.correctOption})
                    </>
                  )}
                </span>
              )}
            </div>

            <p className="mt-5 whitespace-pre-line text-base leading-relaxed font-semibold sm:text-lg">
              {question.stem}
            </p>

            <div className="mt-5 space-y-2.5">
              {question.options.map((opt) => {
                const isSelected = selected === opt.key;
                const isCorrect = opt.key === question.correctOption;

                return (
                  <button
                    key={opt.key}
                    type="button"
                    disabled={Boolean(selected)}
                    onClick={() => handleSelectOption(opt.key)}
                    className={cn(
                      "flex w-full items-center gap-3.5 rounded-xl border p-4 text-left transition",
                      selected
                        ? isCorrect
                          ? "border-emerald-500 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/50"
                          : isSelected
                            ? "border-rose-400 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/50"
                            : "border-zinc-100 bg-zinc-50/50 opacity-70 dark:border-zinc-800 dark:bg-zinc-950/30"
                        : "border-zinc-200 bg-white hover:border-purple-400 hover:bg-purple-50/40 dark:border-zinc-800 dark:bg-zinc-950/40"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold",
                        selected && isCorrect
                          ? "bg-emerald-600 text-white"
                          : selected && isSelected
                            ? "bg-rose-600 text-white"
                            : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                      )}
                    >
                      {opt.key}
                    </span>
                    <span className="text-sm font-medium sm:text-base">
                      {opt.text}
                    </span>
                  </button>
                );
              })}
            </div>

            {selected && (
              <div className="mt-6 space-y-4">
                <div className="rounded-2xl bg-zinc-50 p-4 text-sm leading-relaxed text-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                  <div className="mb-1 text-xs font-bold tracking-wide text-zinc-500 uppercase">
                    Langkah Pembahasan
                  </div>
                  <p>{question.explanation}</p>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    {mode === "sprint10" && answeredCount >= 10
                      ? "Lihat Ringkasan Sprint"
                      : "Soal Berikutnya (Angka Baru)"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </section>
        ) : (
          <div className="rounded-3xl border border-zinc-200 bg-white p-12 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
            Menyiapkan soal numerik baru...
          </div>
        )}
      </div>
    </main>
  );
}

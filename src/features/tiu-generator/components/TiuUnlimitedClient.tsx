"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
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
  { id: "ALL", label: "Semua Topik" },
  { id: "DERET", label: "Deret Angka" },
  { id: "PERSEN", label: "Persen & Pecahan" },
  { id: "ALJABAR", label: "Aljabar" },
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

  const loadNext = useCallback((nextCategory: TiuCategory) => {
    setQuestion(generateTiuQuestion(nextCategory));
    setSelected(null);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (!question) {
      const id = window.setTimeout(() => {
        setQuestion(generateTiuQuestion(category));
      }, 0);
      return () => window.clearTimeout(id);
    }
  }, [category, hydrated, question]);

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
    setAnsweredCount((c) => c + 1);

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
    <main className="min-h-screen bg-[#f8fafc] px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/drill"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Latihan
          </Link>

          <div className="inline-flex rounded-md border border-slate-300 bg-white p-0.5 text-xs">
            <button
              type="button"
              onClick={() => handleResetSession("endless", category)}
              className={cn(
                "rounded px-3 py-1.5 font-medium",
                mode === "endless"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              Santai
            </button>
            <button
              type="button"
              onClick={() => handleResetSession("sprint10", category)}
              className={cn(
                "rounded px-3 py-1.5 font-medium",
                mode === "sprint10"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              Sprint 10 Soal
            </button>
          </div>
        </div>

        {/* Kontrol & Statistik Ringkas */}
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                TIU Numerik Tanpa Batas
              </h1>
              <p className="text-xs text-slate-500">
                Angka diacak otomatis setiap soal agar latihan tidak hafalan.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 text-xs">
              <div>
                <div className="text-slate-500">Streak</div>
                <div className="font-mono text-base font-bold">{streak}</div>
              </div>
              <div>
                <div className="text-slate-500">Rekor</div>
                <div className="font-mono text-base font-bold">
                  {hydrated ? tiuBestStreak : 0}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Akurasi</div>
                <div className="font-mono text-base font-bold">{accuracy}%</div>
              </div>
              {mode === "sprint10" && (
                <div>
                  <div className="text-slate-500">Waktu</div>
                  <div className="font-mono text-base font-bold">
                    {formatClock(elapsedSec)}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-200 pt-3">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleResetSession(mode, cat.id)}
                className={cn(
                  "rounded-md border px-2.5 py-1 text-xs font-medium",
                  category === cat.id
                    ? "border-blue-700 bg-blue-700 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </section>

        {sprintFinished ? (
          <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 text-center">
            <h2 className="text-xl font-bold text-slate-900">
              Sprint 10 Soal Selesai
            </h2>
            <p className="text-sm text-slate-600">
              Benar <strong>{correctCount}/10</strong> (skor{" "}
              <strong>{correctCount * 5}/50</strong>) dalam waktu{" "}
              <strong>{formatClock(elapsedSec)}</strong>.
            </p>
            <button
              type="button"
              onClick={() => handleResetSession("sprint10", category)}
              className="rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Ulangi Sprint (Angka Baru)
            </button>
          </section>
        ) : question ? (
          <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 text-xs">
              <span className="font-semibold text-slate-700">
                {question.topicLabel} ·{" "}
                {mode === "sprint10"
                  ? `Soal ${Math.min(10, answeredCount + (selected ? 0 : 1))}/10`
                  : `Soal #${answeredCount + (selected ? 0 : 1)}`}
              </span>
              {selected && (
                <span
                  className={
                    selected === question.correctOption
                      ? "font-bold text-emerald-700"
                      : "font-bold text-red-600"
                  }
                >
                  {selected === question.correctOption
                    ? "Benar (+5)"
                    : `Salah (Kunci: ${question.correctOption})`}
                </span>
              )}
            </div>

            <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed font-medium text-slate-900 sm:text-base">
              {question.stem}
            </p>

            <div className="mt-4 space-y-2">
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
                      "flex w-full items-center gap-3 rounded-md border px-3.5 py-2.5 text-left text-sm transition-colors",
                      selected
                        ? isCorrect
                          ? "border-emerald-400 bg-emerald-50 text-slate-900"
                          : isSelected
                            ? "border-red-300 bg-red-50 text-slate-900"
                            : "border-slate-200 bg-white text-slate-500"
                        : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded text-xs font-bold",
                        selected && isCorrect
                          ? "bg-emerald-700 text-white"
                          : selected && isSelected
                            ? "bg-red-600 text-white"
                            : "border border-slate-300 bg-slate-50 text-slate-700"
                      )}
                    >
                      {opt.key}
                    </span>
                    <span>{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {selected && (
              <div className="mt-5 space-y-4">
                <div className="rounded-md bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                  <strong className="text-slate-900">Pembahasan: </strong>
                  {question.explanation}
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                  >
                    {mode === "sprint10" && answeredCount >= 10
                      ? "Lihat Ringkasan"
                      : "Soal Berikutnya"}
                  </button>
                </div>
              </div>
            )}
          </section>
        ) : (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Menyiapkan soal...
          </div>
        )}
      </div>
    </main>
  );
}

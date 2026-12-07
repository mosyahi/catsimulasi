"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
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

  const weakPool = useMemo(() => {
    if (!hydrated) return [] as QuestionReviewItem[];

    const latestByQuestionId = new Map<string, QuestionReviewItem>();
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
    } else {
      setCursorIndex((idx) => idx + 1);
    }
  }

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] text-sm text-slate-500">
        Memuat remedial...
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
    <main className="min-h-screen bg-[#f8fafc] px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-3xl space-y-5">
        {/* Header Ringkas */}
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Mode Remedial (Soal Salah)
              </h1>
              <p className="mt-1 text-xs text-slate-600">
                Ulang khusus soal TWK/TIU yang salah dan TKP di bawah 4 sampai
                berstatus Tuntas.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <div>
                <div className="text-slate-500">Tersisa</div>
                <div className="font-mono text-lg font-bold text-amber-700">
                  {weakPool.length}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Tuntas</div>
                <div className="font-mono text-lg font-bold text-emerald-700">
                  {masteredRemedialIds.length}
                </div>
              </div>
            </div>
          </div>

          {(weakPool.length > 0 || masteredRemedialIds.length > 0) && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
              <div className="flex flex-wrap gap-1.5">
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
                      "rounded-md border px-2.5 py-1 text-xs font-medium",
                      filterSubtest === sub
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    )}
                  >
                    {sub === "ALL"
                      ? `Semua (${weakPool.length})`
                      : `${sub} (${counts[sub]})`}
                  </button>
                ))}
              </div>

              {masteredRemedialIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    resetRemedialMastered();
                    setCursorIndex(0);
                    setChosenOriginalKey(null);
                  }}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900"
                >
                  Reset Tuntas
                </button>
              )}
            </div>
          )}
        </section>

        {completedAttempts.length === 0 ? (
          <section className="space-y-3 rounded-lg border border-slate-200 bg-white p-6 text-center">
            <h2 className="text-base font-bold text-slate-900">
              Belum Ada Riwayat Tryout
            </h2>
            <p className="text-sm text-slate-600">
              Kerjakan minimal 1 tryout dulu. Soal yang keliru otomatis masuk ke
              halaman ini.
            </p>
            <div className="flex justify-center gap-2 pt-1">
              <Link
                href="/tryout/skd-mini-15"
                className="rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Pemanasan 15 Soal
              </Link>
              <Link
                href="/tryout/skd-paket-1"
                className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Tryout 110 Soal
              </Link>
            </div>
          </section>
        ) : !activeItem ? (
          <section className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50 p-6 text-center">
            <h2 className="text-base font-bold text-emerald-900">
              Semua Soal Remedial Sudah Tuntas
            </h2>
            <p className="text-sm text-emerald-800">
              Silakan ulangi tryout untuk menguji kenaikan skormu.
            </p>
            <Link
              href="/tryout/skd-paket-1"
              className="inline-block rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Ulangi Tryout SKD
            </Link>
          </section>
        ) : (
          <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 text-xs">
              <span className="font-semibold text-slate-700">
                Soal {safeIndex + 1}/{filteredPool.length} ·{" "}
                <strong className="text-blue-700">{activeItem.subtest}</strong>{" "}
                ({activeItem.topic})
              </span>
              {chosenOriginalKey && (
                <span
                  className={
                    isChosenOptimal
                      ? "font-bold text-emerald-700"
                      : "font-bold text-red-600"
                  }
                >
                  {isChosenOptimal
                    ? `Tuntas (+${chosenScore})`
                    : `Belum Optimal (+${chosenScore})`}
                </span>
              )}
            </div>

            <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-slate-900 sm:text-base">
              {activeItem.stem}
            </p>

            <div className="mt-4 space-y-2">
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
                      "flex w-full items-start justify-between gap-3 rounded-md border px-3.5 py-2.5 text-left text-sm transition-colors",
                      chosenOriginalKey
                        ? isBest
                          ? "border-emerald-400 bg-emerald-50 text-slate-900"
                          : isSelected
                            ? "border-red-300 bg-red-50 text-slate-900"
                            : "border-slate-200 bg-white text-slate-500"
                        : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="font-semibold">{opt.displayKey}.</span>
                      <span>{opt.text}</span>
                    </div>
                    {chosenOriginalKey && (
                      <span className="shrink-0 font-mono text-xs font-semibold text-slate-600">
                        +{pts}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {chosenOriginalKey && (
              <div className="mt-5 space-y-4">
                <div className="rounded-md bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                  <strong className="text-slate-900">Pembahasan: </strong>
                  {activeItem.explanation}
                  {activeItem.referenceSource && (
                    <div className="mt-1 text-slate-500">
                      Sumber: {activeItem.referenceSource}
                    </div>
                  )}
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                  >
                    {isChosenOptimal
                      ? "Tandai Tuntas & Lanjut"
                      : "Simpan & Lanjut"}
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

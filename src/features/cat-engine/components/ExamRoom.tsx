"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Grid,
  Loader2,
  X,
} from "lucide-react";
import { EXAM_TRACK_RULES, type SubtestCode } from "@/config/exam-rules";
import { cn } from "@/lib/utils";
import type { SubmitExamResponse } from "@/types/exam";
import { formatClock } from "../format";
import { useCatExamStore, useIsHydrated } from "../store";

interface ExamRoomProps {
  packageSlug: string;
}

export function ExamRoom({ packageSlug }: ExamRoomProps) {
  const router = useRouter();
  const activeSession = useCatExamStore((s) => s.activeSession);
  const selectAnswer = useCatExamStore((s) => s.selectAnswer);
  const toggleFlag = useCatExamStore((s) => s.toggleFlag);
  const setCurrentIndex = useCatExamStore((s) => s.setCurrentIndex);
  const saveCompletedAttempt = useCatExamStore((s) => s.saveCompletedAttempt);

  const hydrated = useIsHydrated();
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [filterSubtest, setFilterSubtest] = useState<"ALL" | SubtestCode>("ALL");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const autoSubmittedRef = useRef(false);

  const isMatchingSession =
    hydrated && activeSession && activeSession.packageSlug === packageSlug;

  const submitExam = useCallback(async () => {
    if (!activeSession || submitting) return;
    setSubmitting(true);
    setSubmitError(null);

    const elapsedSeconds = Math.min(
      activeSession.durationMinutes * 60,
      Math.max(0, Math.floor((Date.now() - activeSession.startedAtMs) / 1000))
    );

    try {
      const response = await fetch("/api/exams/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageSlug: activeSession.packageSlug,
          track: activeSession.track,
          durationSeconds: elapsedSeconds,
          answers: activeSession.answers,
        }),
      });

      if (!response.ok) {
        const errData = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(errData.error ?? "Gagal mengirim jawaban ujian.");
      }

      const data = (await response.json()) as SubmitExamResponse;
      saveCompletedAttempt(data);
      router.replace(`/tryout/${packageSlug}/result/${data.attemptId}`);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat menilai ujian."
      );
      setSubmitting(false);
    }
  }, [activeSession, packageSlug, router, saveCompletedAttempt, submitting]);

  useEffect(() => {
    if (!isMatchingSession || !activeSession) return;

    const totalSec = activeSession.durationMinutes * 60;
    const tick = () => {
      const elapsed = Math.floor((Date.now() - activeSession.startedAtMs) / 1000);
      const left = Math.max(0, totalSec - elapsed);
      setRemainingSeconds(left);

      if (left <= 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        void submitExam();
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [activeSession, isMatchingSession, submitExam]);

  const currentQuestion = isMatchingSession
    ? activeSession.questions[activeSession.currentIndex]
    : undefined;

  useEffect(() => {
    if (!isMatchingSession || !currentQuestion || confirmOpen || submitting) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const key = e.key.toUpperCase();
      if (["A", "B", "C", "D", "E"].includes(key)) {
        const matched = currentQuestion.options.find((o) => o.displayKey === key);
        if (matched) {
          selectAnswer(currentQuestion.id, matched.originalKey);
        }
      } else if (e.key === "ArrowRight") {
        setCurrentIndex(activeSession.currentIndex + 1);
      } else if (e.key === "ArrowLeft") {
        setCurrentIndex(activeSession.currentIndex - 1);
      } else if (key === "R") {
        toggleFlag(currentQuestion.id);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeSession,
    confirmOpen,
    currentQuestion,
    isMatchingSession,
    selectAnswer,
    setCurrentIndex,
    submitting,
    toggleFlag,
  ]);

  const stats = useMemo(() => {
    if (!activeSession) {
      return { total: 0, answered: 0, flagged: 0, unanswered: 0 };
    }
    const total = activeSession.questions.length;
    const answered = Object.keys(activeSession.answers).length;
    const flagged = activeSession.flaggedIds.length;
    return {
      total,
      answered,
      flagged,
      unanswered: Math.max(0, total - answered),
    };
  }, [activeSession]);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] text-sm text-slate-500">
        Memuat ruang ujian...
      </div>
    );
  }

  if (!isMatchingSession || !activeSession || !currentQuestion) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-4">
        <div className="w-full max-w-md space-y-4 rounded-lg border border-slate-200 bg-white p-6 text-center">
          <h1 className="text-lg font-bold text-slate-900">
            Belum Ada Sesi Ujian Aktif
          </h1>
          <p className="text-sm text-slate-600">
            Mulai ujian dari halaman briefing paket terlebih dahulu.
          </p>
          <button
            type="button"
            onClick={() => router.replace(`/tryout/${packageSlug}`)}
            className="w-full rounded-lg bg-[#13315C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0D2445]"
          >
            Buka Halaman Briefing
          </button>
        </div>
      </div>
    );
  }

  const chosenOriginalKey = activeSession.answers[currentQuestion.id];
  const isFlagged = activeSession.flaggedIds.includes(currentQuestion.id);
  const trackRule = EXAM_TRACK_RULES[activeSession.track];
  const isLowTime = remainingSeconds !== null && remainingSeconds < 300;
  const isWarnTime =
    remainingSeconds !== null && remainingSeconds >= 300 && remainingSeconds < 900;

  const filteredQuestions = activeSession.questions
    .map((q, realIndex) => ({ q, realIndex }))
    .filter(({ q }) => filterSubtest === "ALL" || q.subtest === filterSubtest);

  const navGridContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Nomor Soal</h2>
          <p className="text-xs text-slate-500">
            Dijawab {stats.answered}/{stats.total} · Ragu {stats.flagged}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="rounded p-1 text-slate-500 hover:bg-slate-100 lg:hidden"
          aria-label="Tutup navigasi"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="grid grid-cols-4 gap-1 border-b border-slate-200 p-2">
        {(["ALL", "TWK", "TIU", "TKP"] as const).map((sub) => (
          <button
            key={sub}
            type="button"
            onClick={() => setFilterSubtest(sub)}
            className={cn(
              "rounded py-1.5 text-xs font-medium",
              filterSubtest === sub
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            )}
          >
            {sub === "ALL" ? "Semua" : sub}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-5 gap-1.5">
          {filteredQuestions.map(({ q, realIndex }) => {
            const answered = Boolean(activeSession.answers[q.id]);
            const flagged = activeSession.flaggedIds.includes(q.id);
            const active = realIndex === activeSession.currentIndex;

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setCurrentIndex(realIndex);
                  setDrawerOpen(false);
                }}
                className={cn(
                  "flex h-9 items-center justify-center rounded border text-xs font-semibold",
                  flagged
                    ? "border-amber-400 bg-amber-100 text-amber-900"
                    : answered
                      ? "border-emerald-700 bg-emerald-700 text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
                  active && "ring-2 ring-[#13315C] ring-offset-1"
                )}
              >
                {realIndex + 1}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-slate-200 px-3 py-2.5 text-[11px] text-slate-600">
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-xs bg-emerald-700" /> Dijawab
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-xs border border-amber-400 bg-amber-100" />{" "}
          Ragu
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-xs border border-slate-300 bg-white" />{" "}
          Kosong
        </span>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc] text-slate-900">
      {/* Header Ujian */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="CATSimulasi"
              width={26}
              height={26}
              className="hidden h-6.5 w-6.5 shrink-0 object-contain sm:block"
            />
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-[#13315C]">
                {activeSession.packageTitle}
              </div>
              <div className="hidden text-xs text-slate-500 sm:block">
                {trackRule.label}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-sm font-bold",
                isLowTime
                  ? "border-red-300 bg-red-50 text-red-700"
                  : isWarnTime
                    ? "border-amber-300 bg-amber-50 text-amber-800"
                    : "border-slate-300 bg-slate-50 text-slate-900"
              )}
            >
              <Clock className="h-4 w-4" />
              <span>
                {remainingSeconds !== null
                  ? formatClock(remainingSeconds)
                  : "--:--"}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <Grid className="h-4 w-4" />
              {stats.answered}/{stats.total}
            </button>

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="rounded-lg bg-[#13315C] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0D2445] sm:text-sm"
            >
              Selesai
            </button>
          </div>
        </div>
      </header>

      {/* Isi Ujian */}
      <div className="mx-auto grid w-full max-w-6xl flex-1 gap-5 px-4 py-5 lg:grid-cols-[1fr_290px]">
        <section className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-slate-900">
                  Soal No. {activeSession.currentIndex + 1} dari {stats.total}
                </span>
                <span className="text-slate-300">|</span>
                <span className="font-bold text-[#13315C]">
                  {currentQuestion.subtest}
                </span>
                <span className="text-slate-500">{currentQuestion.topic}</span>
              </div>
              {isFlagged && (
                <span className="rounded bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                  Ragu-ragu
                </span>
              )}
            </div>

            <div className="whitespace-pre-line text-[15px] leading-relaxed text-slate-900 sm:text-base">
              {currentQuestion.stem}
            </div>

            <div className="space-y-2 pt-1">
              {currentQuestion.options.map((opt) => {
                const isSelected = chosenOriginalKey === opt.originalKey;
                return (
                  <button
                    key={opt.originalKey}
                    type="button"
                    onClick={() =>
                      selectAnswer(currentQuestion.id, opt.originalKey)
                    }
                    className={cn(
                      "flex w-full items-start gap-3 rounded-md border px-3.5 py-3 text-left text-sm transition-colors",
                      isSelected
                        ? "border-[#13315C] bg-[#13315C]/5 text-slate-900"
                        : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded text-xs font-bold",
                        isSelected
                          ? "bg-[#13315C] text-white"
                          : "border border-slate-300 bg-slate-50 text-slate-700"
                      )}
                    >
                      {opt.displayKey}
                    </span>
                    <span className="leading-relaxed">{opt.text}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              disabled={activeSession.currentIndex === 0}
              onClick={() => setCurrentIndex(activeSession.currentIndex - 1)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Sebelumnya
            </button>

            <button
              type="button"
              onClick={() => toggleFlag(currentQuestion.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-sm font-medium",
                isFlagged
                  ? "border-amber-400 bg-amber-100 text-amber-900"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              )}
            >
              <Flag className="h-4 w-4" />
              {isFlagged ? "Batal Ragu" : "Ragu-ragu"}
            </button>

            {activeSession.currentIndex < stats.total - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex(activeSession.currentIndex + 1)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#13315C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0D2445]"
              >
                Lanjutkan
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="rounded-lg bg-[#1B9A8B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#147F72]"
              >
                Selesai Ujian
              </button>
            )}
          </div>
        </section>

        <aside className="sticky top-16 hidden h-[calc(100vh-92px)] overflow-hidden rounded-lg border border-slate-200 bg-white lg:block">
          {navGridContent}
        </aside>
      </div>

      {/* Drawer HP */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 lg:hidden">
          <div className="h-full w-72 max-w-[85vw] bg-white shadow-lg">
            {navGridContent}
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Selesai */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-sm space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-lg">
            <h3 className="text-base font-bold text-slate-900">
              Selesaikan Ujian?
            </h3>
            <div className="grid grid-cols-3 gap-2 rounded-md border border-slate-200 bg-slate-50 p-3 text-center text-xs">
              <div>
                <div className="text-base font-bold text-emerald-700">
                  {stats.answered}
                </div>
                <div className="text-slate-500">Dijawab</div>
              </div>
              <div>
                <div className="text-base font-bold text-amber-700">
                  {stats.flagged}
                </div>
                <div className="text-slate-500">Ragu</div>
              </div>
              <div>
                <div className="text-base font-bold text-slate-700">
                  {stats.unanswered}
                </div>
                <div className="text-slate-500">Kosong</div>
              </div>
            </div>

            {stats.unanswered > 0 && (
              <p className="text-xs text-amber-800">
                Masih ada {stats.unanswered} soal kosong. Nilai salah tidak
                minus, sebaiknya diisi dulu.
              </p>
            )}

            {submitError && (
              <p className="text-xs text-red-600">{submitError}</p>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmOpen(false)}
                className="rounded-md border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void submitExam()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#13315C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0D2445] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {submitting ? "Menilai..." : "Ya, Selesai"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

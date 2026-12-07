"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Grid,
  Loader2,
  Send,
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

const SUBTEST_BADGE: Record<SubtestCode, string> = {
  TWK: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-900",
  TIU: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-900",
  TKP: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900",
};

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

  // Countdown timer real-time berbasis startedAtMs agar kebal refresh / tab sleep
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

  // Keyboard shortcuts: A-E pilih opsi, panah kiri/kanan navigasi, R ragu-ragu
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
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
          Memuat ruang ujian CAT...
        </div>
      </div>
    );
  }

  if (!isMatchingSession || !activeSession || !currentQuestion) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-6 text-center dark:bg-zinc-950">
        <div className="max-w-md space-y-4 rounded-2xl border border-zinc-200 bg-white p-8 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <AlertTriangle className="mx-auto h-10 w-10 text-amber-500" />
          <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            Belum Ada Sesi Ujian Aktif
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Silakan mulai simulasi dari halaman briefing paket terlebih dahulu
            agar soal dan waktu ujian disiapkan dengan benar.
          </p>
          <button
            type="button"
            onClick={() => router.replace(`/tryout/${packageSlug}`)}
            className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Ke Halaman Briefing Paket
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
      <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Navigasi Soal
          </h2>
          <p className="text-xs text-zinc-500">
            Terjawab {stats.answered}/{stats.total} · Ragu {stats.flagged}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 lg:hidden dark:hover:bg-zinc-800"
          aria-label="Tutup navigasi"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Filter Subtes */}
      <div className="grid grid-cols-4 gap-1 border-b border-zinc-200 p-2.5 dark:border-zinc-800">
        {(["ALL", "TWK", "TIU", "TKP"] as const).map((sub) => (
          <button
            key={sub}
            type="button"
            onClick={() => setFilterSubtest(sub)}
            className={cn(
              "rounded-lg py-1.5 text-xs font-semibold transition",
              filterSubtest === sub
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300"
            )}
          >
            {sub === "ALL" ? "Semua" : sub}
          </button>
        ))}
      </div>

      {/* Grid Nomor */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-5 gap-2">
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
                  "flex h-10 items-center justify-center rounded-lg border text-xs font-semibold transition",
                  flagged
                    ? "border-amber-400 bg-amber-100 text-amber-900 dark:border-amber-600 dark:bg-amber-950/70 dark:text-amber-200"
                    : answered
                      ? "border-emerald-500 bg-emerald-600 text-white"
                      : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300",
                  active && "ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-zinc-900"
                )}
              >
                {realIndex + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Legenda */}
      <div className="space-y-2 border-t border-zinc-200 p-3 text-xs text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs bg-emerald-600" /> Terjawab
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs border border-amber-400 bg-amber-100" />{" "}
            Ragu-ragu
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs border border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900" />{" "}
            Kosong
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Top Sticky CAT Header */}
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-bold sm:text-base">
                {activeSession.packageTitle}
              </span>
            </div>
            <p className="hidden text-xs text-zinc-500 sm:block">
              Jalur: {trackRule.label} · Progres disimpan otomatis lokal
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Timer */}
            <div
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-sm font-bold",
                isLowTime
                  ? "animate-pulse border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
                  : isWarnTime
                    ? "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-300"
                    : "border-zinc-200 bg-zinc-100 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
              )}
            >
              <Clock className="h-4 w-4" />
              <span>
                {remainingSeconds !== null
                  ? formatClock(remainingSeconds)
                  : "--:--"}
              </span>
            </div>

            {/* Mobile Grid Toggle */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 lg:hidden dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              <Grid className="h-4 w-4" />
              <span>
                {stats.answered}/{stats.total}
              </span>
            </button>

            {/* Finish CTA */}
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 sm:text-sm"
            >
              <Send className="h-4 w-4" />
              <span>Selesai</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-6 px-4 py-6 lg:grid-cols-[1fr_320px]">
        {/* Question Card */}
        <section className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs sm:p-7 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="space-y-5">
            {/* Meta Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-4 dark:border-zinc-800">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-zinc-900 px-2.5 py-1 text-xs font-bold text-white dark:bg-zinc-100 dark:text-zinc-900">
                  Soal {activeSession.currentIndex + 1} / {stats.total}
                </span>
                <span
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-xs font-semibold",
                    SUBTEST_BADGE[currentQuestion.subtest]
                  )}
                >
                  {currentQuestion.subtest}
                </span>
                <span className="rounded-lg bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                  {currentQuestion.topic}
                </span>
              </div>

              {isFlagged && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                  <Flag className="h-3.5 w-3.5" /> Ragu-ragu
                </span>
              )}
            </div>

            {/* Stem */}
            <div className="whitespace-pre-line text-base leading-relaxed font-medium text-zinc-900 sm:text-lg dark:text-zinc-100">
              {currentQuestion.stem}
            </div>

            {/* Options A-E */}
            <div className="space-y-3 pt-2">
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
                      "flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition",
                      isSelected
                        ? "border-emerald-600 bg-emerald-50/80 ring-1 ring-emerald-600 dark:border-emerald-500 dark:bg-emerald-950/40"
                        : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/40 dark:hover:border-zinc-700"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold",
                        isSelected
                          ? "bg-emerald-600 text-white"
                          : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                      )}
                    >
                      {opt.displayKey}
                    </span>
                    <span className="flex-1 text-sm leading-relaxed text-zinc-800 sm:text-base dark:text-zinc-200">
                      {opt.text}
                    </span>
                    {isSelected && (
                      <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-emerald-600" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Controls */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-5 dark:border-zinc-800">
            <button
              type="button"
              disabled={activeSession.currentIndex === 0}
              onClick={() => setCurrentIndex(activeSession.currentIndex - 1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              <ChevronLeft className="h-4 w-4" />
              Sebelumnya
            </button>

            <button
              type="button"
              onClick={() => toggleFlag(currentQuestion.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-semibold transition",
                isFlagged
                  ? "border-amber-400 bg-amber-100 text-amber-900 dark:border-amber-600 dark:bg-amber-950/70 dark:text-amber-200"
                  : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
              )}
            >
              <Flag className="h-4 w-4" />
              {isFlagged ? "Hapus Ragu" : "Ragu-ragu"}
            </button>

            {activeSession.currentIndex < stats.total - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex(activeSession.currentIndex + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                Simpan &amp; Lanjutkan
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                Selesai Ujian
                <Send className="h-4 w-4" />
              </button>
            )}
          </div>

          <p className="mt-3 hidden text-center text-[11px] text-zinc-400 sm:block">
            Pintasan keyboard: tombol <kbd className="rounded bg-zinc-100 px-1 py-0.5 dark:bg-zinc-800">A</kbd>–
            <kbd className="rounded bg-zinc-100 px-1 py-0.5 dark:bg-zinc-800">E</kbd> pilih jawaban ·{" "}
            <kbd className="rounded bg-zinc-100 px-1 py-0.5 dark:bg-zinc-800">←</kbd>{" "}
            <kbd className="rounded bg-zinc-100 px-1 py-0.5 dark:bg-zinc-800">→</kbd> pindah soal ·{" "}
            <kbd className="rounded bg-zinc-100 px-1 py-0.5 dark:bg-zinc-800">R</kbd> ragu-ragu
          </p>
        </section>

        {/* Desktop Sidebar Navigator */}
        <aside className="hidden h-[calc(100vh-116px)] sticky top-20 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs lg:block dark:border-zinc-800 dark:bg-zinc-900">
          {navGridContent}
        </aside>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 lg:hidden">
          <div className="h-full w-80 max-w-[85vw] bg-white shadow-xl dark:bg-zinc-900">
            {navGridContent}
          </div>
        </div>
      )}

      {/* Confirm Finish Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md space-y-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                Akhiri &amp; Nilai Ujian?
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Pastikan kamu sudah memeriksa kembali jawaban sebelum mengirim ke
                sistem penilaian.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-xl bg-zinc-50 p-3 text-center dark:bg-zinc-950">
              <div>
                <div className="text-lg font-bold text-emerald-600">
                  {stats.answered}
                </div>
                <div className="text-xs text-zinc-500">Terjawab</div>
              </div>
              <div>
                <div className="text-lg font-bold text-amber-600">
                  {stats.flagged}
                </div>
                <div className="text-xs text-zinc-500">Ragu-ragu</div>
              </div>
              <div>
                <div className="text-lg font-bold text-zinc-700 dark:text-zinc-300">
                  {stats.unanswered}
                </div>
                <div className="text-xs text-zinc-500">Kosong</div>
              </div>
            </div>

            {stats.unanswered > 0 && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Masih ada <strong>{stats.unanswered} soal belum dijawab</strong>.
                  Pada CAT CPNS tidak ada sistem nilai minus — sebaiknya semua
                  soal diisi sebelum selesai.
                </span>
              </div>
            )}

            {submitError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300">
                {submitError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmOpen(false)}
                className="rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Kembali Ujian
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void submitExam()}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting ? "Menilai..." : "Ya, Selesai & Lihat Skor"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { CheckCircle2, History, Play, XCircle } from "lucide-react";
import { formatDateId } from "../format";
import { useCatExamStore, useIsHydrated } from "../store";

export function RecentHistorySection() {
  const activeSession = useCatExamStore((s) => s.activeSession);
  const completedAttempts = useCatExamStore((s) => s.completedAttempts);
  const hydrated = useIsHydrated();

  if (!hydrated) return null;

  if (!activeSession && completedAttempts.length === 0) return null;

  return (
    <section className="space-y-4">
      {activeSession && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50 p-5 sm:flex-row sm:items-center dark:border-amber-800 dark:bg-amber-950/50">
          <div>
            <div className="text-sm font-bold text-amber-950 dark:text-amber-200">
              Sesi Ujian Sedang Berjalan: {activeSession.packageTitle}
            </div>
            <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-300">
              Terjawab {Object.keys(activeSession.answers).length} dari{" "}
              {activeSession.questions.length} soal. Klik lanjutkan untuk
              kembali ke ruang ujian.
            </p>
          </div>
          <Link
            href={`/tryout/${activeSession.packageSlug}/exam`}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
          >
            <Play className="h-4 w-4" />
            Lanjutkan Ujian
          </Link>
        </div>
      )}

      {completedAttempts.length > 0 && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-3 flex items-center gap-2">
            <History className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-bold">Riwayat Tryout Terakhir Kamu</h2>
          </div>

          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {completedAttempts.slice(0, 5).map((item) => (
              <div
                key={item.attemptId}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-semibold">
                    <span>{item.packageTitle}</span>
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
                    {item.report.totalScore}/{item.report.maxTotal}
                  </span>
                  <Link
                    href={`/tryout/${item.packageSlug}/result/${item.attemptId}`}
                    className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    Rapor
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

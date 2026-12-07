"use client";

import Link from "next/link";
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
        <div className="flex flex-col justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 sm:flex-row sm:items-center">
          <div className="text-sm">
            <div className="font-semibold text-amber-950">
              Ujian belum selesai: {activeSession.packageTitle}
            </div>
            <p className="text-xs text-amber-800">
              Terjawab {Object.keys(activeSession.answers).length} dari{" "}
              {activeSession.questions.length} soal.
            </p>
          </div>
          <Link
            href={`/tryout/${activeSession.packageSlug}/exam`}
            className="shrink-0 rounded-md bg-amber-700 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-amber-800"
          >
            Lanjutkan
          </Link>
        </div>
      )}

      {completedAttempts.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Riwayat Terakhir
            </h2>
            <Link
              href="/analytics"
              className="text-xs font-medium text-blue-700 hover:underline"
            >
              Lihat analitik
            </Link>
          </div>
          <div className="divide-y divide-slate-200">
            {completedAttempts.slice(0, 4).map((item) => (
              <div
                key={item.attemptId}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
              >
                <div>
                  <span className="font-medium text-slate-900">
                    {item.packageTitle}
                  </span>
                  <span
                    className={
                      item.report.isPassed
                        ? "ml-2 text-xs font-semibold text-emerald-700"
                        : "ml-2 text-xs font-semibold text-red-600"
                    }
                  >
                    {item.report.isPassed ? "Lulus PG" : "Belum Lulus"}
                  </span>
                  <div className="text-xs text-slate-500">
                    TWK {item.report.scoreTwk} · TIU {item.report.scoreTiu} ·
                    TKP {item.report.scoreTkp} ·{" "}
                    {formatDateId(item.submittedAt)}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-slate-900">
                    {item.report.totalScore}/{item.report.maxTotal}
                  </span>
                  <Link
                    href={`/tryout/${item.packageSlug}/result/${item.attemptId}`}
                    className="text-xs font-medium text-blue-700 hover:underline"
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

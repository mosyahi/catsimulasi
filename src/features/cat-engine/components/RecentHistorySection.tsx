"use client";

import Link from "next/link";
import { ArrowRight, Clock, History } from "lucide-react";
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
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#F2921D]/40 bg-[#FFF8EE] p-4 shadow-xs sm:flex-row sm:items-center sm:px-5">
          <div className="flex items-start gap-3 text-sm">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F2921D]/15 text-[#C96E07]">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <div className="font-semibold text-slate-900">
                Sesi Ujian Belum Selesai: {activeSession.packageTitle}
              </div>
              <p className="mt-0.5 text-xs text-slate-600">
                Progres terjawab {Object.keys(activeSession.answers).length}{" "}
                dari {activeSession.questions.length} soal — progres tersimpan
                otomatis.
              </p>
            </div>
          </div>
          <Link
            href={`/tryout/${activeSession.packageSlug}/exam`}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#E05A1E] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#C74C15]"
          >
            <span>Lanjutkan Ujian</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {completedAttempts.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-[#13315C]" />
              <h2 className="text-sm font-bold text-slate-900">
                Riwayat Latihan Terakhir
              </h2>
            </div>
            <Link
              href="/analytics"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#13315C] hover:text-[#1B9A8B]"
            >
              <span>Lihat analitik</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {completedAttempts.slice(0, 4).map((item) => (
              <div
                key={item.attemptId}
                className="flex flex-col justify-between gap-2 px-5 py-3.5 text-sm transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      {item.packageTitle}
                    </span>
                    <span
                      className={
                        item.report.isPassed
                          ? "rounded-full bg-[#1B9A8B]/12 px-2 py-0.5 text-[11px] font-semibold text-[#136F63]"
                          : "rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700"
                      }
                    >
                      {item.report.isPassed ? "Lulus PG" : "Belum Lulus"}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    TWK {item.report.scoreTwk} · TIU {item.report.scoreTiu} ·
                    TKP {item.report.scoreTkp} ·{" "}
                    {formatDateId(item.submittedAt)}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="font-mono text-sm font-bold text-[#13315C]">
                    {item.report.totalScore}
                    <span className="text-xs font-normal text-slate-400">
                      /{item.report.maxTotal}
                    </span>
                  </span>
                  <Link
                    href={`/tryout/${item.packageSlug}/result/${item.attemptId}`}
                    className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-[#13315C] transition-colors hover:border-[#13315C]/40 hover:bg-[#13315C]/5"
                  >
                    Lihat Rapor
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

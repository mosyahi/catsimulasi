"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SubtestCode } from "@/config/exam-rules";
import { formatDateId } from "@/features/cat-engine/format";
import { useCatExamStore, useIsHydrated } from "@/features/cat-engine/store";

export function AnalyticsClient() {
  const hydrated = useIsHydrated();
  const completedAttempts = useCatExamStore((s) => s.completedAttempts);
  const tiuBestStreak = useCatExamStore((s) => s.tiuBestStreak);

  const summary = useMemo(() => {
    if (!hydrated || completedAttempts.length === 0) {
      return null;
    }

    const chronological = [...completedAttempts].reverse();
    const totalAttempts = chronological.length;
    const passedCount = chronological.filter((a) => a.report.isPassed).length;
    const passRate = Math.round((passedCount / totalAttempts) * 100);

    const trendData = chronological.map((attempt, idx) => ({
      label: `#${idx + 1}`,
      persentase: Math.round(
        (attempt.report.totalScore / Math.max(1, attempt.report.maxTotal)) * 100
      ),
    }));

    const bestPct = Math.max(...trendData.map((d) => d.persentase));
    const bestFullSkd = chronological
      .filter((a) => a.report.maxTotal >= 500)
      .reduce((max, a) => Math.max(max, a.report.totalScore), 0);

    const subTotals: Record<SubtestCode, { earned: number; max: number }> = {
      TWK: { earned: 0, max: 0 },
      TIU: { earned: 0, max: 0 },
      TKP: { earned: 0, max: 0 },
    };

    const topicAgg = new Map<
      string,
      { subtest: SubtestCode; topic: string; earned: number; max: number }
    >();

    for (const attempt of chronological) {
      subTotals.TWK.earned += attempt.report.scoreTwk;
      subTotals.TWK.max += attempt.report.maxTwk;
      subTotals.TIU.earned += attempt.report.scoreTiu;
      subTotals.TIU.max += attempt.report.maxTiu;
      subTotals.TKP.earned += attempt.report.scoreTkp;
      subTotals.TKP.max += attempt.report.maxTkp;

      for (const t of attempt.report.topicBreakdown) {
        const key = `${t.subtest}::${t.topic}`;
        const prev = topicAgg.get(key);
        if (prev) {
          prev.earned += t.earned;
          prev.max += t.maxScore;
        } else {
          topicAgg.set(key, {
            subtest: t.subtest,
            topic: t.topic,
            earned: t.earned,
            max: t.maxScore,
          });
        }
      }
    }

    const subtestBarData = (["TWK", "TIU", "TKP"] as const).map((code) => ({
      subtest: code,
      penguasaan:
        subTotals[code].max > 0
          ? Math.round((subTotals[code].earned / subTotals[code].max) * 100)
          : 0,
    }));

    const topicList = Array.from(topicAgg.values())
      .map((t) => ({
        ...t,
        pct: Math.round((t.earned / Math.max(1, t.max)) * 100),
      }))
      .sort((a, b) => a.pct - b.pct);

    return {
      totalAttempts,
      passedCount,
      passRate,
      bestPct,
      bestFullSkd,
      trendData,
      subtestBarData,
      weakestTopics: topicList.slice(0, 5),
      strongestTopics: [...topicList].reverse().slice(0, 5),
    };
  }, [completedAttempts, hydrated]);

  if (!hydrated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
        Memuat analitik...
      </div>
    );
  }

  return (
    <main className="px-4 py-6 text-slate-900 sm:py-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#13315C]">
              Analitik Perkembangan
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Ringkasan progres nilai dan topik yang perlu diperbaiki.
            </p>
          </div>
          <Link
            href="/tryout/skd-paket-1"
            className="rounded-lg bg-[#13315C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0D2445]"
          >
            Mulai Tryout
          </Link>
        </div>

        {!summary ? (
          <section className="space-y-3 rounded-lg border border-slate-200 bg-white p-6 text-center">
            <h2 className="text-base font-bold">Belum Ada Data Tryout</h2>
            <p className="text-sm text-slate-600">
              Selesaikan minimal 1 simulasi agar grafik perkembangan muncul di
              halaman ini.
            </p>
            <div className="flex justify-center gap-2 pt-1">
              <Link
                href="/tryout/skd-mini-15"
                className="rounded-lg bg-[#13315C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0D2445]"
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
        ) : (
          <>
            {/* 4 Statistik Singkat */}
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="text-xs text-slate-500">Total Sesi</div>
                <div className="mt-1 font-mono text-2xl font-bold">
                  {summary.totalAttempts}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="text-xs text-slate-500">Lulus PG</div>
                <div className="mt-1 font-mono text-2xl font-bold text-emerald-700">
                  {summary.passRate}%
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="text-xs text-slate-500">
                  {summary.bestFullSkd > 0 ? "Skor SKD Tertinggi" : "Capaian Tertinggi"}
                </div>
                <div className="mt-1 font-mono text-2xl font-bold">
                  {summary.bestFullSkd > 0
                    ? summary.bestFullSkd
                    : `${summary.bestPct}%`}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="text-xs text-slate-500">Rekor Streak TIU</div>
                <div className="mt-1 font-mono text-2xl font-bold">
                  {tiuBestStreak}
                </div>
              </div>
            </section>

            {/* Grafik */}
            <section className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <h2 className="mb-3 text-sm font-bold text-slate-900">
                  Tren Capaian Skor (%)
                </h2>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={summary.trendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="label" fontSize={12} />
                      <YAxis domain={[0, 100]} fontSize={12} unit="%" />
                      <Tooltip
                        formatter={(value) => [`${value}%`, "Capaian"]}
                      />
                      <Line
                        type="monotone"
                        dataKey="persentase"
                        stroke="#13315C"
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: "#1B9A8B" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <h2 className="mb-3 text-sm font-bold text-slate-900">
                  Rata-Rata Penguasaan Subtes (%)
                </h2>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={summary.subtestBarData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="subtest" fontSize={12} />
                      <YAxis domain={[0, 100]} fontSize={12} unit="%" />
                      <Tooltip
                        formatter={(value) => [`${value}%`, "Penguasaan"]}
                      />
                      <Bar
                        dataKey="penguasaan"
                        fill="#1B9A8B"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            {/* Topik Terlemah & Terkuat */}
            <section className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <h2 className="mb-3 text-sm font-bold text-slate-900">
                  5 Topik Terlemah (Prioritas)
                </h2>
                <div className="divide-y divide-slate-200 text-xs">
                  {summary.weakestTopics.map((t) => (
                    <div
                      key={`${t.subtest}-${t.topic}`}
                      className="flex items-center justify-between py-2"
                    >
                      <span>
                        <strong className="mr-1.5 text-slate-500">
                          {t.subtest}
                        </strong>
                        {t.topic}
                      </span>
                      <span className="font-mono font-bold text-red-600">
                        {t.pct}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <h2 className="mb-3 text-sm font-bold text-slate-900">
                  5 Topik Terkuat
                </h2>
                <div className="divide-y divide-slate-200 text-xs">
                  {summary.strongestTopics.map((t) => (
                    <div
                      key={`${t.subtest}-${t.topic}`}
                      className="flex items-center justify-between py-2"
                    >
                      <span>
                        <strong className="mr-1.5 text-slate-500">
                          {t.subtest}
                        </strong>
                        {t.topic}
                      </span>
                      <span className="font-mono font-bold text-emerald-700">
                        {t.pct}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Riwayat Lengkap */}
            <section className="rounded-lg border border-slate-200 bg-white p-5">
              <h2 className="mb-3 text-sm font-bold text-slate-900">
                Semua Riwayat ({completedAttempts.length})
              </h2>
              <div className="divide-y divide-slate-200">
                {completedAttempts.map((item) => (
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
                        TWK {item.report.scoreTwk} · TIU {item.report.scoreTiu}{" "}
                        · TKP {item.report.scoreTkp} ·{" "}
                        {formatDateId(item.submittedAt)}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold">
                        {item.report.totalScore}/{item.report.maxTotal}
                      </span>
                      <Link
                        href={`/tryout/${item.packageSlug}/result/${item.attemptId}`}
                        className="text-xs font-semibold text-[#13315C] hover:text-[#1B9A8B] hover:underline"
                      >
                        Rapor
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

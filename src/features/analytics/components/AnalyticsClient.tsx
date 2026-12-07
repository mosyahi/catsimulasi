"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  Award,
  BarChart3,
  CheckCircle2,
  Flame,
  History,
  Sparkles,
  TrendingUp,
  XCircle,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SubtestCode } from "@/config/exam-rules";
import { formatDateId } from "@/features/cat-engine/format";
import { useCatExamStore, useIsHydrated } from "@/features/cat-engine/store";
import { cn } from "@/lib/utils";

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

    const trendData = chronological.map((attempt, idx) => {
      const pct = Math.round(
        (attempt.report.totalScore / Math.max(1, attempt.report.maxTotal)) * 100
      );
      return {
        label: `#${idx + 1}`,
        title: attempt.packageTitle,
        totalScore: attempt.report.totalScore,
        maxTotal: attempt.report.maxTotal,
        persentase: pct,
      };
    });

    const bestPct = Math.max(...trendData.map((d) => d.persentase));
    const bestFullSkd = chronological
      .filter((a) => a.report.maxTotal >= 500)
      .reduce((max, a) => Math.max(max, a.report.totalScore), 0);

    // Rata-rata penguasaan per subtes (%)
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
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500 dark:bg-zinc-950">
        Memuat dashboard analitik...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header */}
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <BarChart3 className="h-3.5 w-3.5" />
              Analitik Perkembangan Belajar
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Dashboard Progres Pejuang ASN
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Pantau tren kenaikan skor, tingkat kelulusan Passing Grade, serta
              topik yang paling perlu dipoles.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/remedial"
              className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
            >
              Mode Remedial
            </Link>
            <Link
              href="/tryout/skd-paket-1"
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Mulai Tryout Baru
            </Link>
          </div>
        </section>

        {!summary ? (
          <section className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-10 text-center shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <Sparkles className="mx-auto h-10 w-10 text-emerald-600" />
            <h2 className="text-xl font-bold">Belum Ada Data Analitik</h2>
            <p className="mx-auto max-w-md text-sm text-zinc-600 dark:text-zinc-400">
              Selesaikan minimal 1 sesi tryout (misal Pemanasan Cepat 15 soal
              atau Tryout Penuh 110 soal) agar grafik perkembangan dan peta
              kekuatan topikmu muncul di sini.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/tryout/skd-mini-15"
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                Coba Pemanasan 15 Soal
              </Link>
              <Link
                href="/tryout/skd-paket-1"
                className="rounded-xl border border-zinc-300 bg-white px-5 py-2.5 text-sm font-bold text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              >
                Tryout Penuh 110 Soal
              </Link>
            </div>
          </section>
        ) : (
          <>
            {/* KPI Grid */}
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span>Total Tryout Selesai</span>
                  <History className="h-4 w-4 text-zinc-400" />
                </div>
                <div className="mt-2 text-3xl font-extrabold">
                  {summary.totalAttempts}
                </div>
                <p className="mt-1 text-xs text-zinc-500">
                  {summary.passedCount} sesi memenuhi Passing Grade
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span>Tingkat Lulus PG</span>
                  <TrendingUp className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="mt-2 text-3xl font-extrabold text-emerald-600">
                  {summary.passRate}%
                </div>
                <p className="mt-1 text-xs text-zinc-500">
                  Konsistensi kelulusan seluruh percobaan
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span>Skor / Akurasi Terbaik</span>
                  <Award className="h-4 w-4 text-amber-500" />
                </div>
                <div className="mt-2 text-3xl font-extrabold">
                  {summary.bestFullSkd > 0
                    ? `${summary.bestFullSkd}`
                    : `${summary.bestPct}%`}
                </div>
                <p className="mt-1 text-xs text-zinc-500">
                  {summary.bestFullSkd > 0
                    ? `Tertinggi SKD Penuh (maks 550) · Akurasi puncak ${summary.bestPct}%`
                    : "Persentase skor tertinggi dari sesi latihan"}
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span>Rekor Streak TIU</span>
                  <Flame className="h-4 w-4 text-purple-600" />
                </div>
                <div className="mt-2 text-3xl font-extrabold text-purple-600">
                  {tiuBestStreak}
                </div>
                <p className="mt-1 text-xs text-zinc-500">
                  Jawaban benar beruntun di TIU Unlimited
                </p>
              </div>
            </section>

            {/* Charts Row */}
            <section className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
              <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="text-base font-bold">
                  Tren Persentase Skor Antar Percobaan
                </h2>
                <p className="mb-4 text-xs text-zinc-500">
                  Menunjukkan perkembangan capaian dari percobaan #1 hingga
                  terbaru (%).
                </p>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={summary.trendData}>
                      <defs>
                        <linearGradient
                          id="scoreFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#10b981"
                            stopOpacity={0.35}
                          />
                          <stop
                            offset="95%"
                            stopColor="#10b981"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="label" fontSize={12} />
                      <YAxis domain={[0, 100]} fontSize={12} unit="%" />
                      <Tooltip
                        formatter={(value) => [`${value}%`, "Capaian Skor"]}
                      />
                      <Area
                        type="monotone"
                        dataKey="persentase"
                        stroke="#059669"
                        strokeWidth={2.5}
                        fill="url(#scoreFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="text-base font-bold">
                  Rata-Rata Penguasaan Per Subtes
                </h2>
                <p className="mb-4 text-xs text-zinc-500">
                  Akumulasi capaian TWK, TIU, dan TKP dari seluruh sesimu.
                </p>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={summary.subtestBarData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="subtest" fontSize={12} />
                      <YAxis domain={[0, 100]} fontSize={12} unit="%" />
                      <Tooltip
                        formatter={(value) => [`${value}%`, "Penguasaan"]}
                      />
                      <Bar
                        dataKey="penguasaan"
                        fill="#10b981"
                        radius={[8, 8, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            {/* Weakest vs Strongest Topics */}
            <section className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="text-base font-bold text-rose-700 dark:text-rose-400">
                  5 Topik Prioritas Belajar (Terlemah)
                </h2>
                <p className="mb-4 text-xs text-zinc-500">
                  Fokuskan latihan di topik-topik berikut untuk mendongkrak skor
                  tercepat.
                </p>
                <div className="space-y-3">
                  {summary.weakestTopics.map((t) => (
                    <div key={`${t.subtest}-${t.topic}`} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold">
                          <span className="mr-1.5 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-bold dark:bg-zinc-800">
                            {t.subtest}
                          </span>
                          {t.topic}
                        </span>
                        <span className="font-mono font-bold text-rose-600">
                          {t.pct}%
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-rose-500"
                          style={{ width: `${t.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                  5 Topik Terkuat Kamu
                </h2>
                <p className="mb-4 text-xs text-zinc-500">
                  Pertahankan konsistensi dan kecepatan di topik unggulan ini.
                </p>
                <div className="space-y-3">
                  {summary.strongestTopics.map((t) => (
                    <div key={`${t.subtest}-${t.topic}`} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold">
                          <span className="mr-1.5 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-bold dark:bg-zinc-800">
                            {t.subtest}
                          </span>
                          {t.topic}
                        </span>
                        <span className="font-mono font-bold text-emerald-600">
                          {t.pct}%
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${t.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Full Attempt History */}
            <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <h2 className="mb-4 text-base font-bold">
                Semua Riwayat Percobaan ({completedAttempts.length})
              </h2>
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {completedAttempts.map((item) => (
                  <div
                    key={item.attemptId}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-semibold">
                        <span>{item.packageTitle}</span>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold",
                            item.report.isPassed
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                              : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                          )}
                        >
                          {item.report.isPassed ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" /> Lulus PG
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3 w-3" /> Belum Lulus
                            </>
                          )}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500">
                        TWK {item.report.scoreTwk} · TIU {item.report.scoreTiu}{" "}
                        · TKP {item.report.scoreTkp} ·{" "}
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
                        Buka Rapor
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

"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Clock,
  Crown,
  Loader2,
  LogIn,
  Trophy,
  XCircle,
} from "lucide-react";
import type { LeaderboardEntry } from "@/app/api/leaderboard/route";
import { EXAM_TRACK_RULES, type ExamTrack } from "@/config/exam-rules";
import { formatDurationReadable } from "@/features/cat-engine/format";
import { useCatExamStore, useIsHydrated } from "@/features/cat-engine/store";
import { cn } from "@/lib/utils";
import type { ExamPackageSummary } from "@/types/exam";

interface LeaderboardClientProps {
  packages: ExamPackageSummary[];
}

export function LeaderboardClient({ packages }: LeaderboardClientProps) {
  const hydrated = useIsHydrated();
  const completedAttempts = useCatExamStore((s) => s.completedAttempts);

  const [selectedSlug, setSelectedSlug] = useState<string>(
    packages[0]?.slug ?? "skd-paket-1"
  );
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<"supabase" | "local_only">("local_only");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/leaderboard?package=${encodeURIComponent(selectedSlug)}`
        );
        const data = (await res.json()) as {
          source: "supabase" | "local_only";
          entries: LeaderboardEntry[];
        };
        if (!cancelled) {
          setSource(data.source);
          setEntries(data.entries ?? []);
        }
      } catch {
        if (!cancelled) {
          setSource("local_only");
          setEntries([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [selectedSlug]);

  const personalBest = useMemo(() => {
    if (!hydrated) return null;
    const same = completedAttempts.filter((a) => a.packageSlug === selectedSlug);
    if (same.length === 0) return null;
    return [...same].sort((a, b) => {
      if (a.report.isPassed !== b.report.isPassed) {
        return a.report.isPassed ? -1 : 1;
      }
      if (a.report.totalScore !== b.report.totalScore) {
        return b.report.totalScore - a.report.totalScore;
      }
      return a.durationSeconds - b.durationSeconds;
    })[0];
  }, [completedAttempts, hydrated, selectedSlug]);

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
              <Trophy className="h-3.5 w-3.5" />
              Peringkat Nasional Per Paket
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Leaderboard Pejuang ASN
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Peringkat diurutkan berdasarkan status Lulus Passing Grade, total
              skor tertinggi, lalu durasi tercepat.
            </p>
          </div>

          <Link
            href="/auth"
            className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
          >
            <LogIn className="h-3.5 w-3.5" />
            Masuk untuk Catat Peringkat
          </Link>
        </section>

        {/* Package Selector */}
        <div className="flex flex-wrap gap-2">
          {packages.map((pkg) => (
            <button
              key={pkg.slug}
              type="button"
              onClick={() => setSelectedSlug(pkg.slug)}
              className={cn(
                "rounded-xl px-3.5 py-2 text-xs font-semibold transition",
                selectedSlug === pkg.slug
                  ? "bg-emerald-600 text-white shadow-2xs"
                  : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              )}
            >
              {pkg.title.replace("Tryout SKD CPNS ", "").replace(" (Standar BKN Penuh)", "")}
            </button>
          ))}
        </div>

        {/* Personal Best Card */}
        {personalBest && (
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-900 dark:bg-emerald-950/40">
            <div className="flex items-center gap-3">
              <Award className="h-8 w-8 text-emerald-600" />
              <div>
                <div className="text-xs font-bold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
                  Skor Terbaikmu (Lokal) di Paket Ini
                </div>
                <div className="mt-0.5 text-sm font-semibold">
                  Total{" "}
                  <span className="font-mono text-base font-extrabold">
                    {personalBest.report.totalScore}/{personalBest.report.maxTotal}
                  </span>{" "}
                  · TWK {personalBest.report.scoreTwk} · TIU{" "}
                  {personalBest.report.scoreTiu} · TKP{" "}
                  {personalBest.report.scoreTkp}
                </div>
              </div>
            </div>

            <Link
              href={`/tryout/${selectedSlug}/result/${personalBest.attemptId}`}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Lihat Rapor
            </Link>
          </section>
        )}

        {/* Ranking Table */}
        <section className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          {loading ? (
            <div className="flex items-center justify-center p-14 text-sm text-zinc-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-emerald-600" />
              Memuat papan peringkat...
            </div>
          ) : entries.length === 0 ? (
            <div className="space-y-3 p-10 text-center">
              <Crown className="mx-auto h-10 w-10 text-amber-500" />
              <h2 className="text-lg font-bold">
                {source === "supabase"
                  ? "Belum Ada Peserta di Peringkat Paket Ini"
                  : "Leaderboard Cloud Siap Diaktifkan"}
              </h2>
              <p className="mx-auto max-w-md text-sm text-zinc-600 dark:text-zinc-400">
                {source === "supabase"
                  ? "Jadilah peserta pertama yang menyelesaikan paket ini dengan akun login untuk memuncaki Leaderboard Nasional!"
                  : "Saat ini aplikasi berjalan dalam Mode Lokal. Begitu Supabase dihubungkan, seluruh peserta yang login otomatis tercatat di peringkat nasional ini."}
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link
                  href={`/tryout/${selectedSlug}`}
                  className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  Kerjakan Paket Ini
                </Link>
                <Link
                  href="/auth"
                  className="rounded-xl border border-zinc-300 bg-white px-5 py-2.5 text-sm font-bold text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  Cek Status Akun
                </Link>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-bold tracking-wide text-zinc-500 uppercase dark:border-zinc-800 dark:bg-zinc-950">
                  <tr>
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">Peserta</th>
                    <th className="px-4 py-3">Jalur</th>
                    <th className="px-3 py-3 text-center">TWK</th>
                    <th className="px-3 py-3 text-center">TIU</th>
                    <th className="px-3 py-3 text-center">TKP</th>
                    <th className="px-4 py-3 text-center">Total</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Durasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {entries.map((entry) => {
                    const trackLabel =
                      EXAM_TRACK_RULES[entry.track as ExamTrack]?.label ??
                      entry.track;
                    return (
                      <tr
                        key={`${entry.rank}-${entry.display_name}-${entry.created_at}`}
                        className="hover:bg-zinc-50/70 dark:hover:bg-zinc-950/50"
                      >
                        <td className="px-4 py-3.5 font-mono font-extrabold">
                          {entry.rank <= 3 ? (
                            <span
                              className={cn(
                                "inline-flex h-7 w-7 items-center justify-center rounded-full text-xs",
                                entry.rank === 1
                                  ? "bg-amber-400 text-amber-950"
                                  : entry.rank === 2
                                    ? "bg-zinc-300 text-zinc-900"
                                    : "bg-orange-300 text-orange-950"
                              )}
                            >
                              {entry.rank}
                            </span>
                          ) : (
                            entry.rank
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-semibold">
                          {entry.display_name}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-zinc-500">
                          {trackLabel}
                        </td>
                        <td className="px-3 py-3.5 text-center font-mono">
                          {entry.score_twk}
                        </td>
                        <td className="px-3 py-3.5 text-center font-mono">
                          {entry.score_tiu}
                        </td>
                        <td className="px-3 py-3.5 text-center font-mono">
                          {entry.score_tkp}
                        </td>
                        <td className="px-4 py-3.5 text-center font-mono text-base font-extrabold">
                          {entry.total_score}
                        </td>
                        <td className="px-4 py-3.5">
                          {entry.is_passed ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Lulus
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                              <XCircle className="h-3.5 w-3.5" /> Belum
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-zinc-500">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {formatDurationReadable(entry.duration_seconds)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

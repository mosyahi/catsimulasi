"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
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
    <main className="px-4 py-6 text-slate-900 sm:py-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#13315C]">
              Peringkat Peserta
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Diurutkan berdasarkan kelulusan Passing Grade, skor total, lalu
              durasi tercepat.
            </p>
          </div>
          <Link
            href="/auth"
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Masuk Akun
          </Link>
        </div>

        {/* Pilih Paket */}
        <div className="flex flex-wrap gap-1.5">
          {packages.map((pkg) => (
            <button
              key={pkg.slug}
              type="button"
              onClick={() => setSelectedSlug(pkg.slug)}
              className={cn(
                "rounded-md border px-3 py-1.5 text-xs font-medium",
                selectedSlug === pkg.slug
                  ? "border-[#13315C] bg-[#13315C] text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              )}
            >
              {pkg.title
                .replace("Tryout SKD CPNS ", "")
                .replace(" (Standar BKN Penuh)", "")}
            </button>
          ))}
        </div>

        {personalBest && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1B9A8B]/30 bg-[#1B9A8B]/8 p-4 text-sm">
            <div>
              <span className="font-semibold text-slate-900">
                Skor terbaikmu (lokal):{" "}
              </span>
              <span className="font-mono font-bold">
                {personalBest.report.totalScore}/{personalBest.report.maxTotal}
              </span>
              <span className="ml-2 text-xs text-slate-600">
                (TWK {personalBest.report.scoreTwk} · TIU{" "}
                {personalBest.report.scoreTiu} · TKP{" "}
                {personalBest.report.scoreTkp})
              </span>
            </div>
            <Link
              href={`/tryout/${selectedSlug}/result/${personalBest.attemptId}`}
              className="text-xs font-semibold text-[#13315C] hover:text-[#1B9A8B] hover:underline"
            >
              Buka Rapor
            </Link>
          </div>
        )}

        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          {loading ? (
            <div className="flex items-center justify-center p-10 text-sm text-slate-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Memuat peringkat...
            </div>
          ) : entries.length === 0 ? (
            <div className="space-y-3 p-8 text-center">
              <h2 className="text-base font-bold text-slate-900">
                {source === "supabase"
                  ? "Belum Ada Data Peringkat"
                  : "Peringkat Cloud Belum Aktif"}
              </h2>
              <p className="mx-auto max-w-md text-sm text-slate-600">
                {source === "supabase"
                  ? "Kerjakan paket ini sambil login agar skormu masuk peringkat."
                  : "Saat ini berjalan dalam Mode Lokal. Begitu Supabase terhubung, skor peserta yang login otomatis tampil di tabel ini."}
              </p>
              <Link
                href={`/tryout/${selectedSlug}`}
                className="inline-block rounded-lg bg-[#13315C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0D2445]"
              >
                Kerjakan Paket Ini
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-2.5">#</th>
                    <th className="px-4 py-2.5">Nama</th>
                    <th className="px-4 py-2.5">Jalur</th>
                    <th className="px-3 py-2.5 text-center">TWK</th>
                    <th className="px-3 py-2.5 text-center">TIU</th>
                    <th className="px-3 py-2.5 text-center">TKP</th>
                    <th className="px-4 py-2.5 text-center">Total</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Durasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {entries.map((entry) => {
                    const trackLabel =
                      EXAM_TRACK_RULES[entry.track as ExamTrack]?.label ??
                      entry.track;
                    return (
                      <tr
                        key={`${entry.rank}-${entry.display_name}-${entry.created_at}`}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-4 py-2.5 font-mono font-bold">
                          {entry.rank}
                        </td>
                        <td className="px-4 py-2.5 font-medium">
                          {entry.display_name}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-slate-600">
                          {trackLabel}
                        </td>
                        <td className="px-3 py-2.5 text-center font-mono">
                          {entry.score_twk}
                        </td>
                        <td className="px-3 py-2.5 text-center font-mono">
                          {entry.score_tiu}
                        </td>
                        <td className="px-3 py-2.5 text-center font-mono">
                          {entry.score_tkp}
                        </td>
                        <td className="px-4 py-2.5 text-center font-mono font-bold">
                          {entry.total_score}
                        </td>
                        <td className="px-4 py-2.5 text-xs font-semibold">
                          <span
                            className={
                              entry.is_passed
                                ? "text-emerald-700"
                                : "text-red-600"
                            }
                          >
                            {entry.is_passed ? "Lulus" : "Belum"}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-xs text-slate-500">
                          {formatDurationReadable(entry.duration_seconds)}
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

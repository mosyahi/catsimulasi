"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, ShieldCheck } from "lucide-react";
import {
  EXAM_TRACK_RULES,
  SKD_STANDARD,
  type ExamTrack,
} from "@/config/exam-rules";
import { cn } from "@/lib/utils";

const TRACKS: ExamTrack[] = [
  "umum",
  "cumlaude",
  "diaspora",
  "disabilitas",
  "papua",
  "kalimantan",
];

export function PassingGradeExplorer() {
  const [selectedTrack, setSelectedTrack] = useState<ExamTrack>("umum");
  const rule = EXAM_TRACK_RULES[selectedTrack];

  const subtests = [
    {
      code: "TWK" as const,
      name: SKD_STANDARD.subtests.TWK.name,
      questions: SKD_STANDARD.subtests.TWK.questionCount,
      maxScore: SKD_STANDARD.subtests.TWK.maxScore,
      minScore: rule.minTwk,
      color: "bg-[#13315C]",
      badge: "bg-[#13315C]/10 text-[#13315C]",
      scoring: "Benar +5 · Salah/Kosong 0",
    },
    {
      code: "TIU" as const,
      name: SKD_STANDARD.subtests.TIU.name,
      questions: SKD_STANDARD.subtests.TIU.questionCount,
      maxScore: SKD_STANDARD.subtests.TIU.maxScore,
      minScore: rule.minTiu,
      color: "bg-[#1B9A8B]",
      badge: "bg-[#1B9A8B]/12 text-[#136F63]",
      scoring: "Benar +5 · Salah/Kosong 0",
    },
    {
      code: "TKP" as const,
      name: SKD_STANDARD.subtests.TKP.name,
      questions: SKD_STANDARD.subtests.TKP.questionCount,
      maxScore: SKD_STANDARD.subtests.TKP.maxScore,
      minScore: rule.minTkp,
      color: "bg-[#F2921D]",
      badge: "bg-[#F2921D]/15 text-[#B85D00]",
      scoring: "Skala poin 1 sampai 5 · Kosong 0",
    },
  ];

  return (
    <section className="space-y-4">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1B9A8B]">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Simulasi Target Skor</span>
          </div>
          <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#13315C]">
            Cek Ambang Batas (Passing Grade) Sesuai Formasi
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Pilih jalur formasi Anda untuk melihat rincian target nilai minimal
            TWK, TIU, TKP, dan durasi resmi.
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        {/* Track Selector Pills */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-slate-100 bg-slate-50/80 p-3 sm:flex-wrap sm:px-5">
          {TRACKS.map((code) => {
            const item = EXAM_TRACK_RULES[code];
            const active = selectedTrack === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => setSelectedTrack(code)}
                className={cn(
                  "shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                  active
                    ? "bg-[#13315C] text-white shadow-xs"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Selected Track Overview + Animated Score Bars */}
        <div className="space-y-5 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-[#13315C]">
                  Jalur {rule.label}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#1B9A8B]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#136F63]">
                  <Clock className="h-3 w-3" />
                  {rule.durationMinutes} Menit
                </span>
                {rule.minTotal && rule.minTotal > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F2921D]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#B85D00]">
                    Kumulatif ≥ {rule.minTotal}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600">{rule.description}</p>
            </div>

            <Link
              href="/tryout/skd-paket-1"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#13315C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0D2445]"
            >
              <span>Uji di Jalur Ini</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* 3 Animated Subtest Progress Cards */}
          <div className="grid gap-4 md:grid-cols-3">
            {subtests.map((sub) => {
              const pct =
                sub.minScore > 0
                  ? Math.round((sub.minScore / sub.maxScore) * 100)
                  : 0;
              return (
                <div
                  key={sub.code}
                  className="rounded-xl border border-slate-200/80 bg-white p-4 transition-all hover:border-slate-300"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "rounded-md px-2 py-0.5 text-xs font-extrabold",
                        sub.badge
                      )}
                    >
                      {sub.code}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {sub.questions} soal · Maks {sub.maxScore}
                    </span>
                  </div>

                  <div className="mt-2 text-xs font-semibold text-slate-800">
                    {sub.name}
                  </div>

                  <div className="mt-3 flex items-baseline justify-between">
                    <span className="text-[11px] text-slate-500">
                      Ambang batas
                    </span>
                    <span className="font-mono text-lg font-extrabold text-[#13315C]">
                      {sub.minScore > 0 ? `≥ ${sub.minScore}` : "Kumulatif"}
                    </span>
                  </div>

                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-500 ease-out",
                        sub.color
                      )}
                      style={{
                        width: `${sub.minScore > 0 ? pct : 100}%`,
                        opacity: sub.minScore > 0 ? 1 : 0.25,
                      }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{sub.scoring}</span>
                    {sub.minScore > 0 && (
                      <span className="font-mono font-semibold text-slate-600">
                        {pct}%
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#1B9A8B]" />
              {SKD_STANDARD.regulationRef} · Skor Maksimal{" "}
              {SKD_STANDARD.maxScore} · Tanpa sistem minus.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

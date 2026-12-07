"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface MiniSampleQuestion {
  id: number;
  subtest: "TWK" | "TIU" | "TKP";
  topic: string;
  stem: string;
  options: Array<{ key: "A" | "B" | "C" | "D"; text: string }>;
  correctKey: "A" | "B" | "C" | "D";
  explanation: string;
}

const MINI_SAMPLES: MiniSampleQuestion[] = [
  {
    id: 1,
    subtest: "TIU",
    topic: "Deret Angka",
    stem: "Tentukan angka berikutnya dari pola deret berikut: 4, 7, 13, 25, 49, ...",
    options: [
      { key: "A", text: "87" },
      { key: "B", text: "97" },
      { key: "C", text: "95" },
      { key: "D", text: "101" },
    ],
    correctKey: "B",
    explanation:
      "Selisih tiap suku dikali 2 (+3, +6, +12, +24, +48), sehingga 49 + 48 = 97.",
  },
  {
    id: 2,
    subtest: "TWK",
    topic: "Pilar Negara",
    stem: "Kedudukan Pancasila sebagai sumber dari segala sumber hukum negara ditegaskan dalam...",
    options: [
      { key: "A", text: "Pasal 1 Ayat (3) UUD 1945" },
      { key: "B", text: "UU No. 12 Tahun 2011 Pasal 2" },
      { key: "C", text: "Tap MPR No. XVIII/MPR/1998" },
      { key: "D", text: "Pasal 27 Ayat (1) UUD 1945" },
    ],
    correctKey: "B",
    explanation:
      "Pasal 2 UU No. 12 Tahun 2011 secara eksplisit menyatakan Pancasila sebagai sumber segala sumber hukum negara.",
  },
  {
    id: 3,
    subtest: "TKP",
    topic: "Pelayanan Publik",
    stem: "Saat antrean loket padat dan seorang warga lansia tampak bingung mengisi formulir digital, sikap terbaik Anda adalah...",
    options: [
      { key: "A", text: "Memintanya membaca papan petunjuk di dinding." },
      { key: "B", text: "Menyuruhnya menunggu sampai antrean selesai." },
      {
        key: "C",
        text: "Membantu memandu pengisian dengan ramah tanpa menghambat alur layanan.",
      },
      { key: "D", text: "Meminta pengunjung lain di belakangnya membantu." },
    ],
    correctKey: "C",
    explanation:
      "Opsi C mendapat poin tertinggi (+5) karena menunjukkan responsivitas, empati, dan efektivitas pelayanan publik.",
  },
];

export function HeroCatPreview() {
  const [sampleIndex, setSampleIndex] = useState(0);
  const [selectedKey, setSelectedKey] = useState<"A" | "B" | "C" | "D" | null>(
    null
  );
  const [secondsLeft, setSecondsLeft] = useState(5995); // 99:55

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 5400 ? prev - 1 : 5995));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const current = MINI_SAMPLES[sampleIndex] ?? MINI_SAMPLES[0];
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const isCorrect = selectedKey === current.correctKey;

  function handleNextSample() {
    setSampleIndex((i) => (i + 1) % MINI_SAMPLES.length);
    setSelectedKey(null);
  }

  return (
    <div className="animate-fade-up-delay-1 relative mx-auto w-full max-w-md lg:max-w-none">
      {/* Kartu Simulasi Interaktif */}
      <div className="overflow-hidden rounded-2xl border border-white/15 bg-white text-slate-900 shadow-2xl shadow-slate-950/35">
        {/* Header Bar CAT */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#1B9A8B]" />
            <span className="text-xs font-bold text-[#13315C]">
              Coba Interaktif CAT
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-xs font-bold text-[#13315C]">
            <Clock className="h-3.5 w-3.5 text-[#F2921D]" />
            <span>
              {mins}:{secs}
            </span>
          </div>
        </div>

        {/* Switcher Mini Subtes */}
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2 text-[11px]">
          <div className="flex gap-1">
            {MINI_SAMPLES.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSampleIndex(idx);
                  setSelectedKey(null);
                }}
                className={cn(
                  "rounded-md px-2 py-0.5 font-bold transition-colors",
                  sampleIndex === idx
                    ? "bg-[#13315C] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                )}
              >
                {item.subtest}
              </button>
            ))}
          </div>
          <span className="font-medium text-slate-500">{current.topic}</span>
        </div>

        {/* Soal & Opsi */}
        <div className="space-y-3 p-4">
          <p className="text-[13px] font-medium leading-relaxed text-slate-800 sm:text-sm">
            {current.stem}
          </p>

          <div className="space-y-1.5">
            {current.options.map((opt) => {
              const chosen = selectedKey === opt.key;
              const right = opt.key === current.correctKey;

              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setSelectedKey(opt.key)}
                  className={cn(
                    "flex w-full items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition-all sm:text-[13px]",
                    selectedKey
                      ? right
                        ? "border-[#1B9A8B] bg-[#1B9A8B]/10 font-semibold text-slate-900"
                        : chosen
                          ? "border-rose-300 bg-rose-50 text-slate-900"
                          : "border-slate-100 bg-slate-50/50 text-slate-400"
                      : "border-slate-200 bg-white text-slate-700 hover:border-[#13315C]/40 hover:bg-slate-50"
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded text-[11px] font-bold transition-colors",
                      selectedKey && right
                        ? "bg-[#1B9A8B] text-white"
                        : selectedKey && chosen
                          ? "bg-rose-500 text-white"
                          : "border border-slate-300 bg-slate-50 text-slate-700"
                    )}
                  >
                    {opt.key}
                  </span>
                  <span className="leading-snug">{opt.text}</span>
                </button>
              );
            })}
          </div>

          {/* Feedback Instan */}
          {selectedKey ? (
            <div
              className={cn(
                "animate-fade-up rounded-lg border p-3 text-xs leading-relaxed",
                isCorrect
                  ? "border-[#1B9A8B]/30 bg-[#1B9A8B]/8 text-slate-800"
                  : "border-amber-200 bg-amber-50/80 text-slate-800"
              )}
            >
              <div className="mb-1 flex items-center justify-between font-bold">
                <span
                  className={cn(
                    "inline-flex items-center gap-1",
                    isCorrect ? "text-[#136F63]" : "text-rose-700"
                  )}
                >
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Benar (+5 Poin)
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3.5 w-3.5" />
                      Belum Tepat (Kunci: {current.correctKey})
                    </>
                  )}
                </span>
                <button
                  type="button"
                  onClick={handleNextSample}
                  className="inline-flex items-center gap-1 text-[#13315C] hover:text-[#1B9A8B]"
                >
                  <RefreshCw className="h-3 w-3" />
                  Soal lain
                </button>
              </div>
              <p className="text-[11px] text-slate-600">{current.explanation}</p>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#1B9A8B]" />
                Klik salah satu opsi di atas untuk tes instan
              </span>
              <Link
                href="/tryout/skd-mini-15"
                className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[#13315C] hover:text-[#1B9A8B]"
              >
                <span>Tes 15 soal</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

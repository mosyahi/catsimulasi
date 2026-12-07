import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  Repeat,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { EXAM_TRACK_RULES, SKD_STANDARD } from "@/config/exam-rules";
import { RecentHistorySection } from "@/features/cat-engine/components/RecentHistorySection";
import { listPublishedPackages } from "@/lib/exam-repository";

export default async function Home() {
  const packages = await listPublishedPackages();
  const umum = EXAM_TRACK_RULES.umum;

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      {/* Header */}
      <header className="border-b border-zinc-200 bg-white/80 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-sm font-extrabold text-white">
              CAT
            </div>
            <div>
              <div className="text-base font-bold leading-none">
                CATSimulasi
              </div>
              <div className="text-[11px] text-zinc-500">
                Simulasi SKD CPNS Indonesia
              </div>
            </div>
          </div>

          <Link
            href="/tryout/skd-paket-1"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 sm:text-sm"
          >
            Mulai Tryout
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-12">
        {/* Hero */}
        <section className="mx-auto max-w-3xl space-y-5 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            Gratis · Tanpa Wajib Login · Standar BKN Terbaru
          </span>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Simulasi CAT CPNS Lengkap, Cepat &amp; Bisa Diulang Terus
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            Latih kecepatan dan ketepatan mengerjakan{" "}
            <strong>110 soal SKD (TWK, TIU, TKP)</strong> dalam 100 menit
            dengan antarmuka mirip CAT BKN asli, acak soal &amp; opsi otomatis,
            serta pembahasan detail di akhir ujian.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/tryout/skd-paket-1"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-700"
            >
              Mulai Tryout Penuh (110 Soal)
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/tryout/skd-mini-15"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-6 py-3 text-sm font-bold text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              Coba Pemanasan Cepat (15 Soal)
            </Link>
          </div>
        </section>

        {/* Active Session & Local History */}
        <RecentHistorySection />

        {/* Package List */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold">Pilih Paket Simulasi CAT</h2>
              <p className="text-sm text-zinc-500">
                Setiap percobaan bisa diacak urutan soal &amp; opsinya untuk
                latihan berulang.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs transition hover:border-emerald-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-800"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      {pkg.examType} · {pkg.yearStandard}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500">
                      <Clock className="h-3.5 w-3.5" />
                      {pkg.durationMinutes} Menit
                    </span>
                  </div>

                  <h3 className="text-lg font-bold">{pkg.title}</h3>
                  <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {pkg.description}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold">
                    <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                      TWK: {pkg.countsBySubtest.TWK}
                    </span>
                    <span className="rounded-lg bg-purple-50 px-2.5 py-1 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300">
                      TIU: {pkg.countsBySubtest.TIU}
                    </span>
                    <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                      TKP: {pkg.countsBySubtest.TKP}
                    </span>
                  </div>
                </div>

                <div className="mt-6 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                  <Link
                    href={`/tryout/${pkg.slug}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                  >
                    Buka Briefing &amp; Mulai
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SKD Format & Highlights */}
        <section className="grid gap-4 sm:grid-cols-3">
          {(["TWK", "TIU", "TKP"] as const).map((code) => {
            const sub = SKD_STANDARD.subtests[code];
            const minScore =
              code === "TWK"
                ? umum.minTwk
                : code === "TIU"
                  ? umum.minTiu
                  : umum.minTkp;

            return (
              <div
                key={code}
                className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="text-xs font-bold tracking-wider text-zinc-500 uppercase">
                  {sub.code}
                </div>
                <div className="mt-1 text-sm font-semibold">{sub.name}</div>
                <div className="mt-4 flex items-baseline justify-between text-sm">
                  <span className="text-zinc-500">
                    {sub.questionCount} soal (maks {sub.maxScore})
                  </span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    PG ≥ {minScore}
                  </span>
                </div>
              </div>
            );
          })}
        </section>

        {/* Feature Highlights */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <Repeat className="h-5 w-5 text-emerald-600" />
            <h3 className="mt-3 text-sm font-bold">Bisa Diulang Tanpa Bosan</h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500">
              Urutan soal dan posisi opsi A–E diacak tiap percobaan, lengkap
              dengan perbandingan kenaikan skor dari sesi sebelumnya.
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <h3 className="mt-3 text-sm font-bold">
              Tahan Refresh &amp; Anti-Curang
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500">
              Progres ujian tersimpan otomatis di perangkat, sementara kunci
              jawaban &amp; bobot TKP dinilai langsung di sisi server.
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <FileCheck2 className="h-5 w-5 text-emerald-600" />
            <h3 className="mt-3 text-sm font-bold">
              Analisis Topik &amp; Pembahasan
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500">
              Langsung tahu sub-materi mana yang masih lemah beserta pembahasan
              detail dan rujukan resmi tiap nomor soal.
            </p>
          </div>
        </section>

        {/* Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-6 text-xs text-zinc-500 dark:border-zinc-800">
          <div className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>{SKD_STANDARD.regulationRef}</span>
          </div>
          <span>CATSimulasi · Dibangun untuk Pejuang ASN Indonesia</span>
        </footer>
      </div>
    </main>
  );
}

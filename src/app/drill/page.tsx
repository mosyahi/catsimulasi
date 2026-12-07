import Link from "next/link";
import {
  ArrowRight,
  ClipboardCheck,
  Clock,
  Infinity as InfinityIcon,
  Target,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { listPublishedPackages } from "@/lib/exam-repository";

export default async function DrillHubPage() {
  const packages = await listPublishedPackages();
  const subtestDrills = packages.filter((p) => p.examType !== "SKD");

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <Navbar />

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10">
        <section className="space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700 dark:bg-purple-950/60 dark:text-purple-300">
            <Target className="h-3.5 w-3.5" />
            Mode Latihan Berulang
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Hub Latihan Subtes &amp; TIU Tanpa Batas
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Punya waktu luang 10–30 menit? Pilih latihan fokus per subtes, asah
            kecepatan berhitung dengan Generator TIU Tanpa Batas, atau tuntaskan
            soal salah di Mode Remedial.
          </p>
        </section>

        {/* Spotlight Cards: TIU Unlimited + Remedial */}
        <section className="grid gap-5 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-3xl border border-purple-200 bg-gradient-to-br from-purple-50 to-white p-6 shadow-xs dark:border-purple-900 dark:from-purple-950/40 dark:to-zinc-900">
            <div className="space-y-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-600 text-white">
                <InfinityIcon className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-extrabold">
                Generator TIU Numerik Tanpa Batas
              </h2>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Soal deret bertingkat, deret larik, persen &amp; pecahan,
                aljabar cepat, hingga perbandingan berbalik nilai di-generate
                otomatis dengan angka baru terus-menerus. Tersedia mode{" "}
                <strong>Santai</strong> &amp; <strong>Sprint 10 Soal</strong>!
              </p>
            </div>
            <div className="mt-6">
              <Link
                href="/drill/tiu-unlimited"
                className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-purple-700"
              >
                Mulai Generator TIU
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-6 shadow-xs dark:border-amber-900 dark:from-amber-950/40 dark:to-zinc-900">
            <div className="space-y-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500 text-white">
                <ClipboardCheck className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-extrabold">
                Mode Remedial (Ulang Soal Salah)
              </h2>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Sistem otomatis mengumpulkan soal TWK/TIU yang salah dan TKP
                dengan poin di bawah 4 dari seluruh riwayat tryoutmu. Kerjakan
                ulang sampai semua berstatus <strong>Tuntas</strong>!
              </p>
            </div>
            <div className="mt-6">
              <Link
                href="/remedial"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-amber-600"
              >
                Buka Antrean Remedial
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Subtest Micro-Sessions */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold">
              Latihan Fokus Per Subtes (Micro-Session)
            </h2>
            <p className="text-sm text-zinc-500">
              Menggunakan ruang ujian CAT ber-timer dengan pengacakan soal &amp;
              opsi tiap sesi.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {subtestDrills.map((pkg) => (
              <div
                key={pkg.id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs transition hover:border-emerald-300 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="rounded-lg bg-zinc-100 px-2.5 py-1 font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {pkg.totalQuestions} Soal
                    </span>
                    <span className="inline-flex items-center gap-1 text-zinc-500">
                      <Clock className="h-3.5 w-3.5" />
                      {pkg.durationMinutes} Menit
                    </span>
                  </div>
                  <h3 className="text-base font-bold">{pkg.title}</h3>
                  <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {pkg.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                  <Link
                    href={`/tryout/${pkg.slug}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    Mulai Latihan Subtes
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

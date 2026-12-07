import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { EXAM_TRACK_RULES, SKD_STANDARD } from "@/config/exam-rules";
import { RecentHistorySection } from "@/features/cat-engine/components/RecentHistorySection";
import { listPublishedPackages } from "@/lib/exam-repository";

export default async function Home() {
  const packages = await listPublishedPackages();
  const skdPackages = packages.filter((p) => p.examType === "SKD");
  const drillPackages = packages.filter((p) => p.examType !== "SKD");
  const umum = EXAM_TRACK_RULES.umum;

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900">
      <Navbar />

      <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
        {/* Intro ringkas, langsung ke aksi */}
        <section className="rounded-lg border border-slate-200 bg-white p-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Simulasi CAT CPNS (SKD)
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Latihan ujian CAT standar BKN: 110 soal (30 TWK, 35 TIU, 45 TKP)
            dalam 100 menit. Bisa langsung dikerjakan tanpa login, diulang
            dengan soal teracak, lengkap dengan pembahasan.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link
              href="/tryout/skd-paket-1"
              className="rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Mulai Tryout 110 Soal
            </Link>
            <Link
              href="/tryout/skd-mini-15"
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Pemanasan 15 Soal
            </Link>
            <Link
              href="/drill/tiu-unlimited"
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Latihan TIU Tanpa Batas
            </Link>
          </div>
        </section>

        {/* Sesi aktif & riwayat terakhir */}
        <RecentHistorySection />

        {/* Daftar Paket Tryout SKD */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            Paket Tryout SKD
          </h2>
          <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
            {skdPackages.map((pkg) => (
              <div
                key={pkg.id}
                className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <div className="space-y-1">
                  <div className="font-semibold text-slate-900">
                    {pkg.title}
                  </div>
                  <p className="text-sm text-slate-600">{pkg.description}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs text-slate-500">
                    <span>{pkg.totalQuestions} soal</span>
                    <span>{pkg.durationMinutes} menit</span>
                    <span>
                      TWK {pkg.countsBySubtest.TWK} · TIU{" "}
                      {pkg.countsBySubtest.TIU} · TKP {pkg.countsBySubtest.TKP}
                    </span>
                  </div>
                </div>

                <Link
                  href={`/tryout/${pkg.slug}`}
                  className="shrink-0 rounded-md bg-slate-900 px-4 py-2 text-center text-sm font-medium text-white hover:bg-slate-800"
                >
                  Pilih Paket
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Latihan Tambahan */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Menu Latihan Cepat
            </h2>
            <Link
              href="/drill"
              className="text-sm font-medium text-blue-700 hover:underline"
            >
              Lihat semua
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <Link
              href="/drill/tiu-unlimited"
              className="rounded-lg border border-slate-200 bg-white p-4 hover:border-blue-400"
            >
              <div className="font-semibold text-slate-900">
                TIU Numerik Tanpa Batas
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Soal deret, persen, aljabar, dan cerita dengan angka baru setiap
                kali dikerjakan.
              </p>
            </Link>

            <Link
              href="/remedial"
              className="rounded-lg border border-slate-200 bg-white p-4 hover:border-blue-400"
            >
              <div className="font-semibold text-slate-900">
                Mode Remedial Soal Salah
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Ulang khusus soal yang sebelumnya dijawab salah atau skornya
                belum maksimal.
              </p>
            </Link>

            <Link
              href="/drill"
              className="rounded-lg border border-slate-200 bg-white p-4 hover:border-blue-400"
            >
              <div className="font-semibold text-slate-900">
                Latihan Per Subtes ({drillPackages.length} Paket)
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Fokus TWK (25 mnt), TIU (30 mnt), atau TKP (35 mnt) sesuai
                kebutuhan.
              </p>
            </Link>
          </div>
        </section>

        {/* Tabel Ringkas Ambang Batas SKD */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            Ringkasan Format &amp; Ambang Batas (Formasi Umum)
          </h2>
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-2.5">Subtes</th>
                  <th className="px-4 py-2.5">Jumlah Soal</th>
                  <th className="px-4 py-2.5">Nilai Maks</th>
                  <th className="px-4 py-2.5">Ambang Batas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {(["TWK", "TIU", "TKP"] as const).map((code) => {
                  const sub = SKD_STANDARD.subtests[code];
                  const minScore =
                    code === "TWK"
                      ? umum.minTwk
                      : code === "TIU"
                        ? umum.minTiu
                        : umum.minTkp;

                  return (
                    <tr key={code}>
                      <td className="px-4 py-2.5 font-medium text-slate-900">
                        {sub.code} — {sub.name}
                      </td>
                      <td className="px-4 py-2.5 text-slate-600">
                        {sub.questionCount}
                      </td>
                      <td className="px-4 py-2.5 text-slate-600">
                        {sub.maxScore}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-slate-900">
                        ≥ {minScore}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500">
            {SKD_STANDARD.regulationRef}. Total {SKD_STANDARD.totalQuestions}{" "}
            soal, durasi {umum.durationMinutes} menit, skor maksimal{" "}
            {SKD_STANDARD.maxScore}, tidak ada pengurangan nilai untuk jawaban
            salah.
          </p>
        </section>

        <footer className="border-t border-slate-200 pt-5 text-xs text-slate-500">
          CATSimulasi · Latihan CAT CPNS Indonesia
        </footer>
      </div>
    </main>
  );
}

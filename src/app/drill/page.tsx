import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { listPublishedPackages } from "@/lib/exam-repository";

export default async function DrillHubPage() {
  const packages = await listPublishedPackages();
  const subtestDrills = packages.filter((p) => p.examType !== "SKD");

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900">
      <Navbar />

      <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Latihan Subtes &amp; TIU Tanpa Batas
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pilih latihan singkat sesuai bagian yang ingin diperkuat.
          </p>
        </div>

        {/* TIU Unlimited & Remedial */}
        <section className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Generator TIU Numerik Tanpa Batas
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Deret angka, persen, pecahan, aljabar, perbandingan, dan soal
                cerita dengan angka baru tiap soal. Tersedia mode Santai dan
                Sprint 10 Soal.
              </p>
            </div>
            <div className="mt-4">
              <Link
                href="/drill/tiu-unlimited"
                className="inline-block rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Buka Generator TIU
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Mode Remedial (Soal Salah)
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Mengumpulkan otomatis soal TWK/TIU yang salah dan TKP di bawah 4
                dari riwayat tryoutmu untuk diulang sampai tuntas.
              </p>
            </div>
            <div className="mt-4">
              <Link
                href="/remedial"
                className="inline-block rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Buka Remedial
              </Link>
            </div>
          </div>
        </section>

        {/* Latihan Fokus Subtes */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            Latihan Fokus Per Subtes
          </h2>
          <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
            {subtestDrills.map((pkg) => (
              <div
                key={pkg.id}
                className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <div className="space-y-1">
                  <div className="font-semibold text-slate-900">
                    {pkg.title}
                  </div>
                  <p className="text-sm text-slate-600">{pkg.description}</p>
                  <div className="text-xs text-slate-500">
                    {pkg.totalQuestions} soal · {pkg.durationMinutes} menit
                  </div>
                </div>
                <Link
                  href={`/tryout/${pkg.slug}`}
                  className="shrink-0 rounded-md bg-slate-900 px-4 py-2 text-center text-sm font-medium text-white hover:bg-slate-800"
                >
                  Mulai
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calculator, Clock, Layers, RotateCcw } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { listPublishedPackages } from "@/lib/exam-repository";

export const metadata: Metadata = {
  title: "Latihan Subtes SKD & TIU Tanpa Batas",
  description:
    "Pilih latihan fokus per subtes TWK, TIU, TKP, mode remedial soal salah, dan generator TIU numerik tanpa batas.",
};

export default async function DrillHubPage() {
  const packages = await listPublishedPackages();
  const subtestDrills = packages.filter((p) => p.examType !== "SKD");

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc] text-slate-900">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-6 sm:py-8">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#13315C]">
            Latihan Subtes &amp; TIU Tanpa Batas
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pilih latihan singkat sesuai bagian yang ingin diperkuat sebelum
            mengambil simulasi penuh.
          </p>
        </div>

        {/* TIU Unlimited & Remedial */}
        <section className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-xl border border-slate-200/90 border-t-3 border-t-[#1B9A8B] bg-white p-5 shadow-xs">
            <div>
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#1B9A8B]/10 text-[#1B9A8B]">
                <Calculator className="h-5 w-5" />
              </div>
              <h2 className="text-base font-bold text-slate-900">
                Generator TIU Numerik Tanpa Batas
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Deret angka, persen, pecahan, aljabar, perbandingan, dan soal
                cerita dengan angka baru tiap soal. Tersedia mode Santai dan
                Sprint 10 Soal.
              </p>
            </div>
            <div className="mt-5">
              <Link
                href="/drill/tiu-unlimited"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#13315C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0D2445] sm:w-auto"
              >
                <span>Buka Generator TIU</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200/90 border-t-3 border-t-[#F2921D] bg-white p-5 shadow-xs">
            <div>
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#F2921D]/15 text-[#C96E07]">
                <RotateCcw className="h-5 w-5" />
              </div>
              <h2 className="text-base font-bold text-slate-900">
                Mode Remedial (Soal Salah)
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Mengumpulkan otomatis soal TWK/TIU yang salah dan TKP di bawah 4
                dari riwayat tryoutmu untuk diulang sampai tuntas.
              </p>
            </div>
            <div className="mt-5">
              <Link
                href="/remedial"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#13315C] transition-colors hover:border-[#13315C]/30 hover:bg-slate-50 sm:w-auto"
              >
                <span>Buka Remedial</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Latihan Fokus Subtes */}
        <section className="space-y-3.5">
          <div className="flex items-center gap-2">
            <Layers className="h-4.5 w-4.5 text-[#13315C]" />
            <h2 className="text-lg font-bold tracking-tight text-[#13315C]">
              Latihan Fokus Per Subtes
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {subtestDrills.map((pkg) => (
              <div
                key={pkg.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-[#13315C]/35 hover:shadow-sm"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="rounded-md bg-[#13315C]/8 px-2 py-0.5 font-bold text-[#13315C]">
                      {pkg.examType}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {pkg.durationMinutes} mnt
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900">{pkg.title}</h3>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {pkg.description}
                  </p>
                  <div className="pt-1 text-xs font-medium text-slate-500">
                    {pkg.totalQuestions} soal teracak
                  </div>
                </div>
                <Link
                  href={`/tryout/${pkg.slug}`}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#13315C] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0D2445]"
                >
                  <span>Mulai Latihan</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

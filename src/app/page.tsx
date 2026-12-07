import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  RotateCcw,
  ShieldCheck,
  Timer,
} from "lucide-react";
import { Footer } from "@/components/Footer";
import { LiveStatsBar } from "@/components/LiveStatsBar";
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
    <div className="flex min-h-screen flex-col bg-[#f8fafc] text-slate-900">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-6 sm:py-8">
        {/* Hero Card Profesional — Identitas warna logo (#13315C, #1B9A8B, #F2921D) */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
          {/* Garis aksen tipis 3 warna dari logo */}
          <div className="flex h-1 w-full">
            <div className="w-3/5 bg-[#13315C]" />
            <div className="w-1/4 bg-[#1B9A8B]" />
            <div className="w-[15%] bg-[#F2921D]" />
          </div>

          <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-12 lg:items-center lg:gap-8">
            {/* Kiri: Pesan Utama & CTA */}
            <div className="space-y-4 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#13315C]/15 bg-[#13315C]/5 px-3 py-1 text-xs font-semibold text-[#13315C]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#1B9A8B]" />
                <span>Simulasi CAT CPNS · Standar SKD BKN</span>
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-[#13315C] sm:text-3xl lg:text-[34px] lg:leading-tight">
                Latihan CAT CPNS (SKD) yang Akurat, Ringan, dan Siap Diulang
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                Uji kesiapan menghadapi seleksi CPNS dengan format resmi{" "}
                <strong className="font-semibold text-slate-800">
                  110 soal dalam 100 menit
                </strong>{" "}
                (TWK, TIU, TKP). Langsung kerjakan tanpa wajib login, soal
                teracak tiap sesi, dan pembahasan keluar seketika.
              </p>

              <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap">
                <Link
                  href="/tryout/skd-paket-1"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#13315C] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0D2445]"
                >
                  <span>Mulai Tryout 110 Soal</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/tryout/skd-mini-15"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-[#13315C]/30 hover:bg-slate-50"
                >
                  <Timer className="h-4 w-4 text-[#1B9A8B]" />
                  <span>Pemanasan 15 Soal</span>
                </Link>
                <Link
                  href="/drill/tiu-unlimited"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-[#13315C]/30 hover:bg-slate-50"
                >
                  <Calculator className="h-4 w-4 text-[#F2921D]" />
                  <span>TIU Tanpa Batas</span>
                </Link>
              </div>
            </div>

            {/* Kanan: Panel Ringkas Keunggulan Ujian */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 sm:p-5 lg:col-span-5">
              <div className="mb-3 flex items-center justify-between border-b border-slate-200/70 pb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-[#13315C]">
                  Ringkasan Standar Ujian
                </span>
                <span className="rounded bg-[#1B9A8B]/12 px-2 py-0.5 text-[11px] font-semibold text-[#136F63]">
                  Gratis
                </span>
              </div>
              <ul className="space-y-3 text-xs sm:text-[13px]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B9A8B]" />
                  <div>
                    <span className="font-semibold text-slate-800">
                      Timer 100 Menit &amp; Auto-Save
                    </span>
                    <p className="text-slate-500">
                      Jawaban aman saat halaman di-refresh, navigasi nomor
                      seperti CAT BKN.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B9A8B]" />
                  <div>
                    <span className="font-semibold text-slate-800">
                      Penilaian Passing Grade Resmi
                    </span>
                    <p className="text-slate-500">
                      TWK ≥ {umum.minTwk} · TIU ≥ {umum.minTiu} · TKP ≥{" "}
                      {umum.minTkp} (Umum, Cumlaude, Afirmasi).
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B9A8B]" />
                  <div>
                    <span className="font-semibold text-slate-800">
                      Pembahasan &amp; Mode Remedial
                    </span>
                    <p className="text-slate-500">
                      Ulangi khusus soal salah dan bagikan kartu skor ke WA/X.
                    </p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Statistik Live Real-Time */}
        <LiveStatsBar />

        {/* Sesi aktif & riwayat terakhir */}
        <RecentHistorySection />

        {/* Daftar Paket Tryout SKD */}
        <section className="space-y-3.5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-[#13315C]">
                Paket Tryout SKD
              </h2>
              <p className="text-xs text-slate-500 sm:text-sm">
                Pilih simulasi lengkap 110 soal atau pemanasan singkat sebelum
                ujian penuh.
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {skdPackages.map((pkg) => {
              const isFull = pkg.totalQuestions >= 100;
              return (
                <div
                  key={pkg.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-[#13315C]/35 hover:shadow-sm"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={
                          isFull
                            ? "inline-flex items-center gap-1 rounded-md bg-[#13315C]/8 px-2.5 py-1 text-[11px] font-bold text-[#13315C]"
                            : "inline-flex items-center gap-1 rounded-md bg-[#1B9A8B]/10 px-2.5 py-1 text-[11px] font-bold text-[#136F63]"
                        }
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>
                          {isFull ? "Simulasi Penuh BKN" : "Pemanasan Cepat"}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {pkg.durationMinutes} menit
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        {pkg.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                        {pkg.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-semibold">
                      <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-700">
                        {pkg.totalQuestions} Soal
                      </span>
                      <span className="rounded-md bg-[#13315C]/6 px-2 py-1 text-[#13315C]">
                        TWK {pkg.countsBySubtest.TWK}
                      </span>
                      <span className="rounded-md bg-[#1B9A8B]/10 px-2 py-1 text-[#136F63]">
                        TIU {pkg.countsBySubtest.TIU}
                      </span>
                      <span className="rounded-md bg-[#F2921D]/12 px-2 py-1 text-[#B85D00]">
                        TKP {pkg.countsBySubtest.TKP}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <Link
                      href={`/tryout/${pkg.slug}`}
                      className={
                        isFull
                          ? "inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#13315C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0D2445]"
                          : "inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#13315C]/25 bg-white px-4 py-2.5 text-sm font-semibold text-[#13315C] transition-colors hover:bg-[#13315C]/5"
                      }
                    >
                      <span>Pilih Paket Ini</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Menu Latihan Cepat */}
        <section className="space-y-3.5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-[#13315C]">
                Menu Latihan Cepat
              </h2>
              <p className="text-xs text-slate-500 sm:text-sm">
                Asah subtes tertentu atau kejar ketertinggalan dari soal salah.
              </p>
            </div>
            <Link
              href="/drill"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#13315C] hover:text-[#1B9A8B] sm:text-sm"
            >
              <span>Lihat semua</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Link
              href="/drill/tiu-unlimited"
              className="group flex flex-col justify-between rounded-xl border border-slate-200/90 border-t-3 border-t-[#1B9A8B] bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-sm"
            >
              <div>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#1B9A8B]/10 text-[#1B9A8B]">
                  <Calculator className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-slate-900 group-hover:text-[#13315C]">
                  TIU Numerik Tanpa Batas
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Soal deret, persen, aljabar, dan hitungan cerita yang dibuat
                  otomatis dengan angka baru setiap sesi.
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#1B9A8B]">
                <span>Mulai latihan</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>

            <Link
              href="/remedial"
              className="group flex flex-col justify-between rounded-xl border border-slate-200/90 border-t-3 border-t-[#F2921D] bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-sm"
            >
              <div>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#F2921D]/15 text-[#C96E07]">
                  <RotateCcw className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-slate-900 group-hover:text-[#13315C]">
                  Mode Remedial Soal Salah
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Kumpulkan otomatis soal yang salah atau poin TKP belum
                  maksimal untuk dilatih sampai tuntas.
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#C96E07]">
                <span>Buka daftar remedial</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>

            <Link
              href="/drill"
              className="group flex flex-col justify-between rounded-xl border border-slate-200/90 border-t-3 border-t-[#13315C] bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-sm"
            >
              <div>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#13315C]/10 text-[#13315C]">
                  <Layers className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-slate-900 group-hover:text-[#13315C]">
                  Latihan Per Subtes ({drillPackages.length} Paket)
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Fokus pendalaman TWK (25 mnt), TIU (30 mnt), atau TKP (35 mnt)
                  sesuai target peningkatan skor Anda.
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#13315C]">
                <span>Pilih subtes</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          </div>
        </section>

        {/* Tabel Ringkas Ambang Batas SKD */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4.5 w-4.5 text-[#13315C]" />
            <h2 className="text-lg font-bold tracking-tight text-[#13315C]">
              Format &amp; Ambang Batas SKD (Formasi Umum)
            </h2>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Subtes</th>
                    <th className="px-4 py-3">Jumlah Soal</th>
                    <th className="px-4 py-3">Nilai Maks</th>
                    <th className="px-4 py-3">Ambang Batas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(["TWK", "TIU", "TKP"] as const).map((code) => {
                    const sub = SKD_STANDARD.subtests[code];
                    const minScore =
                      code === "TWK"
                        ? umum.minTwk
                        : code === "TIU"
                          ? umum.minTiu
                          : umum.minTkp;

                    const badgeStyle =
                      code === "TWK"
                        ? "bg-[#13315C]/10 text-[#13315C]"
                        : code === "TIU"
                          ? "bg-[#1B9A8B]/12 text-[#136F63]"
                          : "bg-[#F2921D]/15 text-[#B85D00]";

                    return (
                      <tr
                        key={code}
                        className="transition-colors hover:bg-slate-50/60"
                      >
                        <td className="px-4 py-3 font-medium text-slate-900">
                          <span
                            className={`mr-2 inline-block rounded px-2 py-0.5 text-xs font-bold ${badgeStyle}`}
                          >
                            {sub.code}
                          </span>
                          <span className="text-slate-700">{sub.name}</span>
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {sub.questionCount} soal
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-600">
                          {sub.maxScore}
                        </td>
                        <td className="px-4 py-3 font-mono font-bold text-[#13315C]">
                          ≥ {minScore}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-xs text-slate-500">
              {SKD_STANDARD.regulationRef}. Total {SKD_STANDARD.totalQuestions}{" "}
              soal, durasi {umum.durationMinutes} menit, skor maksimal{" "}
              {SKD_STANDARD.maxScore}, tidak ada pengurangan nilai untuk jawaban
              salah.
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

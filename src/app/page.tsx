import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Calculator,
  CheckCircle2,
  Clock,
  FileText,
  HelpCircle,
  Layers,
  RotateCcw,
  ShieldCheck,
  Timer,
  Trophy,
} from "lucide-react";
import { Footer } from "@/components/Footer";
import { HeroCatPreview } from "@/components/HeroCatPreview";
import { LiveStatsBar } from "@/components/LiveStatsBar";
import { Navbar } from "@/components/Navbar";
import { PassingGradeExplorer } from "@/components/PassingGradeExplorer";
import { RecentHistorySection } from "@/features/cat-engine/components/RecentHistorySection";
import { listPublishedPackages } from "@/lib/exam-repository";

export default async function Home() {
  const packages = await listPublishedPackages();
  const skdPackages = packages.filter((p) => p.examType === "SKD");
  const drillPackages = packages.filter((p) => p.examType !== "SKD");

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc] text-slate-900">
      <Navbar />

      {/* HERO LANDING PENUH — Deep Navy dengan pola arsitektural & preview CAT interaktif */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0B1F3D] via-[#13315C] to-[#163D70] text-white">
        {/* Pola dot grid halus & cahaya aksen warna logo (Teal & Amber) */}
        <div className="bg-hero-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#1B9A8B]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#F2921D]/15 blur-3xl" />

        <div className="relative mx-auto max-w-5xl px-4 pb-16 pt-10 sm:pb-20 sm:pt-14">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-8">
            {/* Kiri: Headline, Value Prop & CTA */}
            <div className="animate-fade-up space-y-5 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/95 backdrop-blur-xs">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2DD4BF] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#1B9A8B]" />
                </span>
                <span>Simulasi CAT CPNS · Standar SKD BKN Terbaru</span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.14]">
                Latihan CAT SKD CPNS{" "}
                <span className="text-[#4EE1CF]">Realistis</span>, Ringan, dan{" "}
                <span className="text-[#F8B04F]">Bisa Diulang Terus</span>
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-slate-200/90 sm:text-base">
                Hadapi seleksi CPNS lebih siap dengan format resmi{" "}
                <strong className="font-semibold text-white">
                  110 soal dalam 100 menit
                </strong>{" "}
                (TWK, TIU, TKP). Langsung kerjakan tanpa wajib login, soal
                teracak setiap sesi, pembahasan rinci, dan mode remedial soal
                salah.
              </p>

              {/* CTA Utama */}
              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
                <Link
                  href="/tryout/skd-paket-1"
                  className="btn-shimmer inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B9A8B] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#0B1F3D]/40 transition-all hover:-translate-y-0.5 hover:bg-[#158779]"
                >
                  <span>Mulai Tryout 110 Soal</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/tryout/skd-mini-15"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs transition-all hover:-translate-y-0.5 hover:bg-white/18"
                >
                  <Timer className="h-4 w-4 text-[#F8B04F]" />
                  <span>Pemanasan 15 Soal</span>
                </Link>
                <Link
                  href="/drill/tiu-unlimited"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium text-slate-100 transition-all hover:bg-white/12"
                >
                  <Calculator className="h-4 w-4 text-[#4EE1CF]" />
                  <span>TIU Tanpa Batas</span>
                </Link>
              </div>

              {/* Trust Strip */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-slate-200/85">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#4EE1CF]" />
                  Gratis tanpa wajib login
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#4EE1CF]" />
                  Auto-save saat refresh
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#4EE1CF]" />
                  Rapor skor PNG &amp; Analitik
                </span>
              </div>
            </div>

            {/* Kanan: Preview CAT Interaktif */}
            <div className="lg:col-span-5">
              <HeroCatPreview />
            </div>
          </div>
        </div>
      </section>

      {/* KONTEN UTAMA */}
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-12 px-4 pb-12">
        {/* Statistik Live Real-Time — Overlap halus ke Hero */}
        <div className="animate-fade-up-delay-2 relative z-10 -mt-8">
          <LiveStatsBar />
        </div>

        {/* Sesi aktif & riwayat terakhir */}
        <RecentHistorySection />

        {/* Alur Cepat 3 Langkah */}
        <section className="space-y-4">
          <div className="text-center sm:text-left">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1B9A8B]">
              Alur Latihan Efektif
            </span>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#13315C]">
              Mulai dalam 3 Langkah Sederhana
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                step: "01",
                title: "Pilih Paket & Jalur",
                desc: "Tentukan Tryout SKD 110 soal, Pemanasan 15 soal, atau Drill per subtes lengkap dengan jalur Passing Grade.",
                accent: "text-[#13315C] bg-[#13315C]/8 border-[#13315C]/15",
              },
              {
                step: "02",
                title: "Kerjakan Seperti CAT BKN",
                desc: "Timer berjalan akurat, nomor soal dapat difilter & ditandai Ragu-ragu, serta jawaban tersimpan otomatis.",
                accent: "text-[#136F63] bg-[#1B9A8B]/10 border-[#1B9A8B]/20",
              },
              {
                step: "03",
                title: "Evaluasi & Remedial",
                desc: "Skor & pembahasan tampil instan. Ulang khusus soal salah di Mode Remedial sampai seluruh materi tuntas.",
                accent: "text-[#B85D00] bg-[#F2921D]/12 border-[#F2921D]/25",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <span
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border font-mono text-xs font-extrabold ${item.accent}`}
                >
                  {item.step}
                </span>
                <h3 className="mt-3 text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Daftar Paket Tryout SKD */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#1B9A8B]">
                Siap Dikerjakan Sekarang
              </span>
              <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#13315C]">
                Paket Tryout SKD CPNS
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Urutan soal dan pilihan A–E bisa diacak ulang setiap kali Anda
                mencoba paket yang sama.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {skdPackages.map((pkg) => {
              const isFull = pkg.totalQuestions >= 100;
              const total = Math.max(1, pkg.totalQuestions);
              const twkPct = (pkg.countsBySubtest.TWK / total) * 100;
              const tiuPct = (pkg.countsBySubtest.TIU / total) * 100;
              const tkpPct = (pkg.countsBySubtest.TKP / total) * 100;

              return (
                <div
                  key={pkg.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[#13315C]/40 hover:shadow-md"
                >
                  {/* Aksen atas */}
                  <div className="flex h-1.5 w-full">
                    <div
                      className="bg-[#13315C]"
                      style={{ width: `${twkPct}%` }}
                    />
                    <div
                      className="bg-[#1B9A8B]"
                      style={{ width: `${tiuPct}%` }}
                    />
                    <div
                      className="bg-[#F2921D]"
                      style={{ width: `${tkpPct}%` }}
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={
                            isFull
                              ? "inline-flex items-center gap-1.5 rounded-full bg-[#13315C]/8 px-3 py-1 text-[11px] font-bold text-[#13315C]"
                              : "inline-flex items-center gap-1.5 rounded-full bg-[#1B9A8B]/12 px-3 py-1 text-[11px] font-bold text-[#136F63]"
                          }
                        >
                          <FileText className="h-3.5 w-3.5" />
                          <span>
                            {isFull ? "Simulasi Penuh BKN" : "Pemanasan Cepat"}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                          <Clock className="h-3.5 w-3.5 text-[#13315C]" />
                          {pkg.durationMinutes} menit
                        </span>
                      </div>

                      <div>
                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#13315C]">
                          {pkg.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {pkg.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-bold">
                        <span className="rounded-md bg-slate-100 px-2.5 py-1 text-slate-700">
                          Total {pkg.totalQuestions} Soal
                        </span>
                        <span className="rounded-md bg-[#13315C]/8 px-2.5 py-1 text-[#13315C]">
                          TWK {pkg.countsBySubtest.TWK}
                        </span>
                        <span className="rounded-md bg-[#1B9A8B]/12 px-2.5 py-1 text-[#136F63]">
                          TIU {pkg.countsBySubtest.TIU}
                        </span>
                        <span className="rounded-md bg-[#F2921D]/15 px-2.5 py-1 text-[#B85D00]">
                          TKP {pkg.countsBySubtest.TKP}
                        </span>
                      </div>
                    </div>

                    <div className="mt-6 border-t border-slate-100 pt-4">
                      <Link
                        href={`/tryout/${pkg.slug}`}
                        className={
                          isFull
                            ? "btn-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#13315C] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0D2445]"
                            : "inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#13315C]/25 bg-white px-4 py-2.5 text-sm font-bold text-[#13315C] transition-colors hover:bg-[#13315C]/5"
                        }
                      >
                        <span>Buka Briefing &amp; Mulai</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Ekosistem Fitur & Menu Latihan Lengkap (6 Kartu) */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#1B9A8B]">
                Fitur Unggulan
              </span>
              <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#13315C]">
                Semua yang Anda Butuhkan untuk Lolos SKD
              </h2>
            </div>
            <Link
              href="/drill"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#13315C] hover:text-[#1B9A8B] sm:text-sm"
            >
              <span>Jelajahi semua latihan</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href="/drill/tiu-unlimited"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 border-t-3 border-t-[#1B9A8B] bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <div>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B9A8B]/12 text-[#1B9A8B] transition-transform group-hover:scale-105">
                  <Calculator className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-slate-900 group-hover:text-[#13315C]">
                  TIU Numerik Tanpa Batas
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Deret angka, persen, aljabar, dan hitungan cerita dibuat
                  otomatis dengan angka baru setiap sesi (mode Santai &amp;
                  Sprint 10).
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#1B9A8B]">
                <span>Latihan sekarang</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            <Link
              href="/remedial"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 border-t-3 border-t-[#F2921D] bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <div>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2921D]/15 text-[#C96E07] transition-transform group-hover:scale-105">
                  <RotateCcw className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-slate-900 group-hover:text-[#13315C]">
                  Mode Remedial Soal Salah
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Kumpulkan otomatis soal TWK/TIU yang keliru dan TKP di bawah 4
                  poin untuk dilatih ulang sampai berstatus tuntas.
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#C96E07]">
                <span>Buka daftar remedial</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            <Link
              href="/drill"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 border-t-3 border-t-[#13315C] bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <div>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#13315C]/10 text-[#13315C] transition-transform group-hover:scale-105">
                  <Layers className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-slate-900 group-hover:text-[#13315C]">
                  Latihan Per Subtes ({drillPackages.length} Paket)
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Fokus pendalaman TWK (25 mnt), TIU (30 mnt), atau TKP (35 mnt)
                  sesuai subtes yang ingin Anda dongkrak.
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#13315C]">
                <span>Pilih subtes</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            <Link
              href="/analytics"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 border-t-3 border-t-[#1B9A8B] bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <div>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B9A8B]/12 text-[#1B9A8B] transition-transform group-hover:scale-105">
                  <BarChart3 className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-slate-900 group-hover:text-[#13315C]">
                  Analitik &amp; Grafik Perkembangan
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Pantau tren nilai dari waktu ke waktu, persentase kelulusan
                  PG, serta 5 topik terlemah yang jadi prioritas belajar.
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#1B9A8B]">
                <span>Lihat grafik</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            <Link
              href="/leaderboard"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 border-t-3 border-t-[#F2921D] bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <div>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2921D]/15 text-[#C96E07] transition-transform group-hover:scale-105">
                  <Trophy className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-slate-900 group-hover:text-[#13315C]">
                  Papan Peringkat Nasional
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Ukur daya saing Anda dibandingkan peserta lain berdasarkan
                  kelulusan Passing Grade, total skor, dan waktu tercepat.
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#C96E07]">
                <span>Buka peringkat</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            <Link
              href="/bantuan"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 border-t-3 border-t-[#13315C] bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <div>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#13315C]/10 text-[#13315C] transition-transform group-hover:scale-105">
                  <HelpCircle className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-slate-900 group-hover:text-[#13315C]">
                  Pusat Bantuan &amp; Masukan
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Panduan lengkap sistem penilaian, FAQ keamanan data, serta
                  kanal kritik, saran, dan pelaporan bug langsung ke GitHub.
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#13315C]">
                <span>Buka pusat bantuan</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          </div>
        </section>

        {/* Interactive Passing Grade Explorer */}
        <PassingGradeExplorer />

        {/* CTA Penutup Berkelas */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0E2547] via-[#13315C] to-[#16426E] p-6 text-white shadow-md sm:p-8">
          <div className="bg-hero-grid pointer-events-none absolute inset-0 opacity-40" />
          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4EE1CF]">
                <ShieldCheck className="h-4 w-4" />
                <span>Siap Menguji Kemampuan Hari Ini?</span>
              </div>
              <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                Mulai Pemanasan 15 Soal atau Langsung Tryout Penuh 110 Soal
              </h2>
              <p className="text-xs leading-relaxed text-slate-200/90 sm:text-sm">
                Gratis tanpa iklan mengganggu, tanpa wajib buat akun, dan bisa
                diulang kapan saja dari HP maupun laptop.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row">
              <Link
                href="/tryout/skd-paket-1"
                className="btn-shimmer inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B9A8B] px-5 py-3 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#158779]"
              >
                <span>Mulai Tryout SKD</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/bantuan"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/18"
              >
                <span>Pusat Bantuan</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

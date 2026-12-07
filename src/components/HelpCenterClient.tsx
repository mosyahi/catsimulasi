"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bug,
  ChevronDown,
  ExternalLink,
  FileWarning,
  HelpCircle,
  Lightbulb,
  MessageSquarePlus,
  Search,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface FaqItem {
  id: string;
  category: "Simulasi" | "Akun & Data" | "Fitur";
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "wajib-login",
    category: "Akun & Data",
    question: "Apakah harus daftar atau login untuk mengerjakan tryout?",
    answer:
      "Tidak wajib. Seluruh paket tryout 110 soal, pemanasan 15 soal, latihan per subtes, TIU numerik tanpa batas, mode remedial, dan analitik lokal bisa langsung dipakai gratis dalam Mode Tamu. Login hanya diperlukan jika Anda ingin menyinkronkan riwayat lintas perangkat dan tampil di Papan Peringkat Nasional.",
  },
  {
    id: "format-penilaian",
    category: "Simulasi",
    question: "Bagaimana sistem penilaian TWK, TIU, dan TKP di CATSimulasi?",
    answer:
      "Penilaian mengikuti standar SKD CPNS BKN & KepmenPANRB: TWK (30 soal) dan TIU (35 soal) bernilai +5 jika benar dan 0 jika salah/kosong. TKP (45 soal) bernilai skala 1 sampai 5 sesuai ketepatan sikap, dan 0 jika kosong. Tidak ada pengurangan nilai untuk jawaban salah.",
  },
  {
    id: "refresh-browser",
    category: "Simulasi",
    question: "Bagaimana jika browser tidak sengaja tertutup atau ter-refresh saat ujian?",
    answer:
      "Tenang, progres jawaban, penanda Ragu-ragu, dan sisa waktu otomatis tersimpan di penyimpanan lokal browser (auto-save). Saat Anda membuka kembali CATSimulasi, banner 'Sesi Ujian Belum Selesai' akan muncul agar Anda bisa langsung melanjutkan dari nomor terakhir.",
  },
  {
    id: "acak-soal",
    category: "Fitur",
    question: "Apakah paket tryout yang sama bisa diulang berkali-kali?",
    answer:
      "Bisa! Pada halaman briefing paket, aktifkan opsi 'Acak urutan soal dan opsi jawaban (A–E)'. Setiap sesi ulang akan menyajikan urutan soal dan posisi pilihan yang berbeda agar Anda benar-benar memahami konsep, bukan menghafal huruf jawaban.",
  },
  {
    id: "mode-remedial",
    category: "Fitur",
    question: "Apa fungsi Mode Remedial (Soal Salah)?",
    answer:
      "Mode Remedial otomatis mengumpulkan soal TWK/TIU yang sebelumnya dijawab salah serta soal TKP dengan skor di bawah 4 dari riwayat tryout Anda. Anda bisa melatih khusus soal-soal tersebut sampai berhasil menjawab optimal dan berstatus Tuntas.",
  },
  {
    id: "tiu-unlimited",
    category: "Fitur",
    question: "Bagaimana cara kerja Generator TIU Numerik Tanpa Batas?",
    answer:
      "Berbeda dengan bank soal statis, generator ini menyusun soal deret angka, persen & pecahan, aljabar, serta soal cerita secara prosedural dengan angka baru setiap soal beserta langkah pembahasannya. Tersedia mode Santai dan Sprint 10 Soal berwaktu.",
  },
  {
    id: "keamanan-data",
    category: "Akun & Data",
    question: "Apakah kunci jawaban dan data akun di CATSimulasi aman?",
    answer:
      "Ya. Kunci jawaban dan pembahasan disimpan di tabel terpisah yang dikunci dengan Row-Level Security (RLS) dan hanya dibaca server saat ujian diselesaikan. Koneksi dilindungi HTTPS + header keamanan modern, autentikasi dikelola Supabase Auth, dan tidak ada kunci jawaban yang dikirim ke browser saat ujian berlangsung.",
  },
  {
    id: "peringkat-nasional",
    category: "Akun & Data",
    question: "Kenapa skor saya belum muncul di Papan Peringkat Nasional?",
    answer:
      "Skor dari Mode Tamu hanya tersimpan di perangkat Anda. Untuk masuk Papan Peringkat, silakan Masuk/Daftar di halaman Akun lalu klik tombol 'Sinkronkan' untuk mengunggah riwayat lokal, atau kerjakan tryout dalam kondisi sudah login.",
  },
  {
    id: "kartu-skor",
    category: "Fitur",
    question: "Bagaimana cara membagikan hasil tryout ke WhatsApp, X, atau Threads?",
    answer:
      "Di halaman Rapor setelah selesai ujian, klik 'Unduh Kartu Skor (PNG)' untuk menyimpan gambar rapor resmi berlogo CATSimulasi, atau klik 'Salin Teks' untuk menyalin ringkasan skor yang siap ditempel ke chat/media sosial.",
  },
  {
    id: "lapor-soal",
    category: "Simulasi",
    question: "Saya menemukan typo atau kunci soal yang terasa keliru, bagaimana melaporkannya?",
    answer:
      "Anda dapat langsung klik tombol 'Laporkan soal' di bawah pembahasan nomor terkait pada halaman Rapor, atau buat issue langsung melalui halaman GitHub CATSimulasi pada tautan di bawah ini.",
  },
];

const GITHUB_BASE = "https://github.com/mosyahi/catsimulasi";

export function HelpCenterClient() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"Semua" | FaqItem["category"]>(
    "Semua"
  );
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const catOk = category === "Semua" || item.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  return (
    <div className="flex-1">
      {/* Header Banner Deep Navy */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0B1F3D] via-[#13315C] to-[#163D70] text-white">
        <div className="bg-hero-grid pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative mx-auto max-w-5xl px-4 py-10 sm:py-12">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-[#4EE1CF]">
              <HelpCircle className="h-3.5 w-3.5" />
              <span>Pusat Bantuan &amp; Masukan</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Ada Pertanyaan, Kritik, atau Saran?
            </h1>
            <p className="text-sm leading-relaxed text-slate-200/90">
              Temukan jawaban cepat seputar penggunaan simulasi CAT CPNS di
              bawah ini, atau sampaikan masukan, usulan fitur, dan laporan bug
              langsung melalui GitHub Issues.
            </p>

            {/* Pencarian FAQ */}
            <div className="relative max-w-lg pt-2">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 mt-1 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari bantuan (mis. login, remedial, passing grade, skor)..."
                className="w-full rounded-xl border border-white/20 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:border-[#1B9A8B]"
              />
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:py-10">
        {/* Kanal Kritik, Saran & Laporan Issue ke GitHub */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#1B9A8B]">
                Terbuka untuk Masukan
              </span>
              <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#13315C]">
                Kritik, Saran &amp; Pelaporan Issue via GitHub
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Setiap laporan bug, usulan fitur baru, atau koreksi soal sangat
                membantu meningkatkan kualitas CATSimulasi.
              </p>
            </div>
            <a
              href={`${GITHUB_BASE}/issues`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#13315C] hover:text-[#1B9A8B] sm:text-sm"
            >
              <span>Lihat semua issue di GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <a
              href={`${GITHUB_BASE}/issues/new?labels=enhancement&title=${encodeURIComponent("[Saran] ")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 border-t-3 border-t-[#1B9A8B] bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B9A8B]/12 text-[#1B9A8B]">
                  <Lightbulb className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-slate-900 group-hover:text-[#13315C]">
                  Kritik &amp; Saran Fitur
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Punya ide fitur baru, perbaikan tampilan, atau masukan agar
                  pengalaman latihan makin nyaman? Kirim langsung ke GitHub.
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#1B9A8B]">
                <span>Kirim Saran di GitHub</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </div>
            </a>

            <a
              href={`${GITHUB_BASE}/issues/new?labels=bug&title=${encodeURIComponent("[Bug] ")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 border-t-3 border-t-rose-500 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <Bug className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-slate-900 group-hover:text-[#13315C]">
                  Laporkan Bug / Error
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Menemukan halaman error, tombol tidak merespons, atau tampilan
                  berantakan di HP tertentu? Bantu kami memperbaikinya.
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-rose-600">
                <span>Buat Laporan Bug</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </div>
            </a>

            <a
              href={`${GITHUB_BASE}/issues/new?title=${encodeURIComponent("[Koreksi Soal] ")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 border-t-3 border-t-[#F2921D] bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2921D]/15 text-[#C96E07]">
                  <FileWarning className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-slate-900 group-hover:text-[#13315C]">
                  Koreksi Bank Soal
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Menemukan typo, kesalahan hitung TIU, atau referensi aturan
                  TWK terbaru? Laporkan agar bank soal tetap akurat.
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#C96E07]">
                <span>Kirim Koreksi Soal</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </div>
            </a>
          </div>
        </section>

        {/* FAQ Accordion */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold tracking-tight text-[#13315C]">
              Pertanyaan yang Sering Diajukan (FAQ)
            </h2>

            <div className="flex flex-wrap gap-1.5">
              {(["Semua", "Simulasi", "Fitur", "Akun & Data"] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                      category === cat
                        ? "bg-[#13315C] text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          {filteredFaqs.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm font-semibold text-slate-800">
                Tidak ada pertanyaan yang cocok dengan kata kunci &ldquo;{query}
                &rdquo;.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Anda bisa menanyakannya langsung lewat GitHub Issues.
              </p>
              <a
                href={`${GITHUB_BASE}/issues/new`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#13315C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0D2445]"
              >
                <MessageSquarePlus className="h-4 w-4" />
                <span>Buka Issue Baru di GitHub</span>
              </a>
            </div>
          ) : (
            <div className="divide-y divide-slate-200/80 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
              {filteredFaqs.map((item) => {
                const isOpen = openId === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50/70"
                    >
                      <div className="space-y-1">
                        <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                          {item.category}
                        </span>
                        <div className="text-sm font-bold text-slate-900">
                          {item.question}
                        </div>
                      </div>
                      <ChevronDown
                        className={cn(
                          "h-4.5 w-4.5 shrink-0 text-slate-400 transition-transform duration-200",
                          isOpen && "rotate-180 text-[#13315C]"
                        )}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4 text-xs leading-relaxed text-slate-600 sm:text-sm">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Ringkasan Keamanan & Transparansi */}
        <section className="rounded-2xl border border-[#1B9A8B]/25 bg-[#1B9A8B]/6 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1B9A8B]/15 text-[#136F63]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#13315C]">
                  Komitmen Keamanan &amp; Open Feedback
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  CATSimulasi tidak menjual data pengguna, melindungi kunci
                  jawaban di server dengan Row-Level Security (RLS), serta
                  terbuka terhadap masukan publik di repositori GitHub.
                </p>
              </div>
            </div>
            <Link
              href="/tryout/skd-paket-1"
              className="shrink-0 rounded-xl bg-[#13315C] px-4 py-2.5 text-center text-xs font-bold text-white transition-colors hover:bg-[#0D2445]"
            >
              Mulai Tryout Sekarang
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

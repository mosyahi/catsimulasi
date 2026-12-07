<p align="center">
  <img src="./public/logo.png" alt="Logo CATSimulasi" width="84" height="84" />
</p>

<h1 align="center">CATSimulasi</h1>

<p align="center">
  Platform <strong>Simulasi CAT CPNS SKD (TWK, TIU, TKP)</strong> gratis, ringan, dan siap diulang sesuai standar BKN &amp; KepmenPANRB terbaru.
</p>

<p align="center">
  <a href="https://catsimulasi.vercel.app"><strong>Buka Live App (catsimulasi.vercel.app)</strong></a>
</p>

---

## Ringkasan

**CATSimulasi** dirancang agar pejuang CPNS dapat berlatih simulasi ujian CAT secara realistis tanpa hambatan: cepat dibuka di desktop maupun HP, bisa langsung dikerjakan tanpa wajib login (**Guest-First**), soal serta opsi jawaban dapat diacak setiap sesi, dan dilengkapi pembahasan rinci beserta mode remedial.

## Fitur Utama

- **Simulasi CAT Standar BKN:** 110 soal penuh (**30 TWK · 35 TIU · 45 TKP**) dengan durasi **100 menit** (130 menit untuk jalur Disabilitas), navigasi nomor interaktif, penanda **Ragu-ragu**, pintasan keyboard (`A–E`, `←`/`→`, `R`), dan auto-save progres di browser.
- **6 Jalur Passing Grade:** Umum, Cumlaude, Diaspora, Disabilitas, Putra/Putri Papua, dan Putra/Putri Kalimantan.
- **Beragam Mode Latihan Berulang (*Replayable*):**
  - **Tryout SKD 110 Soal** & **Pemanasan Mini 15 Soal**.
  - **Latihan Fokus Per Subtes** (TWK 25 mnt, TIU 30 mnt, TKP 35 mnt).
  - **Generator TIU Numerik Tanpa Batas:** Deret angka, persen & pecahan, aljabar, dan soal cerita yang di-*generate* otomatis dengan angka baru tiap sesi (mode Santai & Sprint 10 Soal).
  - **Mode Remedial (Soal Salah):** Mengumpulkan otomatis soal TWK/TIU yang salah dan TKP di bawah poin 4 hingga tuntas.
- **Evaluasi, Analitik & Berbagi Hasil:**
  - Rapor skor & pembahasan per nomor dengan bobot poin TKP (1–5) dan pelaporan soal bermasalah.
  - Grafik tren capaian skor, penguasaan per subtes, serta 5 topik terlemah & terkuat ([`/analytics`](https://catsimulasi.vercel.app/analytics)).
  - Unduh **Kartu Skor PNG** berlogo siap unggah dan salin ringkasan teks untuk WhatsApp/X/Threads.
- **Statistik Live & Papan Peringkat:**
  - Indikator pengguna sedang online, total pengguna, simulasi selesai, jumlah bank soal aktif, serta jam WIB live.
  - **Papan Peringkat Nasional** ([`/leaderboard`](https://catsimulasi.vercel.app/leaderboard)) bagi peserta yang mengaktifkan sinkronisasi akun cloud opsional.
- **Panel Admin Bank Soal ([`/admin`](https://catsimulasi.vercel.app/admin)):** Impor paket soal via JSON tervalidasi Zod, *1-click seed* bank soal bawaan, dan moderasi laporan soal.
- **Mobile Friendly, SEO & PWA Ready:** Navigasi bawah khusus mobile, OpenGraph & Twitter preview image berlogo, `robots.txt`, `sitemap.xml`, JSON-LD `WebApplication`, dan Web App Manifest.

## Format & Ambang Batas SKD (Formasi Umum)

| Subtes | Jumlah Soal | Nilai Maksimal | Ambang Batas (PG) |
| :--- | :---: | :---: | :---: |
| **TWK** — Tes Wawasan Kebangsaan | 30 | 150 | **≥ 65** |
| **TIU** — Tes Intelegensi Umum | 35 | 175 | **≥ 80** |
| **TKP** — Tes Karakteristik Pribadi | 45 | 225 | **≥ 166** |
| **Total SKD** | **110** | **550** | *Tidak ada pengurangan nilai salah* |

## Tech Stack

- **Framework:** Next.js 16 (App Router + Turbopack) & React 19
- **Bahasa & Validasi:** TypeScript & Zod
- **Styling & UI:** Tailwind CSS 4, Lucide Icons, Recharts
- **State & Persistensi Lokal:** Zustand (`persist` ke `localStorage`)
- **Backend, Auth & Database:** Supabase (PostgreSQL, Row Level Security, RPC, Auth)
- **Hosting & Cron:** Vercel (Production Deploy + Keep-Alive Cron)

## Struktur Folder

```text
public/
├── logo.png                          # Logo transparan utama (512×512)
├── icon-192.png & icon-512.png       # Ikon PWA
src/
├── app/                              # Halaman, SEO (OG/Twitter/Sitemap/Robots) & API Routes
│   ├── api/
│   │   ├── packages/                 # Daftar paket & soal bersih (tanpa kunci jawaban)
│   │   ├── exams/submit/             # Penilaian anti-curang di sisi server
│   │   ├── stats/live/               # Heartbeat & statistik platform real-time
│   │   ├── leaderboard/              # Peringkat ter-cache via RPC Supabase
│   │   ├── profile/ & attempts/sync/ # Profil & sinkronisasi riwayat tamu ke cloud
│   │   ├── reports/ & admin/         # Pelaporan soal & manajemen bank soal
│   │   └── cron/keep-alive/          # Cron ringan agar Supabase tetap aktif
│   ├── drill/                        # Hub latihan subtes & TIU Numerik Tanpa Batas
│   ├── remedial/                     # Mode Remedial soal salah
│   ├── analytics/ & leaderboard/     # Grafik perkembangan & papan peringkat
│   ├── tryout/[slug]/                # Briefing, Ruang Ujian CAT, dan Rapor Pembahasan
│   └── auth/ & admin/                # Akun opsional & Panel Admin
├── components/                       # Navbar (+ Mobile Bottom Nav), Footer, LiveStatsBar
├── config/exam-rules.ts              # Aturan jumlah soal, durasi & Passing Grade SKD
├── data/seed/                        # Bank soal seed bawaan (TWK, TIU, TKP, 5 paket)
├── features/                         # Modul domain (cat-engine, tiu-generator, remedial, analytics, auth, admin-bank)
├── lib/                              # Mesin scoring, repository soal, helper Supabase
└── types/                            # Tipe TypeScript & skema validasi Zod
supabase/
└── migrations/
    ├── 0001_initial_schema.sql          # Tabel utama, RLS anti-curang & RPC leaderboard
    ├── 0002_harden_rls_and_indexes.sql  # Penguatan keamanan RLS & indeks foreign key
    ├── 0003_live_stats.sql              # Tabel & RPC statistik live (online, pengguna, submit)
    └── 0004_fix_auth_trigger_grants.sql # Izin trigger pendaftaran akun untuk supabase_auth_admin
```

## Menjalankan Secara Lokal

1. **Install dependensi:**
   ```bash
   npm install
   ```
2. **Konfigurasi environment (opsional — aplikasi tetap berjalan penuh dalam Mode Lokal tanpa Supabase):**
   ```bash
   cp .env.example .env.local
   ```
   Isi variabel berikut jika ingin menghubungkan Supabase:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `CRON_SECRET`
3. **Terapkan migrasi database Supabase** (berurutan `0001` → `0002` → `0003` → `0004`) di Supabase SQL Editor atau melalui Supabase CLI.
4. **Jalankan development server:**
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000) di browser.

## Catatan

CATSimulasi adalah platform latihan independen untuk membantu persiapan seleksi CPNS di Indonesia dan **bukan** situs resmi Badan Kepegawaian Negara (BKN) atau Kementerian PANRB.

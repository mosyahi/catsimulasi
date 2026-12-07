# CATSimulasi

Platform **Simulasi CAT CPNS SKD (TWK, TIU, TKP)** lengkap, terbaru, dan dapat diulang terus-menerus — dibangun dengan **Next.js (Vercel)** dan **Supabase**.

## Fitur Utama (Roadmap)

- **Standar Resmi SKD BKN:** 110 soal (30 TWK, 35 TIU, 45 TKP), timer 100 menit (130 menit Disabilitas), serta pilihan jalur Passing Grade (Umum, Cumlaude, Diaspora, Disabilitas, Putra/Putri Papua, Kalimantan).
- **Arsitektur Anti-Jebol Trafik:** Paket soal di-cache di Vercel, ujian 100 menit berjalan lokal di browser (`localStorage`), dan validasi kunci jawaban dilakukan 1 kali di sisi server saat selesai ujian.
- **Mode Berulang (*Replayability*):** Acak soal & opsi tiap percobaan, latihan per subtes, **Mode Remedial** (ulang khusus soal salah), dan **Procedural TIU Generator** tak terbatas.
- **Guest-First + Cloud Sync:** Bisa langsung tes tanpa wajib login; login opsional lewat Supabase Auth untuk sinkronisasi riwayat & Leaderboard.

## Struktur Folder

```text
src/
├── app/                   # Halaman & Route Handlers (App Router)
│   └── api/cron/          # Keep-alive agar Supabase Free Tier tidak auto-pause
├── config/
│   └── exam-rules.ts      # Standar jumlah soal, durasi & Passing Grade SKD
├── features/              # Modul fitur mandiri (cat-engine, tiu-generator, dll.)
├── lib/
│   ├── scoring.ts         # Mesin hitung skor TWK/TIU/TKP murni
│   └── supabase/          # Helper browser, server SSR, dan admin (service role)
├── types/                 # Definisi tipe & skema Zod
└── data/seed/             # Bank soal seed awal (JSON)
supabase/
└── migrations/
    └── 0001_initial_schema.sql  # Skema 6 tabel, index, RLS anti-curang & RPC leaderboard
```

## Setup Lokal

1. Salin `.env.example` menjadi `.env.local` dan isi kredensial Supabase:
   ```bash
   cp .env.example .env.local
   ```
2. Jalankan migrasi SQL `supabase/migrations/0001_initial_schema.sql` di Supabase SQL Editor (atau via Supabase CLI).
3. Jalankan server lokal:
   ```bash
   npm install
   npm run dev
   ```

import { SKD_TIU_QUESTIONS } from "./skd-tiu";
import { SKD_TKP_QUESTIONS } from "./skd-tkp";
import { SKD_TWK_QUESTIONS } from "./skd-twk";
import type { SeedPackage } from "./types";

export const SEED_PACKAGES: SeedPackage[] = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    slug: "skd-paket-1",
    title: "Tryout SKD CPNS Paket 1 (Standar BKN Penuh)",
    description:
      "Simulasi penuh 110 soal (30 TWK, 35 TIU, 45 TKP) dengan durasi 100 menit, pembobotan nilai resmi, dan pembahasan lengkap di akhir ujian.",
    examType: "SKD",
    yearStandard: 2026,
    durationMinutes: 100,
    questions: [
      ...SKD_TWK_QUESTIONS,
      ...SKD_TIU_QUESTIONS,
      ...SKD_TKP_QUESTIONS,
    ],
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    slug: "skd-mini-15",
    title: "Simulasi Cepat SKD (15 Soal · 15 Menit)",
    description:
      "Latihan ringkas 5 TWK, 5 TIU, dan 5 TKP untuk pemanasan cepat atau mencoba nuansa antarmuka CAT sebelum tryout penuh.",
    examType: "SKD",
    yearStandard: 2026,
    durationMinutes: 15,
    isMini: true,
    questions: [
      ...SKD_TWK_QUESTIONS.slice(0, 5),
      ...SKD_TIU_QUESTIONS.slice(0, 5),
      ...SKD_TKP_QUESTIONS.slice(0, 5),
    ],
  },
  {
    id: "00000000-0000-4000-8000-000000000003",
    slug: "drill-twk",
    title: "Latihan Fokus TWK (30 Soal · 25 Menit)",
    description:
      "Micro-session khusus Tes Wawasan Kebangsaan: Pilar Negara, Nasionalisme, Integritas, Bela Negara, dan Bahasa Negara (EYD V).",
    examType: "TWK_DRILL",
    yearStandard: 2026,
    durationMinutes: 25,
    questions: [...SKD_TWK_QUESTIONS],
  },
  {
    id: "00000000-0000-4000-8000-000000000004",
    slug: "drill-tiu",
    title: "Latihan Fokus TIU (35 Soal · 30 Menit)",
    description:
      "Micro-session khusus Tes Intelegensi Umum: Analogi, Silogisme, Analitis, Deret Angka, Berhitung, Perbandingan, dan Soal Cerita.",
    examType: "TIU_DRILL",
    yearStandard: 2026,
    durationMinutes: 30,
    questions: [...SKD_TIU_QUESTIONS],
  },
  {
    id: "00000000-0000-4000-8000-000000000005",
    slug: "drill-tkp",
    title: "Latihan Fokus TKP (45 Soal · 35 Menit)",
    description:
      "Micro-session khusus Tes Karakteristik Pribadi (bobot 1–5): Pelayanan Publik, Jejaring Kerja, Sosial Budaya, TIK, Profesionalisme, dan Anti-Radikalisme.",
    examType: "TKP_DRILL",
    yearStandard: 2026,
    durationMinutes: 35,
    questions: [...SKD_TKP_QUESTIONS],
  },
];

export function getSeedPackageBySlug(slug: string): SeedPackage | undefined {
  return SEED_PACKAGES.find((pkg) => pkg.slug === slug);
}

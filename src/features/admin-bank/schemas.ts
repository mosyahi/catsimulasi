import { z } from "zod";
import { OptionKeySchema, QuestionOptionSchema } from "@/types/exam";

export const BulkQuestionItemSchema = z.object({
  subtest: z.enum(["TWK", "TIU", "TKP"]),
  topic: z.string().trim().min(2),
  stem: z.string().trim().min(5),
  imageUrl: z.string().url().optional().nullable(),
  options: z.array(QuestionOptionSchema).length(5),
  correctOption: OptionKeySchema.optional().nullable(),
  optionScores: z.object({
    A: z.number().int().min(0).max(5),
    B: z.number().int().min(0).max(5),
    C: z.number().int().min(0).max(5),
    D: z.number().int().min(0).max(5),
    E: z.number().int().min(0).max(5),
  }),
  explanation: z.string().trim().min(5),
  referenceSource: z.string().trim().optional().nullable(),
});

export const BulkPackageImportSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3)
    .max(60)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung"),
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().max(400).default(""),
  examType: z.enum(["SKD", "TWK_DRILL", "TIU_DRILL", "TKP_DRILL"]).default("SKD"),
  yearStandard: z.number().int().min(2024).max(2035).default(2026),
  durationMinutes: z.number().int().min(5).max(180).default(100),
  isPublished: z.boolean().default(true),
  questions: z.array(BulkQuestionItemSchema).min(1).max(200),
});

export type BulkPackageImport = z.infer<typeof BulkPackageImportSchema>;

export const SAMPLE_IMPORT_TEMPLATE: BulkPackageImport = {
  slug: "skd-paket-2",
  title: "Tryout SKD CPNS Paket 2",
  description: "Contoh format import JSON untuk menambahkan paket soal baru.",
  examType: "SKD",
  yearStandard: 2026,
  durationMinutes: 100,
  isPublished: true,
  questions: [
    {
      subtest: "TWK",
      topic: "Pilar Negara",
      stem: "Dasar negara Republik Indonesia yang tercantum dalam Pembukaan UUD 1945 alinea keempat adalah...",
      options: [
        { key: "A", text: "Pancasila" },
        { key: "B", text: "Bhinneka Tunggal Ika" },
        { key: "C", text: "Sumpah Pemuda" },
        { key: "D", text: "Dekrit Presiden" },
        { key: "E", text: "Wawasan Nusantara" },
      ],
      correctOption: "A",
      optionScores: { A: 5, B: 0, C: 0, D: 0, E: 0 },
      explanation:
        "Rumusan lima sila Pancasila sebagai dasar negara tercantum secara sah dalam Pembukaan UUD NRI Tahun 1945 alinea keempat.",
      referenceSource: "Pembukaan UUD NRI Tahun 1945",
    },
    {
      subtest: "TKP",
      topic: "Pelayanan Publik",
      stem: "Warga datang dengan berkas belum lengkap menjelang loket tutup. Sikap terbaik Anda adalah...",
      options: [
        { key: "A", text: "Menjelaskan kekurangan berkas dengan ramah dan memberi catatan tertulis" },
        { key: "B", text: "Mengarahkan warga membaca papan informasi sendiri" },
        { key: "C", text: "Menyuruh warga kembali besok tanpa penjelasan" },
        { key: "D", text: "Menerima berkas tidak lengkap agar cepat selesai" },
        { key: "E", text: "Meminta warga bertanya kepada petugas keamanan" },
      ],
      correctOption: "A",
      optionScores: { A: 5, B: 4, C: 2, D: 1, E: 3 },
      explanation:
        "Pelayanan prima menuntut komunikasi jelas, empati, dan tetap patuh pada kelengkapan prosedur.",
      referenceSource: "PermenPANRB — Aspek Pelayanan Publik",
    },
  ],
};

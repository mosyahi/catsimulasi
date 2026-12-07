export type SubtestCode = "TWK" | "TIU" | "TKP";

export type ExamTrack =
  | "umum"
  | "cumlaude"
  | "disabilitas"
  | "papua"
  | "diaspora"
  | "kalimantan";

export interface TrackPassingRule {
  code: ExamTrack;
  label: string;
  description: string;
  durationMinutes: number;
  minTwk: number;
  minTiu: number;
  minTkp: number;
  minTotal?: number;
}

export const SKD_STANDARD = {
  regulationRef: "Mengacu KepmenPANRB tentang Nilai Ambang Batas SKD Pengadaan PNS",
  totalQuestions: 110,
  maxScore: 550,
  subtests: {
    TWK: {
      code: "TWK" as const,
      name: "Tes Wawasan Kebangsaan",
      questionCount: 30,
      maxScore: 150,
      correctPoints: 5,
      wrongPoints: 0,
    },
    TIU: {
      code: "TIU" as const,
      name: "Tes Intelegensi Umum",
      questionCount: 35,
      maxScore: 175,
      correctPoints: 5,
      wrongPoints: 0,
    },
    TKP: {
      code: "TKP" as const,
      name: "Tes Karakteristik Pribadi",
      questionCount: 45,
      maxScore: 225,
      minOptionPoints: 1,
      maxOptionPoints: 5,
    },
  },
} as const;

export const EXAM_TRACK_RULES: Record<ExamTrack, TrackPassingRule> = {
  umum: {
    code: "umum",
    label: "Formasi Umum",
    description: "Jalur pelamar umum standar (TWK ≥ 65, TIU ≥ 80, TKP ≥ 166).",
    durationMinutes: 100,
    minTwk: 65,
    minTiu: 80,
    minTkp: 166,
  },
  cumlaude: {
    code: "cumlaude",
    label: "Lulusan Terbaik (Cumlaude)",
    description: "Nilai kumulatif ≥ 311 dan nilai TIU paling rendah 85.",
    durationMinutes: 100,
    minTwk: 0,
    minTiu: 85,
    minTkp: 0,
    minTotal: 311,
  },
  diaspora: {
    code: "diaspora",
    label: "Diaspora",
    description: "Nilai kumulatif ≥ 311 dan nilai TIU paling rendah 85.",
    durationMinutes: 100,
    minTwk: 0,
    minTiu: 85,
    minTkp: 0,
    minTotal: 311,
  },
  disabilitas: {
    code: "disabilitas",
    label: "Penyandang Disabilitas",
    description: "Durasi 130 menit, kumulatif ≥ 286 dan TIU ≥ 60.",
    durationMinutes: 130,
    minTwk: 0,
    minTiu: 60,
    minTkp: 0,
    minTotal: 286,
  },
  papua: {
    code: "papua",
    label: "Putra/Putri Papua",
    description: "Nilai kumulatif ≥ 286 dan nilai TIU paling rendah 60.",
    durationMinutes: 100,
    minTwk: 0,
    minTiu: 60,
    minTkp: 0,
    minTotal: 286,
  },
  kalimantan: {
    code: "kalimantan",
    label: "Putra/Putri Kalimantan",
    description: "TWK ≥ 65, TIU ≥ 80, dan TKP ≥ 166 (sesuai ketentuan formasi IKN).",
    durationMinutes: 100,
    minTwk: 65,
    minTiu: 80,
    minTkp: 166,
  },
};

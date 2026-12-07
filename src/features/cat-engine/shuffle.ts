import type { SubtestCode } from "@/config/exam-rules";
import type { OptionKey, SanitizedQuestion } from "@/types/exam";

export interface PreparedOption {
  displayKey: OptionKey;
  originalKey: OptionKey;
  text: string;
}

export interface PreparedQuestion {
  id: string;
  packageId: string;
  subtest: SubtestCode;
  topic: string;
  orderIndex: number;
  stem: string;
  imageUrl: string | null;
  options: PreparedOption[];
}

const DISPLAY_KEYS: OptionKey[] = ["A", "B", "C", "D", "E"];

function fisherYates<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Mengacak urutan soal di dalam masing-masing subtes (TWK -> TIU -> TKP)
 * serta mengacak urutan opsi A-E sambil menyimpan pemetaan ke originalKey.
 */
export function prepareExamQuestions(
  questions: SanitizedQuestion[],
  options: { shuffleQuestions: boolean; shuffleOptions: boolean }
): PreparedQuestion[] {
  const subtestOrder: SubtestCode[] = ["TWK", "TIU", "TKP"];
  const grouped: Record<SubtestCode, SanitizedQuestion[]> = {
    TWK: [],
    TIU: [],
    TKP: [],
  };

  for (const q of questions) {
    grouped[q.subtest].push(q);
  }

  const ordered: SanitizedQuestion[] = [];
  for (const sub of subtestOrder) {
    const list = options.shuffleQuestions
      ? fisherYates(grouped[sub])
      : [...grouped[sub]].sort((a, b) => a.orderIndex - b.orderIndex);
    ordered.push(...list);
  }

  return ordered.map((q, idx) => {
    const optList = options.shuffleOptions
      ? fisherYates(q.options)
      : [...q.options];

    return {
      id: q.id,
      packageId: q.packageId,
      subtest: q.subtest,
      topic: q.topic,
      orderIndex: idx + 1,
      stem: q.stem,
      imageUrl: q.imageUrl,
      options: optList.map((opt, optIdx) => ({
        displayKey: DISPLAY_KEYS[optIdx] ?? opt.key,
        originalKey: opt.key,
        text: opt.text,
      })),
    };
  });
}

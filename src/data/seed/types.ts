import type { SubtestCode } from "@/config/exam-rules";
import type { OptionKey, QuestionOption } from "@/types/exam";

export interface SeedQuestionItem {
  id: string;
  subtest: SubtestCode;
  topic: string;
  stem: string;
  imageUrl?: string | null;
  options: QuestionOption[];
  correctOption: OptionKey | null;
  optionScores: Record<OptionKey, number>;
  explanation: string;
  referenceSource: string;
}

export interface SeedPackage {
  id: string;
  slug: string;
  title: string;
  description: string;
  examType: "SKD" | "TWK_DRILL" | "TIU_DRILL" | "TKP_DRILL";
  yearStandard: number;
  durationMinutes: number;
  isMini?: boolean;
  questions: SeedQuestionItem[];
}

export function makeObjectiveQuestion(params: {
  id: string;
  subtest: "TWK" | "TIU";
  topic: string;
  stem: string;
  options: [string, string, string, string, string];
  correct: OptionKey;
  explanation: string;
  referenceSource: string;
}): SeedQuestionItem {
  const keys: OptionKey[] = ["A", "B", "C", "D", "E"];
  const optionScores: Record<OptionKey, number> = {
    A: 0,
    B: 0,
    C: 0,
    D: 0,
    E: 0,
  };
  optionScores[params.correct] = 5;

  return {
    id: params.id,
    subtest: params.subtest,
    topic: params.topic,
    stem: params.stem,
    imageUrl: null,
    options: keys.map((key, idx) => ({
      key,
      text: params.options[idx],
    })),
    correctOption: params.correct,
    optionScores,
    explanation: params.explanation,
    referenceSource: params.referenceSource,
  };
}

export function makeTkpQuestion(params: {
  id: string;
  topic: string;
  stem: string;
  options: [string, string, string, string, string];
  scores: [number, number, number, number, number];
  explanation: string;
  referenceSource?: string;
}): SeedQuestionItem {
  const keys: OptionKey[] = ["A", "B", "C", "D", "E"];
  const optionScores: Record<OptionKey, number> = {
    A: params.scores[0],
    B: params.scores[1],
    C: params.scores[2],
    D: params.scores[3],
    E: params.scores[4],
  };

  const bestIndex = params.scores.indexOf(5);
  const bestOption = bestIndex >= 0 ? keys[bestIndex] : null;

  return {
    id: params.id,
    subtest: "TKP",
    topic: params.topic,
    stem: params.stem,
    imageUrl: null,
    options: keys.map((key, idx) => ({
      key,
      text: params.options[idx],
    })),
    correctOption: bestOption,
    optionScores,
    explanation: params.explanation,
    referenceSource:
      params.referenceSource ??
      "PermenPANRB — Aspek Penilaian TKP (Core Values ASN BerAKHLAK)",
  };
}

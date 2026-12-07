import { z } from "zod";
import type { ExamTrack, SubtestCode } from "@/config/exam-rules";

export const OptionKeySchema = z.enum(["A", "B", "C", "D", "E"]);
export type OptionKey = z.infer<typeof OptionKeySchema>;

export const QuestionOptionSchema = z.object({
  key: OptionKeySchema,
  text: z.string().min(1),
});

export type QuestionOption = z.infer<typeof QuestionOptionSchema>;

export interface SanitizedQuestion {
  id: string;
  packageId: string;
  subtest: SubtestCode;
  topic: string;
  orderIndex: number;
  stem: string;
  imageUrl: string | null;
  options: QuestionOption[];
}

export interface QuestionSolution {
  questionId: string;
  correctOption: OptionKey | null;
  optionScores: Record<OptionKey, number>;
  explanation: string;
  referenceSource: string | null;
}

export const SubmitExamRequestSchema = z.object({
  packageSlug: z.string().min(1),
  track: z.enum([
    "umum",
    "cumlaude",
    "disabilitas",
    "papua",
    "diaspora",
    "kalimantan",
  ]),
  durationSeconds: z.number().int().min(0).max(14400),
  answers: z.record(z.string(), OptionKeySchema),
});

export type SubmitExamRequest = z.infer<typeof SubmitExamRequestSchema>;

export interface TopicStat {
  subtest: SubtestCode;
  topic: string;
  earned: number;
  maxScore: number;
  questionCount: number;
}

export interface ExamScoreReport {
  track: ExamTrack;
  scoreTwk: number;
  scoreTiu: number;
  scoreTkp: number;
  totalScore: number;
  passedTwk: boolean;
  passedTiu: boolean;
  passedTkp: boolean;
  passedTotal: boolean;
  isPassed: boolean;
  answeredCount: number;
  totalQuestions: number;
  wrongQuestionIds: string[];
  topicBreakdown: TopicStat[];
}

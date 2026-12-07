import {
  EXAM_TRACK_RULES,
  SKD_STANDARD,
  type ExamTrack,
  type SubtestCode,
} from "@/config/exam-rules";
import type {
  ExamScoreReport,
  OptionKey,
  QuestionSolution,
  TopicStat,
} from "@/types/exam";

export interface GradableQuestion {
  id: string;
  subtest: SubtestCode;
  topic: string;
}

export function gradeExamSubmission(params: {
  track: ExamTrack;
  questions: GradableQuestion[];
  solutionsByQuestionId: Map<string, QuestionSolution>;
  answers: Record<string, OptionKey | undefined>;
}): ExamScoreReport {
  const { track, questions, solutionsByQuestionId, answers } = params;

  let scoreTwk = 0;
  let scoreTiu = 0;
  let scoreTkp = 0;
  let countTwk = 0;
  let countTiu = 0;
  let countTkp = 0;
  let answeredCount = 0;

  const wrongQuestionIds: string[] = [];
  const topicMap = new Map<string, TopicStat>();

  for (const question of questions) {
    const solution = solutionsByQuestionId.get(question.id);
    const chosen = answers[question.id];

    if (chosen) {
      answeredCount += 1;
    }

    const earned = chosen && solution ? (solution.optionScores[chosen] ?? 0) : 0;
    const maxForQuestion = 5;

    if (question.subtest === "TWK") {
      scoreTwk += earned;
      countTwk += 1;
    } else if (question.subtest === "TIU") {
      scoreTiu += earned;
      countTiu += 1;
    } else {
      scoreTkp += earned;
      countTkp += 1;
    }

    const isWeak =
      question.subtest === "TKP" ? earned < 4 : earned < maxForQuestion;
    if (isWeak) {
      wrongQuestionIds.push(question.id);
    }

    const topicKey = `${question.subtest}::${question.topic}`;
    const existing = topicMap.get(topicKey);
    if (existing) {
      existing.earned += earned;
      existing.maxScore += maxForQuestion;
      existing.questionCount += 1;
    } else {
      topicMap.set(topicKey, {
        subtest: question.subtest,
        topic: question.topic,
        earned,
        maxScore: maxForQuestion,
        questionCount: 1,
      });
    }
  }

  const maxTwk = countTwk * 5;
  const maxTiu = countTiu * 5;
  const maxTkp = countTkp * 5;
  const maxTotal = maxTwk + maxTiu + maxTkp;
  const totalScore = scoreTwk + scoreTiu + scoreTkp;

  const rule = EXAM_TRACK_RULES[track];

  // Skala proporsional otomatis untuk paket mini/drill agar batas lulus tetap adil
  const scale = (standardMin: number, actualMax: number, standardMax: number) => {
    if (actualMax === 0 || standardMin === 0) return 0;
    if (actualMax === standardMax) return standardMin;
    return Math.ceil((standardMin / standardMax) * actualMax);
  };

  const minTwk = scale(rule.minTwk, maxTwk, SKD_STANDARD.subtests.TWK.maxScore);
  const minTiu = scale(rule.minTiu, maxTiu, SKD_STANDARD.subtests.TIU.maxScore);
  const minTkp = scale(rule.minTkp, maxTkp, SKD_STANDARD.subtests.TKP.maxScore);
  const minTotal = rule.minTotal
    ? scale(rule.minTotal, maxTotal, SKD_STANDARD.maxScore)
    : null;

  const passedTwk = scoreTwk >= minTwk;
  const passedTiu = scoreTiu >= minTiu;
  const passedTkp = scoreTkp >= minTkp;
  const passedTotal = minTotal !== null ? totalScore >= minTotal : true;
  const isPassed = passedTwk && passedTiu && passedTkp && passedTotal;

  return {
    track,
    scoreTwk,
    scoreTiu,
    scoreTkp,
    totalScore,
    maxTwk,
    maxTiu,
    maxTkp,
    maxTotal,
    minTwk,
    minTiu,
    minTkp,
    minTotal,
    passedTwk,
    passedTiu,
    passedTkp,
    passedTotal,
    isPassed,
    answeredCount,
    totalQuestions: questions.length,
    wrongQuestionIds,
    topicBreakdown: Array.from(topicMap.values()),
  };
}

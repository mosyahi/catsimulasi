import { EXAM_TRACK_RULES, type ExamTrack, type SubtestCode } from "@/config/exam-rules";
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
    } else if (question.subtest === "TIU") {
      scoreTiu += earned;
    } else {
      scoreTkp += earned;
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

  const totalScore = scoreTwk + scoreTiu + scoreTkp;
  const rule = EXAM_TRACK_RULES[track];

  const passedTwk = scoreTwk >= rule.minTwk;
  const passedTiu = scoreTiu >= rule.minTiu;
  const passedTkp = scoreTkp >= rule.minTkp;
  const passedTotal = rule.minTotal ? totalScore >= rule.minTotal : true;
  const isPassed = passedTwk && passedTiu && passedTkp && passedTotal;

  return {
    track,
    scoreTwk,
    scoreTiu,
    scoreTkp,
    totalScore,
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

import type { AnswerKeyEntry, CBTQuestion, StudentAnswerValue } from '../types/cbt';

export interface QuestionEvaluation {
  questionId: string;
  earned: number;
  max: number;
  isCorrect: boolean | null; // null for ungraded written essay
  statusLabel: 'Benar' | 'Sebagian Benar' | 'Salah' | 'Belum Dijawab' | 'Menunggu Koreksi' | 'Dinilai Guru';
}

export interface SubmissionScoreSummary {
  objectiveScore: number;
  objectiveMax: number;
  essayScore: number;
  essayMax: number;
  totalScore: number;
  maxTotalScore: number;
  percentageScore: number;
  perQuestion: Record<string, QuestionEvaluation>;
  ungradedEssayCount: number;
}

export function evaluateSubmission(
  questions: CBTQuestion[],
  keys: Record<string, AnswerKeyEntry>,
  answers: Record<string, StudentAnswerValue>,
  essayMode: 'written' | 'mcq_analysis',
  teacherEssayScores: Record<string, number> = {}
): SubmissionScoreSummary {
  let objectiveScore = 0;
  let objectiveMax = 0;
  let essayScore = 0;
  let essayMax = 0;
  let ungradedEssayCount = 0;
  const perQuestion: Record<string, QuestionEvaluation> = {};

  for (const q of questions) {
    const key = keys[q.id];
    const studentVal = answers[q.id];
    const maxPts = q.maxScore || key?.maxScore || 2;

    if (q.type === 'PG') {
      objectiveMax += maxPts;
      const picked = typeof studentVal === 'string' ? studentVal : '';
      if (!picked) {
        perQuestion[q.id] = { questionId: q.id, earned: 0, max: maxPts, isCorrect: false, statusLabel: 'Belum Dijawab' };
      } else if (key && picked === key.correctOption) {
        objectiveScore += maxPts;
        perQuestion[q.id] = { questionId: q.id, earned: maxPts, max: maxPts, isCorrect: true, statusLabel: 'Benar' };
      } else {
        perQuestion[q.id] = { questionId: q.id, earned: 0, max: maxPts, isCorrect: false, statusLabel: 'Salah' };
      }
    } else if (q.type === 'PGK') {
      objectiveMax += maxPts;
      const pickedArr = Array.isArray(studentVal) ? studentVal : [];
      const correctArr = key?.correctOptions || [];
      if (pickedArr.length === 0) {
        perQuestion[q.id] = { questionId: q.id, earned: 0, max: maxPts, isCorrect: false, statusLabel: 'Belum Dijawab' };
      } else if (correctArr.length > 0) {
        const correctSet = new Set(correctArr);
        const truePositives = pickedArr.filter((x) => correctSet.has(x)).length;
        const falsePositives = pickedArr.filter((x) => !correctSet.has(x)).length;
        const rawFraction = Math.max(0, (truePositives - falsePositives) / correctArr.length);
        const earned = Math.round(rawFraction * maxPts * 100) / 100;
        objectiveScore += earned;
        const isExact = truePositives === correctArr.length && falsePositives === 0;
        perQuestion[q.id] = {
          questionId: q.id,
          earned,
          max: maxPts,
          isCorrect: isExact,
          statusLabel: isExact ? 'Benar' : earned > 0 ? 'Sebagian Benar' : 'Salah',
        };
      }
    } else if (q.type === 'BS') {
      objectiveMax += maxPts;
      const pickedMap =
        studentVal && typeof studentVal === 'object' && !Array.isArray(studentVal)
          ? (studentVal as Record<string, 'Benar' | 'Salah'>)
          : {};
      const expected = key?.correctStatements || [];
      const totalStmts = expected.length || q.statements?.length || 3;
      const answeredCount = Object.keys(pickedMap).length;
      if (answeredCount === 0) {
        perQuestion[q.id] = { questionId: q.id, earned: 0, max: maxPts, isCorrect: false, statusLabel: 'Belum Dijawab' };
      } else {
        let correctCount = 0;
        for (let i = 0; i < totalStmts; i++) {
          if (pickedMap[String(i)] && pickedMap[String(i)] === expected[i]) {
            correctCount++;
          }
        }
        const earned = Math.round((correctCount / totalStmts) * maxPts * 100) / 100;
        objectiveScore += earned;
        const isExact = correctCount === totalStmts;
        perQuestion[q.id] = {
          questionId: q.id,
          earned,
          max: maxPts,
          isCorrect: isExact,
          statusLabel: isExact ? 'Benar' : earned > 0 ? 'Sebagian Benar' : 'Salah',
        };
      }
    } else if (q.type === 'URAIAN') {
      if (essayMode === 'mcq_analysis' && q.options && q.options.length > 0 && key?.correctOption) {
        objectiveMax += maxPts;
        const picked = typeof studentVal === 'string' ? studentVal : '';
        if (!picked) {
          perQuestion[q.id] = { questionId: q.id, earned: 0, max: maxPts, isCorrect: false, statusLabel: 'Belum Dijawab' };
        } else if (picked === key.correctOption) {
          objectiveScore += maxPts;
          perQuestion[q.id] = { questionId: q.id, earned: maxPts, max: maxPts, isCorrect: true, statusLabel: 'Benar' };
        } else {
          perQuestion[q.id] = { questionId: q.id, earned: 0, max: maxPts, isCorrect: false, statusLabel: 'Salah' };
        }
      } else {
        essayMax += maxPts;
        const hasTeacherScore = typeof teacherEssayScores[q.id] === 'number';
        const textAns = typeof studentVal === 'string' ? studentVal.trim() : '';
        if (hasTeacherScore) {
          const earned = Math.min(maxPts, Math.max(0, teacherEssayScores[q.id]));
          essayScore += earned;
          perQuestion[q.id] = {
            questionId: q.id,
            earned,
            max: maxPts,
            isCorrect: earned >= maxPts * 0.7,
            statusLabel: 'Dinilai Guru',
          };
        } else {
          ungradedEssayCount++;
          perQuestion[q.id] = {
            questionId: q.id,
            earned: 0,
            max: maxPts,
            isCorrect: null,
            statusLabel: textAns ? 'Menunggu Koreksi' : 'Belum Dijawab',
          };
        }
      }
    }
  }

  objectiveScore = Math.round(objectiveScore * 100) / 100;
  essayScore = Math.round(essayScore * 100) / 100;
  const totalScore = Math.round((objectiveScore + essayScore) * 100) / 100;
  const maxTotalScore = objectiveMax + essayMax;
  const percentageScore =
    maxTotalScore > 0 ? Math.round((totalScore / maxTotalScore) * 1000) / 10 : 0;

  return {
    objectiveScore,
    objectiveMax,
    essayScore,
    essayMax,
    totalScore,
    maxTotalScore,
    percentageScore,
    perQuestion,
    ungradedEssayCount,
  };
}

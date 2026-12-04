import { BUILT_IN_EXAMS } from '../data/seedExams';
import { hashExamToken } from './examToken';
import { evaluateSubmission } from './scoring';
import type {
  AnswerKeyEntry,
  CBTQuestion,
  ExamMetadata,
  GradeLevel,
  StudentAnswerValue,
  SubmissionDoc,
} from '../types/cbt';

const LOCAL_SUBMISSIONS_KEY = 'nusa_cbt_static_submissions_v1';

function loadLocalSubmissions(): Record<string, SubmissionDoc> {
  try {
    const raw = localStorage.getItem(LOCAL_SUBMISSIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return parsed as Record<string, SubmissionDoc>;
      }
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

function saveLocalSubmissions(map: Record<string, SubmissionDoc>): void {
  try {
    localStorage.setItem(LOCAL_SUBMISSIONS_KEY, JSON.stringify(map));
  } catch {
    // ignore quota errors
  }
}

function slugify(str: string): string {
  return str
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

function getBuiltInMetaList(): ExamMetadata[] {
  const nowIso = new Date().toISOString();
  return BUILT_IN_EXAMS.map((b) => ({
    ...b.meta,
    tokenHash: hashExamToken(b.meta.id, b.meta.token),
    createdBy: 'built-in-seed',
    createdAt: nowIso,
    updatedAt: nowIso,
  })).sort((a, b) => a.grade.localeCompare(b.grade) || a.title.localeCompare(b.title));
}

export function isJsonResponse(res: Response): boolean {
  const ct = res.headers.get('content-type') || '';
  return ct.toLowerCase().includes('application/json');
}

export function localListPublicExams(): ExamMetadata[] {
  return getBuiltInMetaList().filter(
    (m) => m.status === 'published' || m.status === 'closed'
  );
}

export function localStartOrResumeSession(params: {
  examId: string;
  studentName: string;
  studentKelas: GradeLevel;
  studentRombel: string;
  noAbsen: string;
  token?: string;
}):
  | {
      ok: true;
      alreadyCompleted: boolean;
      submission: SubmissionDoc;
      exam: ExamMetadata;
      questions: CBTQuestion[];
    }
  | { ok: false; error: string } {
  const bundle = BUILT_IN_EXAMS.find((b) => b.meta.id === params.examId);
  if (!bundle) {
    return { ok: false, error: 'Paket soal tidak ditemukan.' };
  }
  const nowIso = new Date().toISOString();
  const exam: ExamMetadata = {
    ...bundle.meta,
    createdBy: 'built-in-seed',
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  if (exam.status !== 'published') {
    return { ok: false, error: 'Paket ujian ini belum dibuka atau sudah ditutup.' };
  }

  const cleanName = params.studentName.trim().slice(0, 120);
  const cleanAbsen = params.noAbsen.trim().slice(0, 32);
  const cleanRombel = params.studentRombel.trim().slice(0, 40);
  if (!cleanName || !cleanAbsen) {
    return { ok: false, error: 'Nama lengkap dan nomor absen wajib diisi.' };
  }

  const identitySlug = `${slugify(params.studentKelas)}_${slugify(cleanAbsen)}_${slugify(cleanName)}`;
  const submissionId = `local_${exam.id}__${identitySlug}`;
  const all = loadLocalSubmissions();
  const existing = all[submissionId];

  if (existing) {
    if (existing.status !== 'in_progress') {
      return {
        ok: true,
        alreadyCompleted: true,
        submission: existing,
        exam,
        questions: [],
      };
    }
    return {
      ok: true,
      alreadyCompleted: false,
      submission: existing,
      exam,
      questions: bundle.questions,
    };
  }

  if (exam.requireToken && exam.token.trim().length > 0) {
    const provided = (params.token || '').trim().toUpperCase();
    if (provided !== exam.token.trim().toUpperCase()) {
      return {
        ok: false,
        error: 'Kode token ujian tidak cocok. Periksa kembali token dari guru/pengawas.',
      };
    }
  }

  const questions = bundle.questions;
  const objectiveMax = questions
    .filter(
      (q) =>
        q.type !== 'URAIAN' ||
        (exam.essayMode === 'mcq_analysis' && q.options && q.options.length > 0)
    )
    .reduce((acc, q) => acc + (q.maxScore || 2), 0);
  const essayMax = questions
    .filter(
      (q) =>
        q.type === 'URAIAN' &&
        (exam.essayMode === 'written' || !q.options || q.options.length === 0)
    )
    .reduce((acc, q) => acc + (q.maxScore || 10), 0);

  const nowMs = Date.now();
  const kelasLabel = `Kelas ${params.studentKelas}${cleanRombel ? ` (${cleanRombel})` : ''}`;

  const submission: SubmissionDoc = {
    id: submissionId,
    examId: exam.id,
    examOwnerUid: exam.createdBy,
    examTitle: exam.title,
    examGrade: exam.grade,
    studentUid: `local:${identitySlug}`,
    studentName: cleanName,
    studentNisn: `Absen ${cleanAbsen}`,
    studentKelas: kelasLabel,
    status: 'in_progress',
    answers: {},
    flaggedQuestions: [],
    currentIndex: 0,
    violationCount: 0,
    endTimeMs: nowMs + exam.durationMinutes * 60 * 1000,
    objectiveScore: 0,
    objectiveMax,
    essayScores: {},
    essayFeedback: {},
    essayMax,
    totalScore: 0,
    percentageScore: 0,
    gradedBy: '',
    startedAt: nowIso,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  all[submissionId] = submission;
  saveLocalSubmissions(all);

  return {
    ok: true,
    alreadyCompleted: false,
    submission,
    exam,
    questions,
  };
}

export function localSaveProgress(
  submissionId: string,
  patch: {
    answers: Record<string, StudentAnswerValue>;
    flaggedQuestions: string[];
    currentIndex: number;
    violationCount: number;
  }
): void {
  const all = loadLocalSubmissions();
  const sub = all[submissionId];
  if (!sub || sub.status !== 'in_progress') return;
  sub.answers = patch.answers || {};
  sub.flaggedQuestions = Array.isArray(patch.flaggedQuestions)
    ? patch.flaggedQuestions.slice(0, 100)
    : [];
  sub.currentIndex = Math.max(0, Math.min(100, Number(patch.currentIndex) || 0));
  sub.violationCount = Math.max(0, Math.min(1000, Number(patch.violationCount) || 0));
  sub.updatedAt = new Date().toISOString();
  saveLocalSubmissions(all);
}

export function localSubmitSession(
  submissionId: string,
  payload: {
    answers: Record<string, StudentAnswerValue>;
    flaggedQuestions: string[];
    currentIndex: number;
    violationCount: number;
    fallbackSub?: SubmissionDoc;
  }
): SubmissionDoc | undefined {
  const all = loadLocalSubmissions();
  const sub = all[submissionId] || payload.fallbackSub;
  if (!sub) return undefined;
  if (sub.status !== 'in_progress') return sub;

  sub.answers = payload.answers || sub.answers || {};
  sub.flaggedQuestions = Array.isArray(payload.flaggedQuestions)
    ? payload.flaggedQuestions.slice(0, 100)
    : sub.flaggedQuestions;
  sub.currentIndex = Math.max(0, Math.min(100, Number(payload.currentIndex) || 0));
  sub.violationCount = Math.max(0, Math.min(1000, Number(payload.violationCount) || 0));

  const bundle = BUILT_IN_EXAMS.find((b) => b.meta.id === sub.examId);
  const nowIso = new Date().toISOString();
  sub.submittedAt = nowIso;
  sub.updatedAt = nowIso;

  if (bundle) {
    const evalRes = evaluateSubmission(
      bundle.questions,
      bundle.keys,
      sub.answers,
      bundle.meta.essayMode,
      sub.essayScores
    );
    sub.objectiveScore = evalRes.objectiveScore;
    sub.objectiveMax = evalRes.objectiveMax;
    sub.essayMax = evalRes.essayMax;
    sub.totalScore = evalRes.totalScore;
    sub.percentageScore = evalRes.percentageScore;
    if (bundle.meta.essayMode === 'mcq_analysis' || evalRes.ungradedEssayCount === 0) {
      sub.status = 'graded';
      sub.gradedBy = 'system-auto';
      sub.gradedAt = nowIso;
    } else {
      sub.status = 'submitted';
    }
  } else {
    sub.status = 'submitted';
  }

  all[submissionId] = sub;
  saveLocalSubmissions(all);
  return sub;
}

export function localGetResultsByIds(ids: string[]): Array<{
  submission: SubmissionDoc;
  exam: ExamMetadata | null;
  questions: CBTQuestion[];
  keys: Record<string, AnswerKeyEntry> | null;
}> {
  const all = loadLocalSubmissions();
  const uniqueIds = Array.from(new Set(ids.filter((x) => typeof x === 'string' && x.length > 0)));
  const out: Array<{
    submission: SubmissionDoc;
    exam: ExamMetadata | null;
    questions: CBTQuestion[];
    keys: Record<string, AnswerKeyEntry> | null;
  }> = [];

  for (const id of uniqueIds) {
    const sub = all[id];
    if (!sub || (sub.status !== 'submitted' && sub.status !== 'graded')) continue;
    const bundle = BUILT_IN_EXAMS.find((b) => b.meta.id === sub.examId) || null;
    const exam: ExamMetadata | null = bundle
      ? {
          ...bundle.meta,
          createdBy: 'built-in-seed',
          createdAt: sub.createdAt,
          updatedAt: sub.updatedAt,
        }
      : null;

    const showResult = exam ? exam.showResultToStudent !== false : true;
    const showDiscussion = Boolean(exam?.showDiscussionToStudent);
    const allowDiscussion = showResult && showDiscussion && Boolean(bundle);

    const safeSub: SubmissionDoc = showResult
      ? sub
      : {
          ...sub,
          objectiveScore: 0,
          essayScores: {},
          essayFeedback: {},
          totalScore: 0,
          percentageScore: 0,
        };

    out.push({
      submission: safeSub,
      exam,
      questions: allowDiscussion && bundle ? bundle.questions : [],
      keys: allowDiscussion && bundle ? bundle.keys : null,
    });
  }
  return out;
}

export function localComputeScorePreview(params: {
  examId: string;
  answers: Record<string, StudentAnswerValue>;
  essayScores?: Record<string, number>;
}) {
  const bundle = BUILT_IN_EXAMS.find((b) => b.meta.id === params.examId);
  if (!bundle || bundle.meta.showResultToStudent === false) return null;
  const evalRes = evaluateSubmission(
    bundle.questions,
    bundle.keys,
    params.answers || {},
    bundle.meta.essayMode,
    params.essayScores || {}
  );
  return {
    objectiveScore: evalRes.objectiveScore,
    objectiveMax: evalRes.objectiveMax,
    essayScore: evalRes.essayScore,
    essayMax: evalRes.essayMax,
    totalScore: evalRes.totalScore,
    maxTotalScore: evalRes.maxTotalScore,
    percentageScore: evalRes.percentageScore,
  };
}

export function downloadCsvInBrowser(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
): void {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];
  const bom = '\uFEFF';
  const blob = new Blob([bom + csvLines.join('\r\n')], {
    type: 'text/csv; charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

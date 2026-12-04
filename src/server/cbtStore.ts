import fs from 'fs';
import path from 'path';
import { SEJARAH_X_KEYS, SEJARAH_X_META, SEJARAH_X_QUESTIONS } from '../data/sejarahX';
import { SEJARAH_XI_KEYS, SEJARAH_XI_META, SEJARAH_XI_QUESTIONS } from '../data/sejarahXI';
import { SEJARAH_XII_KEYS, SEJARAH_XII_META, SEJARAH_XII_QUESTIONS } from '../data/sejarahXII';
import { hydrateQuestionsFromFirestore } from '../lib/firestoreQuestions';
import { evaluateSubmission } from '../lib/scoring';
import type {
  AnswerKeyEntry,
  CBTQuestion,
  ExamMetadata,
  StudentAnswerValue,
  SubmissionDoc,
} from '../types/cbt';

export interface StoredExamBundle {
  meta: ExamMetadata;
  questions: CBTQuestion[];
  keys: Record<string, AnswerKeyEntry>;
}

interface StoreFileShape {
  exams: Record<string, StoredExamBundle>;
  submissions: Record<string, SubmissionDoc>;
  teacherEmails: string[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.join(DATA_DIR, 'cbt-store.json');

function buildInitialExams(): Record<string, StoredExamBundle> {
  const nowIso = new Date().toISOString();
  const makeBundle = (
    meta: Omit<ExamMetadata, 'createdBy' | 'createdAt' | 'updatedAt'>,
    questions: CBTQuestion[],
    keys: Record<string, AnswerKeyEntry>
  ): StoredExamBundle => ({
    meta: {
      ...meta,
      createdBy: 'system-seed',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    questions: hydrateQuestionsFromFirestore(questions),
    keys,
  });

  return {
    [SEJARAH_X_META.id]: makeBundle(SEJARAH_X_META, SEJARAH_X_QUESTIONS, SEJARAH_X_KEYS),
    [SEJARAH_XI_META.id]: makeBundle(SEJARAH_XI_META, SEJARAH_XI_QUESTIONS, SEJARAH_XI_KEYS),
    [SEJARAH_XII_META.id]: makeBundle(SEJARAH_XII_META, SEJARAH_XII_QUESTIONS, SEJARAH_XII_KEYS),
  };
}

let storeCache: StoreFileShape | null = null;

function loadStore(): StoreFileShape {
  if (storeCache) return storeCache;
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<StoreFileShape>;
      const normalizedExams: Record<string, StoredExamBundle> = {};
      if (parsed.exams && Object.keys(parsed.exams).length > 0) {
        for (const [id, bundle] of Object.entries(parsed.exams)) {
          normalizedExams[id] = {
            ...bundle,
            meta: {
              ...bundle.meta,
              showResultToStudent: bundle.meta.showResultToStudent !== false,
              showDiscussionToStudent: Boolean(bundle.meta.showDiscussionToStudent),
            },
          };
        }
      }
      storeCache = {
        exams:
          Object.keys(normalizedExams).length > 0
            ? normalizedExams
            : buildInitialExams(),
        submissions: parsed.submissions || {},
        teacherEmails: Array.isArray(parsed.teacherEmails) ? parsed.teacherEmails : [],
      };
      return storeCache;
    }
  } catch (err) {
    console.error('Failed to read CBT store, initializing fresh store:', err);
  }

  storeCache = {
    exams: buildInitialExams(),
    submissions: {},
    teacherEmails: [],
  };
  persistStore();
  return storeCache;
}

function persistStore(): void {
  if (!storeCache) return;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${STORE_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(storeCache, null, 2), 'utf-8');
    fs.renameSync(tmpPath, STORE_PATH);
  } catch (err) {
    console.error('Failed to persist CBT store:', err);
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

export function listPublicExams(): ExamMetadata[] {
  const store = loadStore();
  return Object.values(store.exams)
    .map((b) => b.meta)
    .filter((m) => m.status === 'published' || m.status === 'closed')
    .sort((a, b) => a.grade.localeCompare(b.grade) || a.title.localeCompare(b.title));
}

export function getStoredExam(examId: string): StoredExamBundle | undefined {
  const store = loadStore();
  return store.exams[examId];
}

export function upsertStoredExam(bundle: StoredExamBundle): void {
  const store = loadStore();
  store.exams[bundle.meta.id] = {
    meta: {
      ...bundle.meta,
      showResultToStudent: bundle.meta.showResultToStudent !== false,
      showDiscussionToStudent: Boolean(bundle.meta.showDiscussionToStudent),
    },
    questions: hydrateQuestionsFromFirestore(bundle.questions),
    keys: bundle.keys,
  };
  persistStore();
}

export function patchStoredExamMeta(
  examId: string,
  patch: Partial<ExamMetadata>
): ExamMetadata | null {
  const store = loadStore();
  const existing = store.exams[examId];
  if (!existing) return null;
  existing.meta = {
    ...existing.meta,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  persistStore();
  return existing.meta;
}

export function deleteStoredExam(examId: string): void {
  const store = loadStore();
  delete store.exams[examId];
  persistStore();
}

export function setTeacherEmailsWhitelist(emails: string[]): void {
  const store = loadStore();
  store.teacherEmails = emails.map((e) => e.trim().toLowerCase()).filter(Boolean);
  persistStore();
}

export function isAllowedTeacherEmail(email: string): boolean {
  const clean = email.trim().toLowerCase();
  if (clean === 'wikwikeuy@gmail.com') return true;
  const store = loadStore();
  return store.teacherEmails.includes(clean);
}

export function startOrResumeGuestSession(params: {
  examId: string;
  studentName: string;
  studentKelas: 'X' | 'XI' | 'XII';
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
  | { ok: false; status: number; error: string } {
  const store = loadStore();
  const bundle = store.exams[params.examId];
  if (!bundle) {
    return { ok: false, status: 404, error: 'Paket soal tidak ditemukan di server.' };
  }
  const exam = bundle.meta;
  if (exam.status !== 'published') {
    return { ok: false, status: 403, error: 'Paket ujian ini belum dibuka atau sudah ditutup.' };
  }

  const cleanName = params.studentName.trim().slice(0, 120);
  const cleanAbsen = params.noAbsen.trim().slice(0, 32);
  const cleanRombel = params.studentRombel.trim().slice(0, 40);
  if (!cleanName || !cleanAbsen) {
    return { ok: false, status: 400, error: 'Nama lengkap dan nomor absen wajib diisi.' };
  }

  const identitySlug = `${slugify(params.studentKelas)}_${slugify(cleanAbsen)}_${slugify(cleanName)}`;
  const submissionId = `guest_${exam.id}__${identitySlug}`;
  const existing = store.submissions[submissionId];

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
        status: 403,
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
  const nowIso = new Date(nowMs).toISOString();
  const kelasLabel = `Kelas ${params.studentKelas}${cleanRombel ? ` (${cleanRombel})` : ''}`;

  const submission: SubmissionDoc = {
    id: submissionId,
    examId: exam.id,
    examOwnerUid: exam.createdBy,
    examTitle: exam.title,
    examGrade: exam.grade,
    studentUid: `guest:${identitySlug}`,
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

  store.submissions[submissionId] = submission;
  persistStore();

  return {
    ok: true,
    alreadyCompleted: false,
    submission,
    exam,
    questions,
  };
}

export function saveGuestProgress(
  submissionId: string,
  patch: {
    answers: Record<string, StudentAnswerValue>;
    flaggedQuestions: string[];
    currentIndex: number;
    violationCount: number;
  }
): { ok: true; submission: SubmissionDoc } | { ok: false; status: number; error: string } {
  const store = loadStore();
  const sub = store.submissions[submissionId];
  if (!sub) {
    return { ok: false, status: 404, error: 'Sesi ujian tidak ditemukan.' };
  }
  if (sub.status !== 'in_progress') {
    return { ok: false, status: 409, error: 'Ujian sudah dikumpulkan.' };
  }

  sub.answers = patch.answers || {};
  sub.flaggedQuestions = Array.isArray(patch.flaggedQuestions)
    ? patch.flaggedQuestions.slice(0, 100)
    : [];
  sub.currentIndex = Math.max(0, Math.min(100, Number(patch.currentIndex) || 0));
  sub.violationCount = Math.max(0, Math.min(1000, Number(patch.violationCount) || 0));
  sub.updatedAt = new Date().toISOString();
  persistStore();

  return { ok: true, submission: sub };
}

export function submitGuestSession(
  submissionId: string,
  payload: {
    answers: Record<string, StudentAnswerValue>;
    flaggedQuestions: string[];
    currentIndex: number;
    violationCount: number;
  }
): { ok: true; submission: SubmissionDoc } | { ok: false; status: number; error: string } {
  const store = loadStore();
  const sub = store.submissions[submissionId];
  if (!sub) {
    return { ok: false, status: 404, error: 'Sesi ujian tidak ditemukan.' };
  }
  if (sub.status !== 'in_progress') {
    return { ok: true, submission: sub };
  }

  sub.answers = payload.answers || sub.answers || {};
  sub.flaggedQuestions = Array.isArray(payload.flaggedQuestions)
    ? payload.flaggedQuestions.slice(0, 100)
    : sub.flaggedQuestions;
  sub.currentIndex = Math.max(0, Math.min(100, Number(payload.currentIndex) || 0));
  sub.violationCount = Math.max(0, Math.min(1000, Number(payload.violationCount) || 0));

  const bundle = store.exams[sub.examId];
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

  persistStore();
  return { ok: true, submission: sub };
}

export function getGuestResultsByIds(ids: string[]): Array<{
  submission: SubmissionDoc;
  exam: ExamMetadata | null;
  questions: CBTQuestion[];
  keys: Record<string, AnswerKeyEntry> | null;
}> {
  const store = loadStore();
  const out: Array<{
    submission: SubmissionDoc;
    exam: ExamMetadata | null;
    questions: CBTQuestion[];
    keys: Record<string, AnswerKeyEntry> | null;
  }> = [];

  const uniqueIds = Array.from(new Set(ids.filter((id) => typeof id === 'string' && id.length > 0)));
  for (const id of uniqueIds) {
    const sub = store.submissions[id];
    if (!sub || (sub.status !== 'submitted' && sub.status !== 'graded')) continue;
    const bundle = store.exams[sub.examId] || null;
    const showResult = bundle ? bundle.meta.showResultToStudent !== false : true;
    const showDiscussion = Boolean(bundle?.meta.showDiscussionToStudent);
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
      exam: bundle ? bundle.meta : null,
      questions: allowDiscussion && bundle ? bundle.questions : [],
      keys: allowDiscussion && bundle ? bundle.keys : null,
    });
  }
  return out;
}

export function computeScorePreview(params: {
  examId: string;
  answers: Record<string, StudentAnswerValue>;
  essayScores?: Record<string, number>;
}):
  | {
      ok: true;
      summary: {
        objectiveScore: number;
        objectiveMax: number;
        essayScore: number;
        essayMax: number;
        totalScore: number;
        maxTotalScore: number;
        percentageScore: number;
        ungradedEssayCount: number;
      };
    }
  | { ok: false; status: number; error: string } {
  const store = loadStore();
  const bundle = store.exams[params.examId];
  if (!bundle) {
    return { ok: false, status: 404, error: 'Paket ujian tidak ditemukan.' };
  }
  if (bundle.meta.showResultToStudent === false) {
    return { ok: false, status: 403, error: 'Hasil ujian sementara ditutup oleh guru.' };
  }
  const evalRes = evaluateSubmission(
    bundle.questions,
    bundle.keys,
    params.answers || {},
    bundle.meta.essayMode,
    params.essayScores || {}
  );
  return {
    ok: true,
    summary: {
      objectiveScore: evalRes.objectiveScore,
      objectiveMax: evalRes.objectiveMax,
      essayScore: evalRes.essayScore,
      essayMax: evalRes.essayMax,
      totalScore: evalRes.totalScore,
      maxTotalScore: evalRes.maxTotalScore,
      percentageScore: evalRes.percentageScore,
      ungradedEssayCount: evalRes.ungradedEssayCount,
    },
  };
}

export function listAllGuestSubmissions(): SubmissionDoc[] {
  const store = loadStore();
  return Object.values(store.submissions).sort(
    (a, b) => (b.endTimeMs || 0) - (a.endTimeMs || 0)
  );
}

export function gradeGuestSubmission(
  submissionId: string,
  payload: {
    essayScores: Record<string, number>;
    essayFeedback: Record<string, string>;
    gradedBy: string;
  }
): SubmissionDoc | null {
  const store = loadStore();
  const sub = store.submissions[submissionId];
  const bundle = sub ? store.exams[sub.examId] : undefined;
  if (!sub || !bundle) return null;

  sub.essayScores = payload.essayScores || {};
  sub.essayFeedback = payload.essayFeedback || {};

  const evalRes = evaluateSubmission(
    bundle.questions,
    bundle.keys,
    sub.answers || {},
    bundle.meta.essayMode,
    sub.essayScores
  );
  const nowIso = new Date().toISOString();
  sub.objectiveScore = evalRes.objectiveScore;
  sub.objectiveMax = evalRes.objectiveMax;
  sub.essayMax = evalRes.essayMax;
  sub.totalScore = evalRes.totalScore;
  sub.percentageScore = evalRes.percentageScore;
  sub.status = 'graded';
  sub.gradedBy = payload.gradedBy;
  sub.gradedAt = nowIso;
  sub.updatedAt = nowIso;

  persistStore();
  return sub;
}

export function deleteGuestSubmission(submissionId: string): boolean {
  const store = loadStore();
  if (!store.submissions[submissionId]) return false;
  delete store.submissions[submissionId];
  persistStore();
  return true;
}

export function getGuestSubmissionBundleForTeacher(submissionId: string): {
  submission: SubmissionDoc;
  questions: CBTQuestion[];
  keys: Record<string, AnswerKeyEntry>;
  exam: ExamMetadata;
} | null {
  const store = loadStore();
  const sub = store.submissions[submissionId];
  const bundle = sub ? store.exams[sub.examId] : undefined;
  if (!sub || !bundle) return null;
  return {
    submission: sub,
    questions: bundle.questions,
    keys: bundle.keys,
    exam: bundle.meta,
  };
}

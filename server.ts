import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {
  computeScorePreview,
  deleteGuestSubmission,
  deleteStoredExam,
  getGuestResultsByIds,
  getGuestSubmissionBundleForTeacher,
  gradeGuestSubmission,
  isAllowedTeacherEmail,
  listAllGuestSubmissions,
  listPublicExams,
  patchStoredExamMeta,
  saveGuestProgress,
  setTeacherEmailsWhitelist,
  startOrResumeGuestSession,
  submitGuestSession,
  upsertStoredExam,
  type StoredExamBundle,
} from './src/server/cbtStore';
import type { ExamMetadata, StudentAnswerValue } from './src/types/cbt';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getFirebaseApiKey(): string {
  try {
    const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
    const raw = fs.readFileSync(cfgPath, 'utf-8');
    const parsed = JSON.parse(raw) as { apiKey?: string };
    return parsed.apiKey || '';
  } catch {
    return '';
  }
}

async function verifyTeacherBearer(
  authHeader: string | undefined
): Promise<{ uid: string; email: string } | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const idToken = authHeader.slice(7).trim();
  const apiKey = getFirebaseApiKey();
  if (!idToken || !apiKey) return null;

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const u = data.users?.[0];
    if (!u?.localId || !u.email || !u.emailVerified) return null;
    if (!isAllowedTeacherEmail(u.email)) return null;
    return { uid: u.localId, email: u.email };
  } catch {
    return null;
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '6mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      serverTimeMs: Date.now(),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/time', (_req, res) => {
    res.json({
      serverTimeMs: Date.now(),
      iso: new Date().toISOString(),
    });
  });

  // --- Public / Direct Student CBT Endpoints ---
  app.get('/api/cbt/exams', (_req, res) => {
    res.json({ exams: listPublicExams() });
  });

  app.post('/api/cbt/session/start', (req, res) => {
    const { examId, studentName, studentKelas, studentRombel, noAbsen, token } =
      req.body as {
        examId?: string;
        studentName?: string;
        studentKelas?: 'X' | 'XI' | 'XII';
        studentRombel?: string;
        noAbsen?: string;
        token?: string;
      };

    if (!examId || !studentName || !studentKelas || !noAbsen) {
      res.status(400).json({
        error: 'Identitas siswa (nama, kelas, nomor absen) dan paket soal wajib dilengkapi.',
      });
      return;
    }

    const result = startOrResumeGuestSession({
      examId,
      studentName,
      studentKelas,
      studentRombel: studentRombel || '',
      noAbsen,
      token,
    });

    if (result.ok === false) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    res.json(result);
  });

  app.patch('/api/cbt/session/:submissionId/progress', (req, res) => {
    const { submissionId } = req.params;
    const { answers, flaggedQuestions, currentIndex, violationCount } = req.body as {
      answers?: Record<string, StudentAnswerValue>;
      flaggedQuestions?: string[];
      currentIndex?: number;
      violationCount?: number;
    };

    const result = saveGuestProgress(submissionId, {
      answers: answers || {},
      flaggedQuestions: flaggedQuestions || [],
      currentIndex: currentIndex || 0,
      violationCount: violationCount || 0,
    });

    if (result.ok === false) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    res.json({ submission: result.submission });
  });

  app.post('/api/cbt/session/:submissionId/submit', (req, res) => {
    const { submissionId } = req.params;
    const { answers, flaggedQuestions, currentIndex, violationCount } = req.body as {
      answers?: Record<string, StudentAnswerValue>;
      flaggedQuestions?: string[];
      currentIndex?: number;
      violationCount?: number;
    };

    const result = submitGuestSession(submissionId, {
      answers: answers || {},
      flaggedQuestions: flaggedQuestions || [],
      currentIndex: currentIndex || 0,
      violationCount: violationCount || 0,
    });

    if (result.ok === false) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    res.json({ submission: result.submission });
  });

  app.post('/api/cbt/student/results', (req, res) => {
    const { ids } = req.body as { ids?: string[] };
    if (!Array.isArray(ids)) {
      res.json({ results: [] });
      return;
    }
    res.json({ results: getGuestResultsByIds(ids.slice(0, 50)) });
  });

  app.post('/api/cbt/score-preview', (req, res) => {
    const { examId, answers, essayScores } = req.body as {
      examId?: string;
      answers?: Record<string, StudentAnswerValue>;
      essayScores?: Record<string, number>;
    };
    if (!examId) {
      res.status(400).json({ error: 'examId wajib diisi.' });
      return;
    }
    const result = computeScorePreview({
      examId,
      answers: answers || {},
      essayScores: essayScores || {},
    });
    if (result.ok === false) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ summary: result.summary });
  });

  // --- Teacher / Admin Protected Endpoints ---
  app.get('/api/cbt/teacher/submissions', async (req, res) => {
    const teacher = await verifyTeacherBearer(req.headers.authorization);
    if (!teacher) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    res.json({ submissions: listAllGuestSubmissions() });
  });

  app.get('/api/cbt/teacher/submissions/:submissionId', async (req, res) => {
    const teacher = await verifyTeacherBearer(req.headers.authorization);
    if (!teacher) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const detail = getGuestSubmissionBundleForTeacher(req.params.submissionId);
    if (!detail) {
      res.status(404).json({ error: 'Submission not found' });
      return;
    }
    res.json(detail);
  });

  app.post('/api/cbt/teacher/submissions/:submissionId/grade', async (req, res) => {
    const teacher = await verifyTeacherBearer(req.headers.authorization);
    if (!teacher) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const { essayScores, essayFeedback } = req.body as {
      essayScores?: Record<string, number>;
      essayFeedback?: Record<string, string>;
    };
    const updated = gradeGuestSubmission(req.params.submissionId, {
      essayScores: essayScores || {},
      essayFeedback: essayFeedback || {},
      gradedBy: teacher.uid,
    });
    if (!updated) {
      res.status(404).json({ error: 'Submission or exam not found' });
      return;
    }
    res.json({ submission: updated });
  });

  app.delete('/api/cbt/teacher/submissions/:submissionId', async (req, res) => {
    const teacher = await verifyTeacherBearer(req.headers.authorization);
    if (!teacher) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    deleteGuestSubmission(req.params.submissionId);
    res.json({ deleted: true });
  });

  app.post('/api/cbt/teacher/sync-exam', async (req, res) => {
    const teacher = await verifyTeacherBearer(req.headers.authorization);
    if (!teacher) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const { bundle, metaPatch, examId } = req.body as {
      bundle?: StoredExamBundle;
      metaPatch?: Partial<ExamMetadata>;
      examId?: string;
    };
    if (bundle) {
      upsertStoredExam(bundle);
      res.json({ ok: true });
      return;
    }
    if (examId && metaPatch) {
      const meta = patchStoredExamMeta(examId, metaPatch);
      res.json({ ok: Boolean(meta), meta });
      return;
    }
    res.status(400).json({ error: 'Invalid sync payload' });
  });

  app.delete('/api/cbt/teacher/exam/:examId', async (req, res) => {
    const teacher = await verifyTeacherBearer(req.headers.authorization);
    if (!teacher) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    deleteStoredExam(req.params.examId);
    res.json({ ok: true });
  });

  app.post('/api/cbt/teacher/whitelist', async (req, res) => {
    const teacher = await verifyTeacherBearer(req.headers.authorization);
    if (!teacher) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const { emails } = req.body as { emails?: string[] };
    if (Array.isArray(emails)) {
      setTeacherEmailsWhitelist(emails);
    }
    res.json({ ok: true });
  });

  app.post('/api/export/csv', (req, res) => {
    const { filename, headers, rows } = req.body as {
      filename?: string;
      headers?: string[];
      rows?: Array<Array<string | number>>;
    };

    if (!Array.isArray(headers) || !Array.isArray(rows)) {
      res.status(400).json({ error: 'Invalid CSV payload' });
      return;
    }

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

    const safeName = (filename || 'rekap-nilai-cbt.csv').replace(/[^a-zA-Z0-9_.-]/g, '_');
    const bom = '\uFEFF';

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
    res.send(bom + csvLines.join('\r\n'));
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NusaCBT server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckSquare,
  DatabaseZap,
  Download,
  Edit3,
  Eye,
  Plus,
  RotateCcw,
  Search,
  ShieldPlus,
  Trash2,
  Users,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { buildPublicExamData } from '../lib/examToken';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { hydrateQuestionsFromFirestore } from '../lib/firestoreQuestions';
import { downloadCsvInBrowser, isJsonResponse } from '../lib/localCbtFallback';
import { evaluateSubmission } from '../lib/scoring';
import type {
  AnswerKeyBundleDoc,
  ExamMetadata,
  ExamPaperDoc,
  SubmissionDoc,
} from '../types/cbt';
import { ConfirmDialog } from './ConfirmDialog';
import { TeacherGradingDrawer } from './TeacherGradingDrawer';
import { TeacherQuestionEditorModal } from './TeacherQuestionEditorModal';

interface TeacherAdminRecord {
  uid: string;
  email: string;
  name: string;
  role: 'admin' | 'teacher';
}

interface TeacherDashboardProps {
  adminUid: string;
  isBootstrappedAdmin: boolean;
  exams: ExamMetadata[];
  seeding: boolean;
  onSeedBuiltIn: () => Promise<void>;
  onSwitchToStudentPreview: () => void;
}

function formatDateTime(val: unknown): string {
  if (!val) return '—';
  try {
    let d: Date | null = null;
    if (typeof val === 'string' || typeof val === 'number') {
      d = new Date(val);
    } else if (typeof val === 'object' && val !== null && 'toDate' in val) {
      d = (val as { toDate: () => Date }).toDate();
    }
    if (!d || Number.isNaN(d.getTime())) return '—';
    return d.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  adminUid,
  isBootstrappedAdmin,
  exams,
  seeding,
  onSeedBuiltIn,
  onSwitchToStudentPreview,
}) => {
  const [activeTab, setActiveTab] = useState<'exams' | 'monitoring' | 'grades' | 'admins'>('exams');
  const [firestoreSubmissions, setFirestoreSubmissions] = useState<SubmissionDoc[]>([]);
  const [guestSubmissions, setGuestSubmissions] = useState<SubmissionDoc[]>([]);
  const [adminsList, setAdminsList] = useState<TeacherAdminRecord[]>([]);

  // Filters in monitoring & grade history
  const [filterExamId, setFilterExamId] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterGrade, setFilterGrade] = useState<string>('ALL');
  const [searchText, setSearchText] = useState<string>('');

  // Modals / Drawers
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<ExamMetadata | null>(null);
  const [gradingSub, setGradingSub] = useState<SubmissionDoc | null>(null);
  const [deleteExamTarget, setDeleteExamTarget] = useState<ExamMetadata | null>(null);
  const [resetSubTarget, setResetSubTarget] = useState<SubmissionDoc | null>(null);
  const [autoGradingExamId, setAutoGradingExamId] = useState<string | null>(null);
  const [exportingCsv, setExportingCsv] = useState(false);

  // Add teacher form
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');

  const fetchGuestSubmissions = async () => {
    try {
      const idToken = await auth.currentUser?.getIdToken();
      if (!idToken) return;
      const res = await fetch('/api/cbt/teacher/submissions', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (res.ok && isJsonResponse(res)) {
        const data = (await res.json()) as { submissions?: SubmissionDoc[] };
        setGuestSubmissions(data.submissions || []);
      }
    } catch {
      // ignore transient poll failure or static hosting 404
    }
  };

  // Real-time Firestore submissions listener
  useEffect(() => {
    const q = isBootstrappedAdmin
      ? query(collection(db, 'submissions'))
      : query(collection(db, 'submissions'), where('examOwnerUid', '==', adminUid));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: SubmissionDoc[] = [];
        snap.forEach((docSnap) => {
          list.push(docSnap.data() as SubmissionDoc);
        });
        setFirestoreSubmissions(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'submissions');
      }
    );
    return () => unsub();
  }, [adminUid, isBootstrappedAdmin]);

  // Poll direct-entry student submissions from server store
  useEffect(() => {
    void fetchGuestSubmissions();
    const timer = window.setInterval(() => {
      void fetchGuestSubmissions();
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  const submissions = useMemo(() => {
    const byId = new Map<string, SubmissionDoc>();
    for (const s of guestSubmissions) byId.set(s.id, s);
    for (const s of firestoreSubmissions) byId.set(s.id, s);
    const merged = Array.from(byId.values());
    merged.sort((a, b) => (b.endTimeMs || 0) - (a.endTimeMs || 0));
    return merged;
  }, [guestSubmissions, firestoreSubmissions]);

  // Admins list listener (for bootstrapped admin)
  useEffect(() => {
    if (!isBootstrappedAdmin) return;
    const unsub = onSnapshot(
      collection(db, 'admins'),
      (snap) => {
        const list: TeacherAdminRecord[] = [];
        snap.forEach((d) => list.push(d.data() as TeacherAdminRecord));
        setAdminsList(list);
        void (async () => {
          try {
            const idToken = await auth.currentUser?.getIdToken();
            if (idToken) {
              await fetch('/api/cbt/teacher/whitelist', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${idToken}`,
                },
                body: JSON.stringify({ emails: list.map((x) => x.email) }),
              });
            }
          } catch {
            // ignore
          }
        })();
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'admins');
      }
    );
    return () => unsub();
  }, [isBootstrappedAdmin]);

  const examsById = useMemo(() => {
    const map: Record<string, ExamMetadata> = {};
    for (const ex of exams) map[ex.id] = ex;
    return map;
  }, [exams]);

  const filteredSubmissions = useMemo(() => {
    const qLower = searchText.trim().toLowerCase();
    return submissions.filter((s) => {
      if (filterExamId !== 'ALL' && s.examId !== filterExamId) return false;
      if (filterStatus !== 'ALL' && s.status !== filterStatus) return false;
      if (qLower) {
        const match =
          s.studentName.toLowerCase().includes(qLower) ||
          s.studentNisn.toLowerCase().includes(qLower) ||
          s.studentKelas.toLowerCase().includes(qLower);
        if (!match) return false;
      }
      return true;
    });
  }, [submissions, filterExamId, filterStatus, searchText]);

  const completedSubmissions = useMemo(
    () => submissions.filter((s) => s.status === 'submitted' || s.status === 'graded'),
    [submissions]
  );

  const filteredGradeHistory = useMemo(() => {
    const qLower = searchText.trim().toLowerCase();
    return completedSubmissions.filter((s) => {
      if (filterExamId !== 'ALL' && s.examId !== filterExamId) return false;
      if (filterGrade !== 'ALL' && s.examGrade !== filterGrade) return false;
      if (qLower) {
        const match =
          s.studentName.toLowerCase().includes(qLower) ||
          s.studentNisn.toLowerCase().includes(qLower) ||
          s.studentKelas.toLowerCase().includes(qLower) ||
          s.examTitle.toLowerCase().includes(qLower);
        if (!match) return false;
      }
      return true;
    });
  }, [completedSubmissions, filterExamId, filterGrade, searchText]);

  const gradeStats = useMemo(() => {
    const graded = filteredGradeHistory.filter((s) => s.status === 'graded');
    const pending = filteredGradeHistory.filter((s) => s.status === 'submitted').length;
    const avg =
      graded.length > 0
        ? Math.round(
            (graded.reduce((acc, s) => acc + (s.percentageScore || 0), 0) / graded.length) * 10
          ) / 10
        : null;
    const highest =
      graded.length > 0
        ? Math.max(...graded.map((s) => s.percentageScore || 0))
        : null;
    return {
      total: filteredGradeHistory.length,
      gradedCount: graded.length,
      pendingCount: pending,
      avg,
      highest,
    };
  }, [filteredGradeHistory]);

  const handlePatchExam = async (
    examId: string,
    patch: Partial<
      Pick<
        ExamMetadata,
        | 'status'
        | 'requireToken'
        | 'token'
        | 'showResultToStudent'
        | 'showDiscussionToStudent'
        | 'essayMode'
        | 'shuffleQuestions'
        | 'durationMinutes'
      >
    >
  ) => {
    try {
      await updateDoc(doc(db, 'exams', examId), {
        ...patch,
        updatedAt: serverTimestamp(),
      });

      const currentExam = examsById[examId];
      if (currentExam) {
        const mergedExam = { ...currentExam, ...patch };
        const publicPayload = buildPublicExamData(mergedExam);
        const publicRef = doc(db, 'publicExams', examId);
        const publicSnap = await getDoc(publicRef);
        if (publicSnap.exists()) {
          await updateDoc(publicRef, {
            ...publicPayload,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(publicRef, {
            ...publicPayload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }

      try {
        const idToken = await auth.currentUser?.getIdToken();
        if (idToken) {
          await fetch('/api/cbt/teacher/sync-exam', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${idToken}`,
            },
            body: JSON.stringify({ examId, metaPatch: patch }),
          });
        }
      } catch {
        // non-fatal
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `exams/${examId}`);
    }
  };

  const handleDeleteExam = async () => {
    if (!deleteExamTarget) return;
    const examId = deleteExamTarget.id;
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'exams', examId));
      batch.delete(doc(db, 'publicExams', examId));
      batch.delete(doc(db, 'examPapers', examId));
      batch.delete(doc(db, 'answerKeys', examId));
      await batch.commit();
      try {
        const idToken = await auth.currentUser?.getIdToken();
        if (idToken) {
          await fetch(`/api/cbt/teacher/exam/${encodeURIComponent(examId)}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${idToken}` },
          });
        }
      } catch {
        // non-fatal
      }
      setDeleteExamTarget(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `exams/${examId}`);
    }
  };

  const handleResetSubmission = async () => {
    if (!resetSubTarget) return;
    try {
      if (resetSubTarget.id.startsWith('guest_')) {
        const idToken = await auth.currentUser?.getIdToken();
        await fetch(
          `/api/cbt/teacher/submissions/${encodeURIComponent(resetSubTarget.id)}`,
          {
            method: 'DELETE',
            headers: idToken ? { Authorization: `Bearer ${idToken}` } : {},
          }
        );
        await fetchGuestSubmissions();
      } else {
        await deleteDoc(doc(db, 'submissions', resetSubTarget.id));
      }
      setResetSubTarget(null);
    } catch (error) {
      if (!resetSubTarget.id.startsWith('guest_')) {
        handleFirestoreError(error, OperationType.DELETE, `submissions/${resetSubTarget.id}`);
      }
    }
  };

  const handleAutoGradeExamSubmissions = useCallback(async (examId: string) => {
    const targetExam = examsById[examId];
    if (!targetExam) return;
    const targets = firestoreSubmissions.filter(
      (s) => s.examId === examId && s.status === 'submitted'
    );
    if (targets.length === 0) return;

    setAutoGradingExamId(examId);
    try {
      const [paperSnap, keySnap] = await Promise.all([
        getDoc(doc(db, 'examPapers', examId)),
        getDoc(doc(db, 'answerKeys', examId)),
      ]);
      if (!paperSnap.exists() || !keySnap.exists()) return;
      const qs = hydrateQuestionsFromFirestore(
        (paperSnap.data() as ExamPaperDoc).questions || []
      );
      const keys = (keySnap.data() as AnswerKeyBundleDoc).keys || {};

      for (const sub of targets) {
        const evalRes = evaluateSubmission(
          qs,
          keys,
          sub.answers || {},
          targetExam.essayMode,
          sub.essayScores || {}
        );
        const allAutoGraded =
          targetExam.essayMode === 'mcq_analysis' || evalRes.ungradedEssayCount === 0;
        await updateDoc(doc(db, 'submissions', sub.id), {
          objectiveScore: evalRes.objectiveScore,
          objectiveMax: evalRes.objectiveMax,
          essayMax: evalRes.essayMax,
          totalScore: evalRes.totalScore,
          percentageScore: evalRes.percentageScore,
          ...(allAutoGraded
            ? {
                status: 'graded',
                gradedBy: adminUid,
                gradedAt: serverTimestamp(),
              }
            : {
                gradedBy: 'auto-objective',
              }),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `submissions`);
    } finally {
      setAutoGradingExamId(null);
    }
  }, [adminUid, examsById, firestoreSubmissions]);

  const autoEvaluatedIdsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    const pendingByExam = new Set<string>();
    for (const sub of firestoreSubmissions) {
      if (
        sub.status === 'submitted' &&
        sub.gradedBy === '' &&
        !autoEvaluatedIdsRef.current.has(sub.id)
      ) {
        autoEvaluatedIdsRef.current.add(sub.id);
        pendingByExam.add(sub.examId);
      }
    }
    for (const exId of pendingByExam) {
      if (examsById[exId]) {
        void handleAutoGradeExamSubmissions(exId);
      }
    }
  }, [firestoreSubmissions, examsById, handleAutoGradeExamSubmissions]);

  const handleExportCsv = async (targetSubs: SubmissionDoc[] = filteredSubmissions) => {
    setExportingCsv(true);
    try {
      const headers = [
        'Nama Peserta',
        'No. Absen / NISN',
        'Kelas',
        'Paket Ujian',
        'Status',
        'Terjawab',
        'Pelanggaran Tab',
        'Skor Objektif',
        'Total Poin',
        'Nilai Akhir (0-100)',
      ];
      const rows = targetSubs.map((s) => [
        s.studentName,
        s.studentNisn,
        s.studentKelas,
        s.examTitle,
        s.status,
        Object.keys(s.answers || {}).length,
        s.violationCount,
        s.objectiveScore,
        s.totalScore,
        s.percentageScore,
      ]);

      const fileName = `rekap-nilai-cbt-${new Date().toISOString().slice(0, 10)}.csv`;
      try {
        const res = await fetch('/api/export/csv', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: fileName,
            headers,
            rows,
          }),
        });
        const isCsv = (res.headers.get('content-type') || '').includes('text/csv');
        if (!res.ok || !isCsv) {
          downloadCsvInBrowser(fileName, headers, rows);
          return;
        }
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      } catch {
        downloadCsvInBrowser(fileName, headers, rows);
      }
    } finally {
      setExportingCsv(false);
    }
  };

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    const uid = newAdminUid.trim();
    const email = newAdminEmail.trim();
    const name = newAdminName.trim();
    if (!uid || !email || !name) return;
    try {
      await setDoc(doc(db, 'admins', uid), {
        uid,
        email,
        name,
        role: 'teacher',
        createdAt: serverTimestamp(),
      });
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `admins/${uid}`);
    }
  };

  const handleRemoveTeacher = async (uid: string) => {
    if (uid === adminUid) return;
    try {
      await deleteDoc(doc(db, 'admins', uid));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Panel Guru &amp; Manajemen CBT
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Kelola paket ujian, sinkronkan bank soal ke database, pantau pengerjaan real-time, dan koreksi uraian.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onSwitchToStudentPreview}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Eye className="w-4 h-4" />
            Pratinjau Siswa
          </button>
          <button
            type="button"
            onClick={onSeedBuiltIn}
            disabled={seeding}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-blue-200 bg-blue-50 text-blue-800 text-sm font-semibold hover:bg-blue-100 cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <DatabaseZap className="w-4 h-4" />
            {seeding ? 'Mengunggah 120 Soal...' : 'Sinkron Bank Soal X–XII'}
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingExam(null);
              setEditorOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Buat Ujian Baru
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('exams')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'exams'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Paket Ujian ({exams.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('monitoring')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'monitoring'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Monitoring &amp; Koreksi ({submissions.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('grades')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'grades'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Riwayat Nilai ({completedSubmissions.length})
        </button>
        {isBootstrappedAdmin && (
          <button
            type="button"
            onClick={() => setActiveTab('admins')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'admins'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Kelola Guru ({adminsList.length})
          </button>
        )}
      </div>

      {/* TAB 1: Exam Management */}
      {activeTab === 'exams' && (
        <div className="space-y-4">
          {exams.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <p className="text-sm text-slate-600">
                Belum ada paket ujian tersimpan. Klik tombol <strong>Sinkron Bank Soal X–XII</strong> di atas untuk mengisi 120 soal Sejarah secara otomatis.
              </p>
            </div>
          ) : (
            exams.map((exam) => {
              const examSubs = submissions.filter((s) => s.examId === exam.id);
              const pendingCount = examSubs.filter((s) => s.status === 'submitted').length;

              return (
                <div
                  key={exam.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs font-mono text-slate-500">
                        {exam.subject} · Kelas {exam.grade} · {exam.phase} · {exam.totalQuestions} Butir · {exam.maxRawScore} Poin
                      </div>
                      <h2 className="font-display text-lg font-bold text-slate-900">
                        {exam.title}
                      </h2>
                      <p className="text-sm text-slate-600">{exam.description}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {pendingCount > 0 && (
                        <button
                          type="button"
                          onClick={() => handleAutoGradeExamSubmissions(exam.id)}
                          disabled={autoGradingExamId === exam.id}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
                        >
                          <CheckSquare className="w-3.5 h-3.5" />
                          {autoGradingExamId === exam.id
                            ? 'Menghitung...'
                            : `Hitung Skor Objektif (${pendingCount})`}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setEditingExam(exam);
                          setEditorOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit Soal &amp; Kunci
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteExamTarget(exam)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
                    </div>
                  </div>

                  {/* Quick Settings Controls */}
                  <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">
                        Status Publikasi
                      </label>
                      <select
                        value={exam.status}
                        onChange={(e) =>
                          void handlePatchExam(exam.id, {
                            status: e.target.value as ExamMetadata['status'],
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 font-medium"
                      >
                        <option value="published">Published (Dibuka)</option>
                        <option value="draft">Draft (Disembunyikan)</option>
                        <option value="closed">Closed (Ditutup)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">
                        Mode Bagian Uraian
                      </label>
                      <select
                        value={exam.essayMode}
                        onChange={(e) =>
                          void handlePatchExam(exam.id, {
                            essayMode: e.target.value as ExamMetadata['essayMode'],
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 font-medium"
                      >
                        <option value="written">Esai Tertulis (Rubrik)</option>
                        <option value="mcq_analysis">Pilihan Analitis (Auto)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">
                        Token Ujian ({exam.token || '-'})
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          void handlePatchExam(exam.id, {
                            requireToken: !exam.requireToken,
                          })
                        }
                        className={`w-full px-2.5 py-1.5 rounded-lg border font-semibold cursor-pointer text-left ${
                          exam.requireToken
                            ? 'bg-amber-50 border-amber-300 text-amber-800'
                            : 'bg-slate-50 border-slate-300 text-slate-700'
                        }`}
                      >
                        {exam.requireToken ? 'Wajib Token: AKTIF' : 'Tanpa Token'}
                      </button>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">
                        Hasil / Nilai Siswa
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          void handlePatchExam(exam.id, {
                            showResultToStudent: !exam.showResultToStudent,
                          })
                        }
                        className={`w-full px-2.5 py-1.5 rounded-lg border font-semibold cursor-pointer text-left ${
                          exam.showResultToStudent
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-slate-50 border-slate-300 text-slate-700'
                        }`}
                      >
                        {exam.showResultToStudent ? 'Nilai Ditampilkan' : 'Nilai Disembunyikan'}
                      </button>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">
                        Pembahasan &amp; Kunci
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          void handlePatchExam(exam.id, {
                            showDiscussionToStudent: !exam.showDiscussionToStudent,
                          })
                        }
                        className={`w-full px-2.5 py-1.5 rounded-lg border font-semibold cursor-pointer text-left ${
                          exam.showDiscussionToStudent
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-slate-50 border-slate-300 text-slate-700'
                        }`}
                      >
                        {exam.showDiscussionToStudent
                          ? 'Pembahasan Dibuka'
                          : 'Pembahasan Ditutup'}
                      </button>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">
                        Acak Urutan PG
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          void handlePatchExam(exam.id, {
                            shuffleQuestions: !exam.shuffleQuestions,
                          })
                        }
                        className={`w-full px-2.5 py-1.5 rounded-lg border font-semibold cursor-pointer text-left ${
                          exam.shuffleQuestions
                            ? 'bg-blue-50 border-blue-300 text-blue-800'
                            : 'bg-slate-50 border-slate-300 text-slate-700'
                        }`}
                      >
                        {exam.shuffleQuestions ? 'Diacak per Siswa' : 'Urut Baku'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: Live Monitoring & Grading */}
      {activeTab === 'monitoring' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative min-w-[200px] flex-1 max-w-xs">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Cari nama, NISN, atau kelas..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <select
                value={filterExamId}
                onChange={(e) => setFilterExamId(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="ALL">Semua Paket Ujian</option>
                {exams.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    Kelas {ex.grade} — {ex.title}
                  </option>
                ))}
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="ALL">Semua Status</option>
                <option value="in_progress">Sedang Mengerjakan</option>
                <option value="submitted">Menunggu Koreksi</option>
                <option value="graded">Sudah Dinilai</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => void handleExportCsv(filteredSubmissions)}
              disabled={exportingCsv || filteredSubmissions.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              {exportingCsv ? 'Mengekspor...' : 'Ekspor CSV'}
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-600">
                    <th className="px-4 py-3 font-semibold">Peserta</th>
                    <th className="px-4 py-3 font-semibold">Paket Ujian</th>
                    <th className="px-4 py-3 font-semibold">Progres</th>
                    <th className="px-4 py-3 font-semibold">Tab</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Nilai</th>
                    <th className="px-4 py-3 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredSubmissions.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-10 text-center text-slate-500 text-sm"
                      >
                        Belum ada data pengerjaan peserta yang sesuai filter.
                      </td>
                    </tr>
                  ) : (
                    filteredSubmissions.map((sub) => {
                      const answeredLen = Object.keys(sub.answers || {}).length;
                      const totalQ = examsById[sub.examId]?.totalQuestions || 40;

                      return (
                        <tr key={sub.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3">
                            <div className="font-semibold text-slate-900">
                              {sub.studentName}
                            </div>
                            <div className="text-xs font-mono text-slate-500">
                              {sub.studentNisn} · {sub.studentKelas}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-slate-800 font-medium max-w-xs truncate">
                              {sub.examTitle}
                            </div>
                            <div className="text-xs text-slate-500">
                              Kelas {sub.examGrade}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-700">
                            {answeredLen}/{totalQ}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs">
                            <span
                              className={
                                sub.violationCount > 0
                                  ? 'text-amber-700 font-bold'
                                  : 'text-slate-500'
                              }
                            >
                              {sub.violationCount}x
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold">
                            <span
                              className={
                                sub.status === 'graded'
                                  ? 'text-emerald-700'
                                  : sub.status === 'submitted'
                                    ? 'text-blue-700'
                                    : 'text-amber-700'
                              }
                            >
                              {sub.status === 'graded'
                                ? 'Sudah Dinilai'
                                : sub.status === 'submitted'
                                  ? 'Menunggu Koreksi'
                                  : 'Sedang Mengerjakan'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                            {sub.status === 'graded' ? sub.percentageScore : '—'}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setGradingSub(sub)}
                                className="px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 cursor-pointer whitespace-nowrap"
                              >
                                Koreksi
                              </button>
                              <button
                                type="button"
                                onClick={() => setResetSubTarget(sub)}
                                title="Reset sesi ujian peserta"
                                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-rose-700 hover:border-rose-200 cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Grade History (Riwayat Nilai) */}
      {activeTab === 'grades' && (
        <div className="space-y-4">
          {/* Summary Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-xs font-medium text-slate-500">Total Selesai</div>
              <div className="mt-1 font-mono text-2xl font-bold text-slate-900">
                {gradeStats.total}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-xs font-medium text-slate-500">Rata-rata Nilai</div>
              <div className="mt-1 font-mono text-2xl font-bold text-blue-700">
                {gradeStats.avg !== null ? gradeStats.avg : '—'}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-xs font-medium text-slate-500">Nilai Tertinggi</div>
              <div className="mt-1 font-mono text-2xl font-bold text-emerald-700">
                {gradeStats.highest !== null ? gradeStats.highest : '—'}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-xs font-medium text-slate-500">Menunggu Koreksi Uraian</div>
              <div className="mt-1 font-mono text-2xl font-bold text-amber-700">
                {gradeStats.pendingCount}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative min-w-[200px] flex-1 max-w-xs">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Cari nama, absen, atau kelas..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <select
                value={filterGrade}
                onChange={(e) => setFilterGrade(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="ALL">Semua Kelas</option>
                <option value="X">Kelas X</option>
                <option value="XI">Kelas XI</option>
                <option value="XII">Kelas XII</option>
              </select>

              <select
                value={filterExamId}
                onChange={(e) => setFilterExamId(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="ALL">Semua Paket Ujian</option>
                {exams.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    Kelas {ex.grade} — {ex.title}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => void handleExportCsv(filteredGradeHistory)}
              disabled={exportingCsv || filteredGradeHistory.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              {exportingCsv ? 'Mengekspor...' : 'Ekspor Riwayat Nilai CSV'}
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-600">
                    <th className="px-4 py-3 font-semibold">Nama &amp; Identitas</th>
                    <th className="px-4 py-3 font-semibold">Paket Ujian</th>
                    <th className="px-4 py-3 font-semibold">Waktu Selesai</th>
                    <th className="px-4 py-3 font-semibold text-right">Objektif</th>
                    <th className="px-4 py-3 font-semibold text-right">Uraian</th>
                    <th className="px-4 py-3 font-semibold text-right">Nilai Akhir</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredGradeHistory.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-4 py-10 text-center text-slate-500 text-sm"
                      >
                        Belum ada riwayat nilai peserta yang selesai mengerjakan.
                      </td>
                    </tr>
                  ) : (
                    filteredGradeHistory.map((sub) => {
                      const essayScoreSum = Object.values(sub.essayScores || {}).reduce(
                        (acc, v) => acc + (Number(v) || 0),
                        0
                      );

                      return (
                        <tr key={sub.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3">
                            <div className="font-semibold text-slate-900">
                              {sub.studentName}
                            </div>
                            <div className="text-xs font-mono text-slate-500">
                              {sub.studentNisn} · {sub.studentKelas}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-slate-800 font-medium max-w-xs truncate">
                              {sub.examTitle}
                            </div>
                            <div className="text-xs text-slate-500">
                              Kelas {sub.examGrade}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                            {formatDateTime(sub.gradedAt || sub.submittedAt || sub.updatedAt)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-xs text-slate-700">
                            {sub.objectiveScore} / {sub.objectiveMax}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-xs text-slate-700">
                            {sub.essayMax === 0
                              ? '—'
                              : sub.status === 'graded'
                                ? `${essayScoreSum} / ${sub.essayMax}`
                                : `0 / ${sub.essayMax}`}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-base font-bold text-blue-700">
                            {sub.percentageScore}
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold">
                            <span
                              className={
                                sub.status === 'graded'
                                  ? 'text-emerald-700'
                                  : 'text-amber-700'
                              }
                            >
                              {sub.status === 'graded' ? 'Final' : 'Skor Sementara'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => setGradingSub(sub)}
                              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                            >
                              Detail / Koreksi
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Manage Teacher Admins */}
      {activeTab === 'admins' && isBootstrappedAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <ShieldPlus className="w-5 h-5 text-blue-700" />
              <h2 className="font-display text-base font-bold text-slate-900">
                Tambah Akun Guru Pengampu
              </h2>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Masukkan Firebase User UID milik guru lain agar mereka dapat membuat ujian dan mengoreksi nilai.
            </p>
            <form onSubmit={handleAddTeacher} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Firebase UID Guru
                </label>
                <input
                  type="text"
                  value={newAdminUid}
                  onChange={(e) => setNewAdminUid(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Google Guru
                </label>
                <input
                  type="email"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer"
              >
                Tambahkan Guru
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-slate-600" />
              <h2 className="font-display text-base font-bold text-slate-900">
                Daftar Guru Terdaftar
              </h2>
            </div>

            <div className="divide-y divide-slate-200">
              {adminsList.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">
                  Belum ada guru tambahan selain akun administrator utama (wikwikeuy@gmail.com).
                </p>
              ) : (
                adminsList.map((adm) => (
                  <div
                    key={adm.uid}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-900">
                        {adm.name}
                      </div>
                      <div className="text-xs text-slate-500 font-mono">
                        {adm.email} · {adm.uid}
                      </div>
                    </div>
                    {adm.uid !== adminUid && (
                      <button
                        type="button"
                        onClick={() => void handleRemoveTeacher(adm.uid)}
                        className="text-xs font-semibold text-rose-700 hover:text-rose-800 cursor-pointer"
                      >
                        Cabut Akses
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modals & Drawers */}
      <TeacherQuestionEditorModal
        open={editorOpen}
        exam={editingExam}
        adminUid={adminUid}
        onClose={() => setEditorOpen(false)}
        onSaved={() => {}}
      />

      <TeacherGradingDrawer
        submission={gradingSub}
        exam={gradingSub ? examsById[gradingSub.examId] : undefined}
        adminUid={adminUid}
        onClose={() => setGradingSub(null)}
        onGraded={() => void fetchGuestSubmissions()}
      />

      <ConfirmDialog
        open={Boolean(deleteExamTarget)}
        title="Hapus Paket Ujian?"
        description={`Paket "${deleteExamTarget?.title}" beserta naskah soal dan kunci jawabannya akan dihapus permanen dari database.`}
        confirmLabel="Ya, Hapus Paket"
        tone="danger"
        onConfirm={() => void handleDeleteExam()}
        onCancel={() => setDeleteExamTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(resetSubTarget)}
        title="Reset Sesi Pengerjaan Peserta?"
        description={`Data pengerjaan milik ${resetSubTarget?.studentName} pada ujian "${resetSubTarget?.examTitle}" akan dihapus sehingga peserta dapat mengulang dari awal.`}
        confirmLabel="Ya, Reset Sesi"
        tone="danger"
        onConfirm={() => void handleResetSubmission()}
        onCancel={() => setResetSubTarget(null)}
      />
    </main>
  );
};

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { CBTRunner } from './components/CBTRunner';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExamListPortal } from './components/ExamListPortal';
import { Navbar, type AppView } from './components/Navbar';
import { ProfileModal } from './components/ProfileModal';
import { ResultReviewView, type GuestResultBundle } from './components/ResultReviewView';
import { StudentEntryPortal } from './components/StudentEntryPortal';
import { TeacherDashboard } from './components/TeacherDashboard';
import { seedBuiltInExamsToFirestore } from './data/seedExams';
import { useAuthProfile } from './hooks/useAuthProfile';
import { useServerTimeOffset } from './hooks/useServerTime';
import { buildPublicExamData } from './lib/examToken';
import { db, handleFirestoreError, OperationType } from './lib/firebase';
import { hydrateQuestionsFromFirestore } from './lib/firestoreQuestions';
import {
  isJsonResponse,
  localGetResultsByIds,
  localListPublicExams,
} from './lib/localCbtFallback';
import type {
  CBTQuestion,
  ExamMetadata,
  ExamPaperDoc,
  SubmissionDoc,
} from './types/cbt';

const GUEST_SUBMISSION_IDS_KEY = 'nusa_cbt_guest_submission_ids';

function loadSavedGuestIds(): string[] {
  try {
    const raw = localStorage.getItem(GUEST_SUBMISSION_IDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return Array.from(new Set(parsed.filter((x) => typeof x === 'string')));
      }
    }
  } catch {
    // ignore
  }
  return [];
}

function AppContent() {
  const {
    user,
    profile,
    isAdmin,
    isBootstrappedAdmin,
    loading: authLoading,
    needsProfileSetup,
    authError,
    loginWithGoogle,
    logout,
    saveProfile,
  } = useAuthProfile();

  const { getServerNowMs, syncTime } = useServerTimeOffset();

  const [activeView, setActiveView] = useState<AppView>('exams');
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const [exams, setExams] = useState<ExamMetadata[]>([]);
  const [examsLoading, setExamsLoading] = useState(true);
  const [publicExams, setPublicExams] = useState<ExamMetadata[]>(() => localListPublicExams());
  const [publicExamsLoading, setPublicExamsLoading] = useState(false);

  const [mySubmissions, setMySubmissions] = useState<SubmissionDoc[]>([]);
  const [guestSubmissionIds, setGuestSubmissionIds] = useState<string[]>(loadSavedGuestIds);
  const [guestFirestoreSubs, setGuestFirestoreSubs] = useState<SubmissionDoc[]>([]);
  const [guestResultBundles, setGuestResultBundles] = useState<GuestResultBundle[]>([]);

  const [seeding, setSeeding] = useState(false);
  const autoSeededRef = useRef(false);

  // Active exam runner session state (supports both authenticated Firestore and direct guest server mode)
  const [activeRunner, setActiveRunner] = useState<{
    exam: ExamMetadata;
    questions: CBTQuestion[];
    submission: SubmissionDoc;
    transportMode: 'firestore' | 'guest_server';
  } | null>(null);

  const [selectedResultExamId, setSelectedResultExamId] = useState<string | null>(null);
  const [runtimeBanner, setRuntimeBanner] = useState<string | null>(null);

  const recordGuestSubmissionId = useCallback((subId: string) => {
    setGuestSubmissionIds((prev) => {
      if (prev.includes(subId)) return prev;
      const next = [subId, ...prev].slice(0, 30);
      try {
        localStorage.setItem(GUEST_SUBMISSION_IDS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const fetchPublicExams = useCallback(async () => {
    try {
      const res = await fetch('/api/cbt/exams', { cache: 'no-store' });
      if (res.ok && isJsonResponse(res)) {
        const data = (await res.json()) as { exams?: ExamMetadata[] };
        if (Array.isArray(data.exams) && data.exams.length > 0) {
          setPublicExams(data.exams);
          return;
        }
      }
      setPublicExams((prev) => (prev.length > 0 ? prev : localListPublicExams()));
    } catch {
      setPublicExams((prev) => (prev.length > 0 ? prev : localListPublicExams()));
    } finally {
      setPublicExamsLoading(false);
    }
  }, []);

  const fetchGuestResults = useCallback(async (ids: string[]) => {
    const uniqueIds = Array.from(new Set(ids.filter(Boolean)));
    if (uniqueIds.length === 0) {
      setGuestResultBundles([]);
      return;
    }
    try {
      const res = await fetch('/api/cbt/student/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: uniqueIds }),
      });
      if (res.ok && isJsonResponse(res)) {
        const data = (await res.json()) as { results?: GuestResultBundle[] };
        const serverResults = data.results || [];
        const localResults = localGetResultsByIds(uniqueIds);
        const mergedMap = new Map<string, GuestResultBundle>();
        for (const item of localResults) mergedMap.set(item.submission.id, item);
        for (const item of serverResults) mergedMap.set(item.submission.id, item);
        setGuestResultBundles(Array.from(mergedMap.values()));
        return;
      }
      setGuestResultBundles(localGetResultsByIds(uniqueIds));
    } catch {
      setGuestResultBundles(localGetResultsByIds(uniqueIds));
    }
  }, []);

  // Real-time publicExams catalog listener for direct student cross-device sync
  useEffect(() => {
    if (user) return;
    const q = query(
      collection(db, 'publicExams'),
      where('status', 'in', ['published', 'closed'])
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (!snap.empty) {
          const list: ExamMetadata[] = [];
          snap.forEach((docSnap) => {
            const raw = docSnap.data() as Omit<ExamMetadata, 'token'>;
            list.push({
              ...raw,
              token: '',
            });
          });
          list.sort((a, b) => a.grade.localeCompare(b.grade) || a.title.localeCompare(b.title));
          setPublicExams(list);
          setPublicExamsLoading(false);
        } else {
          void fetchPublicExams();
        }
      },
      () => {
        void fetchPublicExams();
      }
    );
    return () => unsub();
  }, [user, fetchPublicExams]);

  // Real-time Firestore listener for direct student submissions on this device/browser
  useEffect(() => {
    if (user) {
      setGuestFirestoreSubs([]);
      return;
    }
    const firestoreIds = guestSubmissionIds.filter(
      (id) => !id.startsWith('local_') && !id.startsWith('guest_')
    );
    const legacyIds = guestSubmissionIds.filter(
      (id) => id.startsWith('local_') || id.startsWith('guest_')
    );

    if (legacyIds.length > 0) {
      void fetchGuestResults(legacyIds);
    } else {
      setGuestResultBundles([]);
    }

    if (firestoreIds.length === 0) {
      setGuestFirestoreSubs([]);
      return;
    }

    const unsubs = firestoreIds.map((subId) =>
      onSnapshot(
        doc(db, 'submissions', subId),
        (docSnap) => {
          setGuestFirestoreSubs((prev) => {
            const without = prev.filter((s) => s.id !== subId);
            if (!docSnap.exists()) return without;
            const data = docSnap.data() as SubmissionDoc;
            return [data, ...without];
          });
        },
        () => {
          // ignore transient read permission/offline errors
        }
      )
    );

    return () => {
      for (const unsub of unsubs) unsub();
    };
  }, [user, guestSubmissionIds, fetchGuestResults]);

  // Default admin landing view to teacher dashboard on first sign-in
  const initializedViewRef = useRef(false);
  useEffect(() => {
    if (!authLoading && user && !initializedViewRef.current) {
      initializedViewRef.current = true;
      if (isAdmin) {
        setActiveView('teacher');
      } else {
        setActiveView('exams');
      }
    }
    if (!user) {
      initializedViewRef.current = false;
      autoSeededRef.current = false;
      setActiveRunner((prev) => (prev?.transportMode === 'firestore' ? null : prev));
    }
  }, [authLoading, user, isAdmin]);

  // Listen to exams collection when signed in via Google
  useEffect(() => {
    if (!user) {
      setExams([]);
      setExamsLoading(false);
      return;
    }

    setExamsLoading(true);
    const q = isBootstrappedAdmin
      ? query(collection(db, 'exams'))
      : query(collection(db, 'exams'), where('status', 'in', ['published', 'closed']));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: ExamMetadata[] = [];
        snap.forEach((docSnap) => {
          list.push(docSnap.data() as ExamMetadata);
        });
        setExams(list);
        setExamsLoading(false);
      },
      (error) => {
        setExamsLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'exams');
      }
    );

    return () => unsub();
  }, [user, isBootstrappedAdmin]);

  // Auto-seed built-in Sejarah X-XII packages once if database is empty when admin signs in
  const handleSeedBuiltIn = useCallback(async () => {
    if (!user || !isAdmin || seeding) return;
    setSeeding(true);
    setRuntimeBanner(null);
    try {
      await seedBuiltInExamsToFirestore(user.uid);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Gagal menyinkronkan bank soal ke server.';
      setRuntimeBanner(`Sinkronisasi bank soal gagal: ${msg}`);
    } finally {
      setSeeding(false);
    }
  }, [user, isAdmin, seeding]);

  useEffect(() => {
    if (
      user &&
      isBootstrappedAdmin &&
      !examsLoading &&
      exams.length === 0 &&
      !autoSeededRef.current
    ) {
      autoSeededRef.current = true;
      void handleSeedBuiltIn();
    }
  }, [user, isBootstrappedAdmin, examsLoading, exams.length, handleSeedBuiltIn]);

  // Ensure existing Firestore exams are mirrored to publicExams for cross-device student access
  const backfilledPublicIdsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!user || !isAdmin || examsLoading || exams.length === 0) return;
    for (const ex of exams) {
      if (backfilledPublicIdsRef.current.has(ex.id)) continue;
      backfilledPublicIdsRef.current.add(ex.id);
      void (async () => {
        try {
          const publicRef = doc(db, 'publicExams', ex.id);
          const publicSnap = await getDoc(publicRef);
          const payload = buildPublicExamData(ex);
          const needsSync =
            !publicSnap.exists() ||
            (() => {
              const cur = publicSnap.data();
              return (
                cur.status !== payload.status ||
                cur.showResultToStudent !== payload.showResultToStudent ||
                Boolean(cur.showDiscussionToStudent) !== Boolean(payload.showDiscussionToStudent) ||
                cur.requireToken !== payload.requireToken ||
                cur.tokenHash !== payload.tokenHash ||
                cur.title !== payload.title
              );
            })();

          if (needsSync) {
            const existingPubCreatedAt = publicSnap.exists()
              ? publicSnap.data().createdAt ?? serverTimestamp()
              : serverTimestamp();
            await setDoc(publicRef, {
              ...payload,
              createdAt: existingPubCreatedAt,
              updatedAt: serverTimestamp(),
            });
          }
        } catch {
          backfilledPublicIdsRef.current.delete(ex.id);
        }
      })();
    }
  }, [user, isAdmin, examsLoading, exams]);

  // Listen to current signed-in student's own submissions
  useEffect(() => {
    if (!user) {
      setMySubmissions([]);
      return;
    }
    const q = query(
      collection(db, 'submissions'),
      where('studentUid', '==', user.uid)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: SubmissionDoc[] = [];
        snap.forEach((docSnap) => {
          list.push(docSnap.data() as SubmissionDoc);
        });
        setMySubmissions(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'submissions');
      }
    );
    return () => unsub();
  }, [user]);

  const submissionsByExam = useMemo(() => {
    const map: Record<string, SubmissionDoc> = {};
    for (const s of mySubmissions) map[s.examId] = s;
    return map;
  }, [mySubmissions]);

  const examsById = useMemo(() => {
    const map: Record<string, ExamMetadata> = {};
    for (const ex of publicExams) map[ex.id] = ex;
    for (const ex of exams) map[ex.id] = ex;
    return map;
  }, [exams, publicExams]);

  const handleStartOrResume = useCallback(
    async (exam: ExamMetadata) => {
      if (!user || !profile) {
        setProfileModalOpen(true);
        return;
      }
      if (exam.status !== 'published') {
        setRuntimeBanner('Paket ujian ini belum dibuka atau sudah ditutup oleh guru.');
        return;
      }
      setRuntimeBanner(null);
      await syncTime();

      try {
        const paperSnap = await getDoc(doc(db, 'examPapers', exam.id));
        if (!paperSnap.exists()) {
          setRuntimeBanner('Naskah soal belum tersedia di server.');
          return;
        }
        const paper = paperSnap.data() as ExamPaperDoc;
        const questions = hydrateQuestionsFromFirestore(paper.questions || []);

        const submissionId = `${exam.id}_${user.uid}`;
        const subRef = doc(db, 'submissions', submissionId);
        const existingSnap = await getDoc(subRef);

        let subDoc: SubmissionDoc;
        if (existingSnap.exists()) {
          subDoc = existingSnap.data() as SubmissionDoc;
          if (subDoc.status !== 'in_progress') {
            setSelectedResultExamId(exam.id);
            setActiveView('results');
            return;
          }
        } else {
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

          const serverNow = getServerNowMs();
          const endTimeMs = serverNow + exam.durationMinutes * 60 * 1000;
          const studentKelas =
            profile.kelas === 'Guru'
              ? 'Guru'
              : `Kelas ${profile.kelas}${profile.rombel ? ` (${profile.rombel})` : ''}`;

          const payload = {
            id: submissionId,
            examId: exam.id,
            examOwnerUid: exam.createdBy,
            examTitle: exam.title,
            examGrade: exam.grade,
            studentUid: user.uid,
            studentName: profile.displayName || user.displayName || 'Peserta',
            studentNisn: profile.nisn || '-',
            studentKelas,
            status: 'in_progress' as const,
            answers: {},
            flaggedQuestions: [],
            currentIndex: 0,
            violationCount: 0,
            endTimeMs,
            objectiveScore: 0,
            objectiveMax,
            essayScores: {},
            essayFeedback: {},
            essayMax,
            totalScore: 0,
            percentageScore: 0,
            gradedBy: '',
            startedAt: serverTimestamp(),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };

          await setDoc(subRef, payload);
          subDoc = {
            ...payload,
            startedAt: undefined,
            createdAt: undefined,
            updatedAt: undefined,
          };
        }

        setActiveRunner({
          exam,
          questions,
          submission: subDoc,
          transportMode: 'firestore',
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `submissions/${exam.id}_${user.uid}`);
      }
    },
    [user, profile, syncTime, getServerNowMs]
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar
        activeView={activeView}
        onNavigate={(view) => {
          setActiveRunner(null);
          setActiveView(view);
        }}
        isSignedIn={Boolean(user)}
        isAdmin={isAdmin}
        profile={profile}
        email={user?.email || null}
        examRunning={Boolean(activeRunner)}
        guestStudentLabel={
          activeRunner?.transportMode === 'guest_server'
            ? `${activeRunner.submission.studentName} · ${activeRunner.submission.studentNisn}`
            : undefined
        }
        onLogin={() => void loginWithGoogle()}
        onLogout={() => void logout()}
        onOpenProfile={() => setProfileModalOpen(true)}
      />

      {runtimeBanner && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-4">
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-900 flex items-center justify-between">
            <span>{runtimeBanner}</span>
            <button
              type="button"
              onClick={() => setRuntimeBanner(null)}
              className="text-xs font-semibold underline cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {authLoading ? (
        <main className="flex-1 flex items-center justify-center p-8">
          <div className="text-sm text-slate-500">Menghubungkan ke server dan database...</div>
        </main>
      ) : activeRunner ? (
        <CBTRunner
          exam={activeRunner.exam}
          questions={activeRunner.questions}
          initialSubmission={activeRunner.submission}
          transportMode={activeRunner.transportMode}
          getServerNowMs={getServerNowMs}
          onFinished={(examId, submittedDoc) => {
            const wasGuestServer = activeRunner.transportMode === 'guest_server';
            const finishedExam = activeRunner.exam;
            const finishedQuestions = activeRunner.questions;
            setActiveRunner(null);
            setSelectedResultExamId(examId);
            if (!user && submittedDoc) {
              recordGuestSubmissionId(submittedDoc.id);
              if (wasGuestServer) {
                setGuestResultBundles((prev) => {
                  const filtered = prev.filter((b) => b.submission.id !== submittedDoc.id);
                  return [
                    {
                      submission: submittedDoc,
                      exam: finishedExam,
                      questions: finishedExam.showDiscussionToStudent ? finishedQuestions : [],
                      keys: null,
                    },
                    ...filtered,
                  ];
                });
                void fetchGuestResults(
                  Array.from(new Set([submittedDoc.id, ...guestSubmissionIds]))
                );
              } else {
                setGuestFirestoreSubs((prev) => [
                  submittedDoc,
                  ...prev.filter((s) => s.id !== submittedDoc.id),
                ]);
              }
            }
            setActiveView('results');
          }}
          onExitTemp={() => {
            setActiveRunner(null);
            setActiveView('exams');
          }}
        />
      ) : !user ? (
        activeView === 'results' ? (
          <ResultReviewView
            submissions={guestFirestoreSubs}
            examsById={examsById}
            guestBundles={guestResultBundles}
            selectedExamId={selectedResultExamId}
            onSelectExamId={setSelectedResultExamId}
            onBackToExams={() => setActiveView('exams')}
          />
        ) : (
          <StudentEntryPortal
            exams={publicExams}
            loadingExams={publicExamsLoading}
            onEnterExam={async ({ exam, questions, submission, transportMode }) => {
              await syncTime();
              setActiveRunner({
                exam,
                questions,
                submission,
                transportMode,
              });
            }}
            onViewCompletedResult={(subId, examId) => {
              recordGuestSubmissionId(subId);
              setSelectedResultExamId(examId);
              if (subId.startsWith('local_') || subId.startsWith('guest_')) {
                void fetchGuestResults(Array.from(new Set([subId, ...guestSubmissionIds])));
              }
              setActiveView('results');
            }}
            onRecordGuestSubmissionId={recordGuestSubmissionId}
            onTeacherLogin={() => void loginWithGoogle()}
            authError={authError}
          />
        )
      ) : activeView === 'teacher' && isAdmin ? (
        <TeacherDashboard
          adminUid={user.uid}
          isBootstrappedAdmin={isBootstrappedAdmin}
          exams={exams}
          seeding={seeding}
          onSeedBuiltIn={handleSeedBuiltIn}
          onSwitchToStudentPreview={() => setActiveView('exams')}
        />
      ) : activeView === 'results' ? (
        <ResultReviewView
          submissions={mySubmissions}
          examsById={examsById}
          selectedExamId={selectedResultExamId}
          onSelectExamId={setSelectedResultExamId}
          onBackToExams={() => setActiveView('exams')}
        />
      ) : (
        <ExamListPortal
          exams={exams}
          submissionsByExam={submissionsByExam}
          profile={profile}
          isAdmin={isAdmin}
          seeding={seeding}
          loading={examsLoading}
          onSeedBuiltIn={handleSeedBuiltIn}
          onStartOrResume={handleStartOrResume}
          onOpenResults={(examId) => {
            setSelectedResultExamId(examId);
            setActiveView('results');
          }}
          onOpenTeacherPanel={() => setActiveView('teacher')}
        />
      )}

      <ProfileModal
        open={Boolean(user) && (needsProfileSetup || profileModalOpen)}
        required={needsProfileSetup}
        initialName={user?.displayName || ''}
        profile={profile}
        isAdmin={isAdmin}
        onSave={async (data) => {
          await saveProfile(data);
          setProfileModalOpen(false);
        }}
        onClose={() => setProfileModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}

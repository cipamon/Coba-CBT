import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  CloudOff,
  Flag,
  LayoutGrid,
  Send,
  Type,
  Wifi,
  X,
} from 'lucide-react';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  isJsonResponse,
  localSaveProgress,
  localSubmitSession,
} from '../lib/localCbtFallback';
import type {
  CBTQuestion,
  ExamMetadata,
  StudentAnswerValue,
  SubmissionDoc,
} from '../types/cbt';
import { ConfirmDialog } from './ConfirmDialog';
import { StimulusRenderer } from './StimulusRenderer';

interface CBTRunnerProps {
  exam: ExamMetadata;
  questions: CBTQuestion[];
  initialSubmission: SubmissionDoc;
  transportMode?: 'firestore' | 'guest_server';
  getServerNowMs: () => number;
  onFinished: (examId: string, submission?: SubmissionDoc) => void;
  onExitTemp: () => void;
}

function isQuestionAnswered(
  q: CBTQuestion,
  val: StudentAnswerValue | undefined
): boolean {
  if (val === undefined || val === null) return false;
  if (q.type === 'PG') {
    return typeof val === 'string' && val.trim().length > 0;
  }
  if (q.type === 'PGK') {
    return Array.isArray(val) && val.length > 0;
  }
  if (q.type === 'BS') {
    if (typeof val !== 'object' || Array.isArray(val)) return false;
    const expectedLen = q.statements?.length || 0;
    return expectedLen > 0 && Object.keys(val).length === expectedLen;
  }
  if (q.type === 'URAIAN') {
    return typeof val === 'string' && val.trim().length > 0;
  }
  return false;
}

function formatRemaining(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}

export const CBTRunner: React.FC<CBTRunnerProps> = ({
  exam,
  questions,
  initialSubmission,
  transportMode = 'firestore',
  getServerNowMs,
  onFinished,
  onExitTemp,
}) => {
  const backupKey = `nusa_cbt_backup_${initialSubmission.id}`;

  // Hydrate with newer localStorage backup if offline edits weren't synced yet
  const [answers, setAnswers] = useState<Record<string, StudentAnswerValue>>(() => {
    try {
      const raw = localStorage.getItem(backupKey);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          answers?: Record<string, StudentAnswerValue>;
          savedAtMs?: number;
        };
        if (parsed.answers && Object.keys(parsed.answers).length >= Object.keys(initialSubmission.answers || {}).length) {
          return parsed.answers;
        }
      }
    } catch {
      // ignore corrupt cache
    }
    return initialSubmission.answers || {};
  });

  const [flagged, setFlagged] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(backupKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { flagged?: string[] };
        if (Array.isArray(parsed.flagged)) return parsed.flagged;
      }
    } catch {
      // ignore
    }
    return initialSubmission.flaggedQuestions || [];
  });

  const [currentIndex, setCurrentIndex] = useState<number>(() =>
    Math.min(Math.max(0, initialSubmission.currentIndex || 0), Math.max(0, questions.length - 1))
  );
  const [violationCount, setViolationCount] = useState<number>(
    initialSubmission.violationCount || 0
  );
  const [fontScale, setFontScale] = useState<'sm' | 'base' | 'lg'>('base');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [confirmExitOpen, setConfirmExitOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [syncState, setSyncState] = useState<'saved' | 'saving' | 'offline'>('saved');
  const [tabWarningVisible, setTabWarningVisible] = useState(false);
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    Math.max(0, initialSubmission.endTimeMs - getServerNowMs())
  );

  const answersRef = useRef(answers);
  const flaggedRef = useRef(flagged);
  const indexRef = useRef(currentIndex);
  const violationRef = useRef(violationCount);
  const autoSubmittedRef = useRef(false);

  answersRef.current = answers;
  flaggedRef.current = flagged;
  indexRef.current = currentIndex;
  violationRef.current = violationCount;

  // Deterministic question order (optionally seeded per student UID if shuffleQuestions enabled)
  const orderedQuestions = useMemo(() => {
    if (!exam.shuffleQuestions) return questions;
    // Shuffle PG only while keeping sections grouped so exam remains readable
    const pg = questions.filter((q) => q.type === 'PG');
    const others = questions.filter((q) => q.type !== 'PG');
    let seed = 0;
    for (let i = 0; i < initialSubmission.studentUid.length; i++) {
      seed = (seed * 31 + initialSubmission.studentUid.charCodeAt(i)) >>> 0;
    }
    const copy = [...pg];
    for (let i = copy.length - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return [...copy, ...others];
  }, [questions, exam.shuffleQuestions, initialSubmission.studentUid]);

  const currentQuestion = orderedQuestions[currentIndex] || orderedQuestions[0];

  const writeLocalBackup = useCallback(() => {
    try {
      localStorage.setItem(
        backupKey,
        JSON.stringify({
          answers: answersRef.current,
          flagged: flaggedRef.current,
          currentIndex: indexRef.current,
          violationCount: violationRef.current,
          savedAtMs: Date.now(),
        })
      );
    } catch {
      // ignore storage quota
    }
  }, [backupKey]);

  const syncProgressToFirestore = useCallback(async () => {
    if (autoSubmittedRef.current) return;
    writeLocalBackup();
    if (!navigator.onLine) {
      setSyncState('offline');
      return;
    }
    setSyncState('saving');
    try {
      if (transportMode === 'guest_server') {
        if (initialSubmission.id.startsWith('local_')) {
          localSaveProgress(initialSubmission.id, {
            answers: answersRef.current,
            flaggedQuestions: flaggedRef.current,
            currentIndex: indexRef.current,
            violationCount: violationRef.current,
          });
        } else {
          const res = await fetch(
            `/api/cbt/session/${encodeURIComponent(initialSubmission.id)}/progress`,
            {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                answers: answersRef.current,
                flaggedQuestions: flaggedRef.current,
                currentIndex: indexRef.current,
                violationCount: violationRef.current,
              }),
            }
          );
          if (!res.ok) {
            if (!isJsonResponse(res)) {
              localSaveProgress(initialSubmission.id, {
                answers: answersRef.current,
                flaggedQuestions: flaggedRef.current,
                currentIndex: indexRef.current,
                violationCount: violationRef.current,
              });
            } else {
              throw new Error('Server progress sync failed');
            }
          }
        }
      } else {
        await updateDoc(doc(db, 'submissions', initialSubmission.id), {
          answers: answersRef.current,
          flaggedQuestions: flaggedRef.current,
          currentIndex: indexRef.current,
          violationCount: violationRef.current,
          updatedAt: serverTimestamp(),
        });
      }
      setSyncState('saved');
    } catch {
      setSyncState('offline');
    }
  }, [initialSubmission.id, transportMode, writeLocalBackup]);

  // Debounced sync when answers/flags/index/violations change
  useEffect(() => {
    writeLocalBackup();
    const timer = window.setTimeout(() => {
      void syncProgressToFirestore();
    }, 800);
    return () => window.clearTimeout(timer);
  }, [answers, flagged, currentIndex, violationCount, syncProgressToFirestore, writeLocalBackup]);

  // Sync automatically when internet returns
  useEffect(() => {
    const handleOnline = () => {
      void syncProgressToFirestore();
    };
    const handleOffline = () => setSyncState('offline');
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [syncProgressToFirestore]);

  // Detect tab switch / loss of focus
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && !autoSubmittedRef.current) {
        setViolationCount((prev) => prev + 1);
        setTabWarningVisible(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const finalizeSubmit = useCallback(async () => {
    if (autoSubmittedRef.current) return;
    autoSubmittedRef.current = true;
    setSubmitting(true);
    try {
      let finalizedSub: SubmissionDoc | undefined;
      if (transportMode === 'guest_server') {
        if (initialSubmission.id.startsWith('local_')) {
          finalizedSub = localSubmitSession(initialSubmission.id, {
            answers: answersRef.current,
            flaggedQuestions: flaggedRef.current,
            currentIndex: indexRef.current,
            violationCount: violationRef.current,
            fallbackSub: initialSubmission,
          });
        } else {
          try {
            const res = await fetch(
              `/api/cbt/session/${encodeURIComponent(initialSubmission.id)}/submit`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  answers: answersRef.current,
                  flaggedQuestions: flaggedRef.current,
                  currentIndex: indexRef.current,
                  violationCount: violationRef.current,
                }),
              }
            );
            if (res.ok && isJsonResponse(res)) {
              const data = (await res.json()) as { submission?: SubmissionDoc };
              finalizedSub = data.submission;
            } else if (!isJsonResponse(res)) {
              finalizedSub = localSubmitSession(initialSubmission.id, {
                answers: answersRef.current,
                flaggedQuestions: flaggedRef.current,
                currentIndex: indexRef.current,
                violationCount: violationRef.current,
                fallbackSub: initialSubmission,
              });
            } else {
              throw new Error('Gagal mengumpulkan jawaban ke server');
            }
          } catch (submitErr) {
            if (!navigator.onLine) throw submitErr;
            finalizedSub = localSubmitSession(initialSubmission.id, {
              answers: answersRef.current,
              flaggedQuestions: flaggedRef.current,
              currentIndex: indexRef.current,
              violationCount: violationRef.current,
              fallbackSub: initialSubmission,
            });
          }
        }
      } else {
        await updateDoc(doc(db, 'submissions', initialSubmission.id), {
          answers: answersRef.current,
          flaggedQuestions: flaggedRef.current,
          currentIndex: indexRef.current,
          violationCount: violationRef.current,
          status: 'submitted',
          submittedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        finalizedSub = {
          ...initialSubmission,
          answers: answersRef.current,
          flaggedQuestions: flaggedRef.current,
          currentIndex: indexRef.current,
          violationCount: violationRef.current,
          status: 'submitted',
          submittedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      }
      try {
        localStorage.removeItem(backupKey);
      } catch {
        // ignore
      }
      onFinished(exam.id, finalizedSub);
    } catch (error) {
      autoSubmittedRef.current = false;
      setSubmitting(false);
      if (transportMode === 'firestore') {
        handleFirestoreError(error, OperationType.UPDATE, `submissions/${initialSubmission.id}`);
      }
    }
  }, [backupKey, exam.id, initialSubmission, onFinished, transportMode]);

  // Authoritative server-synced countdown timer
  useEffect(() => {
    const tick = () => {
      const left = Math.max(0, initialSubmission.endTimeMs - getServerNowMs());
      setRemainingMs(left);
      if (left <= 0 && !autoSubmittedRef.current) {
        void finalizeSubmit();
      }
    };
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [initialSubmission.endTimeMs, getServerNowMs, finalizeSubmit]);

  // Keyboard shortcuts 1..5 for PG & left/right arrows
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) {
        return;
      }
      if (!currentQuestion) return;

      if (e.key === 'ArrowRight') {
        setCurrentIndex((prev) => Math.min(orderedQuestions.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentIndex((prev) => Math.max(0, prev - 1));
      } else if (
        (currentQuestion.type === 'PG' ||
          (currentQuestion.type === 'URAIAN' && exam.essayMode === 'mcq_analysis')) &&
        currentQuestion.options
      ) {
        const keyMap: Record<string, number> = {
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
          '5': 4,
          a: 0,
          b: 1,
          c: 2,
          d: 3,
          e: 4,
        };
        const idx = keyMap[e.key.toLowerCase()];
        if (typeof idx === 'number' && currentQuestion.options[idx]) {
          const pickedKey = currentQuestion.options[idx].key;
          setAnswers((prev) => ({ ...prev, [currentQuestion.id]: pickedKey }));
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [currentQuestion, orderedQuestions.length, exam.essayMode]);

  const answeredCount = useMemo(() => {
    return orderedQuestions.filter((q) => isQuestionAnswered(q, answers[q.id])).length;
  }, [orderedQuestions, answers]);

  const unansweredCount = orderedQuestions.length - answeredCount;
  const flaggedSet = useMemo(() => new Set(flagged), [flagged]);

  const toggleFlag = (qId: string) => {
    setFlagged((prev) =>
      prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId]
    );
  };

  const handlePGSelect = (qId: string, optKey: string) => {
    setAnswers((prev) => ({ ...prev, [qId]: optKey }));
  };

  const handlePGKToggle = (qId: string, optKey: string) => {
    setAnswers((prev) => {
      const existing = Array.isArray(prev[qId]) ? (prev[qId] as string[]) : [];
      const next = existing.includes(optKey)
        ? existing.filter((x) => x !== optKey)
        : [...existing, optKey].sort();
      return { ...prev, [qId]: next };
    });
  };

  const handleBSToggle = (qId: string, stmtIdx: number, choice: 'Benar' | 'Salah') => {
    setAnswers((prev) => {
      const cur =
        prev[qId] && typeof prev[qId] === 'object' && !Array.isArray(prev[qId])
          ? { ...(prev[qId] as Record<string, 'Benar' | 'Salah'>) }
          : {};
      cur[String(stmtIdx)] = choice;
      return { ...prev, [qId]: cur };
    });
  };

  const handleEssayChange = (qId: string, text: string) => {
    setAnswers((prev) => ({ ...prev, [qId]: text }));
  };

  const fontSizeClass =
    fontScale === 'sm' ? 'text-sm' : fontScale === 'lg' ? 'text-lg' : 'text-base';

  const timerToneClass =
    remainingMs <= 60_000
      ? 'text-rose-700 bg-rose-50 border-rose-200'
      : remainingMs <= 300_000
        ? 'text-amber-700 bg-amber-50 border-amber-200'
        : 'text-slate-900 bg-slate-100 border-slate-200';

  const groupedSections = useMemo(() => {
    const groups: Array<{ label: string; items: Array<{ q: CBTQuestion; globalIdx: number }> }> = [];
    orderedQuestions.forEach((q, idx) => {
      const last = groups[groups.length - 1];
      if (!last || last.label !== q.sectionLabel) {
        groups.push({ label: q.sectionLabel, items: [{ q, globalIdx: idx }] });
      } else {
        last.items.push({ q, globalIdx: idx });
      }
    });
    return groups;
  }, [orderedQuestions]);

  if (!currentQuestion) return null;

  const currentIsFlagged = flaggedSet.has(currentQuestion.id);

  const navigatorGrid = (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-slate-600 pb-2 border-b border-slate-200">
        <span>Terjawab: {answeredCount}/{orderedQuestions.length}</span>
        <span>Ragu: {flagged.length}</span>
      </div>

      {groupedSections.map((group) => (
        <div key={group.label} className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {group.label}
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {group.items.map(({ q, globalIdx }) => {
              const isActive = globalIdx === currentIndex;
              const isFlagged = flaggedSet.has(q.id);
              const isDone = isQuestionAnswered(q, answers[q.id]);

              let btnClass =
                'bg-white border-slate-300 text-slate-700 hover:border-slate-400';
              if (isFlagged) {
                btnClass = 'bg-amber-50 border-amber-400 text-amber-800';
              } else if (isDone) {
                btnClass = 'bg-emerald-50 border-emerald-400 text-emerald-800';
              }
              if (isActive) {
                btnClass = 'bg-blue-700 border-blue-700 text-white shadow-xs';
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setCurrentIndex(globalIdx);
                    setMobileNavOpen(false);
                  }}
                  className={`h-9 rounded-lg border font-mono text-xs font-semibold transition-colors cursor-pointer ${btnClass}`}
                  aria-label={`Soal ${globalIdx + 1}`}
                >
                  {globalIdx + 1}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <div className="pt-3 border-t border-slate-200 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-blue-700 inline-block" /> Aktif
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-emerald-50 border border-emerald-400 inline-block" /> Terjawab
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-amber-50 border border-amber-400 inline-block" /> Ragu-ragu
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-white border border-slate-300 inline-block" /> Kosong
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-5">
      {/* Sub-header control strip */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-medium text-slate-500">
            {exam.subject} · Kelas {exam.grade} · {currentQuestion.sectionLabel}
          </div>
          <h1 className="font-display text-sm sm:text-base font-bold text-slate-900 truncate">
            {exam.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {/* Font size cycle */}
          <button
            type="button"
            onClick={() =>
              setFontScale((prev) => (prev === 'sm' ? 'base' : prev === 'base' ? 'lg' : 'sm'))
            }
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            title="Ubah ukuran huruf soal"
          >
            <Type className="w-3.5 h-3.5" />
            {fontScale === 'sm' ? 'A-' : fontScale === 'lg' ? 'A+' : 'A'}
          </button>

          {/* Sync status indicator */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-600">
            {syncState === 'offline' ? (
              <>
                <CloudOff className="w-3.5 h-3.5 text-amber-600" />
                <span>Offline (Tersimpan Lokal)</span>
              </>
            ) : syncState === 'saving' ? (
              <>
                <Wifi className="w-3.5 h-3.5 text-blue-600" />
                <span>Menyimpan...</span>
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Tersimpan di Server</span>
              </>
            )}
          </div>

          {/* Authoritative countdown */}
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono text-sm font-semibold tabular-nums ${timerToneClass}`}
          >
            <Clock className="w-4 h-4" />
            <span>{formatRemaining(remainingMs)}</span>
          </div>

          {/* Mobile navigator button */}
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 cursor-pointer"
          >
            <LayoutGrid className="w-4 h-4" />
            Nomor ({answeredCount}/{orderedQuestions.length})
          </button>
        </div>
      </div>

      {/* Non-blocking tab switch reminder */}
      {tabWarningVisible && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-sm text-amber-900">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              Perpindahan tab/jendela tercatat oleh sistem pengawas (Total catatan: {violationCount}). Tetap fokus pada halaman ujian.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setTabWarningVisible(false)}
            className="p-1 text-amber-700 hover:text-amber-900 cursor-pointer"
            aria-label="Tutup peringatan"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main split workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Question Canvas */}
        <section className="lg:col-span-8 xl:col-span-9 bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-sm font-bold text-blue-700">
                Soal No. {currentIndex + 1} / {orderedQuestions.length}
              </span>
              <span className="text-xs text-slate-500">
                · {currentQuestion.type === 'PG'
                  ? 'Pilihan Ganda'
                  : currentQuestion.type === 'PGK'
                    ? 'Pilihan Ganda Kompleks'
                    : currentQuestion.type === 'BS'
                      ? 'Benar atau Salah'
                      : exam.essayMode === 'mcq_analysis'
                        ? 'Uraian Analitis (Pilihan)'
                        : 'Uraian'}
                {' · '}Level {currentQuestion.cognitiveLevel}
              </span>
            </div>

            <button
              type="button"
              onClick={() => toggleFlag(currentQuestion.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                currentIsFlagged
                  ? 'bg-amber-50 border-amber-400 text-amber-800'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              {currentIsFlagged ? 'Ditandai Ragu-ragu' : 'Tandai Ragu-ragu'}
            </button>
          </div>

          <StimulusRenderer
            stimulusLabel={currentQuestion.stimulusLabel}
            stimulusText={currentQuestion.stimulusText}
            stimulusTable={currentQuestion.stimulusTable}
            fontSizeClass={fontSizeClass}
          />

          {/* Prompt */}
          <div className={`${fontSizeClass} font-medium text-slate-900 leading-relaxed whitespace-pre-line`}>
            {currentQuestion.prompt}
          </div>

          {/* Interactive Answer Input Area */}
          {currentQuestion.type === 'PG' && currentQuestion.options && (
            <div className="space-y-2.5" role="radiogroup" aria-label="Pilihan jawaban">
              {currentQuestion.options.map((opt) => {
                const selected = answers[currentQuestion.id] === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handlePGSelect(currentQuestion.id, opt.key)}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                      selected
                        ? 'bg-blue-50/70 border-blue-600 ring-1 ring-blue-600'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 border ${
                        selected
                          ? 'bg-blue-700 border-blue-700 text-white'
                          : 'bg-slate-50 border-slate-300 text-slate-700'
                      }`}
                    >
                      {opt.key}
                    </span>
                    <span className={`${fontSizeClass} text-slate-800 leading-relaxed`}>
                      {opt.text}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {currentQuestion.type === 'PGK' && currentQuestion.options && (
            <div className="space-y-3">
              <p className="text-xs font-medium text-blue-700">
                Petunjuk: Pilih semua pernyataan/jawaban yang benar (lebih dari satu).
              </p>
              <div className="space-y-2.5" role="group" aria-label="Pilihan ganda kompleks">
                {currentQuestion.options.map((opt) => {
                  const arr = Array.isArray(answers[currentQuestion.id])
                    ? (answers[currentQuestion.id] as string[])
                    : [];
                  const checked = arr.includes(opt.key);
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => handlePGKToggle(currentQuestion.id, opt.key)}
                      className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                        checked
                          ? 'bg-blue-50/70 border-blue-600 ring-1 ring-blue-600'
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 border ${
                          checked
                            ? 'bg-blue-700 border-blue-700 text-white'
                            : 'bg-slate-50 border-slate-300 text-slate-700'
                        }`}
                      >
                        {checked ? <Check className="w-4 h-4" /> : opt.key}
                      </span>
                      <span className={`${fontSizeClass} text-slate-800 leading-relaxed`}>
                        {opt.text}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {currentQuestion.type === 'BS' && currentQuestion.statements && (
            <div className="space-y-3">
              <p className="text-xs font-medium text-blue-700">
                Petunjuk: Tentukan nilai Benar atau Salah untuk setiap pernyataan di bawah ini.
              </p>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200">
                      <th className="px-3.5 py-2.5 text-xs font-semibold text-slate-700 w-10">
                        No
                      </th>
                      <th className="px-3.5 py-2.5 text-xs font-semibold text-slate-700">
                        Pernyataan
                      </th>
                      <th className="px-3.5 py-2.5 text-xs font-semibold text-slate-700 text-center w-44">
                        Pilihan
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {currentQuestion.statements.map((stmt, sIdx) => {
                      const pickedMap =
                        answers[currentQuestion.id] &&
                        typeof answers[currentQuestion.id] === 'object' &&
                        !Array.isArray(answers[currentQuestion.id])
                          ? (answers[currentQuestion.id] as Record<string, 'Benar' | 'Salah'>)
                          : {};
                      const currentChoice = pickedMap[String(sIdx)];

                      return (
                        <tr key={sIdx} className="bg-white">
                          <td className="px-3.5 py-3 text-xs font-mono text-slate-500 align-top">
                            {stmt.no}
                          </td>
                          <td className={`px-3.5 py-3 ${fontSizeClass} text-slate-800 leading-relaxed align-top`}>
                            {stmt.text}
                          </td>
                          <td className="px-3.5 py-3 align-middle">
                            <div className="flex items-center justify-center gap-2">
                              {(['Benar', 'Salah'] as const).map((choice) => {
                                const active = currentChoice === choice;
                                return (
                                  <button
                                    key={choice}
                                    type="button"
                                    onClick={() =>
                                      handleBSToggle(currentQuestion.id, sIdx, choice)
                                    }
                                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                                      active
                                        ? choice === 'Benar'
                                          ? 'bg-emerald-700 border-emerald-700 text-white'
                                          : 'bg-rose-700 border-rose-700 text-white'
                                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                                    }`}
                                  >
                                    {choice}
                                  </button>
                                );
                              })}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {currentQuestion.type === 'URAIAN' &&
            exam.essayMode === 'mcq_analysis' &&
            currentQuestion.options &&
            currentQuestion.options.length > 0 && (
              <div className="space-y-2.5" role="radiogroup" aria-label="Pilihan uraian analitis">
                {currentQuestion.options.map((opt) => {
                  const selected = answers[currentQuestion.id] === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handlePGSelect(currentQuestion.id, opt.key)}
                      className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                        selected
                          ? 'bg-blue-50/70 border-blue-600 ring-1 ring-blue-600'
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 border ${
                          selected
                            ? 'bg-blue-700 border-blue-700 text-white'
                            : 'bg-slate-50 border-slate-300 text-slate-700'
                        }`}
                      >
                        {opt.key}
                      </span>
                      <span className={`${fontSizeClass} text-slate-800 leading-relaxed`}>
                        {opt.text}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

          {currentQuestion.type === 'URAIAN' &&
            (exam.essayMode === 'written' ||
              !currentQuestion.options ||
              currentQuestion.options.length === 0) && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Tuliskan jawaban uraian Anda secara lengkap dan sistematis.</span>
                  <span className="font-mono">
                    {typeof answers[currentQuestion.id] === 'string' &&
                    (answers[currentQuestion.id] as string).trim().length > 0
                      ? `${(answers[currentQuestion.id] as string).trim().split(/\s+/).length} kata`
                      : '0 kata'}
                  </span>
                </div>
                <textarea
                  rows={7}
                  value={
                    typeof answers[currentQuestion.id] === 'string'
                      ? (answers[currentQuestion.id] as string)
                      : ''
                  }
                  onChange={(e) => handleEssayChange(currentQuestion.id, e.target.value)}
                  placeholder="Ketik jawaban analisis sejarah Anda di sini..."
                  className={`w-full p-4 rounded-xl border border-slate-300 ${fontSizeClass} text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600`}
                />
                {currentQuestion.rubric && currentQuestion.rubric.length > 0 && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 space-y-1.5">
                    <div className="font-semibold text-slate-700">
                      Aspek Penilaian (Total {currentQuestion.maxScore} Poin):
                    </div>
                    <ul className="list-disc pl-5 space-y-1">
                      {currentQuestion.rubric.map((r, i) => (
                        <li key={i}>
                          <span className="font-medium text-slate-800">{r.aspect}</span> ({r.maxScore} poin)
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

          {/* Footer Navigation Controls */}
          <div className="pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Sebelumnya
              </button>

              {currentIndex < orderedQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIndex((prev) => Math.min(orderedQuestions.length - 1, prev + 1))
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer"
                >
                  Berikutnya
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmSubmitOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Kumpulkan Ujian
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmExitOpen(true)}
                className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Simpan &amp; Keluar Sementara
              </button>
              {currentIndex < orderedQuestions.length - 1 && (
                <button
                  type="button"
                  onClick={() => setConfirmSubmitOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Selesai
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Desktop Sticky Navigator */}
        <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 sticky top-20 bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-display text-sm font-bold text-slate-900 mb-3">
            Navigasi Nomor Soal
          </h2>
          {navigatorGrid}
        </aside>
      </div>

      {/* Mobile Navigator Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end bg-slate-950/50">
          <div className="w-full max-w-xs bg-white h-full p-5 overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold text-slate-900">
                Navigasi Nomor Soal
              </h2>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {navigatorGrid}
          </div>
        </div>
      )}

      {/* Confirm Submit Dialog */}
      <ConfirmDialog
        open={confirmSubmitOpen}
        title="Kumpulkan Jawaban Ujian?"
        description={
          unansweredCount > 0 || flagged.length > 0
            ? `Masih ada ${unansweredCount} soal belum terjawab dan ${flagged.length} soal ditandai ragu-ragu. Setelah dikumpulkan, jawaban tidak dapat diubah lagi.`
            : 'Semua soal telah terjawab. Pastikan Anda yakin sebelum mengumpulkan jawaban ke server.'
        }
        confirmLabel="Ya, Kumpulkan Sekarang"
        cancelLabel="Periksa Kembali"
        tone="primary"
        busy={submitting}
        onConfirm={() => void finalizeSubmit()}
        onCancel={() => setConfirmSubmitOpen(false)}
      />

      {/* Confirm Exit Temporary Dialog */}
      <ConfirmDialog
        open={confirmExitOpen}
        title="Keluar Sementara dari Halaman Ujian?"
        description="Jawaban Anda sudah tersimpan di server, tetapi waktu ujian tetap berjalan sesuai jam server. Anda dapat menekan Lanjutkan Ujian kapan saja selama waktu masih tersisa."
        confirmLabel="Keluar Sementara"
        cancelLabel="Tetap di Ujian"
        onConfirm={async () => {
          await syncProgressToFirestore();
          setConfirmExitOpen(false);
          onExitTemp();
        }}
        onCancel={() => setConfirmExitOpen(false)}
      />
    </div>
  );
};

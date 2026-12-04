import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Lock,
  MessageSquareText,
} from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { BUILT_IN_EXAMS } from '../data/seedExams';
import { db } from '../lib/firebase';
import { hydrateQuestionsFromFirestore } from '../lib/firestoreQuestions';
import { isJsonResponse, localComputeScorePreview } from '../lib/localCbtFallback';
import { evaluateSubmission, type SubmissionScoreSummary } from '../lib/scoring';
import type {
  AnswerKeyBundleDoc,
  AnswerKeyEntry,
  CBTQuestion,
  ExamMetadata,
  ExamPaperDoc,
  StudentAnswerValue,
  SubmissionDoc,
} from '../types/cbt';
import { StimulusRenderer } from './StimulusRenderer';

export interface GuestResultBundle {
  submission: SubmissionDoc;
  exam: ExamMetadata | null;
  questions: CBTQuestion[];
  keys: Record<string, AnswerKeyEntry> | null;
}

interface ScoreSummaryNumbers {
  objectiveScore: number;
  objectiveMax: number;
  essayScore: number;
  essayMax: number;
  totalScore: number;
  maxTotalScore: number;
  percentageScore: number;
}

interface ResultReviewViewProps {
  submissions: SubmissionDoc[];
  examsById: Record<string, ExamMetadata>;
  guestBundles?: GuestResultBundle[];
  selectedExamId: string | null;
  onSelectExamId: (examId: string | null) => void;
  onBackToExams: () => void;
}

function formatStudentAnswer(
  q: CBTQuestion,
  val: StudentAnswerValue | undefined
): string {
  if (val === undefined || val === null) return '— (Tidak dijawab)';
  if (q.type === 'PG' || q.type === 'URAIAN') {
    return typeof val === 'string' && val.trim() ? val : '— (Tidak dijawab)';
  }
  if (q.type === 'PGK') {
    return Array.isArray(val) && val.length > 0 ? val.join(', ') : '— (Tidak dijawab)';
  }
  if (q.type === 'BS') {
    if (typeof val !== 'object' || Array.isArray(val)) return '—';
    const map = val as Record<string, 'Benar' | 'Salah'>;
    const total = q.statements?.length || 0;
    const parts: string[] = [];
    for (let i = 0; i < total; i++) {
      parts.push(`${i + 1}: ${map[String(i)] || '—'}`);
    }
    return parts.join(' | ');
  }
  return '—';
}

export const ResultReviewView: React.FC<ResultReviewViewProps> = ({
  submissions,
  examsById,
  guestBundles = [],
  selectedExamId,
  onSelectExamId,
  onBackToExams,
}) => {
  const firestoreSubs = submissions.filter(
    (s) => s.status === 'submitted' || s.status === 'graded'
  );
  const mergedMap = new Map<string, SubmissionDoc>();
  for (const b of guestBundles) {
    if (b.submission.status === 'submitted' || b.submission.status === 'graded') {
      mergedMap.set(b.submission.id, b.submission);
    }
  }
  for (const s of firestoreSubs) {
    mergedMap.set(s.id, s);
  }
  const allSubs = Array.from(mergedMap.values());

  const activeSub =
    allSubs.find((s) => s.examId === selectedExamId) || allSubs[0] || null;
  const guestMatch = activeSub
    ? guestBundles.find((b) => b.submission.id === activeSub.id)
    : undefined;
  const builtInFallbackExam = activeSub
    ? BUILT_IN_EXAMS.find((b) => b.meta.id === activeSub.examId)?.meta
    : undefined;
  const activeExam: ExamMetadata | undefined =
    (activeSub ? examsById[activeSub.examId] : undefined) ||
    guestMatch?.exam ||
    (activeSub && builtInFallbackExam
      ? { ...builtInFallbackExam, createdBy: 'built-in-seed' }
      : activeSub
        ? {
            id: activeSub.examId,
            title: activeSub.examTitle,
            subject: 'Sejarah',
            grade: activeSub.examGrade,
            phase: '-',
            academicYear: '-',
            semester: '-',
            description: '',
            durationMinutes: 90,
            token: '',
            requireToken: false,
            status: 'closed',
            showResultToStudent: true,
            showDiscussionToStudent: false,
            essayMode: activeSub.essayMax > 0 ? 'written' : 'mcq_analysis',
            shuffleQuestions: false,
            totalQuestions: 40,
            maxRawScore: (activeSub.objectiveMax || 0) + (activeSub.essayMax || 0),
            createdBy: activeSub.examOwnerUid,
          }
        : undefined);

  const showResult = activeExam ? activeExam.showResultToStudent !== false : true;
  const showDiscussion = showResult && Boolean(activeExam?.showDiscussionToStudent);

  const [questions, setQuestions] = useState<CBTQuestion[]>([]);
  const [keysDoc, setKeysDoc] = useState<AnswerKeyBundleDoc | null>(null);
  const [serverScorePreview, setServerScorePreview] =
    useState<ScoreSummaryNumbers | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null);

  useEffect(() => {
    setServerScorePreview(null);
    if (!activeSub || !activeExam || !showResult) {
      setQuestions([]);
      setKeysDoc(null);
      return;
    }

    if (guestMatch && guestMatch.questions.length > 0 && guestMatch.keys) {
      if (showDiscussion) {
        setQuestions(guestMatch.questions);
        setKeysDoc({
          examId: activeExam.id,
          keys: guestMatch.keys,
          updatedBy: 'server',
        });
      } else {
        setQuestions([]);
        setKeysDoc(null);
      }
      return;
    }

    let cancelled = false;
    const loadDetails = async () => {
      setLoadingDetail(true);
      try {
        if (!showDiscussion) {
          setQuestions([]);
          setKeysDoc(null);
          if (activeSub.status !== 'graded') {
            try {
              const res = await fetch('/api/cbt/score-preview', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  examId: activeExam.id,
                  answers: activeSub.answers || {},
                  essayScores: activeSub.essayScores || {},
                }),
              });
              if (res.ok && isJsonResponse(res) && !cancelled) {
                const data = (await res.json()) as { summary?: ScoreSummaryNumbers };
                if (data.summary) setServerScorePreview(data.summary);
              } else if (!cancelled) {
                const localPreview = localComputeScorePreview({
                  examId: activeExam.id,
                  answers: activeSub.answers || {},
                  essayScores: activeSub.essayScores || {},
                });
                if (localPreview) setServerScorePreview(localPreview);
              }
            } catch {
              if (!cancelled) {
                const localPreview = localComputeScorePreview({
                  examId: activeExam.id,
                  answers: activeSub.answers || {},
                  essayScores: activeSub.essayScores || {},
                });
                if (localPreview) setServerScorePreview(localPreview);
              }
            }
          }
          return;
        }

        let paperQuestions: CBTQuestion[] = [];
        try {
          const paperSnap = await getDoc(doc(db, 'examPapers', activeExam.id));
          if (paperSnap.exists()) {
            paperQuestions = hydrateQuestionsFromFirestore(
              (paperSnap.data() as ExamPaperDoc).questions || []
            );
          }
        } catch {
          paperQuestions = [];
        }
        if (paperQuestions.length === 0) {
          const builtIn = BUILT_IN_EXAMS.find((b) => b.meta.id === activeExam.id);
          if (builtIn) paperQuestions = builtIn.questions;
        }

        let loadedKeys: AnswerKeyBundleDoc | null = null;
        try {
          const keySnap = await getDoc(doc(db, 'answerKeys', activeExam.id));
          if (keySnap.exists()) {
            loadedKeys = keySnap.data() as AnswerKeyBundleDoc;
          }
        } catch {
          loadedKeys = null;
        }
        if (!loadedKeys) {
          const builtIn = BUILT_IN_EXAMS.find((b) => b.meta.id === activeExam.id);
          if (builtIn) {
            loadedKeys = {
              examId: activeExam.id,
              keys: builtIn.keys,
              updatedBy: 'built-in-seed',
            };
          }
        }

        if (!cancelled) {
          setQuestions(paperQuestions);
          setKeysDoc(loadedKeys);
        }
      } catch {
        if (!cancelled) {
          setQuestions([]);
          setKeysDoc(null);
        }
      } finally {
        if (!cancelled) setLoadingDetail(false);
      }
    };

    void loadDetails();
    return () => {
      cancelled = true;
    };
  }, [activeSub, activeExam, guestMatch, showResult, showDiscussion]);

  const discussionSummary: SubmissionScoreSummary | null =
    showDiscussion && activeSub && activeExam && keysDoc && questions.length > 0
      ? evaluateSubmission(
          questions,
          keysDoc.keys,
          activeSub.answers || {},
          activeExam.essayMode,
          activeSub.essayScores || {}
        )
      : null;

  const fallbackSubSummary: ScoreSummaryNumbers | null =
    showResult && activeSub
      ? (() => {
          const essayScore = Object.values(activeSub.essayScores || {}).reduce(
            (acc, val) => acc + (Number(val) || 0),
            0
          );
          const maxTotal = (activeSub.objectiveMax || 0) + (activeSub.essayMax || 0);
          if (maxTotal <= 0 && activeSub.status !== 'graded') return null;
          return {
            objectiveScore: activeSub.objectiveScore,
            objectiveMax: activeSub.objectiveMax,
            essayScore,
            essayMax: activeSub.essayMax,
            totalScore: activeSub.totalScore,
            maxTotalScore: maxTotal,
            percentageScore: activeSub.percentageScore,
          };
        })()
      : null;

  const displayNumbers: ScoreSummaryNumbers | null = showResult
    ? discussionSummary || serverScorePreview || fallbackSubSummary
    : null;

  const feedbackEntries =
    showResult && activeSub?.essayFeedback
      ? Object.entries(activeSub.essayFeedback).filter(([, note]) =>
          Boolean(note && note.trim())
        )
      : [];

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Riwayat &amp; Hasil Ujian
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Tinjau status pengumpulan, nilai akhir, umpan balik guru, dan pembahasan soal.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToExams}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Daftar Ujian
        </button>
      </div>

      {allSubs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <Clock className="w-9 h-9 text-slate-400 mx-auto" />
          <h2 className="mt-3 font-display text-lg font-semibold text-slate-900">
            Belum Ada Ujian yang Dikumpulkan
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Selesaikan minimal satu paket ujian untuk melihat nilai dan pembahasannya di sini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Submission Selector List */}
          <aside className="lg:col-span-4 space-y-2.5">
            {allSubs.map((sub) => {
              const selected = activeSub?.id === sub.id;
              const subExam =
                guestBundles.find((b) => b.submission.id === sub.id)?.exam ||
                examsById[sub.examId];
              const canShowSubScore = subExam ? subExam.showResultToStudent !== false : true;

              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onSelectExamId(sub.examId)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-blue-50/60 border-blue-600'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-mono text-slate-500">
                    Kelas {sub.examGrade} ·{' '}
                    {sub.status === 'graded' ? 'Dinilai' : 'Terkumpul'}
                  </div>
                  <div className="mt-1 font-display font-semibold text-sm text-slate-900">
                    {sub.examTitle}
                  </div>
                  {canShowSubScore && sub.status === 'graded' && (
                    <div className="mt-2 font-mono text-sm font-bold text-blue-700">
                      Nilai Akhir: {sub.percentageScore}
                    </div>
                  )}
                </button>
              );
            })}
          </aside>

          {/* Detail & Pembahasan */}
          <section className="lg:col-span-8 space-y-5">
            {activeSub && activeExam && (
              <>
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="text-xs font-medium text-slate-500">
                        {activeExam.subject} · Kelas {activeExam.grade} · {activeSub.studentName}
                      </div>
                      <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                        {activeSub.examTitle}
                      </h2>
                    </div>

                    <div className="text-right">
                      {!showResult ? (
                        <div className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                          <CheckCircle2 className="w-4 h-4" />
                          Jawaban Tersimpan
                        </div>
                      ) : activeSub.status === 'graded' ? (
                        <div>
                          <div className="text-xs text-slate-500">Nilai Akhir (Skala 100)</div>
                          <div className="font-mono text-3xl font-bold text-blue-700 tabular-nums">
                            {activeSub.percentageScore}
                          </div>
                        </div>
                      ) : displayNumbers ? (
                        <div>
                          <div className="text-xs text-slate-500">Skor Objektif Sementara</div>
                          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                            {displayNumbers.objectiveScore} / {displayNumbers.objectiveMax}
                          </div>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                          <CheckCircle2 className="w-4 h-4" />
                          Jawaban Tersimpan
                        </div>
                      )}
                    </div>
                  </div>

                  {showResult && displayNumbers && (
                    <div className="pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                      <div>
                        <div className="text-xs text-slate-500">Skor PG/PGK/BS</div>
                        <div className="font-mono font-semibold text-slate-900 mt-0.5">
                          {displayNumbers.objectiveScore} / {displayNumbers.objectiveMax}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">Skor Uraian</div>
                        <div className="font-mono font-semibold text-slate-900 mt-0.5">
                          {displayNumbers.essayMax === 0
                            ? 'Mode Pilihan'
                            : activeSub.status === 'graded'
                              ? `${displayNumbers.essayScore} / ${displayNumbers.essayMax}`
                              : 'Menunggu Koreksi'}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">Total Poin</div>
                        <div className="font-mono font-semibold text-slate-900 mt-0.5">
                          {displayNumbers.totalScore} / {displayNumbers.maxTotalScore}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">Catatan Fokus Tab</div>
                        <div className="font-mono font-semibold text-slate-900 mt-0.5">
                          {activeSub.violationCount} kali
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {!showResult ? (
                  <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
                    <Lock className="w-8 h-8 text-slate-400 mx-auto" />
                    <h3 className="mt-3 font-display text-base font-semibold text-slate-900">
                      Nilai &amp; Pembahasan Ditutup Sementara oleh Guru
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600">
                      Lembar jawaban Anda telah tersimpan aman di server. Guru akan membuka hasil
                      dan pembahasan setelah seluruh peserta selesai mengerjakan.
                    </p>
                  </div>
                ) : !showDiscussion ? (
                  <div className="space-y-4">
                    {feedbackEntries.length > 0 && (
                      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                          <MessageSquareText className="w-4 h-4 text-blue-700" />
                          Catatan Koreksi Uraian dari Guru
                        </div>
                        <div className="space-y-2">
                          {feedbackEntries.map(([qId, note], idx) => (
                            <div
                              key={qId}
                              className="p-3 rounded-lg bg-blue-50/70 border border-blue-200 text-sm text-slate-800"
                            >
                              <span className="font-mono text-xs font-semibold text-blue-800 block">
                                Catatan Butir Uraian #{idx + 1}
                              </span>
                              <p className="mt-0.5">{note}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
                      <Lock className="w-8 h-8 text-slate-400 mx-auto" />
                      <h3 className="mt-3 font-display text-base font-semibold text-slate-900">
                        Pembahasan &amp; Kunci Jawaban Belum Dibuka
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-600">
                        Skor dan hasil pengerjaan Anda sudah ditampilkan di atas, sementara kunci
                        jawaban dan pembahasan butir soal diatur tetap tertutup oleh guru pengampu.
                      </p>
                    </div>
                  </div>
                ) : loadingDetail ? (
                  <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
                    Memuat kunci jawaban dan pembahasan dari server...
                  </div>
                ) : discussionSummary ? (
                  <div className="space-y-3">
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Tinjauan Butir Soal &amp; Pembahasan
                    </h3>

                    {questions.map((q, idx) => {
                      const evalItem = discussionSummary.perQuestion[q.id];
                      const key = keysDoc?.keys[q.id];
                      const studentVal = activeSub.answers?.[q.id];
                      const expanded = expandedQuestionId === q.id;
                      const teacherNote = activeSub.essayFeedback?.[q.id];

                      return (
                        <div
                          key={q.id}
                          className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedQuestionId(expanded ? null : q.id)
                            }
                            className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 cursor-pointer"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono">
                                <span className="font-bold text-slate-900">
                                  No. {idx + 1}
                                </span>
                                <span>· {q.type}</span>
                                <span>· {evalItem?.earned ?? 0}/{q.maxScore} poin</span>
                              </div>
                              <p className="mt-1 text-sm text-slate-800 line-clamp-1">
                                {q.prompt}
                              </p>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <span
                                className={`text-xs font-semibold ${
                                  evalItem?.statusLabel === 'Benar' ||
                                  evalItem?.statusLabel === 'Dinilai Guru'
                                    ? 'text-emerald-700'
                                    : evalItem?.statusLabel === 'Sebagian Benar' ||
                                        evalItem?.statusLabel === 'Menunggu Koreksi'
                                      ? 'text-amber-700'
                                      : 'text-rose-700'
                                }`}
                              >
                                {evalItem?.statusLabel}
                              </span>
                              {expanded ? (
                                <ChevronUp className="w-4 h-4 text-slate-400" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-slate-400" />
                              )}
                            </div>
                          </button>

                          {expanded && (
                            <div className="px-5 pb-5 pt-2 border-t border-slate-100 space-y-4">
                              <StimulusRenderer
                                stimulusLabel={q.stimulusLabel}
                                stimulusText={q.stimulusText}
                                stimulusTable={q.stimulusTable}
                                fontSizeClass="text-sm"
                              />
                              <p className="text-sm font-medium text-slate-900 whitespace-pre-line">
                                {q.prompt}
                              </p>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                                  <div className="text-xs font-semibold text-slate-500 mb-1">
                                    Jawaban Anda
                                  </div>
                                  <div className="text-slate-900 whitespace-pre-line">
                                    {formatStudentAnswer(q, studentVal)}
                                  </div>
                                </div>

                                <div className="p-3.5 rounded-lg bg-emerald-50/60 border border-emerald-200">
                                  <div className="text-xs font-semibold text-emerald-800 mb-1">
                                    Kunci / Pedoman Jawaban
                                  </div>
                                  <div className="text-slate-900 whitespace-pre-line">
                                    {q.type === 'PG' ||
                                    (q.type === 'URAIAN' &&
                                      activeExam.essayMode === 'mcq_analysis')
                                      ? key?.correctOption || '—'
                                      : q.type === 'PGK'
                                        ? key?.correctOptions?.join(', ') || '—'
                                        : q.type === 'BS'
                                          ? key?.correctStatements
                                              ?.map((s, i) => `${i + 1}: ${s}`)
                                              .join(' | ') || '—'
                                          : key?.sampleAnswer || 'Lihat rubrik penskoran'}
                                  </div>
                                </div>
                              </div>

                              {teacherNote && (
                                <div className="p-3.5 rounded-lg bg-blue-50/70 border border-blue-200 text-sm text-slate-800 flex items-start gap-2.5">
                                  <MessageSquareText className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                                  <div>
                                    <div className="text-xs font-semibold text-blue-800">
                                      Catatan Koreksi Guru
                                    </div>
                                    <p className="mt-0.5">{teacherNote}</p>
                                  </div>
                                </div>
                              )}

                              {key?.explanation && (
                                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-700 leading-relaxed">
                                  <div className="text-xs font-semibold text-slate-500 mb-1">
                                    Pembahasan
                                  </div>
                                  {key.explanation}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
                    Pembahasan rinci hanya dapat dimuat selama status paket ujian masih dipublikasikan atau oleh guru pengampu.
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Save, X } from 'lucide-react';
import { doc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { hydrateQuestionsFromFirestore } from '../lib/firestoreQuestions';
import { evaluateSubmission } from '../lib/scoring';
import type {
  AnswerKeyBundleDoc,
  AnswerKeyEntry,
  CBTQuestion,
  ExamMetadata,
  ExamPaperDoc,
  SubmissionDoc,
} from '../types/cbt';

interface TeacherGradingDrawerProps {
  submission: SubmissionDoc | null;
  exam: ExamMetadata | undefined;
  adminUid: string;
  onClose: () => void;
  onGraded: () => void;
}

export const TeacherGradingDrawer: React.FC<TeacherGradingDrawerProps> = ({
  submission,
  exam,
  adminUid,
  onClose,
  onGraded,
}) => {
  const [questions, setQuestions] = useState<CBTQuestion[]>([]);
  const [keysDoc, setKeysDoc] = useState<AnswerKeyBundleDoc | null>(null);
  const [essayScores, setEssayScores] = useState<Record<string, number>>({});
  const [essayFeedback, setEssayFeedback] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!submission) return;
    setEssayScores(submission.essayScores || {});
    setEssayFeedback(submission.essayFeedback || {});

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        if (submission.id.startsWith('guest_')) {
          const token = await auth.currentUser?.getIdToken();
          const res = await fetch(
            `/api/cbt/teacher/submissions/${encodeURIComponent(submission.id)}`,
            {
              headers: token ? { Authorization: `Bearer ${token}` } : {},
            }
          );
          if (res.ok && !cancelled) {
            const data = (await res.json()) as {
              questions?: CBTQuestion[];
              keys?: Record<string, AnswerKeyEntry>;
            };
            setQuestions(hydrateQuestionsFromFirestore(data.questions || []));
            setKeysDoc(
              data.keys
                ? {
                    examId: submission.examId,
                    keys: data.keys,
                    updatedBy: 'server',
                  }
                : null
            );
          }
          return;
        }

        if (!exam) return;
        const [paperSnap, keySnap] = await Promise.all([
          getDoc(doc(db, 'examPapers', exam.id)),
          getDoc(doc(db, 'answerKeys', exam.id)),
        ]);
        if (!cancelled) {
          setQuestions(
            paperSnap.exists()
              ? hydrateQuestionsFromFirestore((paperSnap.data() as ExamPaperDoc).questions || [])
              : []
          );
          setKeysDoc(keySnap.exists() ? (keySnap.data() as AnswerKeyBundleDoc) : null);
        }
      } catch (error) {
        if (!cancelled && exam) {
          handleFirestoreError(error, OperationType.GET, `examPapers/${exam.id}`);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [submission, exam]);

  const evaluation = useMemo(() => {
    if (!submission || !exam || !keysDoc || questions.length === 0) return null;
    return evaluateSubmission(
      questions,
      keysDoc.keys,
      submission.answers || {},
      exam.essayMode,
      essayScores
    );
  }, [submission, exam, keysDoc, questions, essayScores]);

  if (!submission || !exam) return null;

  const essayQuestions = questions.filter((q) => q.type === 'URAIAN');

  const handleSaveGrade = async () => {
    if (!evaluation || !submission) return;
    setSaving(true);
    try {
      if (submission.id.startsWith('guest_')) {
        const token = await auth.currentUser?.getIdToken();
        await fetch(
          `/api/cbt/teacher/submissions/${encodeURIComponent(submission.id)}/grade`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({ essayScores, essayFeedback }),
          }
        );
      } else {
        await updateDoc(doc(db, 'submissions', submission.id), {
          objectiveScore: evaluation.objectiveScore,
          objectiveMax: evaluation.objectiveMax,
          essayScores,
          essayFeedback,
          essayMax: evaluation.essayMax,
          totalScore: evaluation.totalScore,
          percentageScore: evaluation.percentageScore,
          status: 'graded',
          gradedBy: adminUid,
          gradedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      onGraded();
      onClose();
    } catch (error) {
      if (!submission.id.startsWith('guest_')) {
        handleFirestoreError(error, OperationType.UPDATE, `submissions/${submission.id}`);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-3xl bg-white h-full flex flex-col shadow-2xl border-l border-slate-200">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-mono text-slate-500">
              {submission.studentName} · {submission.studentNisn} · {submission.studentKelas}
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900 truncate">
              Koreksi &amp; Penilaian: {exam.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading || !evaluation ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Menghitung skor objektif dan memuat lembar jawaban...
            </div>
          ) : (
            <>
              {/* Score Summary Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
                <div>
                  <div className="text-xs text-slate-500">Skor Objektif</div>
                  <div className="font-mono text-lg font-bold text-slate-900">
                    {evaluation.objectiveScore} / {evaluation.objectiveMax}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Skor Uraian</div>
                  <div className="font-mono text-lg font-bold text-slate-900">
                    {evaluation.essayScore} / {evaluation.essayMax}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Total Poin</div>
                  <div className="font-mono text-lg font-bold text-slate-900">
                    {evaluation.totalScore} / {evaluation.maxTotalScore}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Nilai Akhir (100)</div>
                  <div className="font-mono text-2xl font-bold text-blue-700">
                    {evaluation.percentageScore}
                  </div>
                </div>
              </div>

              {/* Written Essay Grading Cards */}
              {exam.essayMode === 'written' ? (
                <div className="space-y-5">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Koreksi Uraian Berdasarkan Rubrik ({essayQuestions.length} Soal)
                  </h3>

                  {essayQuestions.map((q, idx) => {
                    const key = keysDoc?.keys[q.id];
                    const studentAnswer =
                      typeof submission.answers?.[q.id] === 'string'
                        ? (submission.answers[q.id] as string)
                        : '';
                    const currentScore = essayScores[q.id] ?? 0;

                    return (
                      <div
                        key={q.id}
                        className="border border-slate-200 rounded-xl p-5 space-y-4 bg-white"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-xs font-mono font-semibold text-blue-700">
                              Uraian No. {idx + 1} (Maks {q.maxScore} poin)
                            </div>
                            <p className="mt-1 text-sm font-medium text-slate-900 whitespace-pre-line">
                              {q.prompt}
                            </p>
                          </div>
                        </div>

                        <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
                          <div className="text-xs font-semibold text-slate-500 mb-1">
                            Jawaban Siswa
                          </div>
                          <p className="text-sm text-slate-900 whitespace-pre-line leading-relaxed">
                            {studentAnswer.trim() || '— (Peserta tidak mengisi jawaban)'}
                          </p>
                        </div>

                        {q.rubric && q.rubric.length > 0 && (
                          <div className="overflow-x-auto rounded-lg border border-slate-200">
                            <table className="w-full text-left text-xs border-collapse">
                              <thead>
                                <tr className="bg-slate-100 border-b border-slate-200">
                                  <th className="px-3 py-2 font-semibold text-slate-700">
                                    Aspek Rubrik
                                  </th>
                                  <th className="px-3 py-2 font-semibold text-slate-700">
                                    Kriteria
                                  </th>
                                  <th className="px-3 py-2 font-semibold text-slate-700 w-14 text-right">
                                    Maks
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200">
                                {q.rubric.map((r, rIdx) => (
                                  <tr key={rIdx}>
                                    <td className="px-3 py-2 font-medium text-slate-800 align-top">
                                      {r.aspect}
                                    </td>
                                    <td className="px-3 py-2 text-slate-600 align-top">
                                      {r.criteria}
                                    </td>
                                    <td className="px-3 py-2 font-mono text-slate-800 text-right align-top">
                                      {r.maxScore}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                        {key?.sampleAnswer && (
                          <div className="rounded-lg bg-emerald-50/50 border border-emerald-200 p-3.5 text-xs text-slate-700 leading-relaxed">
                            <span className="font-semibold text-emerald-900 block mb-1">
                              Contoh Jawaban Ideal:
                            </span>
                            {key.sampleAnswer}
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Skor Diberikan (0–{q.maxScore})
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={q.maxScore}
                              step={0.5}
                              value={currentScore}
                              onChange={(e) => {
                                const val = Math.min(
                                  q.maxScore,
                                  Math.max(0, Number(e.target.value) || 0)
                                );
                                setEssayScores((prev) => ({ ...prev, [q.id]: val }));
                              }}
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-sm font-bold text-slate-900"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Umpan Balik Guru (Opsional)
                            </label>
                            <input
                              type="text"
                              value={essayFeedback[q.id] || ''}
                              onChange={(e) =>
                                setEssayFeedback((prev) => ({
                                  ...prev,
                                  [q.id]: e.target.value,
                                }))
                              }
                              placeholder="Contoh: Penjelasan konsep sudah tepat, lengkapi bukti kronologis..."
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-sm text-emerald-900 flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                  <span>
                    Ujian ini menggunakan mode analisis pilihan ganda untuk bagian Uraian sehingga seluruh 40 butir dinilai otomatis oleh sistem.
                  </span>
                </div>
              )}

              {/* Objective Quick Summary */}
              <div className="space-y-2">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Ringkasan Jawaban Objektif (Butir 1–{questions.length - essayQuestions.length})
                </h3>
                <div className="grid grid-cols-5 sm:grid-cols-9 gap-1.5">
                  {questions
                    .filter((q) => q.type !== 'URAIAN')
                    .map((q, idx) => {
                      const ev = evaluation.perQuestion[q.id];
                      const tone = ev?.isCorrect
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : ev && ev.earned > 0
                          ? 'bg-amber-50 border-amber-300 text-amber-800'
                          : 'bg-rose-50 border-rose-200 text-rose-800';
                      return (
                        <div
                          key={q.id}
                          className={`px-2 py-1.5 rounded-lg border text-center font-mono text-xs ${tone}`}
                          title={`${q.type}: ${ev?.earned ?? 0}/${q.maxScore}`}
                        >
                          <div className="font-bold">{idx + 1}</div>
                          <div className="text-[10px]">
                            {ev?.earned ?? 0}/{q.maxScore}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-100 cursor-pointer"
          >
            Tutup
          </button>
          <button
            type="button"
            disabled={saving || loading || !evaluation}
            onClick={handleSaveGrade}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Menyimpan Nilai...' : 'Simpan & Tetapkan Nilai Akhir'}
          </button>
        </div>
      </div>
    </div>
  );
};

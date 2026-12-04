import React, { useEffect, useState } from 'react';
import { Plus, Save, Trash2, X } from 'lucide-react';
import { doc, getDoc, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore';
import { buildPublicExamData } from '../lib/examToken';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  hydrateQuestionsFromFirestore,
  serializeQuestionsForFirestore,
} from '../lib/firestoreQuestions';
import type {
  AnswerKeyBundleDoc,
  AnswerKeyEntry,
  CBTQuestion,
  ExamMetadata,
  ExamPaperDoc,
  GradeLevel,
  QuestionType,
} from '../types/cbt';

interface TeacherQuestionEditorModalProps {
  open: boolean;
  exam: ExamMetadata | null; // null = create new exam
  adminUid: string;
  onClose: () => void;
  onSaved: () => void;
}

export const TeacherQuestionEditorModal: React.FC<TeacherQuestionEditorModalProps> = ({
  open,
  exam,
  adminUid,
  onClose,
  onSaved,
}) => {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Sejarah');
  const [grade, setGrade] = useState<GradeLevel>('XI');
  const [phase, setPhase] = useState('Fase F');
  const [academicYear, setAcademicYear] = useState('2026/2027');
  const [semester, setSemester] = useState('Semester Gasal');
  const [description, setDescription] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(90);
  const [token, setToken] = useState('SEJ-2026');
  const [requireToken, setRequireToken] = useState(false);
  const [showResultToStudent, setShowResultToStudent] = useState(true);
  const [showDiscussionToStudent, setShowDiscussionToStudent] = useState(false);

  const [questions, setQuestions] = useState<CBTQuestion[]>([]);
  const [keys, setKeys] = useState<Record<string, AnswerKeyEntry>>({});
  const [selectedQIndex, setSelectedQIndex] = useState(0);
  const [loadingPaper, setLoadingPaper] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    setSelectedQIndex(0);

    if (!exam) {
      setTitle('');
      setSubject('Sejarah');
      setGrade('XI');
      setPhase('Fase F');
      setAcademicYear('2026/2027');
      setSemester('Semester Gasal');
      setDescription('');
      setDurationMinutes(90);
      setToken('SEJ-2026');
      setRequireToken(false);
      setShowResultToStudent(true);
      setShowDiscussionToStudent(false);

      const starterId = `q-${Date.now()}`;
      setQuestions([
        {
          id: starterId,
          number: 1,
          sectionLabel: 'A. Pilihan Ganda',
          sectionNumber: 1,
          type: 'PG',
          cognitiveLevel: 'C5',
          stimulusText: '',
          prompt: 'Tuliskan pertanyaan soal pertama di sini...',
          options: [
            { key: 'A', text: 'Pilihan A' },
            { key: 'B', text: 'Pilihan B' },
            { key: 'C', text: 'Pilihan C' },
            { key: 'D', text: 'Pilihan D' },
            { key: 'E', text: 'Pilihan E' },
          ],
          maxScore: 2,
        },
      ]);
      setKeys({
        [starterId]: {
          questionId: starterId,
          type: 'PG',
          correctOption: 'A',
          explanation: '',
          maxScore: 2,
        },
      });
      return;
    }

    setTitle(exam.title);
    setSubject(exam.subject);
    setGrade(exam.grade);
    setPhase(exam.phase);
    setAcademicYear(exam.academicYear);
    setSemester(exam.semester);
    setDescription(exam.description);
    setDurationMinutes(exam.durationMinutes);
    setToken(exam.token);
    setRequireToken(exam.requireToken);
    setShowResultToStudent(exam.showResultToStudent !== false);
    setShowDiscussionToStudent(Boolean(exam.showDiscussionToStudent));

    let cancelled = false;
    const loadExisting = async () => {
      setLoadingPaper(true);
      try {
        const [paperSnap, keySnap] = await Promise.all([
          getDoc(doc(db, 'examPapers', exam.id)),
          getDoc(doc(db, 'answerKeys', exam.id)),
        ]);
        if (!cancelled) {
          const loadedQs = paperSnap.exists()
            ? hydrateQuestionsFromFirestore((paperSnap.data() as ExamPaperDoc).questions || [])
            : [];
          const loadedKeys = keySnap.exists()
            ? (keySnap.data() as AnswerKeyBundleDoc).keys || {}
            : {};
          setQuestions(loadedQs);
          setKeys(loadedKeys);
        }
      } catch (error) {
        if (!cancelled) {
          handleFirestoreError(error, OperationType.GET, `examPapers/${exam.id}`);
        }
      } finally {
        if (!cancelled) setLoadingPaper(false);
      }
    };
    void loadExisting();
    return () => {
      cancelled = true;
    };
  }, [open, exam]);

  if (!open) return null;

  const activeQ = questions[selectedQIndex];
  const activeKey = activeQ ? keys[activeQ.id] : undefined;

  const updateQuestion = (idx: number, patch: Partial<CBTQuestion>) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === idx ? { ...q, ...patch } : q))
    );
  };

  const updateKey = (qId: string, patch: Partial<AnswerKeyEntry>) => {
    setKeys((prev) => ({
      ...prev,
      [qId]: {
        ...(prev[qId] || {
          questionId: qId,
          type: 'PG',
          explanation: '',
          maxScore: 2,
        }),
        ...patch,
      },
    }));
  };

  const handleAddQuestion = (type: QuestionType) => {
    const num = questions.length + 1;
    const newId = `custom-${Date.now()}-${num}`;
    const sectionLabel =
      type === 'PG'
        ? 'A. Pilihan Ganda'
        : type === 'PGK'
          ? 'B. Pilihan Ganda Kompleks'
          : type === 'BS'
            ? 'C. Benar atau Salah'
            : 'D. Uraian';

    const maxScore = type === 'URAIAN' ? 10 : type === 'PG' ? 2 : 3;

    const newQ: CBTQuestion = {
      id: newId,
      number: num,
      sectionLabel,
      sectionNumber: num,
      type,
      cognitiveLevel: 'C5',
      stimulusText: '',
      prompt: '',
      maxScore,
      ...(type === 'PG' || type === 'PGK'
        ? {
            options: ['A', 'B', 'C', 'D', 'E'].map((k) => ({ key: k, text: '' })),
          }
        : {}),
      ...(type === 'BS'
        ? {
            statements: [
              { no: 1, text: '' },
              { no: 2, text: '' },
              { no: 3, text: '' },
            ],
          }
        : {}),
      ...(type === 'URAIAN'
        ? {
            rubric: [
              { aspect: 'Ketepatan Analisis Sejarah', criteria: 'Menjawab sesuai fakta dan konsep.', maxScore: 5 },
              { aspect: 'Kelengkapan Penalaran', criteria: 'Menyertakan contoh atau evaluasi logis.', maxScore: 5 },
            ],
          }
        : {}),
    };

    const newK: AnswerKeyEntry = {
      questionId: newId,
      type,
      explanation: '',
      maxScore,
      ...(type === 'PG' ? { correctOption: 'A' } : {}),
      ...(type === 'PGK' ? { correctOptions: ['A'] } : {}),
      ...(type === 'BS' ? { correctStatements: ['Benar', 'Salah', 'Benar'] } : {}),
      ...(type === 'URAIAN' ? { sampleAnswer: '' } : {}),
    };

    setQuestions((prev) => [...prev, newQ]);
    setKeys((prev) => ({ ...prev, [newId]: newK }));
    setSelectedQIndex(questions.length);
  };

  const handleDeleteQuestion = (idx: number) => {
    if (questions.length <= 1) return;
    const target = questions[idx];
    const nextQs = questions
      .filter((_, i) => i !== idx)
      .map((q, i) => ({ ...q, number: i + 1 }));
    setQuestions(nextQs);
    setKeys((prev) => {
      const copy = { ...prev };
      delete copy[target.id];
      return copy;
    });
    setSelectedQIndex(Math.max(0, Math.min(idx, nextQs.length - 1)));
  };

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim().slice(0, 180);
    const cleanSubject = subject.trim().slice(0, 80) || 'Sejarah';
    const cleanAcademicYear = academicYear.trim().slice(0, 30) || '2026/2027';

    if (cleanTitle.length < 3 || questions.length === 0) {
      setErrorMsg('Judul ujian minimal 3 karakter dan minimal memiliki 1 soal.');
      return;
    }
    if (cleanSubject.length < 2) {
      setErrorMsg('Nama mata pelajaran minimal 2 karakter.');
      return;
    }
    if (cleanAcademicYear.length < 4) {
      setErrorMsg('Tahun ajaran minimal 4 karakter.');
      return;
    }
    if (questions.length > 100) {
      setErrorMsg('Maksimal 100 soal per paket ujian.');
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    const examId = exam
      ? exam.id
      : `sejarah-${grade.toLowerCase()}-${Date.now().toString(36)}`;

    const normalizedQuestions = questions.map((q, i) => ({
      ...q,
      number: i + 1,
    }));
    const rawTotal = normalizedQuestions.reduce((acc, q) => acc + (Number(q.maxScore) || 2), 0);
    const maxRawScore = Math.min(1000, Math.max(1, rawTotal));

    try {
      const examRef = doc(db, 'exams', examId);
      const publicExamRef = doc(db, 'publicExams', examId);
      const paperRef = doc(db, 'examPapers', examId);
      const keyRef = doc(db, 'answerKeys', examId);

      const examPayload = {
        id: examId,
        title: cleanTitle,
        subject: cleanSubject,
        grade,
        phase: phase.trim().slice(0, 40) || 'Fase F',
        academicYear: cleanAcademicYear,
        semester: semester.trim().slice(0, 40) || 'Semester Gasal',
        description: description.trim().slice(0, 600),
        durationMinutes: Math.min(300, Math.max(5, Math.round(Number(durationMinutes) || 90))),
        token: token.trim().slice(0, 32),
        requireToken,
        status: exam ? exam.status : ('published' as const),
        showResultToStudent,
        showDiscussionToStudent,
        essayMode: exam ? exam.essayMode : ('written' as const),
        shuffleQuestions: exam ? exam.shuffleQuestions : false,
        totalQuestions: normalizedQuestions.length,
        maxRawScore,
        updatedAt: serverTimestamp(),
      };

      let effectiveCreatedBy = exam?.createdBy || adminUid;

      try {
        const existingExamSnap = exam ? await getDoc(examRef) : null;
        const existingExamData = existingExamSnap?.exists() ? existingExamSnap.data() : undefined;
        effectiveCreatedBy =
          (typeof existingExamData?.createdBy === 'string' && existingExamData.createdBy) ||
          exam?.createdBy ||
          adminUid;
        const existingCreatedAt = existingExamData?.createdAt ?? serverTimestamp();

        await setDoc(examRef, {
          ...examPayload,
          createdBy: effectiveCreatedBy,
          createdAt: existingCreatedAt,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `exams/${examId}`);
      }

      const publicPayload = buildPublicExamData({
        ...examPayload,
        createdBy: effectiveCreatedBy,
      });

      try {
        const existingPublic = await getDoc(publicExamRef);
        const existingPubData = existingPublic.exists() ? existingPublic.data() : undefined;
        const existingPubCreatedAt = existingPubData?.createdAt ?? serverTimestamp();

        await setDoc(publicExamRef, {
          ...publicPayload,
          createdAt: existingPubCreatedAt,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `publicExams/${examId}`);
      }

      try {
        const batch = writeBatch(db);
        batch.set(paperRef, {
          examId,
          questions: serializeQuestionsForFirestore(normalizedQuestions),
          updatedBy: adminUid,
          updatedAt: serverTimestamp(),
        });

        batch.set(keyRef, {
          examId,
          keys,
          updatedBy: adminUid,
          updatedAt: serverTimestamp(),
        });

        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `examPapers/${examId}`);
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
            body: JSON.stringify({
              bundle: {
                meta: {
                  ...examPayload,
                  createdBy: effectiveCreatedBy,
                },
                questions: normalizedQuestions,
                keys,
              },
            }),
          });
        }
      } catch {
        // non-fatal server mirror sync
      }

      onSaved();
      onClose();
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal menyimpan paket ujian.';
      setErrorMsg(
        msg.includes('permission')
          ? 'Izin penyimpanan ditolak oleh aturan database. Pastikan Anda login dengan akun guru terdaftar.'
          : 'Gagal menyimpan perubahan ke server. Periksa koneksi lalu coba lagi.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-6xl max-h-[92vh] bg-white border border-slate-200 rounded-2xl shadow-xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              {exam ? `Edit Paket & Bank Soal: ${exam.title}` : 'Buat Paket Ujian Baru'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Perubahan langsung tersimpan ke koleksi exams, examPapers, dan answerKeys di database.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSaveAll} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Exam Meta Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Judul Ujian
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                maxLength={180}
                placeholder="Contoh: PSAS Sejarah Kelas XI Paket 1"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kelas
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value as GradeLevel)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="X">Kelas X</option>
                <option value="XI">Kelas XI</option>
                <option value="XII">Kelas XII</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Durasi (Menit)
              </label>
              <input
                type="number"
                min={5}
                max={300}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Fase
              </label>
              <input
                type="text"
                value={phase}
                onChange={(e) => setPhase(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kode Token
              </label>
              <input
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value.toUpperCase())}
                maxLength={32}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono uppercase bg-white"
              />
            </div>

            <div className="md:col-span-2 flex flex-wrap items-center gap-x-5 gap-y-2 pb-1">
              <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requireToken}
                  onChange={(e) => setRequireToken(e.target.checked)}
                  className="rounded border-slate-300 text-blue-700"
                />
                Wajibkan token
              </label>
              <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showResultToStudent}
                  onChange={(e) => setShowResultToStudent(e.target.checked)}
                  className="rounded border-slate-300 text-blue-700"
                />
                Tampilkan nilai siswa
              </label>
              <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showDiscussionToStudent}
                  onChange={(e) => setShowDiscussionToStudent(e.target.checked)}
                  className="rounded border-slate-300 text-blue-700"
                />
                Tampilkan pembahasan &amp; kunci
              </label>
            </div>

            <div className="md:col-span-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Deskripsi / Petunjuk Singkat
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={600}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              />
            </div>
          </div>

          {loadingPaper ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Memuat butir soal dari server...
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Question Index Sidebar */}
              <div className="lg:col-span-4 space-y-3 border border-slate-200 rounded-xl p-4 bg-slate-50/50">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Daftar Soal ({questions.length} Butir)
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(['PG', 'PGK', 'BS', 'URAIAN'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleAddQuestion(t)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      {t}
                    </button>
                  ))}
                </div>

                <div className="max-h-80 overflow-y-auto space-y-1.5 pr-1">
                  {questions.map((q, idx) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setSelectedQIndex(idx)}
                      className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        selectedQIndex === idx
                          ? 'bg-blue-700 border-blue-700 text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="truncate font-medium">
                        {idx + 1}. [{q.type}] {q.prompt || '(Soal baru)'}
                      </span>
                      <span className="font-mono shrink-0 opacity-80">
                        {q.maxScore}p
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Question Editor */}
              {activeQ && activeKey && (
                <div className="lg:col-span-8 border border-slate-200 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="text-sm font-bold text-slate-900">
                      Butir No. {selectedQIndex + 1} · Tipe {activeQ.type}
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="text-xs text-slate-600 flex items-center gap-1.5">
                        Poin Maks:
                        <input
                          type="number"
                          min={1}
                          max={50}
                          value={activeQ.maxScore}
                          onChange={(e) => {
                            const val = Math.max(1, Number(e.target.value));
                            updateQuestion(selectedQIndex, { maxScore: val });
                            updateKey(activeQ.id, { maxScore: val });
                          }}
                          className="w-16 px-2 py-1 rounded border border-slate-300 font-mono text-xs"
                        />
                      </label>
                      {questions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteQuestion(selectedQIndex)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 hover:text-rose-800 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus Butir
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Stimulus Narasi (Opsional)
                    </label>
                    <textarea
                      rows={3}
                      value={activeQ.stimulusText || ''}
                      onChange={(e) =>
                        updateQuestion(selectedQIndex, { stimulusText: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Pertanyaan / Pokok Soal
                    </label>
                    <textarea
                      rows={3}
                      value={activeQ.prompt}
                      onChange={(e) =>
                        updateQuestion(selectedQIndex, { prompt: e.target.value })
                      }
                      required
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>

                  {(activeQ.type === 'PG' || activeQ.type === 'PGK') && activeQ.options && (
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-slate-700">
                        Pilihan Jawaban &amp; Kunci
                      </div>
                      {activeQ.options.map((opt, oIdx) => {
                        const isCorrect =
                          activeQ.type === 'PG'
                            ? activeKey.correctOption === opt.key
                            : (activeKey.correctOptions || []).includes(opt.key);

                        return (
                          <div key={opt.key} className="flex items-start gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (activeQ.type === 'PG') {
                                  updateKey(activeQ.id, { correctOption: opt.key });
                                } else {
                                  const prev = activeKey.correctOptions || [];
                                  const next = prev.includes(opt.key)
                                    ? prev.filter((k) => k !== opt.key)
                                    : [...prev, opt.key].sort();
                                  updateKey(activeQ.id, { correctOptions: next });
                                }
                              }}
                              title="Tandai sebagai kunci benar"
                              className={`mt-1 w-8 h-8 rounded-lg border font-mono text-xs font-bold shrink-0 cursor-pointer ${
                                isCorrect
                                  ? 'bg-emerald-700 border-emerald-700 text-white'
                                  : 'bg-slate-50 border-slate-300 text-slate-600'
                              }`}
                            >
                              {opt.key}
                            </button>
                            <textarea
                              rows={2}
                              value={opt.text}
                              onChange={(e) => {
                                const nextOpts = [...(activeQ.options || [])];
                                nextOpts[oIdx] = { ...opt, text: e.target.value };
                                updateQuestion(selectedQIndex, { options: nextOpts });
                              }}
                              className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-sm"
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {activeQ.type === 'BS' && activeQ.statements && (
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-slate-700">
                        Daftar Pernyataan Benar / Salah
                      </div>
                      {activeQ.statements.map((stmt, sIdx) => {
                        const ans = (activeKey.correctStatements || [])[sIdx] || 'Benar';
                        return (
                          <div key={sIdx} className="flex items-center gap-2">
                            <span className="font-mono text-xs text-slate-500 w-5">
                              {stmt.no}.
                            </span>
                            <input
                              type="text"
                              value={stmt.text}
                              onChange={(e) => {
                                const next = [...(activeQ.statements || [])];
                                next[sIdx] = { ...stmt, text: e.target.value };
                                updateQuestion(selectedQIndex, { statements: next });
                              }}
                              className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-sm"
                            />
                            <select
                              value={ans}
                              onChange={(e) => {
                                const arr = [...(activeKey.correctStatements || [])];
                                arr[sIdx] = e.target.value as 'Benar' | 'Salah';
                                updateKey(activeQ.id, { correctStatements: arr });
                              }}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
                            >
                              <option value="Benar">Benar</option>
                              <option value="Salah">Salah</option>
                            </select>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {activeQ.type === 'URAIAN' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Contoh Jawaban / Pedoman Uraian
                      </label>
                      <textarea
                        rows={3}
                        value={activeKey.sampleAnswer || ''}
                        onChange={(e) =>
                          updateKey(activeQ.id, { sampleAnswer: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Pembahasan Jawaban
                    </label>
                    <textarea
                      rows={2}
                      value={activeKey.explanation || ''}
                      onChange={(e) =>
                        updateKey(activeQ.id, { explanation: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {errorMsg && (
            <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5">
              {errorMsg}
            </p>
          )}

          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Menyimpan ke Server...' : 'Simpan Paket & Soal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

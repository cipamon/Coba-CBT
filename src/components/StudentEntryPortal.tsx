import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  KeyRound,
  LogIn,
  Play,
  User,
} from 'lucide-react';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { BUILT_IN_EXAMS } from '../data/seedExams';
import { buildGuestIdentity, hashExamToken } from '../lib/examToken';
import { db } from '../lib/firebase';
import { hydrateQuestionsFromFirestore } from '../lib/firestoreQuestions';
import { isJsonResponse, localStartOrResumeSession } from '../lib/localCbtFallback';
import type {
  CBTQuestion,
  ExamMetadata,
  ExamPaperDoc,
  GradeLevel,
  SubmissionDoc,
} from '../types/cbt';

const IDENTITY_STORAGE_KEY = 'nusa_cbt_student_identity';

interface SavedStudentIdentity {
  studentName: string;
  studentKelas: GradeLevel;
  studentRombel: string;
  noAbsen: string;
}

interface StudentEntryPortalProps {
  exams: ExamMetadata[];
  loadingExams: boolean;
  onEnterExam: (data: {
    exam: ExamMetadata;
    questions: CBTQuestion[];
    submission: SubmissionDoc;
    transportMode: 'firestore' | 'guest_server';
  }) => void;
  onViewCompletedResult: (submissionId: string, examId: string) => void;
  onRecordGuestSubmissionId: (submissionId: string) => void;
  onTeacherLogin: () => void;
  authError: string | null;
}

export const StudentEntryPortal: React.FC<StudentEntryPortalProps> = ({
  exams,
  loadingExams,
  onEnterExam,
  onViewCompletedResult,
  onRecordGuestSubmissionId,
  onTeacherLogin,
  authError,
}) => {
  const [savedIdentity] = useState<SavedStudentIdentity>(() => {
    try {
      const raw = localStorage.getItem(IDENTITY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedStudentIdentity>;
        return {
          studentName: parsed.studentName || '',
          studentKelas:
            parsed.studentKelas === 'X' ||
            parsed.studentKelas === 'XI' ||
            parsed.studentKelas === 'XII'
              ? parsed.studentKelas
              : 'XI',
          studentRombel: parsed.studentRombel || '',
          noAbsen: parsed.noAbsen || '',
        };
      }
    } catch {
      // ignore
    }
    return {
      studentName: '',
      studentKelas: 'XI',
      studentRombel: '',
      noAbsen: '',
    };
  });

  const [studentName, setStudentName] = useState(savedIdentity.studentName);
  const [studentKelas, setStudentKelas] = useState<GradeLevel>(savedIdentity.studentKelas);
  const [studentRombel, setStudentRombel] = useState(savedIdentity.studentRombel);
  const [noAbsen, setNoAbsen] = useState(savedIdentity.noAbsen);

  const publishedExams = useMemo(
    () => exams.filter((e) => e.status === 'published'),
    [exams]
  );

  const subjects = useMemo(() => {
    const classMatches = publishedExams.filter((ex) => ex.grade === studentKelas);
    const source = classMatches.length > 0 ? classMatches : publishedExams;
    const set = new Set<string>();
    for (const ex of source) {
      if (ex.subject) set.add(ex.subject);
    }
    return Array.from(set);
  }, [publishedExams, studentKelas]);

  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [selectedExamId, setSelectedExamId] = useState<string>('');
  const [tokenInput, setTokenInput] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [alreadyDoneInfo, setAlreadyDoneInfo] = useState<{
    submissionId: string;
    examId: string;
    examTitle: string;
  } | null>(null);

  // Reset subject only if it is no longer available for the chosen class
  useEffect(() => {
    if (selectedSubject && !subjects.includes(selectedSubject)) {
      setSelectedSubject('');
    }
  }, [subjects, selectedSubject]);

  const filteredExams = useMemo(() => {
    if (!selectedSubject) return [];
    return publishedExams
      .filter(
        (ex) => ex.grade === studentKelas && ex.subject === selectedSubject
      )
      .sort((a, b) => a.title.localeCompare(b.title));
  }, [publishedExams, selectedSubject, studentKelas]);

  // Reset selected exam when class or subject changes and current selection is no longer valid
  useEffect(() => {
    if (!selectedSubject || filteredExams.length === 0) {
      if (selectedExamId) setSelectedExamId('');
      return;
    }
    const stillValid = filteredExams.some((e) => e.id === selectedExamId);
    if (!stillValid) {
      setSelectedExamId('');
    }
  }, [filteredExams, selectedExamId, selectedSubject]);

  const selectedExam = useMemo(
    () => filteredExams.find((e) => e.id === selectedExamId) || null,
    [filteredExams, selectedExamId]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setAlreadyDoneInfo(null);

    if (!studentName.trim()) {
      setErrorMsg('Nama lengkap wajib diisi.');
      return;
    }
    if (!noAbsen.trim()) {
      setErrorMsg('Nomor absen wajib diisi.');
      return;
    }
    if (!selectedExam) {
      setErrorMsg('Silakan pilih mata pelajaran dan paket soal terlebih dahulu.');
      return;
    }
    if (selectedExam.requireToken && !tokenInput.trim()) {
      setErrorMsg('Masukkan kode token ujian dari guru/pengawas.');
      return;
    }

    try {
      localStorage.setItem(
        IDENTITY_STORAGE_KEY,
        JSON.stringify({
          studentName: studentName.trim(),
          studentKelas,
          studentRombel: studentRombel.trim(),
          noAbsen: noAbsen.trim(),
        })
      );
    } catch {
      // ignore storage quota
    }

    setSubmitting(true);
    const useLocalOrServerFallback = async () => {
      try {
        const res = await fetch('/api/cbt/session/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            examId: selectedExam.id,
            studentName: studentName.trim(),
            studentKelas,
            studentRombel: studentRombel.trim(),
            noAbsen: noAbsen.trim(),
            token: tokenInput.trim(),
          }),
        });

        if (isJsonResponse(res)) {
          const data = (await res.json()) as {
            error?: string;
            alreadyCompleted?: boolean;
            submission?: SubmissionDoc;
            exam?: ExamMetadata;
            questions?: CBTQuestion[];
          };

          if (!res.ok) {
            setErrorMsg(data.error || 'Gagal memulai sesi ujian.');
            return;
          }
          if (!data.submission || !data.exam) {
            setErrorMsg('Data sesi tidak lengkap dari server.');
            return;
          }

          onRecordGuestSubmissionId(data.submission.id);
          if (data.alreadyCompleted) {
            setAlreadyDoneInfo({
              submissionId: data.submission.id,
              examId: data.exam.id,
              examTitle: data.exam.title,
            });
            return;
          }

          onEnterExam({
            exam: data.exam,
            questions: data.questions || [],
            submission: data.submission,
            transportMode: 'guest_server',
          });
          return;
        }
      } catch {
        // Ignore and use static built-in fallback
      }

      const localRes = localStartOrResumeSession({
        examId: selectedExam.id,
        studentName: studentName.trim(),
        studentKelas,
        studentRombel: studentRombel.trim(),
        noAbsen: noAbsen.trim(),
        token: tokenInput.trim(),
      });
      if (localRes.ok === false) {
        setErrorMsg(localRes.error);
        return;
      }
      onRecordGuestSubmissionId(localRes.submission.id);
      if (localRes.alreadyCompleted) {
        setAlreadyDoneInfo({
          submissionId: localRes.submission.id,
          examId: localRes.exam.id,
          examTitle: localRes.exam.title,
        });
        return;
      }
      onEnterExam({
        exam: localRes.exam,
        questions: localRes.questions,
        submission: localRes.submission,
        transportMode: 'guest_server',
      });
    };

    try {
      const canUseFirestore =
        Boolean(selectedExam.createdBy) && selectedExam.createdBy !== 'built-in-seed';

      if (canUseFirestore) {
        const identity = buildGuestIdentity({
          examId: selectedExam.id,
          studentKelas,
          studentRombel,
          noAbsen,
          studentName,
        });
        const subRef = doc(db, 'submissions', identity.submissionId);
        const existingSnap = await getDoc(subRef);

        if (existingSnap.exists()) {
          const existingSub = existingSnap.data() as SubmissionDoc;
          onRecordGuestSubmissionId(existingSub.id);

          if (existingSub.status !== 'in_progress') {
            setAlreadyDoneInfo({
              submissionId: existingSub.id,
              examId: selectedExam.id,
              examTitle: selectedExam.title,
            });
            return;
          }

          const paperSnap = await getDoc(doc(db, 'examPapers', selectedExam.id));
          const builtInPaper = BUILT_IN_EXAMS.find((b) => b.meta.id === selectedExam.id);
          const questions = paperSnap.exists()
            ? hydrateQuestionsFromFirestore((paperSnap.data() as ExamPaperDoc).questions || [])
            : builtInPaper?.questions || [];

          if (questions.length === 0) {
            setErrorMsg('Naskah soal belum tersedia di server.');
            return;
          }

          onEnterExam({
            exam: selectedExam,
            questions,
            submission: existingSub,
            transportMode: 'firestore',
          });
          return;
        }

        if (selectedExam.requireToken) {
          const expectedHash =
            selectedExam.tokenHash ||
            (selectedExam.token ? hashExamToken(selectedExam.id, selectedExam.token) : '');
          const providedHash = hashExamToken(selectedExam.id, tokenInput);
          if (expectedHash && providedHash !== expectedHash) {
            setErrorMsg(
              'Kode token ujian tidak cocok. Periksa kembali token dari guru/pengawas.'
            );
            return;
          }
        }

        const paperSnap = await getDoc(doc(db, 'examPapers', selectedExam.id));
        const builtInPaper = BUILT_IN_EXAMS.find((b) => b.meta.id === selectedExam.id);
        const questions = paperSnap.exists()
          ? hydrateQuestionsFromFirestore((paperSnap.data() as ExamPaperDoc).questions || [])
          : builtInPaper?.questions || [];

        if (questions.length === 0) {
          setErrorMsg('Naskah soal belum tersedia di server.');
          return;
        }

        const objectiveMax = questions
          .filter(
            (q) =>
              q.type !== 'URAIAN' ||
              (selectedExam.essayMode === 'mcq_analysis' &&
                q.options &&
                q.options.length > 0)
          )
          .reduce((acc, q) => acc + (q.maxScore || 2), 0);
        const essayMax = questions
          .filter(
            (q) =>
              q.type === 'URAIAN' &&
              (selectedExam.essayMode === 'written' || !q.options || q.options.length === 0)
          )
          .reduce((acc, q) => acc + (q.maxScore || 10), 0);

        const endTimeMs = Date.now() + selectedExam.durationMinutes * 60 * 1000;
        const payload = {
          id: identity.submissionId,
          examId: selectedExam.id,
          examOwnerUid: selectedExam.createdBy,
          examTitle: selectedExam.title.slice(0, 180),
          examGrade: selectedExam.grade,
          studentUid: identity.studentUid,
          studentName: identity.cleanName,
          studentNisn: `Absen ${identity.cleanAbsen}`.slice(0, 32),
          studentKelas: identity.kelasLabel.slice(0, 40),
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
        onRecordGuestSubmissionId(identity.submissionId);
        onEnterExam({
          exam: selectedExam,
          questions,
          submission: {
            ...payload,
            startedAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          transportMode: 'firestore',
        });
        return;
      }

      await useLocalOrServerFallback();
    } catch {
      await useLocalOrServerFallback();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Direct Student Identity & Exam Selection Form */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="border-b border-slate-100 pb-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-700">
              Ujian Online Terhubung Server
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Masuk Ruang Ujian Siswa
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Lengkapi identitas, pilih mata pelajaran dan paket soal, lalu klik masuk untuk langsung mengerjakan.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {/* Step 1: Identitas */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <User className="w-3.5 h-3.5 text-blue-700" />
                1. Identitas Peserta
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Nama Lengkap Siswa
                </label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Contoh: Siti Aminah"
                  maxLength={120}
                  required
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Kelas
                  </label>
                  <select
                    value={studentKelas}
                    onChange={(e) => setStudentKelas(e.target.value as GradeLevel)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="X">Kelas X</option>
                    <option value="XI">Kelas XI</option>
                    <option value="XII">Kelas XII</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Rombel <span className="text-slate-400 font-normal">(Opsional)</span>
                  </label>
                  <input
                    type="text"
                    value={studentRombel}
                    onChange={(e) => setStudentRombel(e.target.value)}
                    placeholder="Misal: XI IPS 1"
                    maxLength={40}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    No. Absen
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={noAbsen}
                    onChange={(e) => setNoAbsen(e.target.value)}
                    placeholder="Contoh: 14"
                    maxLength={16}
                    required
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Pilih Mapel & Paket Soal */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <BookOpen className="w-3.5 h-3.5 text-blue-700" />
                2. Pilih Mata Pelajaran &amp; Paket Soal
              </div>

              {loadingExams ? (
                <div className="py-6 text-sm text-slate-500">
                  Memuat daftar mata pelajaran dan soal dari server...
                </div>
              ) : publishedExams.length === 0 ? (
                <div className="p-4 rounded-xl border border-amber-200 bg-amber-50 text-sm text-amber-900">
                  Saat ini belum ada paket ujian berstatus dibuka. Hubungi guru pengampu Anda.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Mata Pelajaran (Mapel)
                      </label>
                      <select
                        value={selectedSubject}
                        onChange={(e) => {
                          setSelectedSubject(e.target.value);
                          setSelectedExamId('');
                          setErrorMsg(null);
                          setAlreadyDoneInfo(null);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                      >
                        <option value="">-- Pilih Mapel --</option>
                        {subjects.map((subj) => (
                          <option key={subj} value={subj}>
                            {subj}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Pilih Paket Soal (Kelas {studentKelas})
                      </label>
                      {selectedSubject && filteredExams.length === 0 ? (
                        <div className="px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-500">
                          Belum ada soal untuk Kelas {studentKelas}
                        </div>
                      ) : (
                        <select
                          value={selectedExamId}
                          disabled={!selectedSubject}
                          onChange={(e) => {
                            setSelectedExamId(e.target.value);
                            setErrorMsg(null);
                            setAlreadyDoneInfo(null);
                          }}
                          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:bg-slate-50 disabled:text-slate-500"
                        >
                          <option value="">-- Pilih Soal --</option>
                          {filteredExams.map((ex) => (
                            <option key={ex.id} value={ex.id}>
                              {ex.title} ({ex.totalQuestions} Soal · {ex.durationMinutes} Menit)
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>
                </>
              )}

              {selectedExam?.requireToken && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Kode Token Ujian
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={tokenInput}
                      onChange={(e) => setTokenInput(e.target.value.toUpperCase())}
                      placeholder="Masukkan kode token dari guru"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-300 font-mono text-sm uppercase tracking-wider text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>
              )}
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-lg border border-rose-200 bg-rose-50 text-sm text-rose-700">
                {errorMsg}
              </div>
            )}

            {alreadyDoneInfo && (
              <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>
                    Peserta atas nama ini sudah mengumpulkan ujian &ldquo;{alreadyDoneInfo.examTitle}&rdquo;.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onViewCompletedResult(alreadyDoneInfo.submissionId, alreadyDoneInfo.examId)
                  }
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:underline cursor-pointer"
                >
                  Lihat Hasil Ujian
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting || !selectedExam}
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-blue-700 text-white text-sm sm:text-base font-semibold hover:bg-blue-800 transition-colors shadow-xs cursor-pointer disabled:opacity-50"
              >
                <Play className="w-4 h-4" />
                {submitting ? 'Menyiapkan Lembar Soal...' : 'Masuk & Mulai Mengerjakan'}
              </button>
            </div>
          </form>
        </section>

        {/* Right: Selected Exam Details & Teacher Login */}
        <aside className="lg:col-span-5 space-y-5">
          {selectedExam ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Informasi Paket Terpilih
              </div>
              <h2 className="font-display text-lg font-bold text-slate-900 leading-snug">
                {selectedExam.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {selectedExam.description}
              </p>

              <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2 text-slate-700">
                  <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="font-mono">{selectedExam.totalQuestions} Butir Soal</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="font-mono">{selectedExam.durationMinutes} Menit</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1.5 leading-relaxed">
                <div>· Jawaban tersimpan otomatis ke server setiap perubahan.</div>
                <div>· Jika koneksi terputus sementara, jawaban aman di perangkat dan otomatis tersinkron kembali.</div>
                <div>· Jika halaman tertutup, masukkan kembali Nama, Kelas, dan No. Absen yang sama untuk melanjutkan sisa waktu.</div>
              </div>
            </div>
          ) : null}

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-sm font-bold text-slate-900">
              Akses Guru &amp; Pengawas
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Guru pengampu dapat masuk dengan akun Google untuk mengelola bank soal, memantau pengerjaan peserta secara langsung, mengoreksi uraian, dan mengunduh rekap nilai CSV.
            </p>
            <button
              type="button"
              onClick={onTeacherLogin}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4 text-blue-700" />
              Masuk Guru (Google)
            </button>

            {authError && (
              <div className="p-3 rounded-lg border border-rose-200 bg-rose-50 text-xs text-rose-700">
                {authError}
              </div>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
};

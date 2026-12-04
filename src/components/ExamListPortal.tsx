import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  DatabaseZap,
  FileText,
  KeyRound,
  Lock,
  Play,
  X,
} from 'lucide-react';
import type { ExamMetadata, GradeLevel, SubmissionDoc, UserProfile } from '../types/cbt';

interface ExamListPortalProps {
  exams: ExamMetadata[];
  submissionsByExam: Record<string, SubmissionDoc>;
  profile: UserProfile | null;
  isAdmin: boolean;
  seeding: boolean;
  loading: boolean;
  onSeedBuiltIn: () => Promise<void>;
  onStartOrResume: (exam: ExamMetadata) => Promise<void>;
  onOpenResults: (examId: string) => void;
  onOpenTeacherPanel: () => void;
}

export const ExamListPortal: React.FC<ExamListPortalProps> = ({
  exams,
  submissionsByExam,
  profile,
  isAdmin,
  seeding,
  loading,
  onSeedBuiltIn,
  onStartOrResume,
  onOpenResults,
  onOpenTeacherPanel,
}) => {
  const defaultFilter: 'ALL' | GradeLevel =
    profile?.kelas === 'X' || profile?.kelas === 'XI' || profile?.kelas === 'XII'
      ? profile.kelas
      : 'ALL';

  const [gradeFilter, setGradeFilter] = useState<'ALL' | GradeLevel>(defaultFilter);
  const [tokenModalExam, setTokenModalExam] = useState<ExamMetadata | null>(null);
  const [tokenInput, setTokenInput] = useState('');
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [startingId, setStartingId] = useState<string | null>(null);

  const visibleExams = useMemo(() => {
    return exams
      .filter((ex) => (isAdmin ? true : ex.status === 'published' || ex.status === 'closed'))
      .filter((ex) => (gradeFilter === 'ALL' ? true : ex.grade === gradeFilter))
      .sort((a, b) => a.grade.localeCompare(b.grade) || a.title.localeCompare(b.title));
  }, [exams, isAdmin, gradeFilter]);

  const handleTriggerStart = async (exam: ExamMetadata) => {
    const existing = submissionsByExam[exam.id];
    // Resuming an active session doesn't re-ask for token
    if (existing && existing.status === 'in_progress') {
      setStartingId(exam.id);
      try {
        await onStartOrResume(exam);
      } finally {
        setStartingId(null);
      }
      return;
    }

    if (exam.requireToken && exam.token.trim().length > 0) {
      setTokenModalExam(exam);
      setTokenInput('');
      setTokenError(null);
      return;
    }

    setStartingId(exam.id);
    try {
      await onStartOrResume(exam);
    } finally {
      setStartingId(null);
    }
  };

  const handleConfirmToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenModalExam) return;
    if (tokenInput.trim().toUpperCase() !== tokenModalExam.token.trim().toUpperCase()) {
      setTokenError('Token ujian tidak cocok. Periksa kembali token dari pengawas/guru.');
      return;
    }
    const targetExam = tokenModalExam;
    setTokenModalExam(null);
    setStartingId(targetExam.id);
    try {
      await onStartOrResume(targetExam);
    } finally {
      setStartingId(null);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Daftar Ujian Online
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600">
            Pilih paket asesmen sesuai tingkat kelas Anda. Jawaban tersimpan otomatis ke server cloud.
          </p>
        </div>

        {/* Grade filter segmented control */}
        <div
          className="inline-flex items-center p-1 rounded-xl bg-slate-200/70 border border-slate-200 self-start md:self-auto"
          role="group"
          aria-label="Filter tingkat kelas"
        >
          {(['ALL', 'X', 'XI', 'XII'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setGradeFilter(lvl)}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                gradeFilter === lvl
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {lvl === 'ALL' ? 'Semua Kelas' : `Kelas ${lvl}`}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-white border border-slate-200 rounded-xl p-6 h-60 animate-pulse"
            />
          ))}
        </div>
      ) : visibleExams.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 text-center max-w-2xl mx-auto">
          <FileText className="w-10 h-10 text-slate-400 mx-auto" />
          <h2 className="mt-4 font-display text-lg font-semibold text-slate-900">
            {exams.length === 0
              ? 'Belum Ada Paket Ujian di Database'
              : `Tidak Ada Ujian untuk Filter Kelas ${gradeFilter}`}
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            {exams.length === 0
              ? isAdmin
                ? 'Database masih kosong. Muat 3 paket soal HOTS Sejarah (Kelas X, XI, dan XII — total 120 butir soal) langsung ke database server.'
                : 'Guru belum memublikasikan paket ujian saat ini. Silakan periksa kembali beberapa saat lagi.'
              : 'Ubah filter tingkat kelas ke Semua Kelas untuk melihat paket ujian lainnya.'}
          </p>

          {exams.length === 0 && isAdmin && (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onSeedBuiltIn}
                disabled={seeding}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors cursor-pointer disabled:opacity-60"
              >
                <DatabaseZap className="w-4 h-4" />
                {seeding
                  ? 'Mengunggah 120 Soal ke Server...'
                  : 'Muat Bank Soal Sejarah X–XII (120 Soal)'}
              </button>
              <button
                type="button"
                onClick={onOpenTeacherPanel}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
              >
                Buka Panel Guru
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleExams.map((exam) => {
            const sub = submissionsByExam[exam.id];
            const isInProgress = sub?.status === 'in_progress';
            const isDone = sub?.status === 'submitted' || sub?.status === 'graded';
            const isClosed = exam.status === 'closed';
            const isDraft = exam.status === 'draft';
            const isBusy = startingId === exam.id;

            return (
              <article
                key={exam.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5 hover:border-slate-300 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
                    <span>
                      {exam.subject} · Kelas {exam.grade} · {exam.phase}
                    </span>
                    {isDraft && (
                      <span className="text-amber-700 font-semibold">Draf</span>
                    )}
                    {isClosed && (
                      <span className="text-slate-500 font-semibold">Ditutup</span>
                    )}
                  </div>

                  <h2 className="font-display text-lg font-bold text-slate-900 leading-snug">
                    {exam.title}
                  </h2>

                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {exam.description}
                  </p>

                  <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-slate-700 font-mono">
                    <span className="inline-flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-slate-400" />
                      {exam.totalQuestions} Soal
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-slate-400" />
                      {exam.durationMinutes} Menit
                    </span>
                    {exam.requireToken && (
                      <span className="inline-flex items-center gap-1.5 text-slate-600">
                        <KeyRound className="w-3.5 h-3.5 text-slate-400" />
                        Token
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  {isDone ? (
                    <>
                      <div className="flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>
                          {sub.status === 'graded' && exam.showResultToStudent !== false
                            ? `Nilai: ${sub.percentageScore}`
                            : 'Sudah Dikumpulkan'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenResults(exam.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Lihat Hasil
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </>
                  ) : isInProgress ? (
                    <>
                      <span className="text-xs sm:text-sm font-medium text-amber-700">
                        Sedang berlangsung
                      </span>
                      <button
                        type="button"
                        onClick={() => handleTriggerStart(exam)}
                        disabled={isBusy || isClosed}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
                      >
                        <Play className="w-4 h-4" />
                        {isBusy ? 'Membuka...' : 'Lanjutkan Ujian'}
                      </button>
                    </>
                  ) : isClosed || isDraft ? (
                    <>
                      <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-slate-500">
                        <Lock className="w-4 h-4" />
                        {isDraft ? 'Belum dipublikasikan' : 'Sesi telah ditutup'}
                      </span>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={onOpenTeacherPanel}
                          className="text-sm font-medium text-blue-700 hover:text-blue-800 cursor-pointer whitespace-nowrap"
                        >
                          Kelola di Panel Guru
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <span className="text-xs sm:text-sm text-slate-500">
                        {exam.essayMode === 'written'
                          ? 'PG · PGK · B/S · Uraian'
                          : 'PG · PGK · B/S · Analisis'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleTriggerStart(exam)}
                        disabled={isBusy}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
                      >
                        <Play className="w-4 h-4" />
                        {isBusy ? 'Menyiapkan...' : 'Kerjakan Ujian'}
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Token Verification Modal */}
      {tokenModalExam && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-lg p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Masukkan Token Ujian
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {tokenModalExam.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTokenModalExam(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmToken} className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Kode Token dari Guru / Pengawas
                </label>
                <input
                  type="text"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value.toUpperCase())}
                  placeholder="Contoh: SEJ-XI-2026"
                  autoFocus
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 font-mono text-sm uppercase tracking-wider text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  required
                />
              </div>

              {tokenError && (
                <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {tokenError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setTokenModalExam(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 cursor-pointer"
                >
                  Mulai Mengerjakan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

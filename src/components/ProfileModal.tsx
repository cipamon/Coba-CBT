import React, { useEffect, useState } from 'react';
import { UserCheck, X } from 'lucide-react';
import type { UserProfile } from '../types/cbt';

interface ProfileModalProps {
  open: boolean;
  required: boolean;
  initialName?: string;
  profile: UserProfile | null;
  isAdmin: boolean;
  onSave: (data: {
    displayName: string;
    nisn: string;
    kelas: 'X' | 'XI' | 'XII' | 'Guru';
    rombel: string;
  }) => Promise<void>;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  open,
  required,
  initialName = '',
  profile,
  isAdmin,
  onSave,
  onClose,
}) => {
  const [displayName, setDisplayName] = useState(profile?.displayName || initialName);
  const [nisn, setNisn] = useState(profile?.nisn || '');
  const [kelas, setKelas] = useState<'X' | 'XI' | 'XII' | 'Guru'>(
    profile?.kelas || (isAdmin ? 'Guru' : 'XI')
  );
  const [rombel, setRombel] = useState(profile?.rombel || '');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setDisplayName(profile?.displayName || initialName || '');
      setNisn(profile?.nisn || '');
      setKelas(profile?.kelas || (isAdmin ? 'Guru' : 'XI'));
      setRombel(profile?.rombel || '');
      setErrorMsg(null);
    }
  }, [open, profile, initialName, isAdmin]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setErrorMsg('Nama lengkap wajib diisi.');
      return;
    }
    if (kelas !== 'Guru' && !nisn.trim()) {
      setErrorMsg('NIS / NISN wajib diisi untuk identitas peserta ujian.');
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    try {
      await onSave({ displayName, nisn, kelas, rombel });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan profil.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-lg p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 id="profile-modal-title" className="text-base font-semibold text-slate-900">
                {required ? 'Lengkapi Identitas Peserta' : 'Profil Peserta Ujian'}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Data ini tercatat pada lembar jawaban dan rekap nilai guru di server.
              </p>
            </div>
          </div>
          {!required && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Contoh: Ahmad Pratama"
              maxLength={120}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Tingkat / Peran
              </label>
              <select
                value={kelas}
                onChange={(e) => setKelas(e.target.value as 'X' | 'XI' | 'XII' | 'Guru')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="X">Kelas X</option>
                <option value="XI">Kelas XI</option>
                <option value="XII">Kelas XII</option>
                {isAdmin && <option value="Guru">Guru Pengampu</option>}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Rombel / Kelas Detail
              </label>
              <input
                type="text"
                value={rombel}
                onChange={(e) => setRombel(e.target.value)}
                placeholder="Contoh: XI IPS 1"
                maxLength={40}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              No. Absen / NISN
            </label>
            <input
              type="text"
              value={nisn}
              onChange={(e) => setNisn(e.target.value)}
              placeholder="Contoh: 14 atau 0084512390"
              maxLength={32}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {errorMsg && (
            <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {errorMsg}
            </p>
          )}

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            {!required && (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-medium hover:bg-blue-800 transition-colors cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : 'Simpan Profil'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

import React from 'react';
import { Clock, CloudCheck, LogIn, ShieldCheck } from 'lucide-react';

interface LoginLandingProps {
  onLogin: () => void;
  authError: string | null;
}

export const LoginLanding: React.FC<LoginLandingProps> = ({ onLogin, authError }) => {
  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-700">
            Asesmen Digital Berbasis Cloud
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance leading-tight">
            Ujian Online Sejarah Terhubung Server &amp; Database
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
            NusaCBT memfasilitasi pelaksanaan ujian harian maupun sumatif dari mana saja.
            Jawaban tersimpan otomatis ke database cloud secara real-time dengan pengatur waktu
            tersinkronisasi server.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onLogin}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-blue-700 text-white text-sm sm:text-base font-semibold hover:bg-blue-800 transition-colors shadow-sm cursor-pointer whitespace-nowrap"
            >
              <LogIn className="w-5 h-5" />
              Masuk dengan Akun Google
            </button>
          </div>

          {authError && (
            <div className="p-3.5 rounded-lg border border-rose-200 bg-rose-50 text-sm text-rose-700">
              {authError}
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 text-xs sm:text-sm text-slate-500">
            Bank Soal Tersedia: Sejarah Kelas X (Fase E) · Sejarah Kelas XI (Fase F) · Sejarah Kelas XII (Paket A)
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-6 shadow-xs">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Standar Pelaksanaan Ujian
          </h2>

          <div className="space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center shrink-0">
                <CloudCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Simpan Otomatis &amp; Lanjutkan Kapan Saja
                </h3>
                <p className="mt-0.5 text-sm text-slate-600 leading-relaxed">
                  Setiap pilihan jawaban langsung tersimpan ke database server serta memiliki cadangan lokal bila koneksi terputus sementara.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Waktu Terkendali Jam Server
                </h3>
                <p className="mt-0.5 text-sm text-slate-600 leading-relaxed">
                  Durasi ujian dihitung berdasarkan jam server sehingga tetap konsisten di semua perangkat peserta.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  4 Tipe Soal HOTS &amp; Koreksi Rubrik
                </h3>
                <p className="mt-0.5 text-sm text-slate-600 leading-relaxed">
                  Mendukung Pilihan Ganda, Pilihan Ganda Kompleks, Tabel Benar/Salah, dan Uraian Analitis dengan penilaian rubrik oleh guru.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

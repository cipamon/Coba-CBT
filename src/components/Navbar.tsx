import React, { useEffect, useRef, useState } from 'react';
import { BookOpenCheck, ChevronDown, LogIn, LogOut, UserCog } from 'lucide-react';
import type { UserProfile } from '../types/cbt';

export type AppView = 'exams' | 'results' | 'teacher';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  isSignedIn: boolean;
  hasGuestResults: boolean;
  isAdmin: boolean;
  profile: UserProfile | null;
  email: string | null;
  examRunning: boolean;
  guestStudentLabel?: string;
  onLogin: () => void;
  onLogout: () => void;
  onOpenProfile: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onNavigate,
  isSignedIn,
  hasGuestResults,
  isAdmin,
  profile,
  email,
  examRunning,
  guestStudentLabel,
  onLogin,
  onLogout,
  onOpenProfile,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (examRunning) {
    return (
      <header className="sticky top-0 z-30 h-14 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-blue-700 text-white flex items-center justify-center">
              <BookOpenCheck className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-slate-900 tracking-tight whitespace-nowrap">
              NusaCBT
            </span>
          </div>

          <div className="text-xs sm:text-sm text-slate-600 truncate">
            Sesi Ujian Berlangsung
          </div>

          <div className="text-right text-xs sm:text-sm text-slate-700 font-medium truncate max-w-[180px] sm:max-w-[260px]">
            {guestStudentLabel || profile?.displayName || email || 'Peserta'}
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('exams')}
          className="flex items-center gap-2.5 shrink-0 cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
        >
          <div className="w-8 h-8 rounded-lg bg-blue-700 text-white flex items-center justify-center shrink-0">
            <BookOpenCheck className="w-4 h-4" />
          </div>
          <span className="font-display text-lg font-bold text-slate-900 tracking-tight whitespace-nowrap">
            NusaCBT
          </span>
        </button>

        {/* Zone 2: Navigation Links */}
        <nav
          aria-label="Navigasi utama"
          className="flex items-center gap-1 sm:gap-2 overflow-x-auto"
        >
          <button
            type="button"
            onClick={() => onNavigate('exams')}
            className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'exams'
                ? 'text-blue-700 bg-blue-50/70'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            {isSignedIn ? 'Ujian Tersedia' : 'Masuk Ujian'}
          </button>

          {(isSignedIn || hasGuestResults) && (
            <button
              type="button"
              onClick={() => onNavigate('results')}
              className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'results'
                  ? 'text-blue-700 bg-blue-50/70'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              Riwayat Nilai
            </button>
          )}

          {isSignedIn && isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('teacher')}
              className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'teacher'
                  ? 'text-blue-700 bg-blue-50/70'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              Panel Guru
            </button>
          )}
        </nav>

        {/* Zone 3: Single Right Account Action */}
        <div className="shrink-0 relative" ref={menuRef}>
          {!isSignedIn ? (
            <button
              type="button"
              onClick={onLogin}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogIn className="w-4 h-4 text-blue-700" />
              Masuk Guru
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-sm text-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="max-w-[140px] sm:max-w-[180px] truncate font-medium">
                  {profile?.displayName || email || 'Akun'}
                </span>
                <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg py-2 z-40">
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {profile?.displayName || 'Peserta Ujian'}
                    </div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">
                      {email}
                    </div>
                    {profile && (
                      <div className="text-xs text-slate-600 mt-1 font-mono">
                        {profile.kelas === 'Guru'
                          ? 'Guru Pengampu'
                          : `Kelas ${profile.kelas}${profile.rombel ? ` · ${profile.rombel}` : ''}`}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenProfile();
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
                  >
                    <UserCog className="w-4 h-4 text-slate-500" />
                    Ubah Profil
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-rose-700 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Keluar
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
};

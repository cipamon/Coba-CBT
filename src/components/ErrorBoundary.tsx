import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
  detail: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      message: '',
      detail: '',
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let message = 'Terjadi gangguan pada aplikasi saat mengakses server atau database.';
    let detail = error.message || '';

    try {
      const parsed = JSON.parse(error.message) as {
        error?: string;
        operationType?: string;
        path?: string;
      };
      if (parsed && parsed.error) {
        if (parsed.error.toLowerCase().includes('permission')) {
          message = 'Akses database ditolak oleh aturan keamanan atau sesi login Anda belum lengkap.';
        } else if (parsed.error.toLowerCase().includes('offline')) {
          message = 'Koneksi ke server database terputus. Periksa jaringan internet Anda lalu muat ulang.';
        } else {
          message = parsed.error;
        }
        detail = [parsed.operationType, parsed.path].filter(Boolean).join(' · ');
      }
    } catch {
      // Non-JSON runtime error
      if (error.message) {
        message = error.message;
      }
    }

    return {
      hasError: true,
      message,
      detail,
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('NusaCBT ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0 text-rose-700">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-lg font-semibold text-slate-900">
                  Gangguan Koneksi atau Sesi
                </h1>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {this.state.message}
                </p>
                {this.state.detail && (
                  <p className="mt-2 font-mono text-xs text-slate-500 break-all">
                    {this.state.detail}
                  </p>
                )}
              </div>
            </div>
            <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-medium hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                Muat Ulang Aplikasi
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

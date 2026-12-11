import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { ToastMessage } from '../../hooks/useToast';

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function ToastBanner({ toast, onDismiss }: ToastBannerProps) {
  if (!toast) return null;

  const styles = {
    info: 'bg-coffee-900 text-white border-coffee-700',
    success: 'bg-emerald-700 text-white border-emerald-600',
    error: 'bg-rose-700 text-white border-rose-600',
  }[toast.variant];

  const Icon = {
    info: Info,
    success: CheckCircle2,
    error: AlertCircle,
  }[toast.variant];

  return (
    <div className="fixed top-4 inset-x-4 z-50 flex justify-center pointer-events-none animate-fade-in">
      <div
        className={`pointer-events-auto max-w-md w-full rounded-2xl border px-4 py-3 shadow-xl flex items-center gap-3 ${styles}`}
        role="status"
      >
        <Icon size={20} className="shrink-0" />
        <p className="text-sm font-medium flex-1 leading-snug">{toast.text}</p>
        <button
          type="button"
          onClick={onDismiss}
          className="p-1 rounded-lg opacity-80 hover:opacity-100"
          aria-label="Tutup notifikasi"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

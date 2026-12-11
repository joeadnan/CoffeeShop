import { FormEvent, useState } from 'react';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { AppError } from '../../core/errors/AppError';
import { AppRouter } from '../../core/router/AppRouter';
import { authService } from '../../services/AuthService';

interface PinGateProps {
  title: string;
  subtitle: string;
  onAuthenticated: () => void;
}

export function PinGate({ title, subtitle, onAuthenticated }: PinGateProps) {
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    try {
      authService.loginWithPin(pinInput);
      setPinInput('');
      onAuthenticated();
    } catch (err) {
      setErrorMsg(AppError.fromUnknown(err).userMessage);
    }
  }

  return (
    <div className="min-h-screen bg-coffee-50 flex flex-col justify-between p-4 max-w-md mx-auto">
      <div className="pt-2">
        <button
          type="button"
          onClick={() => AppRouter.navigate('/')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-coffee-700 hover:text-coffee-900 py-2"
        >
          <ArrowLeft size={18} />
          Kembali ke Halaman Order
        </button>
      </div>

      <div className="bg-white border border-coffee-200 rounded-3xl p-6 sm:p-8 shadow-soft my-auto">
        <div className="w-12 h-12 rounded-2xl bg-coffee-100 text-coffee-700 flex items-center justify-center mb-4">
          <Lock size={24} />
        </div>

        <h1 className="text-2xl font-extrabold text-coffee-950">{title}</h1>
        <p className="text-sm text-coffee-600 mt-1">{subtitle}</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-coffee-700 mb-1.5">
              PIN Akses
            </label>
            <input
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              autoFocus
              placeholder="••••••"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              className="w-full text-center tracking-[0.4em] text-xl font-bold border border-coffee-200 rounded-2xl px-4 py-3.5 focus:outline-none focus:border-coffee-500 focus:ring-2 focus:ring-coffee-500/20"
            />
          </div>

          {errorMsg && (
            <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            className="w-full bg-coffee-800 hover:bg-coffee-900 text-white font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 tap-scale"
          >
            <ShieldCheck size={20} />
            Masuk Dashboard
          </button>
        </form>

        <p className="text-xs text-coffee-500 text-center mt-4">
          Default PIN: 123456 (dapat diatur via VITE_ADMIN_PIN)
        </p>
      </div>

      <div className="h-6" />
    </div>
  );
}

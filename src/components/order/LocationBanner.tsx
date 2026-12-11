import { CheckCircle2, Loader2, MapPin, Navigation, ShieldAlert } from 'lucide-react';
import { appConfig } from '../../core/config/AppConfig';
import { LocationValidationResult } from '../../types';

interface LocationBannerProps {
  location: LocationValidationResult;
  onCheckLocation: () => void;
}

export function LocationBanner({ location, onCheckLocation }: LocationBannerProps) {
  const isChecking = location.status === 'checking';
  const isAllowed = location.status === 'allowed' || appConfig.bypassLocationInDev;
  const isDenied = location.status === 'denied' && !appConfig.bypassLocationInDev;

  const containerStyle = isAllowed
    ? 'bg-emerald-50/90 border-emerald-200 text-emerald-950'
    : isDenied
      ? 'bg-rose-50/90 border-rose-200 text-rose-950'
      : 'bg-white border-coffee-200 text-coffee-950';

  return (
    <section className={`rounded-2xl border p-3.5 sm:p-4 shadow-soft transition-colors ${containerStyle}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
              isAllowed
                ? 'bg-emerald-600 text-white'
                : isDenied
                  ? 'bg-rose-600 text-white'
                  : 'bg-coffee-100 text-coffee-700'
            }`}
          >
            {isChecking ? (
              <Loader2 size={18} className="animate-spin" />
            ) : isAllowed ? (
              <CheckCircle2 size={18} />
            ) : isDenied ? (
              <ShieldAlert size={18} />
            ) : (
              <MapPin size={18} />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-extrabold uppercase tracking-wider">
                {isAllowed
                  ? 'Area Terverifikasi'
                  : isDenied
                    ? 'Di Luar Radius'
                    : 'Verifikasi Lokasi'}
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-black/5">
                Maks {appConfig.accessRadiusMeter}m
              </span>
            </div>
            <p className="text-xs sm:text-sm opacity-90 mt-0.5 leading-snug">
              {appConfig.bypassLocationInDev && location.status === 'idle'
                ? 'Mode simulasi aktif. Anda dapat langsung memesan.'
                : location.message}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCheckLocation}
          disabled={isChecking}
          className="shrink-0 bg-coffee-800 hover:bg-coffee-900 disabled:opacity-50 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl flex items-center gap-1.5 tap-scale"
        >
          <Navigation size={14} />
          {isChecking ? 'Mengecek' : isAllowed ? 'Cek Ulang' : 'Cek GPS'}
        </button>
      </div>
    </section>
  );
}

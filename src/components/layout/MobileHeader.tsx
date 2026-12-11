import { ReactNode } from 'react';
import { Coffee } from 'lucide-react';
import { appConfig } from '../../core/config/AppConfig';
import { AppRouter } from '../../core/router/AppRouter';

interface MobileHeaderProps {
  title?: string;
  subtitle?: string;
  rightSlot?: ReactNode;
}

export function MobileHeader({ title, subtitle, rightSlot }: MobileHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-coffee-50/90 backdrop-blur-md border-b border-coffee-200/70 pt-safe">
      <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => AppRouter.navigate('/')}
          className="flex items-center gap-2.5 text-left min-w-0"
        >
          <div className="w-10 h-10 rounded-2xl bg-coffee-800 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Coffee size={20} />
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-extrabold text-coffee-950 truncate leading-tight">
              {title || appConfig.storeName}
            </h1>
            <p className="text-xs text-coffee-600 truncate">
              {subtitle || 'Smart QR Table Ordering'}
            </p>
          </div>
        </button>

        {rightSlot && <div className="flex items-center gap-2 shrink-0">{rightSlot}</div>}
      </div>
    </header>
  );
}

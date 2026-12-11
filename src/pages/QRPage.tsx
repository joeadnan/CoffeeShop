import { ArrowLeft, Printer } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { appConfig } from '../core/config/AppConfig';
import { AppRouter } from '../core/router/AppRouter';
import { MobileHeader } from '../components/layout/MobileHeader';

export function QRPage() {
  const orderUrl = `${window.location.origin}/`;

  return (
    <div className="min-h-screen pb-10">
      <div className="no-print">
        <MobileHeader
          title="QR Code Outlet"
          subtitle="Cetak untuk meja pelanggan"
          rightSlot={
            <button
              type="button"
              onClick={() => AppRouter.navigate('/barista')}
              className="text-xs font-bold bg-coffee-100 text-coffee-900 px-3 py-2 rounded-xl inline-flex items-center gap-1"
            >
              <ArrowLeft size={14} /> Dashboard
            </button>
          }
        />
      </div>

      <main className="max-w-md mx-auto px-4 pt-8 text-center">
        <div className="bg-white border border-coffee-200 rounded-3xl p-8 shadow-soft">
          <p className="text-xs font-extrabold uppercase tracking-widest text-coffee-500">
            Scan & Order
          </p>
          <h1 className="text-2xl font-black text-coffee-950 mt-1">
            {appConfig.storeName}
          </h1>
          <p className="text-xs text-coffee-600 mt-2">
            Arahkan kamera HP Anda ke QR di bawah ini untuk memesan langsung dari meja.
          </p>

          <div className="my-6 inline-block p-4 bg-white rounded-2xl border-2 border-coffee-900">
            <QRCodeCanvas value={orderUrl} size={230} />
          </div>

          <p className="text-xs font-mono text-coffee-700 break-all bg-coffee-50 py-2 px-3 rounded-xl">
            {orderUrl}
          </p>

          <button
            type="button"
            onClick={() => window.print()}
            className="no-print mt-6 w-full bg-coffee-900 text-white text-sm font-bold py-3.5 rounded-2xl inline-flex items-center justify-center gap-2 tap-scale"
          >
            <Printer size={18} /> Cetak QR Code
          </button>
        </div>
      </main>
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Copy, QrCode, RefreshCw } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { AppError } from '../core/errors/AppError';
import { AppRouter } from '../core/router/AppRouter';
import { Order } from '../models/Order';
import { orderRepository } from '../services/OrderRepository';
import { paymentService } from '../services/PaymentService';
import { Formatter } from '../utils/Formatter';
import { useToast } from '../hooks/useToast';
import { ToastBanner } from '../components/ui/ToastBanner';
import { MobileHeader } from '../components/layout/MobileHeader';

interface PaymentPageProps {
  orderId: string;
}

export function PaymentPage({ orderId }: PaymentPageProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [creatingQris, setCreatingQris] = useState(false);
  const [qrisError, setQrisError] = useState<string | null>(null);

  const { toast, showToast, dismissToast } = useToast();

  const loadOrder = useCallback(async () => {
    if (!orderId) return;
    try {
      const fetched = await orderRepository.getOrderById(orderId);
      setOrder(fetched);
    } catch (err) {
      showToast(AppError.fromUnknown(err).userMessage, 'error');
    } finally {
      setLoading(false);
    }
  }, [orderId, showToast]);

  const generateQris = useCallback(
    async (targetOrderId: string) => {
      setCreatingQris(true);
      setQrisError(null);
      try {
        await paymentService.createDynamicQris(targetOrderId);
        await loadOrder();
      } catch (err) {
        setQrisError(AppError.fromUnknown(err).userMessage);
      } finally {
        setCreatingQris(false);
      }
    },
    [loadOrder],
  );

  useEffect(() => {
    loadOrder();
    if (!orderId) return;
    return orderRepository.subscribeToOrder(orderId, loadOrder);
  }, [orderId, loadOrder]);

  useEffect(() => {
    if (!order) return;
    if (order.isPaid || order.hasQrPayload || creatingQris) return;
    generateQris(order.id);
  }, [order, creatingQris, generateQris]);

  async function handleCopyRef() {
    if (!order?.paymentReference) return;
    await navigator.clipboard.writeText(order.paymentReference);
    showToast('Kode referensi disalin!', 'success');
  }

  return (
    <div className="min-h-screen pb-10">
      <ToastBanner toast={toast} onDismiss={dismissToast} />

      <MobileHeader
        title="Pembayaran QRIS"
        subtitle={order ? `Order #${order.orderNumber}` : 'Memuat tagihan...'}
        rightSlot={
          <button
            type="button"
            onClick={() => AppRouter.navigate('/')}
            className="text-xs font-bold bg-coffee-100 text-coffee-900 px-3 py-2 rounded-xl inline-flex items-center gap-1 tap-scale"
          >
            <ArrowLeft size={14} /> Menu
          </button>
        }
      />

      <main className="max-w-lg mx-auto px-4 pt-4 space-y-4">
        {loading && !order ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-coffee-200 shadow-soft">
            <p className="text-sm font-semibold text-coffee-700">Memuat detail pembayaran...</p>
          </div>
        ) : !order ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-coffee-200 shadow-soft space-y-4">
            <h2 className="text-lg font-extrabold">Pesanan Tidak Ditemukan</h2>
            <button
              type="button"
              onClick={() => AppRouter.navigate('/')}
              className="bg-coffee-800 text-white text-sm font-bold px-5 py-3 rounded-2xl"
            >
              Kembali ke Menu
            </button>
          </div>
        ) : (
          <>
            {/* Total & Status Card */}
            <section className="bg-white border border-coffee-200 rounded-3xl p-5 shadow-soft">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-coffee-600">Total Tagihan</p>
                  <p className="text-2xl sm:text-3xl font-black text-coffee-950 mt-0.5">
                    {order.formattedTotal}
                  </p>
                </div>
                <span
                  className={`text-xs font-extrabold px-3 py-1.5 rounded-full ${
                    order.isPaid
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {order.paymentStatusLabel}
                </span>
              </div>

              <div className="mt-4 pt-3 border-t border-coffee-100 flex items-center justify-between text-xs">
                <span className="text-coffee-600">
                  Ref: <b className="text-coffee-900">{order.paymentReference || order.orderNumber}</b>
                </span>
                <button
                  type="button"
                  onClick={handleCopyRef}
                  className="inline-flex items-center gap-1 font-bold text-coffee-700 hover:text-coffee-950"
                >
                  <Copy size={14} /> Salin
                </button>
              </div>
            </section>

            {/* QRIS Box */}
            <section className="bg-white border border-coffee-200 rounded-3xl p-5 shadow-soft text-center">
              <h2 className="text-base font-extrabold flex items-center justify-center gap-2">
                <QrCode size={18} /> Scan QRIS untuk Membayar
              </h2>
              <p className="text-xs text-coffee-600 mt-1">
                Mendukung GoPay, OVO, DANA, ShopeePay, & Mobile Banking
              </p>

              <div className="my-5 flex justify-center">
                {order.isPaid ? (
                  <div className="w-full bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-emerald-900 space-y-2">
                    <CheckCircle2 size={44} className="mx-auto text-emerald-600" />
                    <p className="font-extrabold text-base">Pembayaran Berhasil!</p>
                    <p className="text-xs">
                      Pesanan Anda sedang diteruskan ke barista ({order.areaName}).
                    </p>
                  </div>
                ) : creatingQris ? (
                  <div className="w-64 h-64 rounded-2xl bg-coffee-50 border border-coffee-200 flex items-center justify-center">
                    <p className="text-xs font-bold text-coffee-700 animate-pulse">
                      Menyiapkan kode QRIS...
                    </p>
                  </div>
                ) : qrisError ? (
                  <div className="w-full bg-rose-50 border border-rose-200 rounded-2xl p-4 text-left space-y-2">
                    <p className="text-xs font-bold text-rose-800">Gagal memuat QRIS</p>
                    <p className="text-xs text-rose-700">{qrisError}</p>
                    <button
                      type="button"
                      onClick={() => generateQris(order.id)}
                      className="bg-rose-700 text-white text-xs font-bold px-4 py-2 rounded-xl"
                    >
                      Coba Lagi
                    </button>
                  </div>
                ) : order.paymentQrImageUrl ? (
                  <img
                    src={order.paymentQrImageUrl}
                    alt="QRIS Midtrans"
                    className="w-64 h-64 object-contain rounded-2xl border border-coffee-200 p-2 bg-white"
                  />
                ) : order.paymentQrString ? (
                  <div className="p-3 bg-white rounded-2xl border border-coffee-200 inline-block">
                    <QRCodeCanvas value={order.paymentQrString} size={230} />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => generateQris(order.id)}
                    className="bg-coffee-800 text-white text-xs font-bold px-4 py-3 rounded-xl"
                  >
                    Tampilkan QRIS
                  </button>
                )}
              </div>

              {!order.isPaid && (
                <p className="text-[11px] text-coffee-600 leading-relaxed">
                  Status pembayaran terverifikasi otomatis setelah transaksi berhasil.
                </p>
              )}
            </section>

            {/* Ringkasan Item */}
            <section className="bg-white border border-coffee-200 rounded-3xl p-5 shadow-soft space-y-2.5">
              <h3 className="text-sm font-extrabold text-coffee-950">
                Rincian Pesanan ({order.customerName} • {order.areaName})
              </h3>
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between text-xs sm:text-sm">
                  <span className="text-coffee-700">
                    {item.qty}× {item.product_name}
                  </span>
                  <b className="text-coffee-950">{Formatter.rupiah(item.subtotal)}</b>
                </div>
              ))}
            </section>

            {/* Bottom Actions */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={loadOrder}
                className="bg-white border border-coffee-200 text-coffee-900 text-xs font-bold py-3.5 rounded-2xl flex items-center justify-center gap-1.5 tap-scale"
              >
                <RefreshCw size={15} /> Cek Status
              </button>
              <button
                type="button"
                onClick={() => AppRouter.navigate('/')}
                className="bg-coffee-800 text-white text-xs font-bold py-3.5 rounded-2xl flex items-center justify-center tap-scale"
              >
                Pesan Lagi
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

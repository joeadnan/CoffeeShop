import { useCallback, useEffect, useMemo, useState } from 'react';
import { LogOut, Package, QrCode, RefreshCw } from 'lucide-react';
import { AppError } from '../core/errors/AppError';
import { AppRouter } from '../core/router/AppRouter';
import { Order } from '../models/Order';
import { authService } from '../services/AuthService';
import { orderRepository } from '../services/OrderRepository';
import { OrderStatus } from '../types';
import { useToast } from '../hooks/useToast';
import { ToastBanner } from '../components/ui/ToastBanner';
import { PinGate } from '../components/ui/PinGate';
import { MobileHeader } from '../components/layout/MobileHeader';
import { OrderTicketCard } from '../components/barista/OrderTicketCard';

type StatusFilter = 'active' | OrderStatus;

export function BaristaDashboard() {
  const [authenticated, setAuthenticated] = useState(() => authService.isAuthenticated());
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<StatusFilter>('active');

  const { toast, showToast, dismissToast } = useToast();

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const list = await orderRepository.getRecentOrders(100);
      setOrders(list);
    } catch (err) {
      showToast(AppError.fromUnknown(err).userMessage, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!authenticated) return;
    loadOrders();
    return orderRepository.subscribeToAllOrders(loadOrders);
  }, [authenticated, loadOrders]);

  async function handleStatusChange(orderId: string, nextStatus: OrderStatus) {
    try {
      await orderRepository.updateOrderStatus(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? new Order({
                id: o.id,
                order_number: o.orderNumber,
                customer_name: o.customerName,
                area_name: o.areaName,
                note: o.note,
                total_amount: o.totalAmount,
                status: nextStatus,
                distance_meter: o.distanceMeter,
                payment_method: o.paymentMethod,
                payment_status: o.paymentStatus,
                payment_reference: o.paymentReference,
                payment_provider: 'midtrans',
                payment_provider_order_id: null,
                payment_provider_transaction_id: null,
                payment_qr_image_url: o.paymentQrImageUrl,
                payment_qr_string: o.paymentQrString,
                payment_response: null,
                paid_at: null,
                created_at: o.createdAt,
                order_items: o.items,
              })
            : o,
        ),
      );
      showToast(`Status diubah ke ${Order.STATUS_LABELS[nextStatus]}`, 'success');
    } catch (err) {
      showToast(AppError.fromUnknown(err).userMessage, 'error');
    }
  }

  const counts = useMemo(() => {
    const active = orders.filter((o) => ['new', 'processing', 'ready'].includes(o.status)).length;
    return {
      active,
      new: orders.filter((o) => o.status === 'new').length,
      processing: orders.filter((o) => o.status === 'processing').length,
      ready: orders.filter((o) => o.status === 'ready').length,
      done: orders.filter((o) => o.status === 'done').length,
      cancelled: orders.filter((o) => o.status === 'cancelled').length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (activeTab === 'active') {
      return orders.filter((o) => ['new', 'processing', 'ready'].includes(o.status));
    }
    return orders.filter((o) => o.status === activeTab);
  }, [orders, activeTab]);

  if (!authenticated) {
    return (
      <PinGate
        title="Dashboard Barista"
        subtitle="Masukkan PIN untuk memantau antrean pesanan realtime."
        onAuthenticated={() => setAuthenticated(true)}
      />
    );
  }

  const tabs: Array<{ key: StatusFilter; label: string; count: number }> = [
    { key: 'active', label: 'Antrean Aktif', count: counts.active },
    { key: 'new', label: 'Baru', count: counts.new },
    { key: 'processing', label: 'Diracik', count: counts.processing },
    { key: 'ready', label: 'Siap', count: counts.ready },
    { key: 'done', label: 'Selesai', count: counts.done },
  ];

  return (
    <div className="min-h-screen pb-10">
      <ToastBanner toast={toast} onDismiss={dismissToast} />

      <MobileHeader
        title="Barista Queue"
        subtitle="Realtime Order Monitor"
        rightSlot={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => AppRouter.navigate('/products')}
              className="p-2 rounded-xl bg-coffee-100 text-coffee-900 tap-scale"
              title="Kelola Produk"
            >
              <Package size={18} />
            </button>
            <button
              type="button"
              onClick={() => AppRouter.navigate('/qr')}
              className="p-2 rounded-xl bg-coffee-100 text-coffee-900 tap-scale"
              title="QR Meja"
            >
              <QrCode size={18} />
            </button>
            <button
              type="button"
              onClick={loadOrders}
              disabled={loading}
              className="p-2 rounded-xl bg-coffee-800 text-white tap-scale"
              title="Refresh"
            >
              <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            </button>
            <button
              type="button"
              onClick={() => {
                authService.logout();
                setAuthenticated(false);
              }}
              className="p-2 rounded-xl bg-rose-50 text-rose-700 tap-scale"
              title="Keluar"
            >
              <LogOut size={18} />
            </button>
          </div>
        }
      />

      <main className="max-w-3xl mx-auto px-4 pt-4 space-y-4">
        {/* Horizontal Scrollable Mobile Filter Chips */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-colors ${
                  active
                    ? 'bg-coffee-900 text-white shadow-sm'
                    : 'bg-white border border-coffee-200 text-coffee-700'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[11px] ${
                    active ? 'bg-white/20 text-white' : 'bg-coffee-100 text-coffee-900'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white border border-coffee-200 rounded-3xl p-10 text-center">
            <p className="text-sm font-bold text-coffee-700">
              Tidak ada pesanan pada kategori ini.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3.5">
            {filteredOrders.map((order) => (
              <OrderTicketCard
                key={order.id}
                order={order}
                onChangeStatus={handleStatusChange}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

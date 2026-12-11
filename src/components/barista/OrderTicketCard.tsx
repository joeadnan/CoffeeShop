import { ExternalLink, MapPin, User } from 'lucide-react';
import { Order } from '../../models/Order';
import { OrderStatus } from '../../types';
import { Formatter } from '../../utils/Formatter';

interface OrderTicketCardProps {
  order: Order;
  onChangeStatus: (orderId: string, nextStatus: OrderStatus) => void;
}

const statusBadgeStyles: Record<OrderStatus, string> = {
  new: 'bg-blue-100 text-blue-800',
  processing: 'bg-amber-100 text-amber-800',
  ready: 'bg-emerald-100 text-emerald-800',
  done: 'bg-stone-200 text-stone-700',
  cancelled: 'bg-rose-100 text-rose-800',
};

export function OrderTicketCard({ order, onChangeStatus }: OrderTicketCardProps) {
  const nextAction = order.nextActionStatus;

  return (
    <article className="bg-white border border-coffee-200 rounded-2xl p-4 shadow-soft flex flex-col justify-between gap-3.5">
      {/* Header */}
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black text-coffee-950">
                #{order.orderNumber}
              </h3>
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${statusBadgeStyles[order.status]}`}
              >
                {order.statusLabel}
              </span>
            </div>
            <p className="text-xs text-coffee-600 mt-0.5">
              {order.formattedCreatedTime} • {order.distanceMeter ?? '-'}m
            </p>
          </div>

          <span
            className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full ${
              order.isPaid
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-rose-100 text-rose-800'
            }`}
          >
            {order.paymentStatusLabel}
          </span>
        </div>

        {/* Customer Info */}
        <div className="mt-3 grid grid-cols-2 gap-2 bg-coffee-50 rounded-xl p-2.5 text-xs">
          <div className="flex items-center gap-1.5 truncate">
            <User size={14} className="text-coffee-600 shrink-0" />
            <span className="font-bold truncate">{order.customerName}</span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <MapPin size={14} className="text-coffee-600 shrink-0" />
            <span className="font-bold truncate">{order.areaName}</span>
          </div>
        </div>

        {order.note && (
          <p className="mt-2 text-xs bg-amber-50 border border-amber-200 text-amber-950 rounded-xl px-3 py-2">
            <b>Catatan:</b> {order.note}
          </p>
        )}

        {/* Items */}
        <div className="mt-3 border-t border-coffee-100 pt-2.5 space-y-1.5">
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between text-xs sm:text-sm">
              <span>
                <b className="text-coffee-900">{item.qty}×</b> {item.product_name}
              </span>
              <span className="font-semibold text-coffee-700">
                {Formatter.rupiah(item.subtotal)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="pt-2.5 border-t border-coffee-100 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-coffee-600">Total</span>
          <span className="text-base font-black text-coffee-950">
            {order.formattedTotal}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {nextAction && (
            <button
              type="button"
              onClick={() => onChangeStatus(order.id, nextAction.status)}
              className="flex-1 bg-coffee-800 hover:bg-coffee-900 text-white text-xs font-bold py-2.5 px-3 rounded-xl tap-scale"
            >
              {nextAction.label}
            </button>
          )}

          <a
            href={`/payment/${order.id}`}
            target="_blank"
            rel="noreferrer"
            className="bg-coffee-100 hover:bg-coffee-200 text-coffee-900 text-xs font-bold py-2.5 px-3 rounded-xl inline-flex items-center gap-1 tap-scale"
          >
            QR <ExternalLink size={13} />
          </a>

          {order.status !== 'cancelled' && order.status !== 'done' && (
            <button
              type="button"
              onClick={() => onChangeStatus(order.id, 'cancelled')}
              className="bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold py-2.5 px-3 rounded-xl tap-scale"
            >
              Batal
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

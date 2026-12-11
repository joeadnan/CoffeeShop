import { useState } from 'react';
import { ChevronUp, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Cart } from '../../models/Cart';
import { Product } from '../../models/Product';

interface CartDrawerProps {
  cart: Cart;
  customerName: string;
  areaName: string;
  note: string;
  canSubmit: boolean;
  submitting: boolean;
  onCustomerNameChange: (val: string) => void;
  onAreaNameChange: (val: string) => void;
  onNoteChange: (val: string) => void;
  onAddProduct: (product: Product) => void;
  onRemoveProduct: (productId: string) => void;
  onClearCart: () => void;
  onSubmitOrder: () => void;
}

export function CartDrawer({
  cart,
  customerName,
  areaName,
  note,
  canSubmit,
  submitting,
  onCustomerNameChange,
  onAreaNameChange,
  onNoteChange,
  onAddProduct,
  onRemoveProduct,
  onClearCart,
  onSubmitOrder,
}: CartDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (cart.isEmpty) return null;

  return (
    <>
      {/* Sticky Floating Checkout Bar (Thumb Zone) */}
      <div className="fixed bottom-0 inset-x-0 z-30 p-3 pb-safe bg-gradient-to-t from-coffee-50 via-coffee-50/95 to-transparent pointer-events-none">
        <div className="max-w-3xl mx-auto pointer-events-auto">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="w-full bg-coffee-900 hover:bg-coffee-950 text-white rounded-2xl px-4 py-3.5 shadow-floating flex items-center justify-between gap-3 tap-scale"
          >
            <div className="flex items-center gap-3">
              <div className="relative bg-coffee-700 p-2 rounded-xl">
                <ShoppingBag size={20} />
                <span className="absolute -top-1.5 -right-1.5 bg-amber-400 text-coffee-950 text-[11px] font-black w-5 h-5 rounded-full flex items-center justify-center">
                  {cart.totalItems}
                </span>
              </div>
              <div className="text-left">
                <p className="text-[11px] text-coffee-200 font-medium">
                  {cart.totalItems} item dipilih
                </p>
                <p className="text-base font-extrabold">{cart.formattedTotal}</p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1 text-sm font-bold bg-white/10 px-3 py-1.5 rounded-xl">
              Checkout
              <ChevronUp size={16} />
            </span>
          </button>
        </div>
      </div>

      {/* Bottom Sheet Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center animate-fade-in"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col shadow-2xl animate-slide-up overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag Handle & Header */}
            <div className="px-5 pt-3 pb-3 border-b border-coffee-100">
              <div className="w-10 h-1.5 bg-coffee-200 rounded-full mx-auto mb-3 sm:hidden" />
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-coffee-950">
                    Detail Pesanan
                  </h2>
                  <p className="text-xs text-coffee-600">
                    Lengkapi data meja sebelum pembayaran QRIS
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClearCart();
                      setIsOpen(false);
                    }}
                    className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl"
                    title="Kosongkan keranjang"
                  >
                    <Trash2 size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="p-2 text-coffee-700 hover:bg-coffee-100 rounded-xl"
                    aria-label="Tutup"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="p-5 overflow-y-auto space-y-5 flex-1">
              {/* Items List */}
              <div className="space-y-3">
                {cart.items.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center justify-between gap-3 bg-coffee-50/70 border border-coffee-100 rounded-2xl p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-sm text-coffee-950 truncate">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-coffee-600 mt-0.5">
                        {item.product.formattedPrice} × {item.qty} ={' '}
                        <b className="text-coffee-900">{item.formattedSubtotal}</b>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onRemoveProduct(item.product.id)}
                        className="w-8 h-8 rounded-xl bg-white border border-coffee-200 flex items-center justify-center tap-scale"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="text-sm font-extrabold w-5 text-center">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAddProduct(item.product)}
                        className="w-8 h-8 rounded-xl bg-coffee-800 text-white flex items-center justify-center tap-scale"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Customer Form */}
              <div className="space-y-3 pt-2 border-t border-coffee-100">
                <div>
                  <label className="block text-xs font-bold text-coffee-800 mb-1">
                    Nama Pemesan *
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Budi"
                    value={customerName}
                    onChange={(e) => onCustomerNameChange(e.target.value)}
                    className="w-full border border-coffee-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-coffee-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-coffee-800 mb-1">
                    Nomor Meja / Area *
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Meja 04 / Outdoor"
                    value={areaName}
                    onChange={(e) => onAreaNameChange(e.target.value)}
                    className="w-full border border-coffee-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-coffee-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-coffee-800 mb-1">
                    Catatan Barista (Opsional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Contoh: Less sugar, extra ice..."
                    value={note}
                    onChange={(e) => onNoteChange(e.target.value)}
                    className="w-full border border-coffee-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-coffee-500"
                  />
                </div>
              </div>
            </div>

            {/* Footer Action */}
            <div className="p-4 pb-safe bg-coffee-50 border-t border-coffee-200">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-coffee-700">
                  Total Pembayaran
                </span>
                <span className="text-xl font-black text-coffee-950">
                  {cart.formattedTotal}
                </span>
              </div>

              <button
                type="button"
                disabled={!canSubmit || submitting}
                onClick={onSubmitOrder}
                className="w-full bg-coffee-800 hover:bg-coffee-900 disabled:opacity-40 text-white font-bold py-3.5 rounded-2xl text-sm shadow-md tap-scale"
              >
                {submitting
                  ? 'Memproses Pesanan...'
                  : canSubmit
                    ? 'Lanjut Bayar QRIS'
                    : 'Verifikasi Lokasi Dulu'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

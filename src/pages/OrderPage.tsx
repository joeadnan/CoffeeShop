import { useEffect, useMemo, useState } from 'react';
import { Search, Store } from 'lucide-react';
import { appConfig } from '../core/config/AppConfig';
import { AppError } from '../core/errors/AppError';
import { AppRouter } from '../core/router/AppRouter';
import { Cart } from '../models/Cart';
import { Product } from '../models/Product';
import { locationService } from '../services/LocationService';
import { orderRepository } from '../services/OrderRepository';
import { productRepository } from '../services/ProductRepository';
import { LocationValidationResult } from '../types';
import { useToast } from '../hooks/useToast';
import { ToastBanner } from '../components/ui/ToastBanner';
import { MobileHeader } from '../components/layout/MobileHeader';
import { LocationBanner } from '../components/order/LocationBanner';
import { ProductCard } from '../components/order/ProductCard';
import { CartDrawer } from '../components/order/CartDrawer';

export function OrderPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [cart, setCart] = useState<Cart>(() => new Cart());
  const [customerName, setCustomerName] = useState('');
  const [areaName, setAreaName] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [location, setLocation] = useState<LocationValidationResult>({
    status: 'idle',
    distanceMeter: null,
    message: 'Tekan Cek GPS untuk memastikan Anda berada di area coffee shop.',
  });

  const { toast, showToast, dismissToast } = useToast();

  const canOrder = appConfig.bypassLocationInDev || location.status === 'allowed';

  const filteredProducts = useMemo(
    () => products.filter((p) => p.matchesQuery(searchQuery)),
    [products, searchQuery],
  );

  useEffect(() => {
    let active = true;
    productRepository.getActiveProducts().then((items) => {
      if (active) {
        setProducts(items);
        setLoadingMenu(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleCheckLocation() {
    setLocation((prev) => ({
      ...prev,
      status: 'checking',
      message: 'Mendeteksi koordinat GPS perangkat...',
    }));

    try {
      const result = await locationService.validateCustomerRadius();
      setLocation(result);
      showToast(
        result.status === 'allowed' ? 'Lokasi valid!' : 'Anda berada di luar radius outlet.',
        result.status === 'allowed' ? 'success' : 'error',
      );
    } catch (err) {
      const appErr = AppError.fromUnknown(err);
      setLocation({
        status: 'denied',
        distanceMeter: null,
        message: appErr.userMessage,
      });
      showToast(appErr.userMessage, 'error');
    }
  }

  function handleAddProduct(product: Product) {
    if (!canOrder) {
      showToast('Silakan verifikasi lokasi GPS terlebih dahulu.', 'error');
      return;
    }
    setCart((prev) => prev.addProduct(product, 1));
  }

  function handleRemoveProduct(productId: string) {
    setCart((prev) => prev.removeOne(productId));
  }

  async function handleSubmitOrder() {
    if (!canOrder) {
      showToast('Order hanya dapat dilakukan di dalam radius outlet.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const order = await orderRepository.createOrder({
        customerName,
        areaName,
        note,
        distanceMeter: location.distanceMeter,
        items: cart.items.map((item) => ({
          productId: item.product.id,
          productName: item.product.name,
          qty: item.qty,
          price: item.product.price,
        })),
      });

      setCart((prev) => prev.clear());
      AppRouter.navigate(`/payment/${order.id}`);
    } catch (err) {
      showToast(AppError.fromUnknown(err).userMessage, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen pb-28">
      <ToastBanner toast={toast} onDismiss={dismissToast} />

      <MobileHeader
        rightSlot={
          <button
            type="button"
            onClick={() => AppRouter.navigate('/barista')}
            className="text-xs font-bold bg-coffee-100 hover:bg-coffee-200 text-coffee-900 px-3 py-2 rounded-xl inline-flex items-center gap-1.5 tap-scale"
          >
            <Store size={15} />
            Barista
          </button>
        }
      />

      <main className="max-w-3xl mx-auto px-4 pt-4 space-y-4">
        <LocationBanner location={location} onCheckLocation={handleCheckLocation} />

        {/* Search Bar */}
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-coffee-400"
          />
          <input
            type="search"
            placeholder="Cari kopi, latte, atau pastry..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-coffee-200 rounded-2xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-coffee-500 shadow-soft"
          />
        </div>

        {/* Menu Grid */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-extrabold text-coffee-950">Menu Tersedia</h2>
            <span className="text-xs font-semibold text-coffee-600">
              {filteredProducts.length} menu
            </span>
          </div>

          {loadingMenu ? (
            <div className="grid sm:grid-cols-2 gap-3">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-28 sm:h-56 rounded-2xl bg-coffee-100/70 animate-pulse"
                />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white border border-coffee-200 rounded-2xl p-8 text-center">
              <p className="text-sm font-semibold text-coffee-700">
                Menu "{searchQuery}" tidak ditemukan.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3.5">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  qtyInCart={cart.getProductQty(product.id)}
                  disabled={!canOrder}
                  onAdd={handleAddProduct}
                  onRemove={handleRemoveProduct}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <CartDrawer
        cart={cart}
        customerName={customerName}
        areaName={areaName}
        note={note}
        canSubmit={canOrder}
        submitting={submitting}
        onCustomerNameChange={setCustomerName}
        onAreaNameChange={setAreaName}
        onNoteChange={setNote}
        onAddProduct={handleAddProduct}
        onRemoveProduct={handleRemoveProduct}
        onClearCart={() => setCart((prev) => prev.clear())}
        onSubmitOrder={handleSubmitOrder}
      />
    </div>
  );
}

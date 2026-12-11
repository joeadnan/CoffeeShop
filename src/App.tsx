import { useEffect, useState } from 'react';
import { AppRoute, AppRouter } from './core/router/AppRouter';
import { BaristaDashboard } from './pages/BaristaDashboard';
import { OrderPage } from './pages/OrderPage';
import { PaymentPage } from './pages/PaymentPage';
import { ProductAdminPage } from './pages/ProductAdminPage';
import { QRPage } from './pages/QRPage';

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => AppRouter.resolve());

  useEffect(() => {
    const syncRoute = () => setRoute(AppRouter.resolve());
    window.addEventListener('popstate', syncRoute);
    return () => window.removeEventListener('popstate', syncRoute);
  }, []);

  switch (route.name) {
    case 'barista':
      return <BaristaDashboard />;
    case 'products':
      return <ProductAdminPage />;
    case 'payment':
      return <PaymentPage orderId={route.orderId} />;
    case 'qr':
      return <QRPage />;
    case 'order':
    default:
      return <OrderPage />;
  }
}

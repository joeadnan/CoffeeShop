export type AppRoute =
  | { name: 'order' }
  | { name: 'barista' }
  | { name: 'products' }
  | { name: 'qr' }
  | { name: 'payment'; orderId: string };

export class AppRouter {
  public static resolve(pathname: string = window.location.pathname): AppRoute {
    if (pathname.startsWith('/barista')) return { name: 'barista' };
    if (pathname.startsWith('/products')) return { name: 'products' };
    if (pathname.startsWith('/qr')) return { name: 'qr' };
    if (pathname.startsWith('/payment/')) {
      const orderId = pathname.replace('/payment/', '').split('/')[0]?.trim() || '';
      return { name: 'payment', orderId };
    }
    return { name: 'order' };
  }

  public static navigate(path: string): void {
    window.history.pushState({}, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }

  public static replace(path: string): void {
    window.history.replaceState({}, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
}

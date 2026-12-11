export class AppConfig {
  private static instance: AppConfig;

  public readonly supabaseUrl: string;
  public readonly supabaseAnonKey: string;
  public readonly storeName: string;
  public readonly storeLat: number;
  public readonly storeLng: number;
  public readonly accessRadiusMeter: number;
  public readonly adminPin: string;
  public readonly bypassLocationInDev: boolean;
  public readonly productImageBucket = 'product-images';

  private constructor() {
    this.supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://example.supabase.co';
    this.supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'demo-key';
    this.storeName = import.meta.env.VITE_STORE_NAME || 'Kopi Radius';
    this.storeLat = Number(import.meta.env.VITE_STORE_LAT ?? -6.2);
    this.storeLng = Number(import.meta.env.VITE_STORE_LNG ?? 106.816666);
    this.accessRadiusMeter = import.meta.env.DEV ? Infinity : Number(import.meta.env.VITE_ACCESS_RADIUS_METER ?? 150);
    this.adminPin = import.meta.env.VITE_ADMIN_PIN || '123456';
    this.bypassLocationInDev = import.meta.env.VITE_DEV_BYPASS_LOCATION === 'true';

    if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
      console.warn('[AppConfig] Supabase env belum dikonfigurasi. Salin .env.example ke .env.');
    }
  }

  public static getInstance(): AppConfig {
    if (!AppConfig.instance) {
      AppConfig.instance = new AppConfig();
    }
    return AppConfig.instance;
  }

  public hasValidStoreCoordinates(): boolean {
    return Number.isFinite(this.storeLat) && Number.isFinite(this.storeLng);
  }
}

export const appConfig = AppConfig.getInstance();

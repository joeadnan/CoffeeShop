import { appConfig } from '../core/config/AppConfig';
import { LocationError } from '../core/errors/AppError';
import { LocationValidationResult } from '../types';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface LocationServiceOptions {
  /** Paksa bypass GPS & radius (otomatis aktif jika VITE_BYPASS_GPS=true) */
  bypassGps?: boolean;
  /** Koordinat simulasi khusus saat pengujian */
  mockCoordinates?: Coordinates;
  /** Dependency injection untuk Geolocation API (memudahkan unit testing) */
  geolocation?: Pick<Geolocation, 'getCurrentPosition'>;
}

export class LocationService {
  private static readonly EARTH_RADIUS_METER = 6371000;
  private readonly bypassGps: boolean;
  private readonly mockCoordinates?: Coordinates;
  private readonly geolocation?: Pick<Geolocation, 'getCurrentPosition'>;

  constructor(options: LocationServiceOptions = {}) {
    this.bypassGps =
      options.bypassGps ?? import.meta.env.VITE_BYPASS_GPS === 'true';
    this.mockCoordinates = options.mockCoordinates;
    this.geolocation =
      options.geolocation ??
      (typeof navigator !== 'undefined' ? navigator.geolocation : undefined);
  }

  public calculateDistanceMeter(
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number,
  ): number {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(LocationService.EARTH_RADIUS_METER * c);
  }

  /**
   * Mengambil posisi dengan strategi 2 tahap:
   * 1. Akurasi tinggi (GPS) dengan timeout cepat (5 detik)
   * 2. Fallback otomatis ke akurasi standar (Wi-Fi/IP) jika GPS lambat/timeout
   */
  private requestPosition(options: PositionOptions): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
      if (!this.geolocation) {
        reject(new LocationError('Browser perangkat Anda tidak mendukung GPS/Geolocation.'));
        return;
      }

      this.geolocation.getCurrentPosition(resolve, reject, options);
    });
  }

  public async getCurrentCoordinates(): Promise<Coordinates> {
    // 1. Jika ada koordinat mock, langsung kembalikan tanpa memanggil GPS
    if (this.mockCoordinates) {
      return this.mockCoordinates;
    }

    // 2. Jika mode bypass aktif, gunakan koordinat outlet agar jarak = 0m
    if (this.bypassGps) {
      return {
        latitude: appConfig.storeLat,
        longitude: appConfig.storeLng,
      };
    }

    try {
      // Tahap 1: Coba akurasi tinggi dulu (cepat, maksimal 5 detik)
      const highAccPos = await this.requestPosition({
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 30000,
      });
      return {
        latitude: highAccPos.coords.latitude,
        longitude: highAccPos.coords.longitude,
      };
    } catch (err) {
      const geoErr = err as GeolocationPositionError;

      // Jika izin ditolak pengguna, langsung lempar error tanpa retry
      if (geoErr?.code === 1) {
        throw new LocationError('Izin akses lokasi ditolak. Aktifkan GPS di pengaturan browser.');
      }

      // Tahap 2 (Fallback): Jika timeout/sinyal lemah di dalam ruangan, gunakan akurasi standar (Wi-Fi/Jaringan)
      try {
        const lowAccPos = await this.requestPosition({
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 60000,
        });
        return {
          latitude: lowAccPos.coords.latitude,
          longitude: lowAccPos.coords.longitude,
        };
      } catch (fallbackErr) {
        const fbGeoErr = fallbackErr as GeolocationPositionError;
        if (fbGeoErr?.code === 3) {
          throw new LocationError('Waktu pencarian sinyal GPS habis. Coba lagi di area terbuka.');
        }
        throw new LocationError('Gagal mendeteksi lokasi perangkat Anda.');
      }
    }
  }

  /**
   * Method murni (pure logic) untuk memvalidasi jarak dari koordinat tertentu.
   * Sangat mudah diuji dengan berbagai skenario koordinat (dalam radius / luar radius).
   */
  public evaluateCoordinates(coords: Coordinates): LocationValidationResult {
    if (!appConfig.hasValidStoreCoordinates()) {
      throw new LocationError('Koordinat lokasi coffee shop belum dikonfigurasi dengan benar.');
    }

    if (this.bypassGps || appConfig.accessRadiusMeter <= 0) {
      return {
        status: 'allowed',
        distanceMeter: 0,
        message: 'Mode pengujian: Verifikasi lokasi dilewati (bypass aktif).',
      };
    }

    const distance = this.calculateDistanceMeter(
      coords.latitude,
      coords.longitude,
      appConfig.storeLat,
      appConfig.storeLng,
    );

    if (distance <= appConfig.accessRadiusMeter) {
      return {
        status: 'allowed',
        distanceMeter: distance,
        message: `Lokasi terverifikasi (${distance}m dari outlet). Silakan pesan.`,
      };
    }

    return {
      status: 'denied',
      distanceMeter: distance,
      message: `Anda berada ${distance}m dari outlet (maksimal ${appConfig.accessRadiusMeter}m).`,
    };
  }

  /**
   * Entry point utama yang dipanggil oleh UI/komponen.
   * Opsional menerima `overrideCoords` untuk simulasi langsung dari UI/test.
   */
  public async validateCustomerRadius(
    overrideCoords?: Coordinates,
  ): Promise<LocationValidationResult> {
    const coords = overrideCoords ?? (await this.getCurrentCoordinates());
    return this.evaluateCoordinates(coords);
  }
}

export const locationService = new LocationService();
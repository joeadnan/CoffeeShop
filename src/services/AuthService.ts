import { appConfig } from '../core/config/AppConfig';
import { ValidationError } from '../core/errors/AppError';

export class AuthService {
  private static readonly STORAGE_KEY = 'barista_session_verified';

  public isAuthenticated(): boolean {
    return localStorage.getItem(AuthService.STORAGE_KEY) === 'true';
  }

  public loginWithPin(pin: string): void {
    if (!pin.trim()) {
      throw new ValidationError('Masukkan PIN terlebih dahulu.');
    }

    if (pin.trim() !== appConfig.adminPin) {
      throw new ValidationError('PIN tidak sesuai. Silakan coba lagi.');
    }

    localStorage.setItem(AuthService.STORAGE_KEY, 'true');
  }

  public logout(): void {
    localStorage.removeItem(AuthService.STORAGE_KEY);
  }
}

export const authService = new AuthService();

export class AppError extends Error {
  public readonly code: string;
  public readonly userMessage: string;
  public readonly causeError?: unknown;

  constructor(code: string, userMessage: string, technicalMessage?: string, causeError?: unknown) {
    super(technicalMessage || userMessage);
    this.name = 'AppError';
    this.code = code;
    this.userMessage = userMessage;
    this.causeError = causeError;
  }

  public static fromUnknown(error: unknown, fallbackMessage = 'Terjadi kesalahan sistem.'): AppError {
    if (error instanceof AppError) return error;
    if (error instanceof Error) {
      return new AppError('UNKNOWN_ERROR', error.message || fallbackMessage, error.message, error);
    }
    return new AppError('UNKNOWN_ERROR', fallbackMessage, String(error), error);
  }
}

export class ValidationError extends AppError {
  constructor(userMessage: string) {
    super('VALIDATION_ERROR', userMessage);
    this.name = 'ValidationError';
  }
}

export class LocationError extends AppError {
  constructor(userMessage: string, causeError?: unknown) {
    super('LOCATION_ERROR', userMessage, userMessage, causeError);
    this.name = 'LocationError';
  }
}

export class RepositoryError extends AppError {
  constructor(userMessage: string, technicalMessage?: string, causeError?: unknown) {
    super('REPOSITORY_ERROR', userMessage, technicalMessage, causeError);
    this.name = 'RepositoryError';
  }
}

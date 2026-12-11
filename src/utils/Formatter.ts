export class Formatter {
  private static currencyFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  });

  private static shortDateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: 'short',
  });

  public static rupiah(amount: number): string {
    return this.currencyFormatter.format(Number.isFinite(amount) ? amount : 0);
  }

  public static shortTime(isoString: string): string {
    try {
      return this.shortDateTimeFormatter.format(new Date(isoString));
    } catch {
      return '-';
    }
  }

  public static sanitizeFileName(fileName: string): string {
    return fileName
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9.-]/g, '');
  }
}

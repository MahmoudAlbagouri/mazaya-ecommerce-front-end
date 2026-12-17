/** BCP-47 tag for a site locale. Digits are always 0-9 (brand guide). */
export function localeTag(locale: string): string {
  return locale === 'ar' ? 'ar-SA-u-nu-latn-ca-gregory' : 'en-GB';
}

/** `29.99`, `130`: halalas only when there are some. */
export function formatAmount(amount: number | string | null | undefined): string {
  const value = Number(amount ?? 0);
  // 39.99 - 29.99 is 10.000000000000004 to a computer.
  const safe = Number.isFinite(value) ? Math.round(value * 100) / 100 : 0;
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function formatPrice(amount: number | string | null | undefined, locale = 'ar'): string {
  return locale === 'ar' ? `${formatAmount(amount)} ر.س` : `SAR ${formatAmount(amount)}`;
}

export function formatNumber(value: number | null | undefined): string {
  return new Intl.NumberFormat('en-US').format(Number(value ?? 0));
}

/** Times are the branch's, wherever the visitor (or the server) is. */
const STORE_TIME_ZONE = 'Asia/Riyadh';

export function formatDate(
  date: string | Date | null | undefined,
  locale = 'ar',
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' },
): string {
  if (!date) return '';
  const d = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat(localeTag(locale), { timeZone: STORE_TIME_ZONE, ...options }).format(d);
}

export function formatDateTime(date: string | Date | null | undefined, locale = 'ar'): string {
  return formatDate(date, locale, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
}

/** "3 hours ago" style label. */
export function formatRelativeTime(date: string | Date, locale = 'ar'): string {
  const diffSeconds = (new Date(date).getTime() - Date.now()) / 1000;
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['day', 86_400],
    ['hour', 3_600],
    ['minute', 60],
  ];
  const rtf = new Intl.RelativeTimeFormat(localeTag(locale), { numeric: 'auto' });
  for (const [unit, seconds] of units) {
    if (Math.abs(diffSeconds) >= seconds) return rtf.format(Math.round(diffSeconds / seconds), unit);
  }
  return rtf.format(0, 'minute');
}

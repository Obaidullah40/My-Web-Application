// All dates are shown in Bangladesh time, whatever the computer's own time zone.
export const TIME_ZONE = 'Asia/Dhaka';

// "2026-07-02T00:00:00.000Z" -> "02 Jul 2026"
export function formatDate(value?: string | null): string {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: TIME_ZONE,
  });
}

// Today's date in Bangladesh as "YYYY-MM-DD", for date inputs.
// (toISOString() would give the UTC date, which is yesterday between 00:00 and 06:00 in Dhaka.)
export function todayInput(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(new Date());
}

// 25200 -> "BDT 25,200"
export function formatMoney(amount: number, currency = 'BDT'): string {
  return `${currency} ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

// "partially_paid" -> "Partially Paid"
export function labelize(text: string): string {
  return text.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

// "2026-07-02T09:30:00.000Z" -> "02 Jul 2026, 3:30 pm" (in the viewer's own time zone)
export function formatDateTime(value?: string | null): string {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

import { formatInTimeZone } from 'date-fns-tz';

export const BUSINESS_TIMEZONE = 'Asia/Jakarta';

export function getBusinessDate(): string {
  return formatInTimeZone(
    new Date(),
    BUSINESS_TIMEZONE,
    'yyyy-MM-dd',
  );
}

/**
 * PostgreSQL DATE direpresentasikan sebagai UTC midnight
 * agar tanggal kalender tidak bergeser saat disimpan.
 */
export function toDatabaseDate(date: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('Date must use YYYY-MM-DD format');
  }

  const result = new Date(`${date}T00:00:00.000Z`);

  if (
    !Number.isFinite(result.getTime()) ||
    result.toISOString().slice(0, 10) !== date
  ) {
    throw new Error('Invalid date');
  }

  return result;
}

export function formatBusinessDate(date: Date): string {
  return formatInTimeZone(
    date,
    BUSINESS_TIMEZONE,
    'yyyy-MM-dd',
  );
}
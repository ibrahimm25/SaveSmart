import type { Category, PriceReport } from '../types';

export type PriceStatus = 'confirmed' | 'unconfirmed' | 'outdated';

const EXPIRY_HOURS: Record<Category, number> = {
  gas: 24,
  groceries: 24 * 7,
};

export function getPriceStatus(
  category: Category,
  reports: PriceReport[],
  now = new Date(),
): PriceStatus {
  if (reports.length === 0) return 'outdated';

  const newestTimestamp = Math.max(...reports.map((report) => Date.parse(report.timestamp)));
  const ageMs = now.getTime() - newestTimestamp;
  if (!Number.isFinite(newestTimestamp) || ageMs < 0 || ageMs > EXPIRY_HOURS[category] * 60 * 60 * 1000) {
    return 'outdated';
  }

  const validReports = reports.filter((report) => {
    const timestamp = Date.parse(report.timestamp);
    return Number.isFinite(timestamp) && now.getTime() - timestamp <= 48 * 60 * 60 * 1000;
  });
  // Repeated reports from one person do not count as independent confirmation.
  return new Set(validReports.map((report) => report.userId)).size >= 2
    ? 'confirmed'
    : 'unconfirmed';
}

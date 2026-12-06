import type { OfficePermit, PermitCategory } from './types';

export type PermitRenewalCycle = 'STNK_1Y' | 'STNK_5Y' | 'KIR_6M' | 'ANNUAL';

export interface ValidityCountdown {
  daysRemaining: number | null;
  label: string;
  tone: 'expired' | 'warning' | 'ok';
}

export function parseISODateLocal(dateStr?: string): Date | null {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  return parsed;
}

export function formatISODateLocal(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDaysUntilDate(targetDateStr?: string, refDate: Date = new Date()): number | null {
  const target = parseISODateLocal(targetDateStr);
  if (!target) return null;
  const todayLocal = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
  const diffMs = target.getTime() - todayLocal.getTime();
  return Math.round(diffMs / (24 * 60 * 60 * 1000));
}

export function computePermitStatus(
  expiryDateStr?: string,
  refDate: Date = new Date(),
  warningDays = 30
): OfficePermit['status'] {
  const days = getDaysUntilDate(expiryDateStr, refDate);
  if (days === null) return 'BERLAKU';
  if (days < 0) return 'KADALUWARSA';
  if (days <= warningDays) return 'PERLU_PERPANJANGAN';
  return 'BERLAKU';
}

export function formatValidityCountdown(
  expiryDateStr?: string,
  refDate: Date = new Date(),
  warningDays = 30
): ValidityCountdown {
  const days = getDaysUntilDate(expiryDateStr, refDate);
  if (days === null) {
    return {
      daysRemaining: null,
      label: 'Tanggal belum diatur',
      tone: 'ok',
    };
  }
  if (days < 0) {
    return {
      daysRemaining: days,
      label: `Lewat ${Math.abs(days)} hari`,
      tone: 'expired',
    };
  }
  if (days === 0) {
    return {
      daysRemaining: 0,
      label: 'Jatuh tempo hari ini',
      tone: 'warning',
    };
  }
  if (days <= warningDays) {
    return {
      daysRemaining: days,
      label: `Sisa ${days} hari`,
      tone: 'warning',
    };
  }
  return {
    daysRemaining: days,
    label: `Sisa ${days} hari`,
    tone: 'ok',
  };
}

export function addMonthsPreservingDay(baseDateStr: string, monthsToAdd: number): string {
  const base = parseISODateLocal(baseDateStr) ?? new Date();
  const targetMonthIndex = base.getMonth() + monthsToAdd;
  const targetYear = base.getFullYear() + Math.floor(targetMonthIndex / 12);
  const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;
  const lastDayOfTargetMonth = new Date(targetYear, normalizedMonth + 1, 0).getDate();
  const clampedDay = Math.min(base.getDate(), lastDayOfTargetMonth);
  return formatISODateLocal(new Date(targetYear, normalizedMonth, clampedDay));
}

export function calculateRenewalExpiry(
  baseDateStr: string,
  cycle: PermitRenewalCycle
): string {
  switch (cycle) {
    case 'KIR_6M':
      return addMonthsPreservingDay(baseDateStr, 6);
    case 'STNK_5Y':
      return addMonthsPreservingDay(baseDateStr, 60);
    case 'STNK_1Y':
    case 'ANNUAL':
    default:
      return addMonthsPreservingDay(baseDateStr, 12);
  }
}

export function isVehiclePermitCategory(category: PermitCategory): boolean {
  return category === 'STNK_KENDARAAN' || category === 'KIR_KENDARAAN';
}

export function normalizeVehiclePlate(value: string): string {
  return value.toUpperCase().replace(/\s+/g, ' ').trimStart();
}

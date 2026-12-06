import type {
  FacilityMaintenanceSchedule,
  MaintenanceTicket,
  OfficePermit,
  PermitHistoryRecord,
  ServiceHistoryRecord,
} from './types';
import {
  addMonthsPreservingDay,
  formatISODateLocal,
  parseISODateLocal,
} from './permit-utils';

export function calculateNextScheduleDate(
  baseDateStr: string,
  frequency: FacilityMaintenanceSchedule['frequency']
): string {
  const base = parseISODateLocal(baseDateStr) ?? new Date();
  switch (frequency) {
    case 'MINGGUAN': {
      const next = new Date(base.getFullYear(), base.getMonth(), base.getDate() + 7);
      return formatISODateLocal(next);
    }
    case 'BULANAN':
      return addMonthsPreservingDay(formatISODateLocal(base), 1);
    case 'TRIWULAN':
      return addMonthsPreservingDay(formatISODateLocal(base), 3);
    case 'SEMESTERAN':
      return addMonthsPreservingDay(formatISODateLocal(base), 6);
    case 'TAHUNAN':
      return addMonthsPreservingDay(formatISODateLocal(base), 12);
    default:
      return addMonthsPreservingDay(formatISODateLocal(base), 1);
  }
}

export function buildPermitChangeSummary(
  prev: OfficePermit,
  next: Partial<OfficePermit>
): string | null {
  const changes: string[] = [];
  if (next.permitNumber && next.permitNumber !== prev.permitNumber) {
    changes.push(`Nomor dokumen: ${prev.permitNumber} -> ${next.permitNumber}`);
  }
  if (next.name && next.name !== prev.name) {
    changes.push(`Nama dokumen: ${prev.name} -> ${next.name}`);
  }
  if (next.expiryDate && next.expiryDate !== prev.expiryDate) {
    changes.push(`Jatuh tempo: ${prev.expiryDate} -> ${next.expiryDate}`);
  }
  if (
    next.fiveYearPlateExpiry !== undefined &&
    next.fiveYearPlateExpiry !== prev.fiveYearPlateExpiry
  ) {
    changes.push(
      `Masa plat 5 tahunan: ${prev.fiveYearPlateExpiry || '-'} -> ${next.fiveYearPlateExpiry || '-'}`
    );
  }
  if (next.issuer !== undefined && next.issuer !== prev.issuer) {
    changes.push(`Penerbit: ${prev.issuer || '-'} -> ${next.issuer || '-'}`);
  }
  if (next.vehiclePlate !== undefined && next.vehiclePlate !== prev.vehiclePlate) {
    changes.push(`No. Polisi: ${prev.vehiclePlate || '-'} -> ${next.vehiclePlate || '-'}`);
  }
  if (next.annualCost !== undefined && next.annualCost !== prev.annualCost) {
    const prevCost = prev.annualCost ? `Rp ${prev.annualCost.toLocaleString('id-ID')}` : '-';
    const nextCost = next.annualCost ? `Rp ${next.annualCost.toLocaleString('id-ID')}` : '-';
    changes.push(`Biaya/PKB: ${prevCost} -> ${nextCost}`);
  }
  if (next.picName && next.picName !== prev.picName) {
    changes.push(`PIC: ${prev.picName} -> ${next.picName}`);
  }
  return changes.length > 0 ? changes.join(' · ') : null;
}

export function buildScheduleChangeSummary(
  prev: FacilityMaintenanceSchedule,
  next: Partial<FacilityMaintenanceSchedule>
): string | null {
  const changes: string[] = [];
  if (next.title && next.title !== prev.title) {
    changes.push(`Judul: ${prev.title} -> ${next.title}`);
  }
  if (next.frequency && next.frequency !== prev.frequency) {
    changes.push(`Frekuensi: ${prev.frequency} -> ${next.frequency}`);
  }
  if (next.technicianVendor && next.technicianVendor !== prev.technicianVendor) {
    changes.push(`Vendor/Teknisi: ${prev.technicianVendor} -> ${next.technicianVendor}`);
  }
  if (next.nextDueDate && next.nextDueDate !== prev.nextDueDate) {
    changes.push(`Jadwal berikutnya: ${prev.nextDueDate} -> ${next.nextDueDate}`);
  }
  if (next.estimatedCost !== undefined && next.estimatedCost !== prev.estimatedCost) {
    changes.push(
      `Estimasi biaya: Rp ${prev.estimatedCost.toLocaleString('id-ID')} -> Rp ${next.estimatedCost.toLocaleString('id-ID')}`
    );
  }
  if (next.status && next.status !== prev.status) {
    changes.push(`Status: ${prev.status} -> ${next.status}`);
  }
  return changes.length > 0 ? changes.join(' · ') : null;
}

export function sumPermitHistoricalCosts(
  records: PermitHistoryRecord[] | undefined,
  fallbackAnnualCost?: number
): number {
  if (!records || records.length === 0) {
    return fallbackAnnualCost || 0;
  }
  return records.reduce((sum, rec) => sum + (Number(rec.cost) || 0), 0);
}

export function sumServiceHistoricalCosts(
  records: ServiceHistoryRecord[] | undefined,
  fallbackCost?: number
): number {
  if (!records || records.length === 0) {
    return fallbackCost || 0;
  }
  return records.reduce((sum, rec) => sum + (Number(rec.actualCost) || 0), 0);
}

export function sortRecordsNewestFirst<T extends { recordedAt?: string; serviceDate?: string }>(
  records?: T[]
): T[] {
  if (!records || records.length === 0) return [];
  return [...records].sort((a, b) => {
    const dateA = (a.recordedAt || a.serviceDate || '').trim();
    const dateB = (b.recordedAt || b.serviceDate || '').trim();
    return dateB.localeCompare(dateA);
  });
}

export function buildTicketChangeSummary(
  prev: MaintenanceTicket,
  next: Partial<MaintenanceTicket>
): string | null {
  const changes: string[] = [];
  if (next.status && next.status !== prev.status) {
    changes.push(`Status: ${prev.status} -> ${next.status}`);
  }
  if (next.priority && next.priority !== prev.priority) {
    changes.push(`Prioritas: ${prev.priority} -> ${next.priority}`);
  }
  if (next.assignedStaff !== undefined && next.assignedStaff !== prev.assignedStaff) {
    changes.push(`Teknisi: ${prev.assignedStaff || '-'} -> ${next.assignedStaff || '-'}`);
  }
  if (next.cost !== undefined && next.cost !== prev.cost) {
    const prevCost = prev.cost ? `Rp ${prev.cost.toLocaleString('id-ID')}` : '-';
    const nextCost = next.cost ? `Rp ${next.cost.toLocaleString('id-ID')}` : '-';
    changes.push(`Biaya: ${prevCost} -> ${nextCost}`);
  }
  return changes.length > 0 ? changes.join(' · ') : null;
}

import { db } from '../../../db/database';

import { DEFAULT_PAYROLL_RULES } from '../../master';
import { Company } from '../../../types';

import {
  createSampleCompany,
  sampleDepartments,
  samplePositions,
  createSampleAttendanceConfig,
  createSamplePengaturanKPI,
  sampleEmployees,
  createSampleLeaves,
  createSampleExtraShifts,
  createSampleShiftSwaps,
  createSampleShiftSchedules,
  createSampleAttendance,
  sampleKPITemplates,
  createSampleKPIPeriods,
  createSampleKPIResults,
  createSamplePayrollPeriods,
  createSamplePayrollRecords,
  createSampleKebijakanCuti,
  createSampleSaldoCutiMap,
  sampleJobDesks,
} from './pengelola-data';

export * from './utilitas-tanggal';
export * from './pengelola-data';

/**
 * ⚡ SEED GENERATOR SAMPLE DATA LENGKAP BERBASIS JSON:
 * Mengisi data sampel terpusat dari file-file JSON modular (`src/data/sampleDb/*.json`):
 * - company.json (Profil Perusahaan)
 * - departments.json (6 Departemen)
 * - positions.json (Jabatan)
 * - attendance-config.json (Toleransi telat, denda, lembur, master shift & pola roster)
 * - employees.json (18 Karyawan beserta profil PPh 21 TER, BPJS Kesehatan & Ketenagakerjaan)
 * - kpi-templates.json (Template KPI)
 * - leaves.json (Cuti)
 * - extra-shifts.json (Shift Tambahan & Lembur)
 * - shift-swaps.json (Tukar Shift)
 * - shift-schedules.json (Override Jadwal)
 * - attendance.json (Log Presensi Kehadiran)
 */
export async function populateSampleCompanyAndEmployees(baseDate = new Date()): Promise<{
  company: Company;
  employeesCount: number;
}> {
  // 1. Buat entitas data sampel menggunakan loader JSON & auto-generasi presensi dinamis 3 bulan
  const sampleCompany = createSampleCompany();
  const sampleAttendanceConfig = createSampleAttendanceConfig();
  const sampleAttendance = createSampleAttendance(baseDate);
  const sampleLeaves = createSampleLeaves(sampleAttendance, baseDate);
  const sampleExtraShifts = createSampleExtraShifts(baseDate);
  const sampleShiftSwaps = createSampleShiftSwaps(baseDate);
  const sampleShiftSchedules = createSampleShiftSchedules(sampleExtraShifts, sampleShiftSwaps, baseDate);
  const samplePengaturanKPI = createSamplePengaturanKPI();
  const sampleKPIPeriods = createSampleKPIPeriods(baseDate, sampleAttendance);
  const sampleKPIResults = createSampleKPIResults(baseDate, sampleAttendance);
  const samplePayrollPeriods = createSamplePayrollPeriods(baseDate);
  const samplePayrollRecords = createSamplePayrollRecords(sampleAttendance, baseDate);
  const sampleKebijakanCuti = createSampleKebijakanCuti();
  const sampleSaldoCutiMap = createSampleSaldoCutiMap(baseDate);
  
  // 2. Eksekusi transaksi Dexie database (seluruh master & sampel sudah ter-bundle secara lokal)
  await db.transaction(
    'rw',
    [
      db.company,
      db.departments,
      db.positions,
      db.employees,
      db.settings,
      db.attendance,
      db.leaves,
      db.kpiTemplates,
      db.kpiPeriods,
      db.kpiResults,
      db.shiftSchedules,
      db.shiftSwaps,
      db.extraShifts,
      db.payrollPeriods,
      db.payrollRecords,
      db.payrollRules,
      db.regulatorySources,
    ],
    async () => {
      // Bersihkan data lama agar bersih & konsisten
      await db.company.clear();
      await db.departments.clear();
      await db.positions.clear();
      await db.employees.clear();
      await db.settings.clear();
      await db.attendance.clear();
      await db.leaves.clear();
      await db.kpiTemplates.clear();
      await db.kpiPeriods.clear();
      await db.kpiResults.clear();
      await db.shiftSchedules.clear();
      await db.shiftSwaps.clear();
      await db.extraShifts.clear();
      await db.payrollPeriods.clear();
      await db.payrollRecords.clear();
      await db.payrollRules.clear();

      // Bulk Add Semua Entitas Sampel dari JSON
      await db.company.add(sampleCompany);
      await db.departments.bulkAdd(sampleDepartments);
      await db.positions.bulkAdd(samplePositions);
      await db.employees.bulkAdd(sampleEmployees);
      await db.settings.put(sampleAttendanceConfig as any);
      await db.settings.put({ ...samplePengaturanKPI, id: 'kpiConfig' } as any);
      await db.settings.put({ id: 'custom_leave_policies', data: sampleKebijakanCuti } as any);
      await db.settings.put({ id: 'employee_leave_quotas', data: sampleSaldoCutiMap } as any);
      await db.shiftSchedules.bulkAdd(sampleShiftSchedules);
      await db.shiftSwaps.bulkAdd(sampleShiftSwaps);
      await db.extraShifts.bulkAdd(sampleExtraShifts);
      await db.leaves.bulkAdd(sampleLeaves);
      await db.attendance.bulkAdd(sampleAttendance);
      await db.kpiTemplates.bulkAdd(sampleKPITemplates);
      await db.kpiPeriods.bulkAdd(sampleKPIPeriods);
      await db.kpiResults.bulkAdd(sampleKPIResults);
      await db.payrollRules.bulkPut(DEFAULT_PAYROLL_RULES);

      // --- POPULATE STANDARDIZED PAYROLL DATA ---
      await db.payrollPeriods.bulkAdd(samplePayrollPeriods as any);
      await db.payrollRecords.bulkAdd(samplePayrollRecords as any);
      // --- END STANDARDIZED PAYROLL DATA ---

    }
  );

  // Sync sample job desks & GA demo data to localStorage
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem('job_desk_custom_templates_v2', JSON.stringify(sampleJobDesks));
      localStorage.removeItem('job_desk_deleted_template_ids_v1');
    } catch (e) {
      // Fallback silently
    }
    try {
      const { GAStorage } = await import('../../../pages/ga/ga-storage');
      GAStorage.seedDemoData();
    } catch (e) {
      // Fallback silently
    }
  }

  return {
    company: sampleCompany,
    employeesCount: sampleEmployees.length,
  };
}

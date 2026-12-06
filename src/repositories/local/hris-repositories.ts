/**
 * Async repository adapters wrapping all 19 IndexedDB (Dexie) tables in `src/db/database.ts`.
 * Provides a uniform `AsyncCrudRepository<T>` interface plus domain-specific query helpers
 * so HRIS core modules can switch cleanly to Cloudflare D1 endpoints in Fase 6.
 */

import type { Table, UpdateSpec } from 'dexie';
import type {
  Company,
  Employee,
  Department,
  Position,
  Attendance,
  PayrollPeriod,
  PayrollRecord,
  Settings,
  Leave,
  KPITemplate,
  KPIResult,
  KPIPeriod,
  SalaryHistory,
  RegulatorySource,
  PayrollRule,
  ShiftSchedule,
  ShiftSwap,
  ExtraShift,
  DeletedEntityId,
} from '../../types';
import type { AsyncCrudRepository } from '../types';

async function getDb() {
  const { db } = await import('../../db/database');
  return db;
}

function createDexieRepository<T extends { id: string }>(
  tableSelector: (db: Awaited<ReturnType<typeof getDb>>) => Table<T, string>
): AsyncCrudRepository<T, string> {
  return {
    async list(): Promise<T[]> {
      const db = await getDb();
      return tableSelector(db).toArray();
    },
    async getById(id: string): Promise<T | null> {
      const db = await getDb();
      return (await tableSelector(db).get(id)) ?? null;
    },
    async count(): Promise<number> {
      const db = await getDb();
      return tableSelector(db).count();
    },
    async upsert(item: T): Promise<T> {
      const db = await getDb();
      await tableSelector(db).put(item);
      return item;
    },
    async upsertMany(items: T[]): Promise<void> {
      if (items.length === 0) return;
      const db = await getDb();
      await tableSelector(db).bulkPut(items);
    },
    async update(id: string, patch: Partial<T>): Promise<T | null> {
      const db = await getDb();
      const table = tableSelector(db);
      const updated = await table.update(id, patch as UpdateSpec<T>);
      if (!updated) return null;
      return (await table.get(id)) ?? null;
    },
    async remove(id: string): Promise<void> {
      const db = await getDb();
      await tableSelector(db).delete(id);
    },
    async clear(): Promise<void> {
      const db = await getDb();
      await tableSelector(db).clear();
    },
  };
}

export const localHrisRepositories = {
  company: createDexieRepository<Company>((db) => db.company),

  employees: {
    ...createDexieRepository<Employee>((db) => db.employees),
    async listByDepartment(departmentId: string): Promise<Employee[]> {
      const db = await getDb();
      return db.employees.where('departmentId').equals(departmentId).toArray();
    },
    async listByStatus(status: Employee['status']): Promise<Employee[]> {
      const db = await getDb();
      return db.employees.where('status').equals(status).toArray();
    },
    async findByNik(employeeId: string): Promise<Employee | null> {
      const db = await getDb();
      return (await db.employees.where('employeeId').equals(employeeId).first()) ?? null;
    },
  },

  departments: createDexieRepository<Department>((db) => db.departments),

  positions: {
    ...createDexieRepository<Position>((db) => db.positions),
    async listByDepartment(departmentId: string): Promise<Position[]> {
      const db = await getDb();
      return db.positions.where('departmentId').equals(departmentId).toArray();
    },
  },

  attendance: {
    ...createDexieRepository<Attendance>((db) => db.attendance),
    async listByDate(date: string): Promise<Attendance[]> {
      const db = await getDb();
      return db.attendance.where('date').equals(date).toArray();
    },
    async listByEmployee(employeeId: string): Promise<Attendance[]> {
      const db = await getDb();
      return db.attendance.where('employeeId').equals(employeeId).toArray();
    },
    async listByMonthPrefix(yearMonthPrefix: string): Promise<Attendance[]> {
      const db = await getDb();
      return db.attendance.where('date').startsWith(yearMonthPrefix).toArray();
    },
  },

  shiftSchedules: {
    ...createDexieRepository<ShiftSchedule>((db) => db.shiftSchedules),
    async listByEmployee(employeeId: string): Promise<ShiftSchedule[]> {
      const db = await getDb();
      return db.shiftSchedules.where('employeeId').equals(employeeId).toArray();
    },
    async listByDate(date: string): Promise<ShiftSchedule[]> {
      const db = await getDb();
      return db.shiftSchedules.where('date').equals(date).toArray();
    },
  },

  shiftSwaps: createDexieRepository<ShiftSwap>((db) => db.shiftSwaps),
  extraShifts: createDexieRepository<ExtraShift>((db) => db.extraShifts),

  leaves: {
    ...createDexieRepository<Leave>((db) => db.leaves),
    async listByEmployee(employeeId: string): Promise<Leave[]> {
      const db = await getDb();
      return db.leaves.where('employeeId').equals(employeeId).toArray();
    },
    async listByStatus(status: Leave['status']): Promise<Leave[]> {
      const db = await getDb();
      return db.leaves.where('status').equals(status).toArray();
    },
  },

  payrollPeriods: createDexieRepository<PayrollPeriod>((db) => db.payrollPeriods),

  payrollRecords: {
    ...createDexieRepository<PayrollRecord>((db) => db.payrollRecords),
    async listByPeriod(payrollPeriodId: string): Promise<PayrollRecord[]> {
      const db = await getDb();
      return db.payrollRecords.where('payrollPeriodId').equals(payrollPeriodId).toArray();
    },
    async listByEmployee(employeeId: string): Promise<PayrollRecord[]> {
      const db = await getDb();
      return db.payrollRecords.where('employeeId').equals(employeeId).toArray();
    },
  },

  payrollRules: createDexieRepository<PayrollRule>((db) => db.payrollRules),
  regulatorySources: createDexieRepository<RegulatorySource>((db) => db.regulatorySources),

  salaryHistory: {
    ...createDexieRepository<SalaryHistory>((db) => db.salaryHistory),
    async listByEmployee(employeeId: string): Promise<SalaryHistory[]> {
      const db = await getDb();
      return db.salaryHistory.where('employeeId').equals(employeeId).toArray();
    },
  },

  kpiTemplates: createDexieRepository<KPITemplate>((db) => db.kpiTemplates),
  kpiPeriods: createDexieRepository<KPIPeriod>((db) => db.kpiPeriods),

  kpiResults: {
    ...createDexieRepository<KPIResult>((db) => db.kpiResults),
    async listByPeriod(periodId: string): Promise<KPIResult[]> {
      const db = await getDb();
      return db.kpiResults.where('periodId').equals(periodId).toArray();
    },
    async listByEmployee(employeeId: string): Promise<KPIResult[]> {
      const db = await getDb();
      return db.kpiResults.where('employeeId').equals(employeeId).toArray();
    },
  },

  settings: createDexieRepository<Settings>((db) => db.settings),
  deletedEntityIds: createDexieRepository<DeletedEntityId>((db) => db.deletedEntityIds),

  async clearAllTables(): Promise<void> {
    const db = await getDb();
    await db.clearAllTables();
  },
};

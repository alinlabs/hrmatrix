/**
 * Offline SQL Seed Generator for Cloudflare D1 — Demo Account Tenant (HRIS + General Affairs).
 *
 * Reads directly from `src/data/seeds/hris/` and `src/data/seeds/ga-data.ts`, producing
 * idempotent (`ON CONFLICT ... DO UPDATE SET`) SQL files split into D1-safe byte chunks.
 * Uses a non-login placeholder hash for the demo user (zero real secrets or credentials).
 *
 * Usage:
 *   npx --yes tsx db/seeds/generate-demo-seed.ts [--out=db/seeds/generated/demo] [--date=2026-12-06] [--max-bytes=380000]
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_MAX_BATCH_BYTES,
  buildUpsert,
  splitStatementsByBytes,
  sqlBool,
  sqlInt,
  sqlJson,
  sqlNullableString,
  sqlNumber,
  sqlString,
  writeSqlBatchFiles,
  type SqlBatchFile,
} from './sql-utils';

import { DEFAULT_PAYROLL_RULES } from '../../src/data/master';
import {
  createSampleCompany,
  createSampleAttendanceConfig,
  createSamplePengaturanKPI,
  createSampleAttendance,
  createSampleLeaves,
  createSampleExtraShifts,
  createSampleShiftSwaps,
  createSampleShiftSchedules,
  createSampleKPIPeriods,
  createSampleKPIResults,
  createSamplePayrollPeriods,
  createSamplePayrollRecords,
  createSampleKebijakanCuti,
  createSampleSaldoCutiMap,
  sampleDepartments,
  samplePositions,
  sampleEmployees,
  sampleKPITemplates,
  sampleJobDesks,
} from '../../src/data/seeds/hris/pengelola-data';

import {
  INITIAL_ASSETS,
  INITIAL_SUPPLIES,
  INITIAL_PURCHASE_REQUESTS,
  INITIAL_MAINTENANCE_SCHEDULES,
  INITIAL_ROOM_BOOKINGS,
  INITIAL_MAINTENANCE_TICKETS,
  INITIAL_VENDORS,
  INITIAL_PERMITS,
  INITIAL_GUESTS,
  INITIAL_MAILS,
} from '../../src/data/seeds/ga-data';

export const DEFAULT_DEMO_BASE_DATE = '2026-12-06T00:00:00.000Z';
export const DEMO_USER_ID = 'demo-user-owner-001';
export const DEMO_MEMBER_ID = 'demo-member-owner-001';

export interface DemoSeedCounts {
  users: number;
  companies: number;
  company_members: number;
  departments: number;
  positions: number;
  employees: number;
  company_settings: number;
  payroll_rules: number;
  leave_policies: number;
  employee_leave_quotas: number;
  kpi_templates: number;
  custom_job_desks: number;
  shift_schedules: number;
  shift_swaps: number;
  extra_shifts: number;
  leaves: number;
  kpi_periods: number;
  kpi_results: number;
  payroll_periods: number;
  payroll_records: number;
  attendance: number;
  ga_assets: number;
  ga_supplies: number;
  ga_purchase_requests: number;
  ga_maintenance_schedules: number;
  ga_service_records: number;
  ga_room_bookings: number;
  ga_maintenance_tickets: number;
  ga_ticket_records: number;
  ga_vendors: number;
  ga_permits: number;
  ga_permit_records: number;
  ga_guests: number;
  ga_mails: number;
}

export interface DemoSeedBuildResult {
  companyId: string;
  baseDateIso: string;
  batches: SqlBatchFile[];
  expectedCounts: DemoSeedCounts;
}

const MONTH_NAME_TO_NUMBER: Record<string, number> = {
  januari: 1,
  january: 1,
  februari: 2,
  february: 2,
  maret: 3,
  march: 3,
  april: 4,
  mei: 5,
  may: 5,
  juni: 6,
  june: 6,
  juli: 7,
  july: 7,
  agustus: 8,
  august: 8,
  september: 9,
  oktober: 10,
  october: 10,
  november: 11,
  desember: 12,
  december: 12,
};

function parseMonthNumber(value: unknown, fallbackIdOrDate?: unknown): number {
  const num = Number(value);
  if (Number.isInteger(num) && num >= 1 && num <= 12) return num;
  if (typeof value === 'string') {
    const mapped = MONTH_NAME_TO_NUMBER[value.trim().toLowerCase()];
    if (mapped) return mapped;
  }
  if (typeof fallbackIdOrDate === 'string') {
    const m = fallbackIdOrDate.match(/(?:^|\D)(\d{4})-(\d{2})(?:\D|$)/);
    if (m) {
      const parsed = Number(m[2]);
      if (parsed >= 1 && parsed <= 12) return parsed;
    }
  }
  return 1;
}

function dedupeByKey<T>(items: readonly T[], keyFn: (item: T) => string): T[] {
  const map = new Map<string, T>();
  for (const item of items) {
    map.set(keyFn(item), item);
  }
  return Array.from(map.values());
}

export function buildDemoSeedBatches(
  options: { baseDate?: Date; maxBytes?: number } = {}
): DemoSeedBuildResult {
  const baseDate = options.baseDate ?? new Date(DEFAULT_DEMO_BASE_DATE);
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_BATCH_BYTES;

  const sampleCompany = createSampleCompany();
  const companyId = sampleCompany.id || 'demo-company-001';
  const attendanceConfig = createSampleAttendanceConfig();
  const kpiConfig = createSamplePengaturanKPI();
  const rawAttendance = createSampleAttendance(baseDate);
  const sampleLeaves = createSampleLeaves(rawAttendance, baseDate);
  const sampleExtraShifts = createSampleExtraShifts(baseDate);
  const sampleShiftSwaps = createSampleShiftSwaps(baseDate);
  const rawShiftSchedules = createSampleShiftSchedules(sampleExtraShifts, sampleShiftSwaps, baseDate);
  const sampleKPIPeriods = createSampleKPIPeriods(baseDate, rawAttendance);
  const sampleKPIResults = createSampleKPIResults(baseDate, rawAttendance);
  const samplePayrollPeriods = createSamplePayrollPeriods(baseDate);
  const rawPayrollRecords = createSamplePayrollRecords(rawAttendance, baseDate);
  const sampleLeavePolicies = createSampleKebijakanCuti();
  const sampleSaldoCutiMap = createSampleSaldoCutiMap(baseDate);

  // Deduplicate composite unique keys safely for strict SQLite UNIQUE constraints
  const sampleAttendance = dedupeByKey(rawAttendance, (a) => `${a.employeeId}::${a.date}`);
  const sampleShiftSchedules = dedupeByKey(rawShiftSchedules, (s) => `${s.employeeId}::${s.date}`);
  const samplePayrollRecords = dedupeByKey(
    rawPayrollRecords,
    (r) => `${r.payrollPeriodId}::${r.employeeId}`
  );

  const validEmployeeIds = new Set(sampleEmployees.map((e) => e.id));
  const validDeptIds = new Set(sampleDepartments.map((d) => d.id));
  const validPosIds = new Set(samplePositions.map((p) => p.id));
  const validAssetIds = new Set(INITIAL_ASSETS.map((a) => a.id));

  const batches: SqlBatchFile[] = [];

  // ---------------------------------------------------------------------------
  // 01. Demo User, Company, Org Structure, Employees, Settings & Policies
  // ---------------------------------------------------------------------------
  const coreStmts: string[] = [];

  coreStmts.push(
    buildUpsert(
      'users',
      ['id', 'email', 'password_hash', 'full_name', 'phone', 'is_active'],
      [
        sqlString(DEMO_USER_ID),
        sqlString(sampleCompany.userEmail || 'demo@hrmatrix.id'),
        sqlString('__DEMO_LOGIN_DISABLED_REPLACE_IN_PHASE_5__'),
        sqlString(sampleCompany.userName || 'Admin Demo HRMatrix'),
        sqlNullableString(sampleCompany.userPhone),
        '1',
      ]
    )
  );

  coreStmts.push(
    buildUpsert(
      'companies',
      [
        'id',
        'name',
        'business_entity',
        'industry',
        'email',
        'phone',
        'address',
        'profile_json',
      ],
      [
        sqlString(companyId),
        sqlString(sampleCompany.name),
        sqlNullableString(sampleCompany.legalEntity),
        sqlNullableString(sampleCompany.industry),
        sqlNullableString(sampleCompany.email),
        sqlNullableString(sampleCompany.phone),
        sqlNullableString(sampleCompany.address),
        sqlJson(sampleCompany),
      ]
    )
  );

  coreStmts.push(
    buildUpsert(
      'company_members',
      ['id', 'company_id', 'user_id', 'role', 'status'],
      [
        sqlString(DEMO_MEMBER_ID),
        sqlString(companyId),
        sqlString(DEMO_USER_ID),
        sqlString('owner'),
        sqlString('active'),
      ]
    )
  );

  for (const dept of sampleDepartments) {
    coreStmts.push(
      buildUpsert(
        'departments',
        ['id', 'company_id', 'name', 'code', 'description'],
        [
          sqlString(dept.id),
          sqlString(companyId),
          sqlString(dept.name),
          sqlNullableString((dept as unknown as Record<string, unknown>).code),
          sqlNullableString(dept.description),
        ]
      )
    );
  }

  for (const pos of samplePositions) {
    coreStmts.push(
      buildUpsert(
        'positions',
        ['id', 'company_id', 'department_id', 'name', 'level'],
        [
          sqlString(pos.id),
          sqlString(companyId),
          pos.departmentId && validDeptIds.has(pos.departmentId) ? sqlString(pos.departmentId) : 'NULL',
          sqlString(pos.name),
          sqlNullableString((pos as unknown as Record<string, unknown>).level),
        ]
      )
    );
  }

  for (const emp of sampleEmployees) {
    const rec = emp as unknown as Record<string, unknown>;
    coreStmts.push(
      buildUpsert(
        'employees',
        [
          'id',
          'company_id',
          'employee_code',
          'full_name',
          'email',
          'phone',
          'department_id',
          'position_id',
          'employment_type',
          'status',
          'join_date',
          'birth_date',
          'gender',
          'ptkp_status',
          'npwp',
          'base_salary',
          'bank_name',
          'bank_account_number',
          'bank_account_holder',
          'address_json',
          'tax_profile_json',
          'bpjs_kesehatan_json',
          'bpjs_ketenagakerjaan_json',
          'allowances_json',
          'documents_json',
          'emergency_contact_json',
          'extra_json',
        ],
        [
          sqlString(emp.id),
          sqlString(companyId),
          sqlString(emp.employeeId || emp.id),
          sqlString(emp.fullName),
          sqlNullableString(emp.email),
          sqlNullableString(emp.phone),
          emp.departmentId && validDeptIds.has(emp.departmentId) ? sqlString(emp.departmentId) : 'NULL',
          emp.positionId && validPosIds.has(emp.positionId) ? sqlString(emp.positionId) : 'NULL',
          sqlNullableString(emp.contractType || emp.employeeType),
          sqlString(emp.status || 'Active'),
          sqlNullableString(emp.joinDate),
          sqlNullableString(emp.birthDate),
          sqlNullableString(emp.gender),
          sqlNullableString(emp.taxStatus),
          sqlNullableString(emp.npwp),
          sqlNumber(emp.basicSalary, 0),
          sqlNullableString(emp.bankName),
          sqlNullableString(emp.bankAccount),
          sqlNullableString(emp.bankAccountHolder),
          sqlJson({
            address: emp.address,
            rt: rec.rt,
            rw: rec.rw,
            village: rec.village,
            district: rec.district,
            city: rec.city,
            province: rec.province,
            postalCode: rec.postalCode,
          }),
          sqlJson(rec.taxProfile ?? null),
          sqlJson(rec.bpjsKesehatanProfile ?? null),
          sqlJson(rec.bpjsKetenagakerjaanProfile ?? null),
          sqlJson(emp.allowances ?? []),
          sqlJson(rec.documents ?? []),
          sqlJson(
            rec.emergencyContact ?? {
              name: rec.emergencyContactName,
              relation: rec.emergencyContactRelation,
              phone: rec.emergencyContactPhone,
            }
          ),
          sqlJson({
            nik: rec.nik,
            nickname: rec.nickname,
            birthPlace: rec.birthPlace,
            maritalStatus: rec.maritalStatus,
            dependents: rec.dependents,
            level: rec.level,
            category: rec.category,
            jobGrade: rec.jobGrade,
            workLocation: rec.workLocation,
            shift: rec.shift,
            fixedAllowance: rec.fixedAllowance,
            paymentMethod: rec.paymentMethod,
            bankBranch: rec.bankBranch,
            bpjsKesehatan: rec.bpjsKesehatan,
            bpjsKetenagakerjaan: rec.bpjsKetenagakerjaan,
            isTaxActive: rec.isTaxActive,
          }),
        ]
      )
    );
  }

  const settingEntries: Array<[string, unknown]> = [
    ['attendanceConfig', attendanceConfig],
    ['kpiConfig', kpiConfig],
  ];
  for (const [key, val] of settingEntries) {
    coreStmts.push(
      buildUpsert(
        'company_settings',
        ['id', 'company_id', 'setting_key', 'value_json'],
        [sqlString(`${companyId}:setting:${key}`), sqlString(companyId), sqlString(key), sqlJson(val)]
      )
    );
  }

  for (const rule of DEFAULT_PAYROLL_RULES) {
    const r = rule as unknown as Record<string, unknown>;
    coreStmts.push(
      buildUpsert(
        'payroll_rules',
        ['id', 'company_id', 'name', 'category', 'origin', 'status', 'calculation_model', 'payload_json'],
        [
          sqlString(`${companyId}:rule:${String(r.id)}`),
          sqlString(companyId),
          sqlString(r.name ?? r.nama ?? r.id),
          sqlString(r.category ?? r.kategori ?? 'general'),
          sqlString(r.origin ?? 'master'),
          sqlString(r.status ?? 'active'),
          sqlNullableString(r.calculationModel ?? r.modelPerhitungan),
          sqlJson(rule),
        ]
      )
    );
  }

  for (const pol of sampleLeavePolicies) {
    const p = pol as unknown as Record<string, unknown>;
    coreStmts.push(
      buildUpsert(
        'leave_policies',
        ['id', 'company_id', 'code', 'name', 'category', 'default_quota', 'is_paid', 'is_active', 'payload_json'],
        [
          sqlString(`${companyId}:lp:${String(p.id)}`),
          sqlString(companyId),
          sqlNullableString(p.code),
          sqlString(p.name),
          sqlNullableString(p.periodType),
          sqlInt(p.defaultQuota, 0),
          sqlBool(p.isPaid, true),
          '1',
          sqlJson(pol),
        ]
      )
    );
  }

  let leaveQuotaCount = 0;
  const quotaYear = baseDate.getUTCFullYear();
  for (const [empId, quotaVal] of Object.entries(sampleSaldoCutiMap as Record<string, unknown>)) {
    if (!validEmployeeIds.has(empId)) continue;
    const q = (quotaVal ?? {}) as Record<string, unknown>;
    coreStmts.push(
      buildUpsert(
        'employee_leave_quotas',
        ['id', 'company_id', 'employee_id', 'policy_id', 'year', 'total_days', 'used_days', 'carry_over_days'],
        [
          sqlString(`${companyId}:lq:${empId}:${quotaYear}`),
          sqlString(companyId),
          sqlString(empId),
          'NULL',
          sqlInt(q.year ?? quotaYear, quotaYear),
          sqlNumber(q.total ?? q.totalDays ?? q.annualQuota ?? 12, 12),
          sqlNumber(q.used ?? q.usedDays ?? 0, 0),
          sqlNumber(q.carryOver ?? q.carryOverDays ?? 0, 0),
        ]
      )
    );
    leaveQuotaCount++;
  }

  for (const tpl of sampleKPITemplates) {
    coreStmts.push(
      buildUpsert(
        'kpi_templates',
        [
          'id',
          'company_id',
          'name',
          'category',
          'is_general',
          'minimum_score',
          'weight',
          'measurement_base',
          'description',
        ],
        [
          sqlString(tpl.id),
          sqlString(companyId),
          sqlString(tpl.name),
          sqlNullableString(tpl.category),
          sqlBool(tpl.isGeneral, true),
          sqlNumber(tpl.minimumScore, 0),
          sqlNumber(tpl.weight, 0),
          sqlNullableString(tpl.measurementBase),
          sqlNullableString(tpl.description),
        ]
      )
    );
  }

  for (const jd of sampleJobDesks) {
    coreStmts.push(
      buildUpsert(
        'custom_job_desks',
        ['id', 'company_id', 'name', 'category', 'department', 'level', 'payload_json'],
        [
          sqlString(jd.id),
          sqlString(companyId),
          sqlString(jd.nama),
          sqlNullableString(jd.kategori),
          sqlNullableString(jd.departemen),
          sqlNullableString(jd.level),
          sqlJson(jd),
        ]
      )
    );
  }

  batches.push(
    ...splitStatementsByBytes(
      '01_demo_company_core',
      coreStmts,
      [
        'HRMatrix Indonesia — Cloudflare D1 Demo Seed: User, Company, Org, Employees & Policies',
        `Company ID: ${companyId} | Base Date: ${baseDate.toISOString()}`,
      ],
      maxBytes
    )
  );

  // ---------------------------------------------------------------------------
  // 02. Demo Operational Data (Shifts, Leaves, KPI, Payroll)
  // ---------------------------------------------------------------------------
  const opsStmts: string[] = [];

  const filteredSchedules = sampleShiftSchedules.filter((s) => validEmployeeIds.has(s.employeeId));
  for (const s of filteredSchedules) {
    const rec = s as unknown as Record<string, unknown>;
    opsStmts.push(
      buildUpsert(
        'shift_schedules',
        ['id', 'company_id', 'employee_id', 'date', 'shift_id', 'shift_name', 'is_off', 'notes', 'payload_json'],
        [
          sqlString(s.id),
          sqlString(companyId),
          sqlString(s.employeeId),
          sqlString(s.date),
          sqlNullableString(s.shiftId),
          sqlNullableString(s.shiftName),
          sqlBool(rec.isOff ?? false, false),
          sqlNullableString(s.notes),
          sqlJson(s),
        ]
      )
    );
  }

  const filteredSwaps = sampleShiftSwaps.filter((s) => validEmployeeIds.has(s.requesterEmployeeId));
  for (const sw of filteredSwaps) {
    opsStmts.push(
      buildUpsert(
        'shift_swaps',
        [
          'id',
          'company_id',
          'swap_type',
          'requester_employee_id',
          'target_employee_id',
          'status',
          'requester_date',
          'target_date',
          'reason',
          'payload_json',
        ],
        [
          sqlString(sw.id),
          sqlString(companyId),
          sqlString(sw.swapType),
          sqlString(sw.requesterEmployeeId),
          sqlNullableString(sw.targetEmployeeId),
          sqlString(sw.status || 'Pending'),
          sqlNullableString(sw.requesterDate),
          sqlNullableString(sw.targetDate),
          sqlNullableString(sw.reason),
          sqlJson(sw),
        ]
      )
    );
  }

  const filteredExtra = sampleExtraShifts.filter((e) => validEmployeeIds.has(e.employeeId));
  for (const ex of filteredExtra) {
    opsStmts.push(
      buildUpsert(
        'extra_shifts',
        ['id', 'company_id', 'employee_id', 'work_date', 'status', 'shift_id', 'overtime_hours', 'payload_json'],
        [
          sqlString(ex.id),
          sqlString(companyId),
          sqlString(ex.employeeId),
          sqlString(ex.workDate),
          sqlString(ex.status || 'Approved'),
          sqlNullableString(ex.shiftId),
          sqlNumber(ex.durationHours, 0),
          sqlJson(ex),
        ]
      )
    );
  }

  const filteredLeaves = sampleLeaves.filter((l) => validEmployeeIds.has(l.employeeId));
  for (const lv of filteredLeaves) {
    opsStmts.push(
      buildUpsert(
        'leaves',
        [
          'id',
          'company_id',
          'employee_id',
          'leave_type',
          'start_date',
          'end_date',
          'total_days',
          'status',
          'reason',
          'approved_by',
          'approved_at',
          'payload_json',
        ],
        [
          sqlString(lv.id),
          sqlString(companyId),
          sqlString(lv.employeeId),
          sqlString(lv.leaveType),
          sqlString(lv.startDate),
          sqlString(lv.endDate),
          sqlNumber(lv.duration, 1),
          sqlString(lv.status || 'Pending'),
          sqlNullableString(lv.reason),
          sqlNullableString(lv.approvedBy),
          sqlNullableString(lv.approvedAt),
          sqlJson(lv),
        ]
      )
    );
  }

  const validKpiPeriodIds = new Set(sampleKPIPeriods.map((p) => p.id));
  for (const kp of sampleKPIPeriods) {
    opsStmts.push(
      buildUpsert(
        'kpi_periods',
        ['id', 'company_id', 'name', 'month', 'year', 'status', 'payload_json'],
        [
          sqlString(kp.id),
          sqlString(companyId),
          sqlString(kp.name),
          sqlInt(parseMonthNumber(kp.month, kp.id), 1),
          sqlInt(kp.year, quotaYear),
          sqlString(kp.status || 'Open'),
          sqlJson(kp),
        ]
      )
    );
  }

  const filteredKpiResults = sampleKPIResults.filter(
    (r) => validEmployeeIds.has(r.employeeId) && validKpiPeriodIds.has(r.periodId)
  );
  for (const kr of filteredKpiResults) {
    opsStmts.push(
      buildUpsert(
        'kpi_results',
        ['id', 'company_id', 'period_id', 'employee_id', 'final_score', 'grade', 'items_json', 'notes'],
        [
          sqlString(kr.id),
          sqlString(companyId),
          sqlString(kr.periodId),
          sqlString(kr.employeeId),
          sqlNumber(kr.score, 0),
          sqlNullableString(kr.grade),
          sqlJson(kr.items ?? null),
          sqlNullableString(kr.notes),
        ]
      )
    );
  }

  const validPayPeriodIds = new Set(samplePayrollPeriods.map((p) => p.id));
  for (const pp of samplePayrollPeriods) {
    const rec = pp as unknown as Record<string, unknown>;
    const periodRows = samplePayrollRecords.filter((r) => r.payrollPeriodId === pp.id);
    const totalGross = periodRows.reduce((s, r) => s + Number(r.grossSalary || 0), 0);
    const totalDed = periodRows.reduce((s, r) => s + Number(r.totalDeduction || 0), 0);
    const totalNet = periodRows.reduce((s, r) => s + Number(r.netSalary || 0), 0);
    opsStmts.push(
      buildUpsert(
        'payroll_periods',
        [
          'id',
          'company_id',
          'name',
          'month',
          'year',
          'start_date',
          'end_date',
          'status',
          'total_gross',
          'total_deductions',
          'total_net',
          'employee_count',
          'payload_json',
        ],
        [
          sqlString(pp.id),
          sqlString(companyId),
          sqlString(pp.name),
          sqlInt(parseMonthNumber(pp.month, pp.id), 1),
          sqlInt(pp.year, quotaYear),
          sqlNullableString(rec.startDate),
          sqlNullableString(rec.endDate),
          sqlString(pp.status || 'Draft'),
          sqlNumber(totalGross, 0),
          sqlNumber(totalDed, 0),
          sqlNumber(totalNet, 0),
          sqlInt(periodRows.length, 0),
          sqlJson(pp),
        ]
      )
    );
  }

  const filteredPayRecords = samplePayrollRecords.filter(
    (r) => validEmployeeIds.has(r.employeeId) && validPayPeriodIds.has(r.payrollPeriodId)
  );
  for (const pr of filteredPayRecords) {
    const totalAllowances =
      Number(pr.fixedAllowance || 0) +
      Number(pr.variableAllowance || 0) +
      Number(pr.bonus || 0) +
      Number(pr.commission || 0) +
      Number(pr.otherIncome || 0);
    const otherDeductions =
      Number(pr.absenceDeduction || 0) +
      Number(pr.loan || 0) +
      Number(pr.advance || 0) +
      Number(pr.otherDeduction || 0);

    opsStmts.push(
      buildUpsert(
        'payroll_records',
        [
          'id',
          'company_id',
          'payroll_period_id',
          'employee_id',
          'status',
          'base_salary',
          'total_allowances',
          'overtime_pay',
          'gross_salary',
          'bpjs_employee',
          'bpjs_employer',
          'pph21_amount',
          'late_deduction',
          'other_deductions',
          'total_deductions',
          'net_salary',
          'breakdown_json',
        ],
        [
          sqlString(pr.id),
          sqlString(companyId),
          sqlString(pr.payrollPeriodId),
          sqlString(pr.employeeId),
          sqlString(pr.status || 'Draft'),
          sqlNumber(pr.basicSalary, 0),
          sqlNumber(totalAllowances, 0),
          sqlNumber(pr.overtime, 0),
          sqlNumber(pr.grossSalary, 0),
          sqlNumber(pr.bpjs, 0),
          '0',
          sqlNumber(pr.tax, 0),
          sqlNumber(pr.lateDeduction, 0),
          sqlNumber(otherDeductions, 0),
          sqlNumber(pr.totalDeduction, 0),
          sqlNumber(pr.netSalary, 0),
          sqlJson({
            allowancesBreakdown: pr.allowancesBreakdown ?? [],
            deductionsBreakdown: pr.deductionsBreakdown ?? [],
            attendanceDays: pr.attendanceDays,
            absentDays: pr.absentDays,
            leaveDays: pr.leaveDays,
            sickDays: pr.sickDays,
            overtimeHours: pr.overtimeHours,
            jobGrade: pr.jobGrade,
          }),
        ]
      )
    );
  }

  batches.push(
    ...splitStatementsByBytes(
      '02_demo_operations',
      opsStmts,
      [
        'HRMatrix Indonesia — Cloudflare D1 Demo Seed: Shifts, Leaves, KPI & Payroll',
        `Statements: ${opsStmts.length}`,
      ],
      maxBytes
    )
  );

  // ---------------------------------------------------------------------------
  // 03. Demo Attendance Logs (~7,400+ rows -> auto-split into D1-safe parts)
  // ---------------------------------------------------------------------------
  const filteredAttendance = sampleAttendance.filter((a) => validEmployeeIds.has(a.employeeId));
  const attStmts = filteredAttendance.map((a) => {
    const rec = a as unknown as Record<string, unknown>;
    return buildUpsert(
      'attendance',
      [
        'id',
        'company_id',
        'employee_id',
        'date',
        'status',
        'check_in',
        'check_out',
        'shift_id',
        'late_minutes',
        'early_leave_minutes',
        'overtime_minutes',
        'work_duration_minutes',
        'source',
        'notes',
      ],
      [
        sqlString(a.id),
        sqlString(companyId),
        sqlString(a.employeeId),
        sqlString(a.date),
        sqlString(a.status),
        sqlNullableString(a.checkIn ?? rec.clockIn),
        sqlNullableString(a.checkOut ?? rec.clockOut),
        sqlNullableString(a.shiftId),
        sqlInt(a.lateMinutes, 0),
        sqlInt(a.earlyLeaveMinutes, 0),
        sqlInt(a.overtimeMinutes, 0),
        sqlInt(rec.workDurationMinutes, 0),
        sqlString('demo_seed'),
        sqlNullableString(a.notes),
      ]
    );
  });

  batches.push(
    ...splitStatementsByBytes(
      '03_demo_attendance',
      attStmts,
      [
        'HRMatrix Indonesia — Cloudflare D1 Demo Seed: Attendance Logs',
        `Total rows across parts: ${attStmts.length}`,
      ],
      maxBytes
    )
  );

  // ---------------------------------------------------------------------------
  // 04. General Affairs (GA) + Normalized Child History Tables
  // ---------------------------------------------------------------------------
  const gaStmts: string[] = [];

  for (const a of INITIAL_ASSETS) {
    gaStmts.push(
      buildUpsert(
        'ga_assets',
        [
          'id',
          'company_id',
          'asset_code',
          'name',
          'category',
          'brand_model',
          'serial_number',
          'purchase_date',
          'purchase_cost',
          'current_value',
          'condition',
          'status',
          'location',
          'assigned_employee_name',
          'assigned_department',
          'notes',
        ],
        [
          sqlString(a.id),
          sqlString(companyId),
          sqlString(a.assetCode),
          sqlString(a.name),
          sqlString(a.category),
          sqlNullableString(a.brandModel),
          sqlNullableString(a.serialNumber),
          sqlNullableString(a.purchaseDate),
          sqlInt(a.purchaseCost, 0),
          sqlInt(a.currentValue, 0),
          sqlString(a.condition || 'BAIK'),
          sqlString(a.status || 'TERSEDIA'),
          sqlNullableString(a.location),
          sqlNullableString(a.assignedToEmployeeName),
          sqlNullableString(a.assignedDepartment),
          sqlNullableString(a.notes),
        ]
      )
    );
  }

  for (const s of INITIAL_SUPPLIES) {
    gaStmts.push(
      buildUpsert(
        'ga_supplies',
        [
          'id',
          'company_id',
          'code',
          'name',
          'category',
          'unit',
          'current_stock',
          'min_stock_level',
          'unit_price',
          'location',
          'last_restock_date',
        ],
        [
          sqlString(s.id),
          sqlString(companyId),
          sqlString(s.code),
          sqlString(s.name),
          sqlString(s.category),
          sqlString(s.unit),
          sqlInt(s.currentStock, 0),
          sqlInt(s.minStockLevel, 0),
          sqlInt(s.unitPrice, 0),
          sqlNullableString(s.location),
          sqlNullableString(s.lastRestockedDate),
        ]
      )
    );
  }

  for (const pr of INITIAL_PURCHASE_REQUESTS) {
    gaStmts.push(
      buildUpsert(
        'ga_purchase_requests',
        [
          'id',
          'company_id',
          'pr_number',
          'title',
          'requester_name',
          'department',
          'request_date',
          'status',
          'estimated_total',
          'approved_by',
          'approved_date',
          'items_json',
          'notes',
        ],
        [
          sqlString(pr.id),
          sqlString(companyId),
          sqlString(pr.prNumber),
          sqlString(pr.title),
          sqlString(pr.requesterName),
          sqlNullableString(pr.department),
          sqlString(pr.requestDate),
          sqlString(pr.status || 'MENUNGGU_APPROVAL'),
          sqlInt(pr.estimatedCost, 0),
          sqlNullableString(pr.approvedBy),
          sqlNullableString(pr.approvedDate),
          sqlJson(pr.items ?? []),
          sqlNullableString(pr.justification),
        ]
      )
    );
  }

  let serviceRecordCount = 0;
  for (const ms of INITIAL_MAINTENANCE_SCHEDULES) {
    gaStmts.push(
      buildUpsert(
        'ga_maintenance_schedules',
        [
          'id',
          'company_id',
          'title',
          'facility_type',
          'location',
          'asset_code_or_unit',
          'scheduled_date',
          'next_due_date',
          'last_done_date',
          'frequency',
          'technician_vendor',
          'pic_name',
          'estimated_cost',
          'status',
          'notes',
        ],
        [
          sqlString(ms.id),
          sqlString(companyId),
          sqlString(ms.title),
          sqlString(ms.facilityType),
          sqlNullableString(ms.location),
          sqlNullableString(ms.assetCodeOrUnit),
          sqlString(ms.scheduledDate),
          sqlNullableString(ms.nextDueDate),
          sqlNullableString(ms.lastDoneDate),
          sqlString(ms.frequency),
          sqlNullableString(ms.technicianVendor),
          sqlNullableString(ms.picName),
          sqlInt(ms.estimatedCost, 0),
          sqlString(ms.status || 'TERJADWAL'),
          sqlNullableString(ms.notes),
        ]
      )
    );

    for (const r of ms.records ?? []) {
      gaStmts.push(
        buildUpsert(
          'ga_service_records',
          [
            'id',
            'company_id',
            'schedule_id',
            'service_date',
            'action_type',
            'title',
            'technician_vendor',
            'actual_cost',
            'next_scheduled_date',
            'parts_replaced',
            'findings',
            'pic_name',
            'status_after',
          ],
          [
            sqlString(r.id),
            sqlString(companyId),
            sqlString(ms.id),
            sqlString(r.serviceDate),
            sqlString(r.actionType),
            sqlString(r.title),
            sqlNullableString(r.technicianVendor),
            sqlInt(r.actualCost),
            sqlNullableString(r.nextScheduledDate),
            sqlNullableString(r.partsReplaced),
            sqlNullableString(r.findings),
            sqlNullableString(r.picName),
            sqlNullableString(r.statusAfter),
          ]
        )
      );
      serviceRecordCount++;
    }
  }

  for (const rb of INITIAL_ROOM_BOOKINGS) {
    gaStmts.push(
      buildUpsert(
        'ga_room_bookings',
        [
          'id',
          'company_id',
          'room_name',
          'purpose',
          'booked_by',
          'department',
          'booking_date',
          'start_time',
          'end_time',
          'participants_count',
          'notes',
        ],
        [
          sqlString(rb.id),
          sqlString(companyId),
          sqlString(rb.roomName),
          sqlString(rb.purpose),
          sqlString(rb.bookedByEmployeeName),
          sqlNullableString(rb.department),
          sqlString(rb.date),
          sqlString(rb.startTime),
          sqlString(rb.endTime),
          sqlInt(rb.attendeesCount),
          sqlNullableString((rb as unknown as Record<string, unknown>).notes),
        ]
      )
    );
  }

  let ticketRecordCount = 0;
  for (const tk of INITIAL_MAINTENANCE_TICKETS) {
    gaStmts.push(
      buildUpsert(
        'ga_maintenance_tickets',
        [
          'id',
          'company_id',
          'ticket_number',
          'title',
          'reporter_name',
          'department',
          'location',
          'priority',
          'status',
          'assigned_staff',
          'cost',
          'description',
          'resolution_notes',
          'resolved_at',
        ],
        [
          sqlString(tk.id),
          sqlString(companyId),
          sqlString(tk.ticketNumber),
          sqlString(tk.title),
          sqlString(tk.reporterName),
          sqlNullableString(tk.department),
          sqlNullableString(tk.location),
          sqlString(tk.priority || 'MEDIUM'),
          sqlString(tk.status || 'OPEN'),
          sqlNullableString(tk.assignedStaff),
          sqlInt(tk.cost),
          sqlNullableString(tk.description),
          sqlNullableString(tk.resolutionNotes),
          sqlNullableString(tk.resolvedAt),
        ]
      )
    );

    for (const r of tk.records ?? []) {
      gaStmts.push(
        buildUpsert(
          'ga_ticket_records',
          [
            'id',
            'company_id',
            'ticket_id',
            'recorded_at',
            'action_type',
            'title',
            'actor_name',
            'cost',
            'notes',
            'status_after',
          ],
          [
            sqlString(r.id),
            sqlString(companyId),
            sqlString(tk.id),
            sqlString(r.recordedAt),
            sqlString(r.actionType),
            sqlString(r.title),
            sqlNullableString(r.actorName),
            sqlInt(r.cost),
            sqlNullableString(r.notes),
            sqlNullableString(r.statusAfter),
          ]
        )
      );
      ticketRecordCount++;
    }
  }

  for (const v of INITIAL_VENDORS) {
    gaStmts.push(
      buildUpsert(
        'ga_vendors',
        [
          'id',
          'company_id',
          'company_name',
          'category',
          'contact_person',
          'phone',
          'email',
          'address',
          'payment_terms',
          'contract_start_date',
          'contract_end_date',
          'contract_status',
          'rating',
          'notes',
        ],
        [
          sqlString(v.id),
          sqlString(companyId),
          sqlString(v.companyName),
          sqlString(v.category),
          sqlNullableString(v.contactPerson),
          sqlNullableString(v.phone),
          sqlNullableString(v.email),
          sqlNullableString(v.address),
          sqlNullableString(v.paymentTerms),
          sqlNullableString(v.contractStartDate),
          sqlNullableString(v.contractEndDate),
          sqlString(v.contractStatus || 'AKTIF'),
          sqlInt(v.rating, 5),
          sqlNullableString(v.notes),
        ]
      )
    );
  }

  let permitRecordCount = 0;
  for (const pm of INITIAL_PERMITS) {
    gaStmts.push(
      buildUpsert(
        'ga_permits',
        [
          'id',
          'company_id',
          'permit_number',
          'name',
          'category',
          'issuer',
          'issued_date',
          'expiry_date',
          'five_year_plate_expiry',
          'stnk_tax_type',
          'vehicle_asset_id',
          'vehicle_plate',
          'vehicle_name',
          'pic_name',
          'annual_cost',
          'status',
          'document_file_url',
          'notes',
        ],
        [
          sqlString(pm.id),
          sqlString(companyId),
          sqlString(pm.permitNumber),
          sqlString(pm.name),
          sqlString(pm.category),
          sqlNullableString(pm.issuer),
          sqlNullableString(pm.issuedDate),
          sqlString(pm.expiryDate),
          sqlNullableString(pm.fiveYearPlateExpiry),
          sqlNullableString(pm.stnkTaxType),
          pm.vehicleAssetId && validAssetIds.has(pm.vehicleAssetId)
            ? sqlString(pm.vehicleAssetId)
            : 'NULL',
          sqlNullableString(pm.vehiclePlate),
          sqlNullableString(pm.vehicleName),
          sqlNullableString(pm.picName),
          sqlInt(pm.annualCost),
          sqlString(pm.status || 'AKTIF'),
          sqlNullableString(pm.documentFileUrl),
          sqlNullableString(pm.notes),
        ]
      )
    );

    for (const r of pm.records ?? []) {
      gaStmts.push(
        buildUpsert(
          'ga_permit_records',
          [
            'id',
            'company_id',
            'permit_id',
            'recorded_at',
            'action_type',
            'title',
            'previous_expiry_date',
            'new_expiry_date',
            'cost',
            'pic_name',
            'vendor_or_agency',
            'receipt_or_sk_number',
            'notes',
          ],
          [
            sqlString(r.id),
            sqlString(companyId),
            sqlString(pm.id),
            sqlString(r.recordedAt),
            sqlString(r.actionType),
            sqlString(r.title),
            sqlNullableString(r.previousExpiryDate),
            sqlNullableString(r.newExpiryDate),
            sqlInt(r.cost),
            sqlNullableString(r.picName),
            sqlNullableString(r.vendorOrAgency),
            sqlNullableString(r.receiptOrSkNumber),
            sqlNullableString(r.notes),
          ]
        )
      );
      permitRecordCount++;
    }
  }

  for (const g of INITIAL_GUESTS) {
    gaStmts.push(
      buildUpsert(
        'ga_guests',
        [
          'id',
          'company_id',
          'visitor_name',
          'origin_company',
          'phone',
          'purpose',
          'host_employee_name',
          'visitor_pass_number',
          'check_in_time',
          'check_out_time',
          'status',
          'notes',
        ],
        [
          sqlString(g.id),
          sqlString(companyId),
          sqlString(g.visitorName),
          sqlNullableString(g.institution),
          sqlNullableString(g.phone),
          sqlNullableString(g.purpose),
          sqlNullableString(g.destinationPerson),
          sqlNullableString(g.visitorPassNumber),
          sqlString(g.checkInTime),
          sqlNullableString(g.checkOutTime),
          sqlString(g.status || 'CHECKED_IN'),
          sqlNullableString((g as unknown as Record<string, unknown>).notes),
        ]
      )
    );
  }

  for (const m of INITIAL_MAILS) {
    gaStmts.push(
      buildUpsert(
        'ga_mails',
        [
          'id',
          'company_id',
          'mail_type',
          'reference_number',
          'subject',
          'sender',
          'recipient',
          'courier',
          'logged_date',
          'received_status',
          'notes',
        ],
        [
          sqlString(m.id),
          sqlString(companyId),
          sqlString(m.type),
          sqlNullableString(m.referenceNumber),
          sqlString(m.subject),
          sqlNullableString(m.senderOrRecipient),
          sqlNullableString(m.recipientEmployeeName),
          sqlNullableString(m.courierService),
          sqlString(m.date),
          sqlString(m.receivedStatus || 'DITERIMA_RESEPSIONIS'),
          sqlNullableString(m.notes),
        ]
      )
    );
  }

  batches.push(
    ...splitStatementsByBytes(
      '04_demo_ga',
      gaStmts,
      [
        'HRMatrix Indonesia — Cloudflare D1 Demo Seed: General Affairs (10 entities + 3 history tables)',
        `Statements: ${gaStmts.length}`,
      ],
      maxBytes
    )
  );

  return {
    companyId,
    baseDateIso: baseDate.toISOString(),
    batches,
    expectedCounts: {
      users: 1,
      companies: 1,
      company_members: 1,
      departments: sampleDepartments.length,
      positions: samplePositions.length,
      employees: sampleEmployees.length,
      company_settings: settingEntries.length,
      payroll_rules: DEFAULT_PAYROLL_RULES.length,
      leave_policies: sampleLeavePolicies.length,
      employee_leave_quotas: leaveQuotaCount,
      kpi_templates: sampleKPITemplates.length,
      custom_job_desks: sampleJobDesks.length,
      shift_schedules: filteredSchedules.length,
      shift_swaps: filteredSwaps.length,
      extra_shifts: filteredExtra.length,
      leaves: filteredLeaves.length,
      kpi_periods: sampleKPIPeriods.length,
      kpi_results: filteredKpiResults.length,
      payroll_periods: samplePayrollPeriods.length,
      payroll_records: filteredPayRecords.length,
      attendance: filteredAttendance.length,
      ga_assets: INITIAL_ASSETS.length,
      ga_supplies: INITIAL_SUPPLIES.length,
      ga_purchase_requests: INITIAL_PURCHASE_REQUESTS.length,
      ga_maintenance_schedules: INITIAL_MAINTENANCE_SCHEDULES.length,
      ga_service_records: serviceRecordCount,
      ga_room_bookings: INITIAL_ROOM_BOOKINGS.length,
      ga_maintenance_tickets: INITIAL_MAINTENANCE_TICKETS.length,
      ga_ticket_records: ticketRecordCount,
      ga_vendors: INITIAL_VENDORS.length,
      ga_permits: INITIAL_PERMITS.length,
      ga_permit_records: permitRecordCount,
      ga_guests: INITIAL_GUESTS.length,
      ga_mails: INITIAL_MAILS.length,
    },
  };
}

export function generateDemoSeedFiles(
  outDir = path.resolve(process.cwd(), 'db/seeds/generated/demo'),
  options: { baseDate?: Date; maxBytes?: number } = {}
) {
  const result = buildDemoSeedBatches(options);
  const writeSummary = writeSqlBatchFiles(outDir, result.batches, '');
  return { outDir, ...result, ...writeSummary };
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  const outArg = process.argv.find((a) => a.startsWith('--out='));
  const dateArg = process.argv.find((a) => a.startsWith('--date='));
  const maxBytesArg = process.argv.find((a) => a.startsWith('--max-bytes='));

  const outDir = outArg
    ? path.resolve(process.cwd(), outArg.slice('--out='.length))
    : path.resolve(process.cwd(), 'db/seeds/generated/demo');
  const baseDate = dateArg ? new Date(dateArg.slice('--date='.length)) : new Date(DEFAULT_DEMO_BASE_DATE);
  const maxBytes = maxBytesArg ? Number(maxBytesArg.slice('--max-bytes='.length)) : DEFAULT_MAX_BATCH_BYTES;

  const summary = generateDemoSeedFiles(outDir, { baseDate, maxBytes });
  console.log(`Generated ${summary.written.length} demo seed SQL files in ${summary.outDir}`);
  for (const f of summary.written) {
    console.log(`  - ${f.filename} (${(f.bytes / 1024).toFixed(1)} KB, ${f.statementCount} statements)`);
  }
  console.log(
    `Total: ${summary.totalStatements} statements, ${(summary.totalBytes / 1024 / 1024).toFixed(2)} MB`
  );
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseTimeString,
  formatTimeParts,
  stepHour,
  stepMinute,
  resolveInitialPickerTime,
} from './presensi-time-helper';
import {
  computeEmployeeSummary,
  getMonthDaysList,
  isEmployeeRelevantForMonth,
} from './rekap-helper';
import { extractCleanCode, matchEmployeeFromScanCode } from './scan-helper';
import type { Employee, Attendance, Leave, LeaveTypePolicy } from '../../types';

function makeTestEmployee(overrides: Partial<Employee> = {}): Employee {
  return {
    id: 'emp-1',
    employeeId: 'EMP001',
    nik: '320101',
    fullName: 'Budi Santoso',
    nickname: 'Budi',
    birthPlace: 'Jakarta',
    birthDate: '1995-01-01',
    gender: 'Male',
    address: 'Jl. Merdeka No. 1',
    city: 'Jakarta',
    phone: '08123456789',
    email: 'budi@example.com',
    maritalStatus: 'Single',
    dependents: 0,
    emergencyContact: 'Siti',
    departmentId: 'dept-1',
    positionId: 'pos-1',
    level: 'Staff',
    jobGrade: 'G1',
    status: 'Active',
    joinDate: '2025-01-01',
    contractType: 'Permanent',
    workLocation: 'Kantor Pusat',
    shift: 'Normal',
    basicSalary: 5000000,
    fixedAllowance: 0,
    bankName: 'BCA',
    bankAccount: '1234567890',
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
    ...overrides,
  };
}

test('presensi-time-helper parses, formats, and steps hours/minutes cleanly', () => {
  assert.deepEqual(parseTimeString('08:30'), { hour: 8, minute: 30 });
  assert.deepEqual(parseTimeString('', '17:00'), { hour: 17, minute: 0 });
  assert.equal(formatTimeParts(8, 5), '08:05');
  assert.equal(stepHour(23, 1), 0);
  assert.equal(stepHour(0, -1), 23);
  assert.equal(stepMinute(59, 1), 0);
  assert.equal(stepMinute(0, -1), 59);
});

test('resolveInitialPickerTime preserves existing value or falls back to shift/default', () => {
  assert.equal(resolveInitialPickerTime('09:15', 'checkIn', '08:00', '17:00'), '09:15');
  assert.equal(resolveInitialPickerTime('', 'checkIn', '07:30', '16:30'), '07:30');
  assert.equal(resolveInitialPickerTime(undefined, 'checkOut', '07:30', '16:30'), '16:30');
  assert.equal(resolveInitialPickerTime(null, 'checkOut'), '17:00');
});

test('rekap-helper computes monthly attendance summary accurately', () => {
  const emp = makeTestEmployee();

  const days = getMonthDaysList('2026', '11');
  assert.equal(days.length, 30);
  assert.equal(isEmployeeRelevantForMonth(emp, '2026', '11'), true);

  const records: Attendance[] = [
    {
      id: 'att-1',
      employeeId: 'emp-1',
      date: '2026-11-02',
      checkIn: '08:00',
      checkOut: '17:00',
      status: 'Present',
    },
    {
      id: 'att-2',
      employeeId: 'emp-1',
      date: '2026-11-03',
      checkIn: '08:45',
      checkOut: '16:30',
      status: 'Late',
    },
    {
      id: 'att-3',
      employeeId: 'emp-1',
      date: '2026-11-04',
      checkIn: '',
      checkOut: '',
      status: 'Absent',
      notes: 'Tanpa Kabar',
    },
  ];

  const leaves: Leave[] = [
    {
      id: 'lv-1',
      employeeId: 'emp-1',
      leaveType: 'Tahunan',
      startDate: '2026-11-05',
      endDate: '2026-11-06',
      duration: 2,
      status: 'Approved',
      reason: 'Acara keluarga',
    },
  ];

  const policies: LeaveTypePolicy[] = [
    {
      id: 'pol-annual',
      code: 'Tahunan',
      name: 'Cuti Tahunan',
      defaultQuota: 12,
      isPaid: true,
      isActive: true,
    } as LeaveTypePolicy,
  ];

  const summary = computeEmployeeSummary({
    employee: emp,
    deptName: 'Operasional',
    posName: 'Supervisor',
    daysInMonth: days,
    records,
    empLeaves: leaves,
    absenceReasonsList: ['Izin Pribadi'],
    leavePolicies: policies,
    config: {
      id: 'attendanceConfig',
      systemType: 'normal',
      normalWorkDays: 5,
      normalStartTime: '08:00',
      normalEndTime: '17:00',
      normalBreakStartTime: '12:00',
      normalBreakEndTime: '13:00',
      lateToleranceMinutes: 15,
      autoLateDetection: true,
      shifts: [],
    },
  });

  assert.equal(summary.presentCount, 1);
  assert.equal(summary.lateCount, 1);
  assert.equal(summary.absentCount, 1);
  assert.equal(summary.leaveCount, 2);
  assert.equal(summary.totalDaysRecorded, 5);
  assert.equal(summary.earlyOut, 1);
  assert.equal(summary.generalAbsent, 1);
  assert.equal(summary.cutiDetails['pol-annual'], 2);
  assert.equal(summary.totalPresensiCount, 5);
  assert.equal(summary.kehadiranCount, 1);
  assert.equal(summary.terlambatCount, 1);
  assert.equal(summary.cutiCount, 2);
  assert.equal(summary.izinCount, 0);
  assert.equal(summary.sakitCount, 0);
  assert.equal(summary.liburCount, 0);
  assert.equal(summary.alpaCount, 1);
});

test('rekap-helper classifies Kehadiran (Present+WFH), Terlambat, Cuti, Izin, Sakit, Libur, Alpa, and Total Presensi', () => {
  const emp = makeTestEmployee();
  const days = getMonthDaysList('2026', '11');

  const records: Attendance[] = [
    { id: 'r1', employeeId: 'emp-1', date: '2026-11-02', checkIn: '08:00', checkOut: '17:00', status: 'Present' },
    { id: 'r2', employeeId: 'emp-1', date: '2026-11-03', checkIn: '08:15', checkOut: '17:00', status: 'WFH' },
    { id: 'r3', employeeId: 'emp-1', date: '2026-11-04', checkIn: '08:40', checkOut: '17:10', status: 'Late' },
    { id: 'r4', employeeId: 'emp-1', date: '2026-11-05', status: 'Leave', notes: 'Cuti Tahunan' },
    { id: 'r5', employeeId: 'emp-1', date: '2026-11-06', status: 'Absent', notes: 'Izin - Urusan keluarga' },
    { id: 'r6', employeeId: 'emp-1', date: '2026-11-09', status: 'Sick', notes: 'Sakit demam (SKD)' },
    { id: 'r7', employeeId: 'emp-1', date: '2026-11-10', status: 'Holiday', notes: 'Hari Libur Nasional' },
    { id: 'r8', employeeId: 'emp-1', date: '2026-11-11', status: 'Absent', notes: 'Alpa - Tanpa keterangan' },
  ];

  const summary = computeEmployeeSummary({
    employee: emp,
    deptName: 'Operasional',
    posName: 'Supervisor',
    daysInMonth: days,
    records,
    empLeaves: [],
    absenceReasonsList: ['Izin', 'Sakit', 'Alpa', 'Hari Libur Nasional'],
    leavePolicies: [],
    config: {
      id: 'attendanceConfig',
      systemType: 'normal',
      normalWorkDays: 5,
      normalStartTime: '08:00',
      normalEndTime: '17:00',
      normalBreakStartTime: '12:00',
      normalBreakEndTime: '13:00',
      lateToleranceMinutes: 15,
      autoLateDetection: true,
      shifts: [],
    },
    shiftSchedules: [
      {
        id: 'sch-off-1',
        employeeId: 'emp-1',
        date: '2026-11-12',
        shiftId: 'OFF',
        shiftName: 'Libur (OFF)',
      },
    ],
    // Up to 2026-11-08 includes weekends Sat 2026-11-07 & Sun 2026-11-08 (and Sun 2026-11-01) = 3 weekend OFF days
    cutoffDateStr: '2026-11-08',
  });

  assert.equal(summary.kehadiranCount, 2); // Present + WFH
  assert.equal(summary.terlambatCount, 1);
  assert.equal(summary.cutiCount, 1);
  assert.equal(summary.izinCount, 1);
  assert.equal(summary.sakitCount, 1);
  assert.equal(summary.alpaCount, 1);
  // Libur = 1 Holiday record (11-10) + 1 OFF shiftSchedule (11-12) + 3 weekend OFF days <= 11-08 (11-01, 11-07, 11-08) = 5
  assert.equal(summary.liburCount, 5);
  assert.equal(summary.totalPresensiCount, 7); // 2 + 1 + 1 + 1 + 1 + 1
});

test('scan-helper extracts URL/JSON codes and verifies dual ID/NIK codes', () => {
  assert.equal(
    extractCleanCode('https://hrmatrix.my.id/my-presensi?code=EMP001%2F320101'),
    'EMP001/320101'
  );
  assert.equal(
    extractCleanCode('{"employeeId":"EMP001","nik":"320101"}'),
    'EMP001/320101'
  );

  const employees: Employee[] = [
    makeTestEmployee({
      id: 'e1',
      employeeId: 'EMP001',
      nik: '320101',
      fullName: 'Budi Santoso',
    }),
  ];

  const ok = matchEmployeeFromScanCode('EMP001/320101', employees);
  assert.equal(ok.matchedEmployee?.id, 'e1');
  assert.equal(ok.verificationStatus, 'VERIFIED');

  const mismatch = matchEmployeeFromScanCode('EMP001/999999', employees);
  assert.equal(mismatch.matchedEmployee?.id, 'e1');
  assert.equal(mismatch.verificationStatus, 'NEEDS_VERIFICATION');

  const missing = matchEmployeeFromScanCode('UNKNOWN', employees);
  assert.equal(missing.matchedEmployee, null);
});

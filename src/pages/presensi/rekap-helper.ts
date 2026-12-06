import { format, endOfMonth } from 'date-fns';
import {
  Attendance,
  AttendanceConfig,
  Employee,
  Leave,
  LeaveTypePolicy,
  ShiftSchedule,
} from '../../types';
import { getEffectiveShiftForEmployee } from '../../services/roster-service';

export interface EmployeeSummaryData {
  employee: Employee;
  deptName: string;
  posName: string;
  presentCount: number;
  lateCount: number;
  leaveCount: number;
  absentCount: number;
  totalDaysRecorded: number;
  presentIn: number;
  presentOut: number;
  lateIn: number;
  earlyOut: number;
  generalAbsent: number;
  absentDetails: Record<string, number>;
  cutiDetails: Record<string, number>;
  totalPresensiCount: number;
  kehadiranCount: number;
  terlambatCount: number;
  cutiCount: number;
  izinCount: number;
  sakitCount: number;
  liburCount: number;
  alpaCount: number;
}

export function timeToMinutes(time?: string | null): number {
  if (!time) return 0;
  const [h, m] = time.split(':').map(Number);
  if (Number.isNaN(h)) return 0;
  return h * 60 + (Number.isNaN(m) ? 0 : m);
}

export function getMonthDaysList(selectedYear: string, selectedMonth: string): string[] {
  const mStart = new Date(`${selectedYear}-${selectedMonth}-01T00:00:00`);
  if (Number.isNaN(mStart.getTime())) return [];
  const mEnd = endOfMonth(mStart);
  const daysInMonth: string[] = [];
  for (let d = new Date(mStart); d <= mEnd; d.setDate(d.getDate() + 1)) {
    daysInMonth.push(format(d, 'yyyy-MM-dd'));
  }
  return daysInMonth;
}

export function isEmployeeRelevantForMonth(
  emp: Employee,
  selectedYear: string,
  selectedMonth: string
): boolean {
  const mStart = new Date(`${selectedYear}-${selectedMonth}-01T00:00:00`);
  if (Number.isNaN(mStart.getTime())) return true;
  const mEnd = endOfMonth(mStart);
  const mStartStr = format(mStart, 'yyyy-MM-dd');
  const mEndStr = format(mEnd, 'yyyy-MM-dd');

  if (emp.joinDate && emp.joinDate > mEndStr) return false;
  if (emp.status === 'Terminated' && emp.endDate && emp.endDate < mStartStr) return false;
  return true;
}

export interface ComputeEmployeeSummaryParams {
  employee: Employee;
  deptName: string;
  posName: string;
  daysInMonth: string[];
  records: Attendance[];
  empLeaves: Leave[];
  absenceReasonsList: string[];
  leavePolicies: LeaveTypePolicy[];
  config?: AttendanceConfig | null;
  shiftSchedules?: ShiftSchedule[];
  cutoffDateStr?: string;
}

function isShiftScheduleOff(sched?: ShiftSchedule): boolean {
  if (!sched) return false;
  return (
    sched.shiftId === 'OFF' ||
    sched.shiftId === 'shift-off' ||
    sched.shiftName?.toLowerCase().includes('libur') ||
    sched.shiftName?.toUpperCase() === 'OFF'
  );
}

function isDateWithinEmployeeTenure(emp: Employee, dateStr: string): boolean {
  if (emp.joinDate && dateStr < emp.joinDate) return false;
  if (emp.status === 'Terminated' && emp.endDate && dateStr > emp.endDate) return false;
  return true;
}

export function computeEmployeeSummary({
  employee,
  deptName,
  posName,
  daysInMonth,
  records,
  empLeaves,
  absenceReasonsList,
  leavePolicies,
  config,
  shiftSchedules,
  cutoffDateStr,
}: ComputeEmployeeSummaryParams): EmployeeSummaryData {
  let presentIn = 0;
  let presentOut = 0;
  let lateIn = 0;
  let earlyOut = 0;
  let generalAbsent = 0;
  let presentCount = 0;
  let lateCount = 0;
  let leaveCount = 0;
  let absentCount = 0;
  let totalDaysRecorded = 0;

  let kehadiranCount = 0;
  let terlambatCount = 0;
  let cutiCount = 0;
  let izinCount = 0;
  let sakitCount = 0;
  let liburCount = 0;
  let alpaCount = 0;

  const absentDetails: Record<string, number> = {};
  absenceReasonsList.forEach((r) => {
    absentDetails[r] = 0;
  });
  const cutiDetails: Record<string, number> = {};
  leavePolicies.forEach((p) => {
    cutiDetails[p.id] = 0;
  });

  const customSchedulesMap = new Map<string, ShiftSchedule>();
  shiftSchedules?.forEach((s) => {
    customSchedulesMap.set(`${s.employeeId}_${s.date}`, s);
  });

  daysInMonth.forEach((dateStr) => {
    const attRecord = records.find((r) => r.date === dateStr);
    const leaveRecord = empLeaves.find((l) => dateStr >= l.startDate && dateStr <= l.endDate);
    const schedOverride = customSchedulesMap.get(`${employee.id}_${dateStr}`);

    let currentStatus: Attendance['status'] | 'NotSet' = attRecord ? attRecord.status : 'NotSet';
    if (!attRecord && leaveRecord) {
      currentStatus = 'Leave';
    }

    if (currentStatus === 'NotSet') {
      if (isShiftScheduleOff(schedOverride)) {
        liburCount++;
      } else if (cutoffDateStr && dateStr <= cutoffDateStr && isDateWithinEmployeeTenure(employee, dateStr)) {
        const effectiveShift = getEffectiveShiftForEmployee(
          employee,
          dateStr,
          config,
          customSchedulesMap
        );
        if (effectiveShift.isOff) {
          liburCount++;
        }
      }
      return;
    }

    totalDaysRecorded++;

    if (currentStatus === 'Present') {
      presentCount++;
      kehadiranCount++;
    } else if (currentStatus === 'WFH') {
      kehadiranCount++;
    } else if (currentStatus === 'Late') {
      lateCount++;
      terlambatCount++;
    } else if (currentStatus === 'Leave') {
      leaveCount++;
      const notesLower = (attRecord?.notes || '').toLowerCase();
      if (!leaveRecord && notesLower.includes('izin') && !notesLower.includes('cuti')) {
        izinCount++;
      } else {
        cutiCount++;
      }
    } else if (currentStatus === 'Sick') {
      leaveCount++;
      sakitCount++;
    } else if (currentStatus === 'Holiday') {
      liburCount++;
    } else if (currentStatus === 'Absent') {
      absentCount++;
      const notesLower = (attRecord?.notes || '').toLowerCase();
      if (notesLower.includes('libur')) {
        liburCount++;
      } else if (notesLower.includes('izin')) {
        izinCount++;
      } else if (notesLower.includes('sakit')) {
        sakitCount++;
      } else if (notesLower.includes('cuti')) {
        cutiCount++;
      } else {
        alpaCount++;
      }
    }

    if ((currentStatus === 'Present' || currentStatus === 'Late') && attRecord) {
      if (attRecord.checkIn) presentIn++;
      if (attRecord.checkOut) presentOut++;
      if (currentStatus === 'Late') lateIn++;

      if (attRecord.checkOut) {
        let expectedEnd = config?.normalEndTime;
        if (config?.systemType === 'shift' && attRecord.shiftId) {
          const shift = config?.shifts?.find((s) => s.id === attRecord.shiftId);
          if (shift) expectedEnd = shift.endTime;
        }
        if (expectedEnd && timeToMinutes(attRecord.checkOut) < timeToMinutes(expectedEnd)) {
          earlyOut++;
        }
      }
    } else if (currentStatus === 'Absent' && attRecord) {
      let matched = false;
      if (attRecord.notes) {
        const notesLower = attRecord.notes.toLowerCase();
        for (const r of absenceReasonsList) {
          if (notesLower.includes(r.toLowerCase())) {
            absentDetails[r]++;
            matched = true;
            break;
          }
        }
      }
      if (!matched) generalAbsent++;
    } else if (currentStatus === 'Leave' || currentStatus === 'Sick') {
      if (leaveRecord) {
        const matchedPolicy = leavePolicies.find(
          (p) =>
            p.name === leaveRecord.leaveType ||
            p.code === leaveRecord.leaveType ||
            p.id === leaveRecord.leaveType
        );
        if (matchedPolicy) {
          cutiDetails[matchedPolicy.id]++;
        }
      }
    }
  });

  const totalPresensiCount =
    kehadiranCount + terlambatCount + cutiCount + izinCount + sakitCount + alpaCount;

  return {
    employee,
    deptName,
    posName,
    presentCount,
    lateCount,
    leaveCount,
    absentCount,
    totalDaysRecorded,
    presentIn,
    presentOut,
    lateIn,
    earlyOut,
    generalAbsent,
    absentDetails,
    cutiDetails,
    totalPresensiCount,
    kehadiranCount,
    terlambatCount,
    cutiCount,
    izinCount,
    sakitCount,
    liburCount,
    alpaCount,
  };
}

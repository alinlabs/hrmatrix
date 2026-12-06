import { v4 as uuidv4 } from 'uuid';
import { db } from '../../db/database';
import {
  processPayrollRecord,
  calculateOvertimeAmountForShift,
} from '../../services/payroll-calculator';
import { getAttendanceConfig } from '../../services/attendance-config-service';
import {
  calculateAttendance,
  calculateLateDeductionAmount,
} from '../../services/attendance-calculator';

export async function recalculatePayrollPeriod(
  id: string,
  customStartDate?: string,
  customEndDate?: string,
  overrideDisabledRuleIds?: string[]
): Promise<void> {
  const activePeriod = await db.payrollPeriods.get(id);
  if (!activePeriod) return;

  const startDate = customStartDate || activePeriod.startDate;
  const endDate = customEndDate || activePeriod.endDate;
  const disabledRuleIds =
    overrideDisabledRuleIds !== undefined
      ? overrideDisabledRuleIds
      : activePeriod.disabledRuleIds || [];

  const activeEmployees = await db.employees.where('status').equals('Active').toArray();
  const config = await getAttendanceConfig();
  const overtimeConfig = config?.overtimeConfig;

  const newRecordsPromises = activeEmployees.map(async (emp) => {
    let absentDays = 0;
    let totalOvertimeHours = 0;
    let totalOvertimeAmount = 0;
    let totalLateDeductionAmount = 0;

    const attendances = await db.attendance.where('employeeId').equals(emp.id).toArray();
    const allLeaves = await db.leaves.where('employeeId').equals(emp.id).toArray();

    const periodAttendances = attendances.filter(
      (a) => a.date >= startDate && a.date <= endDate
    );
    const periodLeaves = allLeaves.filter(
      (l) => l.status === 'Approved' && l.startDate <= endDate && l.endDate >= startDate
    );

    absentDays = periodAttendances.filter((a) => a.status === 'Absent').length;
    let leaveDays = periodAttendances.filter((a) => a.status === 'Leave').length;
    const sickDays = periodAttendances.filter((a) => a.status === 'Sick').length;

    const [sy, sm, sd] = startDate.split('-');
    const [ey, em, ed] = endDate.split('-');
    const sDate = new Date(parseInt(sy, 10), parseInt(sm, 10) - 1, parseInt(sd, 10));
    const eDate = new Date(parseInt(ey, 10), parseInt(em, 10) - 1, parseInt(ed, 10));

    for (let d = new Date(sDate); d <= eDate; d.setDate(d.getDate() + 1)) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dStr = `${y}-${m}-${day}`;
      const hasAtt = periodAttendances.some((a) => a.date === dStr);
      if (!hasAtt) {
        const hasLeave = periodLeaves.find((l) => dStr >= l.startDate && dStr <= l.endDate);
        if (hasLeave) {
          leaveDays++;
        }
      }
    }

    if (config?.lateDeductionConfig?.enabled) {
      for (const att of periodAttendances) {
        if (att.checkIn && (att.status === 'Late' || att.status === 'Present')) {
          let lateMins = att.lateMinutes;
          if (lateMins === undefined) {
            const shiftObj =
              config.shifts?.find((s) => s.id === att.shiftId) ||
              config.shifts?.find((s) => s.isDefault) ||
              config.shifts?.[0];
            const calc = calculateAttendance(
              att.checkIn,
              att.checkOut || shiftObj?.endTime || '17:00',
              config,
              shiftObj
            );
            lateMins = calc.lateMinutes;
          }
          if (lateMins > (config.lateToleranceMinutes || 0)) {
            const deductionResult = calculateLateDeductionAmount(
              lateMins,
              emp.basicSalary || 0,
              config
            );
            totalLateDeductionAmount += deductionResult.amount;
          }
        }
      }
    }

    const allExtraShifts = await db.extraShifts.where('employeeId').equals(emp.id).toArray();
    const periodExtraShifts = allExtraShifts.filter(
      (e) => e.workDate >= startDate && e.workDate <= endDate && e.status === 'Approved'
    );

    for (const extra of periodExtraShifts) {
      const duration = extra.durationHours || 0;
      totalOvertimeHours += duration;
      const amount = calculateOvertimeAmountForShift(
        duration,
        String(extra.wageCategory || 'NORMAL'),
        emp,
        overtimeConfig
      );
      totalOvertimeAmount += amount;
    }

    const attendanceDays = periodAttendances.filter(
      (a) =>
        a.status === 'Present' || a.status === 'Late' || (a.status as string) === 'Half Day'
    ).length;

    const inputs = {
      attendanceDays,
      absentDays,
      leaveDays,
      sickDays,
      overtimeHours: totalOvertimeHours,
      overtime: totalOvertimeAmount,
      lateDeduction: totalLateDeductionAmount,
    };

    const record = await processPayrollRecord(emp, inputs, startDate, disabledRuleIds);
    return {
      ...record,
      id: uuidv4(),
      payrollPeriodId: id,
    } as any;
  });

  const newRecords = await Promise.all(newRecordsPromises);

  await db.transaction('rw', db.payrollPeriods, db.payrollRecords, async () => {
    const oldRecords = await db.payrollRecords.where('payrollPeriodId').equals(id).toArray();
    if (oldRecords.length > 0) {
      await db.payrollRecords.bulkDelete(oldRecords.map((r) => r.id));
    }
    await db.payrollRecords.bulkAdd(newRecords);
    if (customStartDate || customEndDate) {
      await db.payrollPeriods.update(id, {
        startDate,
        endDate,
      });
    }
  });
}

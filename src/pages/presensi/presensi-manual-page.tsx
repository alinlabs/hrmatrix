import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { v4 as uuidv4 } from 'uuid';
import { X, Check, ChevronDown, AlertCircle } from 'lucide-react';
import {
  Input,
  Select,
  FormSectionCard,
  FormHeaderActions,
  FormSaveBar,
} from '../../components/ui';
import { EmployeeAvatar } from '../../components/ui/employee-avatar';
import {
  PageHeaderTitle,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { useScrollToTop } from '../../components/layout/scroll-to-top';
import { useCompany } from '../../context/company-context';
import { db } from '../../db/database';
import { Attendance, Employee, ShiftSchedule } from '../../types';
import { PresensiFormData } from './types';
import { todayStr } from './utils-helper';
import { getAttendanceConfig } from '../../services/attendance-config-service';
import { calculateAttendance } from '../../services/attendance-calculator';
import { getEffectiveShiftForEmployee } from '../../services/roster-service';
import { useDropdownPlacement } from '../../utils/use-dropdown-placement';

interface EmployeeComboboxProps {
  employees: Employee[];
  selectedEmployeeId: string;
  onSelect: (employeeId: string) => void;
  deptMap: Map<string, string>;
  posMap: Map<string, string>;
}

function EmployeeCombobox({
  employees,
  selectedEmployeeId,
  onSelect,
  deptMap,
  posMap,
}: EmployeeComboboxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const { maxHeight, dropdownClasses } = useDropdownPlacement({
    isOpen,
    containerRef,
    defaultMaxHeight: 280,
  });

  const selectedEmployee = employees.find((e) => e.id === selectedEmployeeId);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    } else {
      setSearchQuery('');
    }
  }, [isOpen]);

  const filteredEmployees = useMemo(() => {
    if (!searchQuery.trim()) return employees;
    const q = searchQuery.toLowerCase().trim();
    return employees.filter((emp) => {
      const nameMatch = emp.fullName.toLowerCase().includes(q);
      const idMatch = emp.employeeId.toLowerCase().includes(q);
      const nickMatch = emp.nickname?.toLowerCase().includes(q);
      const deptName = (deptMap.get(emp.departmentId) || '').toLowerCase();
      const posName = (posMap.get(emp.positionId) || '').toLowerCase();
      return nameMatch || idMatch || nickMatch || deptName.includes(q) || posName.includes(q);
    });
  }, [employees, searchQuery, deptMap, posMap]);

  return (
    <div ref={containerRef} className={`relative w-full ${isOpen ? 'z-30' : 'z-auto'}`}>
      <div
        onClick={() => {
          if (!isOpen) setIsOpen(true);
          requestAnimationFrame(() => searchInputRef.current?.focus());
        }}
        className={`w-full flex items-center justify-between gap-2 p-2.5 sm:p-3 bg-[#f3f6fa] border rounded-xl transition-all text-left shadow-2xs cursor-text ${
          isOpen ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-slate-200 hover:border-slate-300'
        }`}
      >
        {!isOpen && selectedEmployee ? (
          <div className="flex items-center gap-2.5 min-w-0 flex-1 pr-2">
            <EmployeeAvatar employee={selectedEmployee} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                {selectedEmployee.fullName}
              </div>
              <div className="text-[11px] text-slate-500 font-medium truncate">
                {selectedEmployee.employeeId}{' '}
                {posMap.get(selectedEmployee.positionId)
                  ? `• ${posMap.get(selectedEmployee.positionId)}`
                  : ''}
              </div>
            </div>
          </div>
        ) : (
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onFocus={() => {
              if (!isOpen) setIsOpen(true);
            }}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (!isOpen) setIsOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setIsOpen(false);
                setSearchQuery('');
              } else if (e.key === 'Enter' && isOpen && filteredEmployees.length > 0) {
                e.preventDefault();
                onSelect(filteredEmployees[0].id);
                setIsOpen(false);
                setSearchQuery('');
              }
            }}
            placeholder={
              selectedEmployee
                ? `${selectedEmployee.fullName} (${selectedEmployee.employeeId})`
                : 'Cari nama, NIK, atau posisi karyawan...'
            }
            className="w-full bg-transparent text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden py-0.5"
          />
        )}

        <div className="flex items-center shrink-0">
          {isOpen && searchQuery ? (
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation();
                setSearchQuery('');
                searchInputRef.current?.focus();
              }}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-md cursor-pointer"
              title="Bersihkan pencarian"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation();
                setIsOpen((prev) => !prev);
              }}
              className="p-0.5 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform shrink-0 ${
                  isOpen ? 'rotate-180 text-blue-600' : ''
                }`}
              />
            </button>
          )}
        </div>
      </div>

      {isOpen && (
        <div
          style={{ maxHeight: `${maxHeight}px` }}
          className={`absolute z-50 left-0 right-0 bg-white border border-slate-200 rounded-xl shadow-xl overflow-y-auto animate-in fade-in zoom-in-95 duration-150 ${dropdownClasses}`}
        >
          <div className="max-h-64 overflow-y-auto divide-y divide-slate-100/80 overscroll-contain">
            {filteredEmployees.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400 font-medium">
                Tidak ada karyawan yang cocok.
              </div>
            ) : (
              filteredEmployees.map((emp) => {
                const isSelected = emp.id === selectedEmployeeId;
                const posName = posMap.get(emp.positionId);
                const deptName = deptMap.get(emp.departmentId);

                return (
                  <div
                    key={emp.id}
                    onClick={() => {
                      onSelect(emp.id);
                      setIsOpen(false);
                      setSearchQuery('');
                    }}
                    className={`p-2.5 sm:p-3 flex items-center justify-between gap-2.5 cursor-pointer transition-colors ${
                      isSelected ? 'bg-blue-50/70 hover:bg-blue-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <EmployeeAvatar employee={emp} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                          {emp.fullName}
                        </div>
                        <div className="text-[11px] text-slate-500 font-medium truncate">
                          {emp.employeeId}{' '}
                          {posName ? `• ${posName}` : deptName ? `• ${deptName}` : ''}
                        </div>
                      </div>
                    </div>

                    {isSelected && <Check className="w-4 h-4 text-blue-600 shrink-0" />}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function PresensiManualPage() {
  useScrollToTop();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { requireCompanyRegistration } = useCompany();

  const initialDate = searchParams.get('date') || todayStr;
  const initialEmployeeId = searchParams.get('employeeId') || '';
  const backTo = (location.state as { backTo?: string } | null)?.backTo || '/presensi';

  const [formData, setFormData] = useState<PresensiFormData>({
    employeeId: initialEmployeeId,
    date: initialDate,
    shiftId: '',
    checkIn: '08:00',
    checkOut: '17:00',
    status: 'Present',
    notes: '',
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const hydratedKeyRef = useRef<string>('');

  const attendanceConfig = useLiveQuery(() => getAttendanceConfig(), []);
  const employees = useLiveQuery(() => db.employees.toArray(), []) || [];
  const departments = useLiveQuery(() => db.departments.toArray(), []) || [];
  const positions = useLiveQuery(() => db.positions.toArray(), []) || [];

  const attendanceRecords =
    useLiveQuery(
      () => (formData.date ? db.attendance.where('date').equals(formData.date).toArray() : []),
      [formData.date]
    ) || [];

  const shiftSchedules =
    useLiveQuery(
      async () => {
        if (!formData.date || !db.shiftSchedules) return [];
        try {
          return await db.shiftSchedules.where('date').equals(formData.date).toArray();
        } catch {
          return [];
        }
      },
      [formData.date]
    ) || [];

  const shiftSwaps = useLiveQuery(
    () => db.shiftSwaps.filter((s) => s.status === 'Approved').toArray(),
    []
  );

  const extraShifts = useLiveQuery(
    () =>
      formData.date
        ? db.extraShifts
            .filter((e) => e.workDate === formData.date && e.status === 'Approved')
            .toArray()
        : [],
    [formData.date]
  );

  const leaves = useLiveQuery(
    () =>
      formData.date
        ? db.leaves
            .filter(
              (l) =>
                l.startDate <= formData.date &&
                l.endDate >= formData.date &&
                l.status === 'Approved'
            )
            .toArray()
        : [],
    [formData.date]
  );

  const activeEmployees = useMemo(
    () => employees.filter((e) => e.status !== 'Terminated'),
    [employees]
  );

  const deptMap = useMemo(() => {
    const map = new Map<string, string>();
    departments.forEach((d) => map.set(d.id, d.name));
    return map;
  }, [departments]);

  const posMap = useMemo(() => {
    const map = new Map<string, string>();
    positions.forEach((p) => map.set(p.id, p.name));
    return map;
  }, [positions]);

  const attendanceMap = useMemo(
    () => new Map(attendanceRecords.map((r) => [r.employeeId, r])),
    [attendanceRecords]
  );

  const shiftScheduleMap = useMemo(
    () => new Map(shiftSchedules.map((s) => [s.employeeId, s])),
    [shiftSchedules]
  );

  const customSchedulesMap = useMemo(() => {
    const map = new Map<string, ShiftSchedule>();
    shiftSchedules.forEach((s) => {
      map.set(`${s.employeeId}_${s.date}`, s);
    });
    return map;
  }, [shiftSchedules]);

  const editingAttendance: Attendance | null = useMemo(() => {
    if (!formData.employeeId) return null;
    return attendanceMap.get(formData.employeeId) || null;
  }, [formData.employeeId, attendanceMap]);

  // Hydrate initial employee data when launched with ?employeeId=
  useEffect(() => {
    if (!initialEmployeeId || !attendanceConfig || employees.length === 0) return;
    const key = `${initialEmployeeId}_${initialDate}`;
    if (hydratedKeyRef.current === key) return;

    const existing = attendanceMap.get(initialEmployeeId);
    const schedRecord = shiftScheduleMap.get(initialEmployeeId);
    const empObj = employees.find((e) => e.id === initialEmployeeId);
    const effectiveShift = empObj
      ? getEffectiveShiftForEmployee(empObj, initialDate, attendanceConfig, customSchedulesMap)
      : null;

    const defaultShift =
      attendanceConfig.shifts?.find((s) => s.id === existing?.shiftId) ||
      attendanceConfig.shifts?.find((s) => s.id === schedRecord?.shiftId) ||
      attendanceConfig.shifts?.find((s) => s.id === effectiveShift?.shiftId) ||
      attendanceConfig.shifts?.find((s) => s.isDefault) ||
      attendanceConfig.shifts?.[0];

    const initialCheckIn =
      existing?.checkIn ||
      (attendanceConfig.systemType === 'shift' && defaultShift
        ? effectiveShift?.startTime || defaultShift.startTime
        : attendanceConfig.normalStartTime || '08:00');

    const initialCheckOut =
      existing?.checkOut ||
      (attendanceConfig.systemType === 'shift' && defaultShift
        ? effectiveShift?.endTime || defaultShift.endTime
        : attendanceConfig.normalEndTime || '17:00');

    setFormData({
      employeeId: initialEmployeeId,
      date: initialDate,
      shiftId: existing?.shiftId || defaultShift?.id || '',
      checkIn: initialCheckIn,
      checkOut: initialCheckOut,
      status: existing ? (existing.status as PresensiFormData['status']) : 'Present',
      notes: existing?.notes || '',
    });
    hydratedKeyRef.current = key;
  }, [
    initialEmployeeId,
    initialDate,
    attendanceConfig,
    employees,
    attendanceMap,
    shiftScheduleMap,
    customSchedulesMap,
  ]);

  const handleEmployeeChange = (empId: string) => {
    setErrorMsg(null);
    setConfirmDelete(false);
    if (!empId) {
      setFormData((prev) => ({
        ...prev,
        employeeId: '',
        shiftId: '',
        notes: '',
      }));
      return;
    }

    const schedRecord = shiftScheduleMap.get(empId);
    const existingAtt = attendanceMap.get(empId);
    const empObj = employees.find((e) => e.id === empId);
    const effectiveShift = empObj
      ? getEffectiveShiftForEmployee(
          empObj,
          formData.date,
          attendanceConfig ?? null,
          customSchedulesMap
        )
      : null;

    const defaultShift =
      attendanceConfig?.shifts?.find((s) => s.id === existingAtt?.shiftId) ||
      attendanceConfig?.shifts?.find((s) => s.id === schedRecord?.shiftId) ||
      attendanceConfig?.shifts?.find((s) => s.id === effectiveShift?.shiftId) ||
      attendanceConfig?.shifts?.find((s) => s.isDefault) ||
      attendanceConfig?.shifts?.[0];

    const newCheckIn =
      existingAtt?.checkIn ||
      (attendanceConfig?.systemType === 'shift' && defaultShift
        ? effectiveShift?.startTime || defaultShift.startTime
        : attendanceConfig?.normalStartTime || '08:00');

    const newCheckOut =
      existingAtt?.checkOut ||
      (attendanceConfig?.systemType === 'shift' && defaultShift
        ? effectiveShift?.endTime || defaultShift.endTime
        : attendanceConfig?.normalEndTime || '17:00');

    let autoStatus: string = existingAtt?.status || 'Present';
    if (!existingAtt && attendanceConfig) {
      const calc = calculateAttendance(newCheckIn, newCheckOut, attendanceConfig, defaultShift);
      autoStatus = calc.status;
    }

    setFormData((prev) => ({
      ...prev,
      employeeId: empId,
      shiftId: defaultShift?.id || '',
      checkIn: newCheckIn,
      checkOut: newCheckOut,
      status: autoStatus as PresensiFormData['status'],
      notes: existingAtt?.notes || '',
    }));
  };

  const handleCheckInChange = (newCheckIn: string) => {
    let autoStatus = formData.status;
    if (attendanceConfig && (formData.status === 'Present' || formData.status === 'Late')) {
      const shiftObj = attendanceConfig.shifts?.find((s) => s.id === formData.shiftId);
      const calc = calculateAttendance(newCheckIn, formData.checkOut, attendanceConfig, shiftObj);
      autoStatus = calc.status as PresensiFormData['status'];
    }
    setFormData((prev) => ({
      ...prev,
      checkIn: newCheckIn,
      status: autoStatus,
    }));
  };

  const resolvedShiftInfo = useMemo(() => {
    if (!formData.employeeId || !formData.date) return null;

    const leave = leaves?.find((l) => l.employeeId === formData.employeeId);
    if (leave) {
      return {
        type: 'leave' as const,
        badge: 'CUTI / IZIN',
        badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
        title: leave.leaveType,
        timeText: 'Izin / Cuti Terjadwal',
        reason: leave.reason,
      };
    }

    const swap = shiftSwaps?.find(
      (s) =>
        (s.requesterEmployeeId === formData.employeeId && s.requesterDate === formData.date) ||
        (s.targetEmployeeId === formData.employeeId && s.targetDate === formData.date)
    );

    const sched = shiftSchedules.find((s) => s.employeeId === formData.employeeId);
    const extra = extraShifts?.find((e) => e.employeeId === formData.employeeId);

    let mainShiftBadge = 'NON SHIFT';
    let mainStartTime = attendanceConfig?.normalStartTime || '08:00';
    let mainEndTime = attendanceConfig?.normalEndTime || '17:00';
    let isOff = false;

    if (sched) {
      if (sched.shiftId === 'OFF' || sched.shiftId === 'shift-off') {
        isOff = true;
        mainShiftBadge = 'OFF';
        mainStartTime = '';
        mainEndTime = '';
      } else {
        const shiftObj = attendanceConfig?.shifts?.find((s) => s.id === sched.shiftId);
        if (shiftObj) {
          mainShiftBadge = shiftObj.code ? shiftObj.code.toUpperCase() : shiftObj.name.toUpperCase();
          mainStartTime = shiftObj.startTime;
          mainEndTime = shiftObj.endTime;
        } else {
          mainShiftBadge = sched.shiftName.toUpperCase();
          mainStartTime = sched.startTime || '08:00';
          mainEndTime = sched.endTime || '16:00';
        }
      }
    } else if (attendanceConfig?.systemType === 'shift') {
      const defaultShift =
        attendanceConfig.shifts?.find((s) => s.isDefault) || attendanceConfig.shifts?.[0];
      if (defaultShift) {
        mainShiftBadge = defaultShift.code
          ? defaultShift.code.toUpperCase()
          : defaultShift.name.toUpperCase();
        mainStartTime = defaultShift.startTime;
        mainEndTime = defaultShift.endTime;
      }
    }

    const formattedMainBadge = mainShiftBadge.startsWith('SHIFT ')
      ? mainShiftBadge
      : mainShiftBadge === 'OFF' || mainShiftBadge === 'NON SHIFT'
        ? mainShiftBadge
        : `SHIFT ${mainShiftBadge}`;

    const getBadgeColor = (badgeText: string, isOffDay: boolean) => {
      if (isOffDay) return 'bg-rose-100 text-rose-800 border-rose-200';
      const lower = badgeText.toLowerCase();
      if (lower.includes('pagi')) return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      if (lower.includes('siang')) return 'bg-blue-100 text-blue-800 border-blue-200';
      if (lower.includes('malam')) return 'bg-purple-100 text-purple-800 border-purple-200';
      if (lower.includes('non shift')) return 'bg-slate-100 text-slate-800 border-slate-200';
      return 'bg-blue-100 text-blue-800 border-blue-200';
    };

    const mainCard = {
      badge: formattedMainBadge,
      badgeColor: getBadgeColor(formattedMainBadge, isOff),
      timeText: isOff ? 'Libur Terjadwal' : `${mainStartTime} - ${mainEndTime}`,
      isOff,
      isSwap: !!swap,
      swapNote: swap ? (swap.swapType === 'tukar_shift' ? 'Tukar Shift' : 'Ganti Shift') : undefined,
    };

    let overtimeCard = null;
    if (extra) {
      const otShift = attendanceConfig?.shifts?.find((s) => s.id === extra.shiftId);
      const otStartTime = extra.customStartTime || otShift?.startTime || '16:00';
      const otEndTime = extra.customEndTime || otShift?.endTime || '20:00';
      const otBadge = extra.shiftName ? extra.shiftName.toUpperCase() : 'LEMBUR';

      overtimeCard = {
        badge: otBadge.includes('LEMBUR') ? otBadge : `LEMBUR (${otBadge})`,
        badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
        timeText:
          extra.customStartTime && extra.customEndTime
            ? `${otStartTime} - ${otEndTime}`
            : `${extra.durationHours || 4} Jam Kerja`,
        durationHours: extra.durationHours || 4,
        reason: extra.reason,
      };
    }

    return {
      type: 'shift' as const,
      mainCard,
      overtimeCard,
    };
  }, [
    formData.employeeId,
    formData.date,
    leaves,
    shiftSwaps,
    shiftSchedules,
    extraShifts,
    attendanceConfig,
  ]);

  const handleSave = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setErrorMsg(null);

    if (
      !requireCompanyRegistration(undefined, {
        title: 'Daftarkan Perusahaan Terlebih Dahulu',
        message:
          'Anda sedang dalam mode eksplorasi. Daftarkan profil perusahaan Anda terlebih dahulu untuk menyimpan data kehadiran.',
      })
    ) {
      return;
    }

    if (!formData.employeeId) {
      setErrorMsg('Silakan pilih karyawan terlebih dahulu.');
      return;
    }

    if (!formData.date) {
      setErrorMsg('Silakan tentukan tanggal presensi.');
      return;
    }

    try {
      setIsSaving(true);
      let shiftName = '';
      if (attendanceConfig?.systemType === 'shift' && formData.shiftId) {
        const shiftObj = attendanceConfig.shifts?.find((s) => s.id === formData.shiftId);
        if (shiftObj) {
          shiftName = `${shiftObj.name} (${shiftObj.startTime} - ${shiftObj.endTime})`;
        }
      }

      let calcResult = null;
      if (
        attendanceConfig &&
        formData.status !== 'Leave' &&
        formData.status !== 'Sick' &&
        formData.status !== 'WFH'
      ) {
        const shiftObj = attendanceConfig.shifts?.find((s) => s.id === formData.shiftId);
        calcResult = calculateAttendance(
          formData.checkIn,
          formData.checkOut,
          attendanceConfig,
          shiftObj
        );
      }

      let recordId = editingAttendance ? editingAttendance.id : uuidv4();
      if (!editingAttendance) {
        const existingRecords = await db.attendance
          .where('employeeId')
          .equals(formData.employeeId)
          .toArray();
        const duplicate = existingRecords.find((r) => r.date === formData.date);
        if (duplicate) {
          recordId = duplicate.id;
        }
      }

      const payload: Attendance = {
        id: recordId,
        employeeId: formData.employeeId,
        date: formData.date,
        checkIn: formData.checkIn,
        checkOut: formData.checkOut,
        status: formData.status,
        shiftId: attendanceConfig?.systemType === 'shift' ? formData.shiftId : undefined,
        shiftName: attendanceConfig?.systemType === 'shift' ? shiftName : undefined,
        notes: formData.notes,
        lateMinutes: calcResult ? calcResult.lateMinutes : undefined,
        earlyLeaveMinutes: calcResult ? calcResult.earlyLeaveMinutes : undefined,
        overtimeMinutes: calcResult ? calcResult.overtimeMinutes : undefined,
        workDurationMinutes: calcResult ? calcResult.workDurationMinutes : undefined,
      };

      await db.attendance.put(payload);
      navigate(backTo, { replace: true });
    } catch (err) {
      setErrorMsg('Gagal menyimpan presensi: ' + (err as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editingAttendance) return;
    await db.attendance.delete(editingAttendance.id);
    navigate(backTo, { replace: true });
  };

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 animate-in fade-in duration-200">
      <HideBottomNav />

      <PageHeaderTitle
        title={editingAttendance ? 'Edit Presensi' : 'Presensi Manual'}
        subtitle="Input Kehadiran Karyawan"
        onBack={() => navigate(backTo)}
        hideHamburger={true}
      />

      {editingAttendance && (
        <FormHeaderActions
          onDelete={() => setConfirmDelete(true)}
          deleteDisabled={isSaving}
          confirmingDelete={confirmDelete}
          onConfirmDelete={handleDelete}
          onCancelDelete={() => setConfirmDelete(false)}
        />
      )}

      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between gap-2 text-xs font-semibold text-rose-800">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="p-1 text-rose-500 hover:text-rose-800 rounded cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <form id="presensi-manual-form" onSubmit={handleSave} className="space-y-5 w-full">
        <FormSectionCard title="Karyawan & Tanggal" bodyClassName="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                Pilih Karyawan <span className="text-rose-500">*</span>
              </label>
              <EmployeeCombobox
                employees={activeEmployees}
                selectedEmployeeId={formData.employeeId}
                onSelect={handleEmployeeChange}
                deptMap={deptMap}
                posMap={posMap}
              />
            </div>

            <div>
              <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                Tanggal Presensi <span className="text-rose-500">*</span>
              </label>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
                className="text-xs sm:text-sm h-11"
              />
            </div>
          </div>

          {/* Shift Info Card */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1.5">
              Shift Kerja Terjadwal
            </label>
            {!formData.employeeId ? (
              <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl text-center text-slate-400 text-xs font-medium">
                Pilih karyawan untuk melihat jadwal shift kerja
              </div>
            ) : resolvedShiftInfo?.type === 'leave' ? (
              <div className="p-3.5 bg-amber-50/60 border border-amber-200/90 rounded-xl flex items-center justify-between gap-3">
                <span className="px-2.5 py-1 text-xs font-bold rounded-lg border bg-amber-100 text-amber-800 border-amber-200 tracking-wide uppercase">
                  {resolvedShiftInfo.badge}
                </span>
                <div className="text-right">
                  <div className="text-xs font-bold text-slate-800">{resolvedShiftInfo.title}</div>
                  <div className="text-[11px] text-amber-700 font-medium">
                    {resolvedShiftInfo.timeText}
                  </div>
                </div>
              </div>
            ) : resolvedShiftInfo?.type === 'shift' ? (
              <div className="space-y-2">
                <div className="p-3.5 bg-slate-50 border border-slate-200/90 rounded-xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 text-xs font-bold rounded-lg border tracking-wide uppercase ${resolvedShiftInfo.mainCard.badgeColor}`}
                    >
                      {resolvedShiftInfo.mainCard.badge}
                    </span>
                    {resolvedShiftInfo.mainCard.isSwap && (
                      <span className="text-[10px] bg-purple-50 text-purple-700 border border-purple-200 font-medium px-1.5 py-0.5 rounded">
                        {resolvedShiftInfo.mainCard.swapNote}
                      </span>
                    )}
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-slate-800">
                    {resolvedShiftInfo.mainCard.timeText}
                  </div>
                </div>

                {resolvedShiftInfo.overtimeCard && (
                  <>
                    <div className="p-3.5 bg-amber-50/60 border border-amber-200/90 rounded-xl flex items-center justify-between gap-3">
                      <span
                        className={`px-2.5 py-1 text-xs font-bold rounded-lg border tracking-wide uppercase ${resolvedShiftInfo.overtimeCard.badgeColor}`}
                      >
                        {resolvedShiftInfo.overtimeCard.badge}
                      </span>
                      <div className="text-xs sm:text-sm font-bold text-amber-900">
                        {resolvedShiftInfo.overtimeCard.timeText}
                      </div>
                    </div>

                    <div className="text-[11px] font-medium text-amber-800 bg-amber-50/90 px-3 py-1.5 rounded-lg border border-amber-200/80 flex items-center justify-between gap-2">
                      <span>Durasi Lembur: {resolvedShiftInfo.overtimeCard.durationHours} Jam</span>
                      {resolvedShiftInfo.overtimeCard.reason && (
                        <span className="text-amber-700 truncate">
                          {resolvedShiftInfo.overtimeCard.reason}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            ) : null}
          </div>
        </FormSectionCard>

        <FormSectionCard title="Waktu & Status Kehadiran" bodyClassName="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                Jam Masuk
              </label>
              <div className="relative group">
                <div className="w-full py-3.5 px-2 bg-[#f3f6fa] hover:bg-slate-100/90 border border-slate-200/90 rounded-2xl flex items-center justify-center cursor-pointer transition-all shadow-2xs group-hover:border-slate-300">
                  <div className="text-xl sm:text-2xl font-bold text-slate-900 tracking-wider text-center select-none">
                    {formData.checkIn || '08:00'}
                  </div>
                </div>
                <input
                  type="time"
                  value={formData.checkIn || ''}
                  onChange={(e) => handleCheckInChange(e.target.value)}
                  onClick={(e) => {
                    try {
                      e.currentTarget.showPicker?.();
                    } catch {
                      /* noop */
                    }
                  }}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  title="Klik untuk memilih jam masuk"
                />
              </div>
            </div>

            <div>
              <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                Jam Pulang
              </label>
              <div className="relative group">
                <div className="w-full py-3.5 px-2 bg-[#f3f6fa] hover:bg-slate-100/90 border border-slate-200/90 rounded-2xl flex items-center justify-center cursor-pointer transition-all shadow-2xs group-hover:border-slate-300">
                  <div className="text-xl sm:text-2xl font-bold text-slate-900 tracking-wider text-center select-none">
                    {formData.checkOut || '17:00'}
                  </div>
                </div>
                <input
                  type="time"
                  value={formData.checkOut || ''}
                  onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })}
                  onClick={(e) => {
                    try {
                      e.currentTarget.showPicker?.();
                    } catch {
                      /* noop */
                    }
                  }}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  title="Klik untuk memilih jam pulang"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                Status Kehadiran
              </label>
              <Select
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value as PresensiFormData['status'],
                  })
                }
                options={[
                  { value: 'Present', label: 'Hadir Tepat Waktu (Present)' },
                  { value: 'Late', label: 'Terlambat (Late)' },
                  { value: 'WFH', label: 'Work From Home (WFH)' },
                  { value: 'Sick', label: 'Sakit (Sick)' },
                  { value: 'Leave', label: 'Cuti / Izin (Leave)' },
                  { value: 'Absent', label: 'Alpa / Tidak Hadir (Absent)' },
                ]}
              />
            </div>

            <div>
              <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                Keterangan
              </label>
              <Input
                type="text"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="text-xs sm:text-sm"
              />
            </div>
          </div>
        </FormSectionCard>
      </form>

      <FormSaveBar
        type="submit"
        form="presensi-manual-form"
        label={editingAttendance ? 'Simpan' : 'Buat Presensi'}
        loading={isSaving}
      />
    </div>
  );
}

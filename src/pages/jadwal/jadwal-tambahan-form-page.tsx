import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, Calendar, Minus, Plus, X } from 'lucide-react';
import { db } from '../../db/database';
import { ShiftSchedule, WorkShift } from '../../types';
import {
  FormSectionCard,
  FormHeaderActions,
  FormSaveBar,
  Textarea,
} from '../../components/ui';
import { PageHeaderTitle, HideBottomNav } from '../../context/mobile-nav-context';
import { useScrollToTop } from '../../components/layout/scroll-to-top';
import { RouteLoadingIndicator } from '../../components/ui/route-loading-indicator';
import {
  getAttendanceConfig,
  FIVE_DEFAULT_SHIFTS,
} from '../../services/attendance-config-service';
import { getEffectiveShiftForEmployee } from '../../services/roster-service';
import {
  createExtraShift,
  deleteExtraShift,
  isShiftOff,
  resolveWageCategory,
} from '../../services/shift-service';
import { EmployeeCombobox } from './combobox-karyawan-tambahan';
import { renderShiftBadge } from './shift-badge-helper';

const formatShortDateIndo = (dateStr?: string) => {
  if (!dateStr) return '';
  const cleanStr = dateStr.split('T')[0];
  const parts = cleanStr.split('-');
  if (parts.length === 3) {
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'Mei',
      'Jun',
      'Jul',
      'Agu',
      'Sep',
      'Okt',
      'Nov',
      'Des',
    ];
    const y = parts[0];
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    if (!isNaN(m) && !isNaN(d) && months[m]) {
      return `${d} ${months[m]} ${y}`;
    }
  }
  return dateStr;
};

export function JadwalTambahanFormPage() {
  useScrollToTop();
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams<{ id?: string }>();
  const isEdit = Boolean(id);
  const backTo =
    (location.state as { backTo?: string } | null)?.backTo ||
    (isEdit ? `/jadwal/tambahan/${id}` : '/jadwal?tab=lembur');

  const activeConfig = useLiveQuery(() => getAttendanceConfig(), []);
  const editingExtra = useLiveQuery(async () => {
    if (!id || !db.extraShifts) return null;
    try {
      return (await db.extraShifts.get(id)) || null;
    } catch {
      return null;
    }
  }, [id]);
  const employees =
    useLiveQuery(async () => {
      try {
        return await db.employees.toArray();
      } catch {
        return [];
      }
    }, []) || [];
  const shiftSchedules =
    useLiveQuery(async () => {
      try {
        return await db.shiftSchedules.toArray();
      } catch {
        return [];
      }
    }, []) || [];

  const availableShifts = useMemo(
    () =>
      activeConfig?.shifts && activeConfig.shifts.length > 0
        ? activeConfig.shifts
        : FIVE_DEFAULT_SHIFTS,
    [activeConfig]
  );

  const getShiftBadge = useCallback(
    (shiftId: string, shiftNameStr?: string) =>
      renderShiftBadge(availableShifts, shiftId, shiftNameStr),
    [availableShifts]
  );

  const customSchedulesMap = useMemo(() => {
    const map = new Map<string, ShiftSchedule>();
    shiftSchedules.forEach((s) => {
      map.set(`${s.employeeId}_${s.date}`, s);
    });
    return map;
  }, [shiftSchedules]);

  const [extraEmp, setExtraEmp] = useState('');
  const [extraWorkDate, setExtraWorkDate] = useState('');
  const [selectedExtraShiftId, setSelectedExtraShiftId] = useState('');
  const [durationHours, setDurationHours] = useState<number>(2);
  const [customStartTime, setCustomStartTime] = useState('17:00');
  const [customEndTime, setCustomEndTime] = useState('20:00');
  const [extraReason, setExtraReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (activeConfig === undefined || initialized) return;
    if (isEdit) {
      if (editingExtra === undefined) return;
      if (editingExtra) {
        setExtraEmp(editingExtra.employeeId || '');
        setExtraWorkDate(editingExtra.workDate || '');
        setSelectedExtraShiftId(
          editingExtra.shiftId === 'HOURLY' ? 'HOURLY' : editingExtra.shiftId || ''
        );
        setDurationHours(editingExtra.durationHours || 1);
        setCustomStartTime(editingExtra.customStartTime || '17:00');
        setCustomEndTime(editingExtra.customEndTime || '20:00');
        setExtraReason(editingExtra.reason || '');
      }
      setInitialized(true);
    } else {
      const minMins = activeConfig?.minimumOvertimeMinutes;
      setDurationHours(minMins ? Math.max(1, Math.round(minMins / 60)) : 2);
      setInitialized(true);
    }
  }, [activeConfig, editingExtra, initialized, isEdit]);

  const selectedEmpObj = useMemo(
    () => employees.find((e) => e.id === extraEmp),
    [employees, extraEmp]
  );

  const isNonShiftEmployee = useMemo(() => {
    if (!selectedEmpObj) return false;
    const systemType = activeConfig?.systemType || 'normal';
    if (systemType === 'normal') return true;
    const deptAssign = activeConfig?.departmentAssignments?.find(
      (d) => d.departmentId === selectedEmpObj.departmentId
    );
    if (!deptAssign || deptAssign.mode === 'normal' || !deptAssign.shiftPatternId) {
      return true;
    }
    return false;
  }, [selectedEmpObj, activeConfig]);

  const detectedMandatoryShift = useMemo(() => {
    if (!selectedEmpObj || !extraWorkDate) return null;
    return getEffectiveShiftForEmployee(
      selectedEmpObj,
      extraWorkDate,
      activeConfig || null,
      customSchedulesMap
    );
  }, [selectedEmpObj, extraWorkDate, activeConfig, customSchedulesMap]);

  const allowedExtraShifts = useMemo(() => {
    if (isNonShiftEmployee || !detectedMandatoryShift) return availableShifts;
    const mandatoryId = detectedMandatoryShift.shiftId;
    return availableShifts.map((s) => ({
      ...s,
      isDisabled: !detectedMandatoryShift.isOff && s.id === mandatoryId,
    }));
  }, [availableShifts, detectedMandatoryShift, isNonShiftEmployee]);

  useEffect(() => {
    if (isNonShiftEmployee) {
      setSelectedExtraShiftId('HOURLY');
    } else if (selectedExtraShiftId === 'HOURLY') {
      setSelectedExtraShiftId('');
    } else if (
      selectedExtraShiftId &&
      allowedExtraShifts.find(
        (s) => s.id === selectedExtraShiftId && 'isDisabled' in s && s.isDisabled
      )
    ) {
      setSelectedExtraShiftId('');
    }
  }, [allowedExtraShifts, isNonShiftEmployee, selectedExtraShiftId]);

  const dayMode = activeConfig?.overtimeConfig?.dayMode || 'separate';

  const handleSaveExtra = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!extraEmp) {
      setErrorMsg('Silakan pilih karyawan terlebih dahulu.');
      return;
    }
    if (!extraWorkDate) {
      setErrorMsg('Silakan pilih tanggal kerja tambahan.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEdit && id) {
        await deleteExtraShift(id);
      }

      if (isNonShiftEmployee) {
        const isOff = detectedMandatoryShift
          ? detectedMandatoryShift.isOff
          : isShiftOff(undefined, undefined);
        const mandShiftId = isOff ? 'OFF' : detectedMandatoryShift?.shiftId || 'NORMAL';
        const mandShiftName =
          detectedMandatoryShift?.shiftName || (isOff ? 'Libur (OFF)' : 'Jam Kerja Normal');
        const wageCategory = resolveWageCategory(
          { mandatoryShiftId: mandShiftId, mandatoryShiftName: mandShiftName },
          activeConfig,
          dayMode
        );

        await createExtraShift({
          employeeId: extraEmp,
          workDate: extraWorkDate,
          shiftId: 'HOURLY',
          shiftName: `Lembur / Jam Tambahan (${Math.round(Number(durationHours) || 1)} Jam)`,
          extraType: 'hourly',
          durationHours: Math.round(Number(durationHours) || 1),
          customStartTime,
          customEndTime,
          isNonShiftEmployee: true,
          mandatoryShiftId: mandShiftId,
          mandatoryShiftName: mandShiftName,
          wageCategory,
          reason: extraReason.trim(),
        });
      } else {
        const chosenShift = availableShifts.find((s) => s.id === selectedExtraShiftId);
        if (!chosenShift) {
          setErrorMsg('Silakan pilih shift tambahan yang valid.');
          setIsSubmitting(false);
          return;
        }

        const calculatedHours = Math.round(Number(durationHours) || 8);
        let calculatedExtraType: 'full_shift' | 'half_shift' | 'custom_hours' = 'custom_hours';
        if (calculatedHours === 8) calculatedExtraType = 'full_shift';
        else if (calculatedHours === 4) calculatedExtraType = 'half_shift';

        const isOff = detectedMandatoryShift
          ? detectedMandatoryShift.isOff
          : isShiftOff(undefined, undefined);
        const mandShiftId =
          detectedMandatoryShift?.shiftId || (isOff ? 'shift-off' : 'shift-reguler');
        const mandShiftName =
          detectedMandatoryShift?.shiftName || (isOff ? 'Libur (OFF)' : 'Shift Wajib');
        const wageCategory = resolveWageCategory(
          { mandatoryShiftId: mandShiftId, mandatoryShiftName: mandShiftName },
          activeConfig,
          dayMode
        );

        await createExtraShift({
          employeeId: extraEmp,
          workDate: extraWorkDate,
          shiftId: chosenShift.id,
          shiftName: chosenShift.name,
          extraType: calculatedExtraType,
          durationHours: calculatedHours,
          customStartTime: chosenShift.startTime,
          customEndTime: chosenShift.endTime,
          isNonShiftEmployee: false,
          mandatoryShiftId: mandShiftId,
          mandatoryShiftName: mandShiftName,
          wageCategory,
          reason: extraReason.trim(),
        });
      }

      // Since edit deletes & recreates with new UUID, navigate back to list
      navigate('/jadwal?tab=lembur', { replace: true });
    } catch (err) {
      console.error(err);
      setErrorMsg('Terjadi kesalahan saat menyimpan shift tambahan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    setIsSubmitting(true);
    try {
      await deleteExtraShift(id);
      navigate('/jadwal?tab=lembur', { replace: true });
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menghapus shift tambahan.');
      setConfirmDelete(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isEdit && editingExtra === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Edit Lembur"
          subtitle="Formulir penjadwalan lembur"
          onBack={() => navigate('/jadwal?tab=lembur')}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat formulir lembur..." />
      </div>
    );
  }

  if (isEdit && editingExtra === null) {
    return (
      <div className="w-full flex-1 flex flex-col space-y-4">
        <HideBottomNav />
        <PageHeaderTitle
          title="Edit Lembur"
          subtitle="Data tidak ditemukan"
          onBack={() => navigate('/jadwal?tab=lembur')}
          hideHamburger={true}
        />
        <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center">
          <p className="text-sm font-semibold text-slate-700">
            Catatan shift tambahan tidak ditemukan.
          </p>
        </div>
      </div>
    );
  }

  const isNormalMode = (activeConfig?.systemType || 'normal') === 'normal';
  const shiftList = availableShifts
    .filter(
      (s: WorkShift) =>
        s.id !== 'OFF' && s.code !== 'OFF' && !s.isOff && s.name?.toUpperCase() !== 'OFF'
    )
    .filter(
      (s: WorkShift) =>
        !detectedMandatoryShift ||
        detectedMandatoryShift.isOff ||
        s.id !== detectedMandatoryShift.shiftId
    );
  const displayList = selectedExtraShiftId
    ? shiftList.filter((s: WorkShift) => s.id === selectedExtraShiftId)
    : shiftList;

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 animate-in fade-in duration-200">
      <HideBottomNav />
      <PageHeaderTitle
        title={
          isEdit
            ? isNormalMode
              ? 'Edit Lembur'
              : 'Edit Shift Tambahan'
            : isNormalMode
            ? 'Buat Lembur'
            : 'Buat Shift Tambahan'
        }
        subtitle="Penetapan lembur & upah ekstra"
        onBack={() => navigate(backTo)}
        hideHamburger={true}
      />
      {isEdit && editingExtra && (
        <FormHeaderActions
          onDelete={() => setConfirmDelete(true)}
          deleteDisabled={isSubmitting}
          confirmingDelete={confirmDelete}
          onConfirmDelete={handleDelete}
          onCancelDelete={() => setConfirmDelete(false)}
        />
      )}

      <form
        id="jadwal-tambahan-form"
        onSubmit={handleSaveExtra}
        className="w-full space-y-5"
      >
      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center justify-between gap-2">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-rose-500 hover:text-rose-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <FormSectionCard title="Karyawan & Jadwal Lembur" bodyClassName="space-y-4 text-xs">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 min-w-0 items-end">
          <div className="min-w-0">
            <EmployeeCombobox
              label="Nama Karyawan"
              value={extraEmp}
              onChange={(empId) => setExtraEmp(empId)}
              employees={employees}
              placeholder=""
            />
          </div>

          <div className="min-w-0">
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Tanggal Lembur <span className="text-rose-500">*</span>
            </label>
            <div className="relative group">
              <div className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-[#f3f6fa] flex items-center justify-between text-xs font-medium cursor-pointer group-hover:border-slate-400 transition-colors">
                <span className={extraWorkDate ? 'text-slate-800' : 'text-slate-400'}>
                  {extraWorkDate ? formatShortDateIndo(extraWorkDate) : ''}
                </span>
                <Calendar className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" />
              </div>
              <input
                type="date"
                required
                value={extraWorkDate}
                onChange={(e) => setExtraWorkDate(e.target.value)}
                onClick={(e) => {
                  try {
                    e.currentTarget.showPicker?.();
                  } catch {
                    // ignore
                  }
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
            </div>
          </div>

          <div className="min-w-0">
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Durasi <span className="text-rose-500">*</span>
            </label>
            <div className="flex items-center h-10 rounded-xl border border-slate-300 bg-[#f3f6fa] overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition-all shadow-2xs">
              <button
                type="button"
                onClick={() =>
                  setDurationHours((prev) => Math.max(1, (Number(prev) || 1) - 1))
                }
                disabled={durationHours <= 1}
                className="w-10 h-full flex items-center justify-center bg-slate-100/90 text-slate-700 hover:text-slate-950 hover:bg-slate-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed border-r border-slate-200 transition-colors shrink-0"
                title="Kurangi Durasi"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <div className="relative flex-1 h-full min-w-0 flex items-center justify-center">
                <input
                  type="number"
                  required
                  min={1}
                  step={1}
                  value={durationHours}
                  onChange={(e) =>
                    setDurationHours(Math.max(1, parseInt(e.target.value, 10) || 1))
                  }
                  className="w-full h-full text-center text-xs font-bold text-slate-900 bg-transparent outline-none pr-8 pl-3 box-border"
                />
                <span className="absolute right-3 text-xs font-semibold text-slate-400 pointer-events-none select-none">
                  Jam
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDurationHours((prev) => (Number(prev) || 0) + 1)}
                className="w-10 h-full flex items-center justify-center bg-slate-100/90 text-slate-700 hover:text-slate-950 hover:bg-slate-200 cursor-pointer border-l border-slate-200 transition-colors shrink-0"
                title="Tambah Durasi"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </FormSectionCard>

      {extraEmp && extraWorkDate && (
        <FormSectionCard title="Pilihan Shift Tambahan" bodyClassName="space-y-2.5 text-xs">
          {selectedEmpObj && isNonShiftEmployee ? (
            <div className="p-3.5 rounded-xl border border-blue-500 bg-blue-50/40 ring-1 ring-blue-400/50 shadow-xs grid grid-cols-3 items-center min-w-0">
              <div className="flex justify-start items-center min-w-0">
                {detectedMandatoryShift?.isOff
                  ? getShiftBadge('shift-off', 'Libur (OFF)')
                  : getShiftBadge(
                      'NORMAL',
                      detectedMandatoryShift?.shiftName || 'Jam Kerja Normal'
                    )}
              </div>
              <div className="flex justify-center items-center">
                {detectedMandatoryShift?.isOff ? (
                  <ArrowRight className="w-4 h-4 text-blue-600 shrink-0" />
                ) : (
                  <Plus className="w-4 h-4 text-blue-600 shrink-0" />
                )}
              </div>
              <div className="flex justify-end items-center min-w-0">
                {getShiftBadge('HOURLY', `Lembur (${Math.round(durationHours)} Jam)`)}
              </div>
            </div>
          ) : shiftList.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-400 italic bg-slate-50 border border-slate-200 rounded-xl">
              Tidak ada pilihan shift tambahan yang tersedia.
            </div>
          ) : (
            <div className="space-y-2">
              {displayList.map((s: WorkShift) => {
                const isSelected = selectedExtraShiftId === s.id;
                const isOffDate =
                  !detectedMandatoryShift ||
                  detectedMandatoryShift.isOff ||
                  detectedMandatoryShift.shiftId === 'OFF';

                return (
                  <div
                    key={s.id}
                    onClick={() => setSelectedExtraShiftId(isSelected ? '' : s.id)}
                    className={`grid grid-cols-3 items-center p-3 rounded-xl border transition-all cursor-pointer min-w-0 ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/40 ring-1 ring-blue-400/50 shadow-xs font-semibold'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex justify-start items-center gap-1.5 min-w-0 truncate">
                      {!isOffDate && detectedMandatoryShift
                        ? getShiftBadge(
                            detectedMandatoryShift.shiftId,
                            detectedMandatoryShift.shiftName
                          )
                        : getShiftBadge('OFF', 'OFF')}
                    </div>

                    <div className="flex justify-center items-center shrink-0">
                      {isOffDate ? (
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                      ) : (
                        <Plus className="w-4 h-4 text-blue-600 shrink-0" />
                      )}
                    </div>

                    <div className="flex justify-end items-center gap-1.5 min-w-0 truncate">
                      {getShiftBadge(s.id, s.code || s.name)}
                    </div>
                  </div>
                );
              })}
              {selectedExtraShiftId && (
                <p className="text-[11px] text-slate-500 italic text-center pt-1">
                  Klik ulang pilihan untuk membatalkan dan menampilkan daftar lengkap
                </p>
              )}
            </div>
          )}
        </FormSectionCard>
      )}

      <FormSectionCard title="Keterangan" bodyClassName="space-y-2 text-xs">
        <Textarea
          aria-label="Keterangan lembur"
          value={extraReason}
          onChange={(e) => setExtraReason(e.target.value)}
        />
      </FormSectionCard>
      </form>

      <FormSaveBar
        type="submit"
        form="jadwal-tambahan-form"
        label={isEdit ? 'Simpan' : 'Buat Jadwal Tambahan'}
        disabled={
          !extraEmp ||
          !extraWorkDate ||
          (!isNonShiftEmployee && !selectedExtraShiftId)
        }
        loading={isSubmitting}
      />
    </div>
  );
}

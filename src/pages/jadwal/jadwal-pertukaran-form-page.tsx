import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRightLeft,
  Building2,
  Info,
  Pencil,
  User,
  X,
} from 'lucide-react';
import { db } from '../../db/database';
import { ShiftSchedule, ShiftSwapInitiator, ShiftSwapType } from '../../types';
import {
  FormSectionCard,
  FormHeaderActions,
  FormSaveBar,
  Textarea,
} from '../../components/ui';
import {
  PageHeaderTitle,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { useScrollToTop } from '../../components/layout/scroll-to-top';
import { RouteLoadingIndicator } from '../../components/ui/route-loading-indicator';
import {
  getAttendanceConfig,
  FIVE_DEFAULT_SHIFTS,
} from '../../services/attendance-config-service';
import { getEffectiveShiftForEmployee } from '../../services/roster-service';
import {
  createShiftSwap,
  deleteShiftSwap,
  updateShiftSwap,
  validateGantiShift,
  validateTukarOff,
  validateTukarShift,
} from '../../services/shift-service';
import {
  formatHariTanggalIndo,
  getEmployeePosDept,
  isSameShiftType,
} from './utils-pertukaran-helper';
import { FormGantiShift } from './form-ganti-shift';
import { FormTukarShift } from './form-tukar-shift';
import { FormTukarOff } from './form-tukar-off';
import { renderShiftBadge } from './shift-badge-helper';

export function JadwalPertukaranFormPage() {
  useScrollToTop();
  const navigate = useNavigate();
  const location = useLocation();
  const { swapId } = useParams<{ swapId?: string }>();
  const [searchParams] = useSearchParams();

  const isEditRoute = Boolean(swapId) && location.pathname.endsWith('/edit');
  const isViewRoute = Boolean(swapId) && !isEditRoute;
  const backTo =
    (location.state as { backTo?: string } | null)?.backTo ||
    (isEditRoute ? `/jadwal/pertukaran/${swapId}` : '/jadwal?tab=tukar-shift');

  const queryEmpId = searchParams.get('employeeId') || '';
  const queryDate = searchParams.get('date') || '';
  const isEmp1Locked = searchParams.get('locked') === '1' && !isEditRoute && !isViewRoute;
  const queryIsOff = searchParams.get('isOff') === '1';
  const queryShiftId = searchParams.get('shiftId') || '';

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  const activeConfig = useLiveQuery(() => getAttendanceConfig(), []);
  const employees =
    useLiveQuery(async () => {
      try {
        return await db.employees.toArray();
      } catch {
        return [];
      }
    }, []) || [];
  const departments =
    useLiveQuery(async () => {
      try {
        return await db.departments.toArray();
      } catch {
        return [];
      }
    }, []) || [];
  const positions =
    useLiveQuery(async () => {
      try {
        return await db.positions.toArray();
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
  const selectedSwap = useLiveQuery(async () => {
    if (!swapId || !db.shiftSwaps) return null;
    try {
      return (await db.shiftSwaps.get(swapId)) || null;
    } catch {
      return null;
    }
  }, [swapId]);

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

  const empMap = useMemo(() => new Map(employees.map((e) => [e.id, e])), [employees]);
  const deptMap = useMemo(() => new Map(departments.map((d) => [d.id, d.name])), [departments]);
  const posMap = useMemo(() => new Map(positions.map((p) => [p.id, p.name])), [positions]);

  const customSchedulesMap = useMemo(() => {
    const map = new Map<string, ShiftSchedule>();
    shiftSchedules.forEach((s) => {
      map.set(`${s.employeeId}_${s.date}`, s);
    });
    return map;
  }, [shiftSchedules]);

  // Form state
  const [swapType, setSwapType] = useState<ShiftSwapType>('ganti_shift');
  const [initiator, setInitiator] = useState<ShiftSwapInitiator>('Employee');
  const [selectedEmp1, setSelectedEmp1] = useState('');
  const [date1, setDate1] = useState('');
  const [selectedEmp2, setSelectedEmp2] = useState('');
  const [date2, setDate2] = useState('');
  const [isSameDateTukarShift, setIsSameDateTukarShift] = useState(false);
  const [targetShiftChoice, setTargetShiftChoice] = useState('');
  const [, setGantiShiftTargetDate] = useState('');
  const [swapReason, setSwapReason] = useState('');
  const [showCategoryInfo, setShowCategoryInfo] = useState(false);
  const [showTukarOffRules, setShowTukarOffRules] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [initializedKey, setInitializedKey] = useState<string>('');

  // Initialize form from either edit record or query params
  useEffect(() => {
    if (isViewRoute) return;
    if (isEditRoute) {
      if (!selectedSwap) return;
      const key = `edit:${selectedSwap.id}`;
      if (initializedKey === key) return;

      const rawType = selectedSwap.swapType || 'ganti_shift';
      const normalizedType: ShiftSwapType =
        rawType === 'peer_to_peer'
          ? 'tukar_shift'
          : rawType === 'self_date_swap'
          ? 'tukar_off'
          : rawType === 'direct_shift_change'
          ? 'ganti_shift'
          : (rawType as ShiftSwapType);

      setSwapType(normalizedType);
      setInitiator(selectedSwap.initiator || 'Employee');
      setSelectedEmp1(selectedSwap.requesterEmployeeId || '');
      setDate1(selectedSwap.requesterDate || todayStr);
      setSelectedEmp2(selectedSwap.targetEmployeeId || '');
      setDate2(selectedSwap.targetDate || todayStr);
      setIsSameDateTukarShift(
        Boolean(
          selectedSwap.requesterDate &&
            selectedSwap.targetDate &&
            selectedSwap.requesterDate === selectedSwap.targetDate
        )
      );
      setGantiShiftTargetDate(selectedSwap.targetDate || selectedSwap.requesterDate || todayStr);
      setTargetShiftChoice(
        selectedSwap.targetShiftId || availableShifts[0]?.id || 'shift-1-pagi'
      );
      setSwapReason(selectedSwap.reason || '');
      setInitializedKey(key);
    } else {
      const key = `create:${queryEmpId}:${queryDate}:${queryIsOff}:${queryShiftId}`;
      if (initializedKey === key) return;
      if (queryEmpId) {
        setSelectedEmp1(queryEmpId);
        setDate1(queryDate || todayStr);
        setDate2(queryDate || todayStr);
        setGantiShiftTargetDate(queryDate || todayStr);
        if (queryIsOff) {
          setSwapType('tukar_off');
          const firstNonOff =
            availableShifts.find((s) => !s.isOff && s.id !== 'OFF')?.id ||
            availableShifts[0]?.id ||
            '';
          setTargetShiftChoice(firstNonOff);
        } else {
          setSwapType('ganti_shift');
          const defaultTarget =
            availableShifts.find((s) => s.id !== queryShiftId && !s.isOff)?.id ||
            availableShifts[0]?.id ||
            '';
          setTargetShiftChoice(defaultTarget);
        }
      }
      setInitializedKey(key);
    }
  }, [
    availableShifts,
    initializedKey,
    isEditRoute,
    isViewRoute,
    queryDate,
    queryEmpId,
    queryIsOff,
    queryShiftId,
    selectedSwap,
    todayStr,
  ]);

  const effectiveDate2 =
    (swapType === 'tukar_shift' || swapType === 'peer_to_peer') && isSameDateTukarShift
      ? date1
      : date2;

  const emp1Obj = useMemo(() => empMap.get(selectedEmp1), [empMap, selectedEmp1]);
  const detectedShift1 = useMemo(() => {
    if (!emp1Obj || !date1) return null;
    return getEffectiveShiftForEmployee(emp1Obj, date1, activeConfig || null, customSchedulesMap);
  }, [emp1Obj, date1, activeConfig, customSchedulesMap]);

  const emp2Obj = useMemo(() => empMap.get(selectedEmp2), [empMap, selectedEmp2]);
  const detectedShift2Peer = useMemo(() => {
    if (
      !emp2Obj ||
      !effectiveDate2 ||
      (swapType !== 'tukar_shift' && swapType !== 'peer_to_peer')
    )
      return null;
    return getEffectiveShiftForEmployee(
      emp2Obj,
      effectiveDate2,
      activeConfig || null,
      customSchedulesMap
    );
  }, [emp2Obj, effectiveDate2, swapType, activeConfig, customSchedulesMap]);

  const detectedShift2Self = useMemo(() => {
    if (!emp1Obj || !date2 || (swapType !== 'tukar_off' && swapType !== 'self_date_swap'))
      return null;
    return getEffectiveShiftForEmployee(emp1Obj, date2, activeConfig || null, customSchedulesMap);
  }, [emp1Obj, date2, swapType, activeConfig, customSchedulesMap]);

  const employeesForEmp2 = useMemo(
    () => employees.filter((emp) => emp.id !== selectedEmp1),
    [employees, selectedEmp1]
  );

  const isHasIdenticalShiftError = useMemo(() => {
    if (
      (swapType === 'tukar_shift' || swapType === 'peer_to_peer') &&
      detectedShift1 &&
      detectedShift2Peer
    ) {
      return isSameShiftType(detectedShift1, detectedShift2Peer);
    }
    return false;
  }, [swapType, detectedShift1, detectedShift2Peer]);

  const tukarOffShiftList = useMemo(() => {
    const activeWorkingShifts = availableShifts.filter(
      (s) =>
        !s.isOff &&
        s.id !== 'OFF' &&
        s.name.toLowerCase() !== 'off' &&
        !s.name.toLowerCase().includes('libur')
    );
    const isDate1Off = detectedShift1?.isOff || detectedShift1?.shiftId === 'OFF';
    if (!isDate1Off) {
      return activeWorkingShifts.filter((s) => {
        if (detectedShift2Self) {
          const sObj = {
            shiftId: s.id,
            shiftName: s.name,
            code: s.code || s.id,
            isOff: s.isOff,
          };
          if (isSameShiftType(sObj, detectedShift2Self)) return false;
        }
        return true;
      });
    }
    return activeWorkingShifts;
  }, [availableShifts, detectedShift1, detectedShift2Self]);

  const filteredGantiShifts = useMemo(() => {
    return availableShifts.filter((s) => {
      if (
        s.id === 'OFF' ||
        s.isOff ||
        s.name.toLowerCase() === 'off' ||
        s.name.toLowerCase().includes('libur')
      ) {
        return false;
      }
      if (detectedShift1) {
        if (s.id === detectedShift1.shiftId) return false;
        if (
          detectedShift1.shiftName &&
          s.name.toLowerCase() === detectedShift1.shiftName.toLowerCase()
        ) {
          return false;
        }
      }
      return true;
    });
  }, [availableShifts, detectedShift1]);

  useEffect(() => {
    if (isViewRoute) return;
    if (swapType === 'ganti_shift' || swapType === 'direct_shift_change') {
      if (targetShiftChoice && !filteredGantiShifts.some((s) => s.id === targetShiftChoice)) {
        setTargetShiftChoice('');
      }
    }
  }, [swapType, targetShiftChoice, filteredGantiShifts, isViewRoute]);

  useEffect(() => {
    if (isViewRoute) return;
    if (swapType === 'tukar_off' || swapType === 'self_date_swap') {
      if (targetShiftChoice && !tukarOffShiftList.some((s) => s.id === targetShiftChoice)) {
        setTargetShiftChoice('');
      }
    }
  }, [swapType, targetShiftChoice, tukarOffShiftList, isViewRoute]);

  const handleDelete = async () => {
    if (!selectedSwap) return;
    setErrorMsg(null);
    try {
      await deleteShiftSwap(selectedSwap.id);
      navigate('/jadwal?tab=tukar-shift', { replace: true });
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menghapus pencatatan pertukaran shift.');
    }
  };

  const handleSaveSwap = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedEmp1) {
      setErrorMsg('Silakan pilih karyawan terlebih dahulu.');
      return;
    }
    if (!detectedShift1) {
      setErrorMsg('Gagal mendeteksi jadwal asal untuk karyawan pada tanggal yang dipilih.');
      return;
    }

    const isEditing = isEditRoute && selectedSwap;

    if (swapType === 'ganti_shift' || swapType === 'direct_shift_change') {
      const valResult = validateGantiShift(
        selectedEmp1,
        date1,
        detectedShift1,
        targetShiftChoice
      );
      if (!valResult.isValid) {
        setErrorMsg(valResult.errorMessage || 'Data ganti shift tidak valid.');
        return;
      }

      setIsSubmitting(true);
      try {
        const payload = {
          swapType: 'ganti_shift' as const,
          initiator,
          requestDate: date1,
          requesterEmployeeId: selectedEmp1,
          requesterDate: date1,
          requesterShiftId: detectedShift1.shiftId,
          targetDate: date1,
          targetShiftId: targetShiftChoice,
          reason: swapReason.trim(),
        };
        if (isEditing) {
          await updateShiftSwap(selectedSwap.id, payload);
        } else {
          await createShiftSwap(payload);
        }
        navigate(backTo, { replace: true });
      } catch (err) {
        console.error(err);
        setErrorMsg('Terjadi kesalahan saat menyimpan ganti shift.');
      } finally {
        setIsSubmitting(false);
      }
    } else if (swapType === 'tukar_shift' || swapType === 'peer_to_peer') {
      const valResult = validateTukarShift(
        selectedEmp1,
        date1,
        detectedShift1,
        selectedEmp2,
        effectiveDate2,
        detectedShift2Peer,
        isSameShiftType
      );
      if (!valResult.isValid) {
        setErrorMsg(valResult.errorMessage || 'Data tukar shift tidak valid.');
        return;
      }

      setIsSubmitting(true);
      try {
        const payload = {
          swapType: 'tukar_shift' as const,
          initiator,
          requestDate: date1,
          requesterEmployeeId: selectedEmp1,
          targetEmployeeId: selectedEmp2,
          requesterDate: date1,
          requesterShiftId: detectedShift1.shiftId,
          targetDate: effectiveDate2,
          targetShiftId: detectedShift2Peer!.shiftId,
          reason: swapReason.trim(),
        };
        if (isEditing) {
          await updateShiftSwap(selectedSwap.id, payload);
        } else {
          await createShiftSwap(payload);
        }
        navigate(backTo, { replace: true });
      } catch (err) {
        console.error(err);
        setErrorMsg('Terjadi kesalahan saat menyimpan tukar shift.');
      } finally {
        setIsSubmitting(false);
      }
    } else if (swapType === 'tukar_off' || swapType === 'self_date_swap') {
      const valResult = validateTukarOff(
        selectedEmp1,
        date1,
        detectedShift1,
        date2,
        detectedShift2Self,
        targetShiftChoice
      );
      if (!valResult.isValid) {
        setErrorMsg(valResult.errorMessage || 'Data tukar OFF tidak valid.');
        return;
      }

      setIsSubmitting(true);
      try {
        const payload = {
          swapType: 'tukar_off' as const,
          initiator,
          requestDate: date1,
          requesterEmployeeId: selectedEmp1,
          requesterDate: date1,
          requesterShiftId: detectedShift1.shiftId,
          targetDate: date2,
          targetShiftId: targetShiftChoice || detectedShift2Self!.shiftId,
          reason: swapReason.trim(),
        };
        if (isEditing) {
          await updateShiftSwap(selectedSwap.id, payload);
        } else {
          await createShiftSwap(payload);
        }
        navigate(backTo, { replace: true });
      } catch (err) {
        console.error(err);
        setErrorMsg('Terjadi kesalahan saat menyimpan tukar OFF.');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  if (swapId && selectedSwap === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title={isViewRoute ? 'Rincian Tukar Shift' : isEditRoute ? 'Edit Tukar Shift' : 'Buat Tukar Shift'}
          subtitle="Sesuaikan jadwal kerja dinamis"
          onBack={() => navigate(backTo)}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat data pertukaran shift..." />
      </div>
    );
  }

  if (swapId && selectedSwap === null) {
    return (
      <div className="w-full flex-1 flex flex-col space-y-4">
        <HideBottomNav />
        <PageHeaderTitle
          title="Tukar Shift"
          subtitle="Data tidak ditemukan"
          onBack={() => navigate('/jadwal?tab=tukar-shift')}
          hideHamburger={true}
        />
        <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center">
          <p className="text-sm font-semibold text-slate-700">
            Data pertukaran shift tidak ditemukan.
          </p>
        </div>
      </div>
    );
  }

  // VIEW MODE
  if (isViewRoute && selectedSwap) {
    const emp1 = empMap.get(selectedSwap.requesterEmployeeId);
    const emp2 = selectedSwap.targetEmployeeId
      ? empMap.get(selectedSwap.targetEmployeeId)
      : undefined;
    const d1 = selectedSwap.requesterDate || '';
    const d2 = selectedSwap.targetDate || selectedSwap.requesterDate || '';
    const isOffSwap =
      selectedSwap.swapType === 'tukar_off' ||
      selectedSwap.swapType === 'self_date_swap' ||
      selectedSwap.requesterShiftId === 'OFF' ||
      selectedSwap.targetShiftId === 'OFF';
    const isPeerSwap =
      (selectedSwap.swapType === 'tukar_shift' || selectedSwap.swapType === 'peer_to_peer') &&
      Boolean(selectedSwap.targetEmployeeId);
    const isSameDaySwap = !isPeerSwap && !isOffSwap && Boolean(d1 && d2 && d1 === d2);

    const editAction = (
      <button
        type="button"
        onClick={() =>
          navigate(`/jadwal/pertukaran/${selectedSwap.id}/edit`, {
            state: { backTo: `/jadwal/pertukaran/${selectedSwap.id}` },
          })
        }
        className="h-8 sm:h-9 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-all"
      >
        <Pencil className="w-3.5 h-3.5" />
        <span>Edit</span>
      </button>
    );

    return (
      <div className="w-full flex-1 flex flex-col space-y-5 animate-in fade-in duration-200">
        <HideBottomNav />
        <PageHeaderTitle
          title="Rincian Tukar Shift"
          subtitle="Detail pertukaran jadwal kerja"
          onBack={() => navigate(backTo)}
          hideHamburger={true}
        />
        <FormHeaderActions
          onDelete={() => setConfirmDelete(true)}
          confirmingDelete={confirmDelete}
          onConfirmDelete={handleDelete}
          onCancelDelete={() => setConfirmDelete(false)}
        >
          {editAction}
        </FormHeaderActions>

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

        <FormSectionCard title="Ringkasan Penyesuaian" bodyClassName="space-y-4">
          <div className="flex items-center gap-2 text-xs text-slate-800">
            <span className="text-slate-600 font-medium">Inisiator :</span>
            <span className="font-semibold text-slate-700">
              {selectedSwap.initiator === 'Company'
                ? 'Instruksi Perusahaan (HR)'
                : 'Pengajuan Karyawan'}
            </span>
          </div>

          <div className="p-2.5 bg-slate-100 rounded-lg border border-slate-200 text-center font-bold text-xs tracking-wider uppercase">
            {selectedSwap.swapType === 'ganti_shift' ||
            selectedSwap.swapType === 'direct_shift_change' ? (
              <span className="text-blue-600">GANTI SHIFT</span>
            ) : selectedSwap.swapType === 'tukar_shift' ||
              selectedSwap.swapType === 'peer_to_peer' ? (
              <span className="text-emerald-600">TUKAR SHIFT</span>
            ) : (
              <span className="text-rose-600">TUKAR OFF</span>
            )}
          </div>

          {isPeerSwap ? (
            <div className="space-y-2">
              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs text-center space-y-1">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Karyawan Pemohon
                </div>
                <div className="text-xs text-slate-500">
                  {getEmployeePosDept(emp1, posMap, deptMap)}
                </div>
                <div className="font-bold text-slate-900 text-sm">
                  {emp1?.fullName || selectedSwap.requesterEmployeeId}
                </div>
                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100 text-xs">
                  <span className="text-slate-600 font-medium">{formatHariTanggalIndo(d1)}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-400 text-[10px]">Shift:</span>
                    {getShiftBadge(selectedSwap.requesterShiftId)}
                  </div>
                </div>
              </div>

              <div className="flex justify-center py-0.5">
                <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600">
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                </div>
              </div>

              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs text-center space-y-1">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Karyawan Ditukar
                </div>
                <div className="text-xs text-slate-500">
                  {getEmployeePosDept(emp2, posMap, deptMap)}
                </div>
                <div className="font-bold text-slate-900 text-sm">
                  {emp2?.fullName || selectedSwap.targetEmployeeId || '-'}
                </div>
                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100 text-xs">
                  <span className="text-slate-600 font-medium">{formatHariTanggalIndo(d2)}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-400 text-[10px]">Shift:</span>
                    {getShiftBadge(selectedSwap.targetShiftId || '')}
                  </div>
                </div>
              </div>
            </div>
          ) : isSameDaySwap ? (
            <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2 text-center">
              <div className="text-xs text-slate-500">
                {getEmployeePosDept(emp1, posMap, deptMap)}
              </div>
              <div className="font-bold text-slate-900 text-sm">
                {emp1?.fullName || selectedSwap.requesterEmployeeId}
              </div>
              <div className="text-xs font-semibold text-slate-700 pb-1">
                {formatHariTanggalIndo(d1)}
              </div>
              <div className="flex items-center justify-center gap-3 pt-1">
                <div>{getShiftBadge(selectedSwap.requesterShiftId)}</div>
                <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 shrink-0">
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                </div>
                <div>{getShiftBadge(selectedSwap.targetShiftId || '')}</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs text-center space-y-1">
                <div className="text-xs text-slate-500">
                  {getEmployeePosDept(emp1, posMap, deptMap)}
                </div>
                <div className="font-bold text-slate-900 text-sm">
                  {emp1?.fullName || selectedSwap.requesterEmployeeId}
                </div>
              </div>

              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2.5">
                <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs flex flex-col items-center text-center space-y-1.5 justify-between min-h-[96px]">
                  <div className="text-[10px] font-bold text-slate-900 uppercase tracking-wider">
                    Semula
                  </div>
                  <div>{getShiftBadge(selectedSwap.requesterShiftId)}</div>
                  <div className="text-[11px] text-slate-600 leading-tight pt-0.5">
                    {formatHariTanggalIndo(d1)}
                  </div>
                </div>

                <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 shrink-0">
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                </div>

                <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs flex flex-col items-center text-center space-y-1.5 justify-between min-h-[96px]">
                  <div className="text-[10px] font-bold text-slate-900 uppercase tracking-wider">
                    Terbaru
                  </div>
                  <div>{getShiftBadge(selectedSwap.targetShiftId || 'OFF')}</div>
                  <div className="text-[11px] text-slate-600 leading-tight pt-0.5">
                    {formatHariTanggalIndo(d2)}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1 text-center">
            <div className="text-xs font-bold text-slate-700">Keterangan</div>
            <p className="text-slate-600 text-xs leading-relaxed">
              {selectedSwap.reason || 'Tidak ada catatan tambahan'}
            </p>
          </div>
        </FormSectionCard>
      </div>
    );
  }

  // CREATE / EDIT FORM MODE
  const isSubmitDisabled =
    isSubmitting ||
    isHasIdenticalShiftError ||
    !selectedEmp1 ||
    !detectedShift1 ||
    ((swapType === 'tukar_shift' || swapType === 'peer_to_peer') &&
      (!selectedEmp2 || !detectedShift2Peer)) ||
    ((swapType === 'tukar_off' || swapType === 'self_date_swap') &&
      (!date2 || !detectedShift2Self || !targetShiftChoice)) ||
    ((swapType === 'ganti_shift' || swapType === 'direct_shift_change') &&
      (!targetShiftChoice || detectedShift1.isOff || detectedShift1.shiftId === 'OFF'));

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 animate-in fade-in duration-200">
      <HideBottomNav />
      <PageHeaderTitle
        title={isEditRoute ? 'Edit Tukar Shift' : 'Buat Tukar Shift'}
        subtitle="Sesuaikan jadwal kerja dinamis"
        onBack={() => navigate(backTo)}
        hideHamburger={true}
      />
      {isEditRoute && selectedSwap && (
        <FormHeaderActions
          onDelete={() => setConfirmDelete(true)}
          deleteDisabled={isSubmitting}
          confirmingDelete={confirmDelete}
          onConfirmDelete={handleDelete}
          onCancelDelete={() => setConfirmDelete(false)}
        />
      )}

      <form
        id="jadwal-pertukaran-form"
        onSubmit={handleSaveSwap}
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

      <FormSectionCard title="Inisiator & Kategori" bodyClassName="space-y-4">
        <div>
          <label className="block text-xs font-normal text-slate-500 mb-1.5">
            Inisiator Penyesuaian <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setInitiator('Employee')}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                initiator === 'Employee'
                  ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-400 text-blue-950 font-bold'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs mb-0.5">
                <User className="w-3.5 h-3.5 text-blue-600" />
                <span>Karyawan</span>
              </div>
              <div className="text-[10.5px] text-slate-600 font-medium leading-tight">
                Pengajuan mandiri oleh karyawan
              </div>
            </button>

            <button
              type="button"
              onClick={() => setInitiator('Company')}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                initiator === 'Company'
                  ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-400 text-blue-950 font-bold'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs mb-0.5">
                <Building2 className="w-3.5 h-3.5 text-blue-600" />
                <span>Perusahaan</span>
              </div>
              <div className="text-[10.5px] text-slate-600 font-medium leading-tight">
                Instruksi manajemen / HR
              </div>
            </button>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-normal text-slate-500">
              Kategori Pertukaran <span className="text-rose-500">*</span>
            </label>
            <button
              type="button"
              onClick={() => setShowCategoryInfo((prev) => !prev)}
              className="p-1 text-slate-400 hover:text-slate-600 transition-colors rounded-md hover:bg-slate-100 cursor-pointer"
              title="Panduan Kategori"
            >
              <Info className={`w-4 h-4 ${showCategoryInfo ? 'text-blue-600' : 'text-slate-400'}`} />
            </button>
          </div>

          {showCategoryInfo && (
            <div className="mb-2.5 p-3 bg-slate-100/90 border border-slate-200/80 rounded-xl text-[11px] text-slate-700 space-y-1.5 leading-relaxed animate-in fade-in duration-150">
              <div className="font-bold text-slate-900 text-xs">
                Panduan Kategori Penyesuaian:
              </div>
              <ul className="list-disc pl-4 space-y-1 text-slate-600">
                <li>
                  <strong className="text-slate-900">Ganti Shift:</strong> Mengubah jadwal shift
                  seorang karyawan ke shift lain pada hari kerja yang sama atau berbeda.
                </li>
                <li>
                  <strong className="text-slate-900">Tukar Shift:</strong> Menukar shift kerja
                  antara dua karyawan yang berbeda (Peer-to-Peer).
                </li>
                <li>
                  <strong className="text-slate-900">Tukar Off:</strong> Menukar jadwal hari libur
                  (OFF) dengan jadwal hari kerja untuk karyawan yang sama.
                </li>
              </ul>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setSwapType('ganti_shift')}
              className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                swapType === 'ganti_shift' || swapType === 'direct_shift_change'
                  ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-400 text-blue-950 font-bold'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <span className="text-xs">Ganti Shift</span>
            </button>
            <button
              type="button"
              onClick={() => setSwapType('tukar_shift')}
              className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                swapType === 'tukar_shift' || swapType === 'peer_to_peer'
                  ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-400 text-blue-950 font-bold'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <span className="text-xs">Tukar Shift</span>
            </button>
            <button
              type="button"
              onClick={() => setSwapType('tukar_off')}
              className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                swapType === 'tukar_off' || swapType === 'self_date_swap'
                  ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-400 text-blue-950 font-bold'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <span className="text-xs">Tukar Off</span>
            </button>
          </div>
        </div>
      </FormSectionCard>

      <FormSectionCard title="Detail Penyesuaian Jadwal" bodyClassName="space-y-4 text-xs">
        {(swapType === 'ganti_shift' || swapType === 'direct_shift_change') && (
          <FormGantiShift
            employees={employees}
            selectedEmp1={selectedEmp1}
            setSelectedEmp1={setSelectedEmp1}
            date1={date1}
            setDate1={setDate1}
            setGantiShiftTargetDate={setGantiShiftTargetDate}
            detectedShift1={detectedShift1}
            filteredGantiShifts={filteredGantiShifts}
            targetShiftChoice={targetShiftChoice}
            setTargetShiftChoice={setTargetShiftChoice}
            getShiftBadge={getShiftBadge}
            isEmp1Locked={isEmp1Locked}
          />
        )}

        {(swapType === 'tukar_shift' || swapType === 'peer_to_peer') && (
          <FormTukarShift
            employees={employees}
            employeesForEmp2={employeesForEmp2}
            selectedEmp1={selectedEmp1}
            setSelectedEmp1={setSelectedEmp1}
            selectedEmp2={selectedEmp2}
            setSelectedEmp2={setSelectedEmp2}
            date1={date1}
            setDate1={setDate1}
            date2={date2}
            setDate2={setDate2}
            isSameDateTukarShift={isSameDateTukarShift}
            setIsSameDateTukarShift={setIsSameDateTukarShift}
            detectedShift1={detectedShift1}
            detectedShift2Peer={detectedShift2Peer}
            isHasIdenticalShiftError={isHasIdenticalShiftError}
            getShiftBadge={getShiftBadge}
            isEmp1Locked={isEmp1Locked}
          />
        )}

        {(swapType === 'tukar_off' || swapType === 'self_date_swap') && (
          <FormTukarOff
            employees={employees}
            selectedEmp1={selectedEmp1}
            setSelectedEmp1={setSelectedEmp1}
            date1={date1}
            setDate1={setDate1}
            date2={date2}
            setDate2={setDate2}
            detectedShift1={detectedShift1}
            detectedShift2Self={detectedShift2Self}
            showTukarOffRules={showTukarOffRules}
            setShowTukarOffRules={setShowTukarOffRules}
            tukarOffShiftList={tukarOffShiftList}
            targetShiftChoice={targetShiftChoice}
            setTargetShiftChoice={setTargetShiftChoice}
            getShiftBadge={getShiftBadge}
            isEmp1Locked={isEmp1Locked}
          />
        )}

        <div className="min-w-0">
          <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
            Keterangan
          </label>
          <Textarea
            value={swapReason}
            onChange={(e) => setSwapReason(e.target.value)}
          />
        </div>
      </FormSectionCard>
      </form>

      <FormSaveBar
        type="submit"
        form="jadwal-pertukaran-form"
        label={isEditRoute ? 'Simpan' : 'Simpan Penyesuaian'}
        disabled={isSubmitDisabled}
        loading={isSubmitting}
      />
    </div>
  );
}

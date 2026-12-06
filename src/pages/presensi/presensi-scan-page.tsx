import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Volume2, VolumeX } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Attendance, AttendanceConfig, Employee } from '../../types';
import { db } from '../../db/database';
import { getAttendanceConfig } from '../../services/attendance-config-service';
import { calculateAttendance } from '../../services/attendance-calculator';
import { getPositionName, getDepartmentName } from '../../services/position-service';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { CameraScanner } from './camera-scanner';
import { todayStr } from './utils-helper';
import {
  extractCleanCode,
  formatDateShortNumeric,
  matchEmployeeFromScanCode,
} from './scan-helper';

const MiniToggleSwitch = ({
  checked,
  onChange,
  title,
}: {
  checked: boolean;
  onChange: (val: boolean) => void;
  title: string;
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-4.5 w-8 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
        checked ? 'bg-blue-600' : 'bg-slate-300'
      }`}
      title={title}
      aria-label={title}
    >
      <span
        className={`pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-2xs ring-0 transition duration-200 ease-in-out ${
          checked ? 'translate-x-3.5' : 'translate-x-0'
        }`}
      />
    </button>
  );
};

const playBeep = (type: 'success' | 'warning' | 'error' = 'success') => {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } else if (type === 'warning') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(580, ctx.currentTime);
      osc.frequency.setValueAtTime(440, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    }
  } catch (err) {
    console.warn('Audio feedback fallback:', err);
  }
};

type ScanCardState =
  | {
      type: 'SUCCESS';
      employee: Employee;
      posName: string;
      deptName: string;
      actionType: 'IN' | 'OUT' | 'UPDATE';
      timeStr: string;
      dateStr: string;
      statusText: string;
      verificationStatus: 'VERIFIED';
    }
  | {
      type: 'PENDING_CONFIRMATION';
      employee: Employee;
      posName: string;
      deptName: string;
      actionType: 'IN' | 'OUT' | 'UPDATE';
      timeStr: string;
      dateStr: string;
      statusText: string;
      verificationStatus: 'VERIFIED' | 'NEEDS_VERIFICATION';
      warningReason?: string;
      pendingPayload: Attendance;
    }
  | {
      type: 'ERROR';
      message?: string;
    }
  | null;

export function PresensiScanPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const filterDate = searchParams.get('date') || todayStr;
  const backTo = (location.state as { backTo?: string } | null)?.backTo || '/presensi';

  const employees = useLiveQuery(() => db.employees.toArray()) || [];
  const departments = useLiveQuery(() => db.departments.toArray()) || [];
  const positions = useLiveQuery(() => db.positions.toArray()) || [];
  const liveSettingsRecord = useLiveQuery(() => db.settings.get('attendanceConfig'));

  const [fallbackConfig, setFallbackConfig] = useState<AttendanceConfig | null>(null);
  useEffect(() => {
    getAttendanceConfig().then(setFallbackConfig).catch(() => {});
  }, []);

  const attendanceConfig: AttendanceConfig | null = useMemo(() => {
    if (liveSettingsRecord && (liveSettingsRecord as unknown as AttendanceConfig).systemType) {
      return liveSettingsRecord as unknown as AttendanceConfig;
    }
    return fallbackConfig;
  }, [liveSettingsRecord, fallbackConfig]);

  const deptMap = useMemo(() => new Map(departments.map((d) => [d.id, d.name])), [departments]);
  const posMap = useMemo(() => new Map(positions.map((p) => [p.id, p.name])), [positions]);

  const [manualCode, setManualCode] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [currentTime, setCurrentTime] = useState<Date>(() => new Date());

  const [isAutoType, setIsAutoType] = useState<boolean>(true);
  const [manualType, setManualType] = useState<'IN' | 'OUT'>('IN');

  const [isAutoTime, setIsAutoTime] = useState<boolean>(true);
  const [manualTime, setManualTime] = useState<string>(() =>
    new Date()
      .toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
      .replace(/\./g, ':')
  );

  const [isAutoDate, setIsAutoDate] = useState<boolean>(true);
  const [manualDate, setManualDate] = useState<string>(filterDate || todayStr);

  const [isAutoSubmit, setIsAutoSubmit] = useState<boolean>(true);
  const [scanCardState, setScanCardState] = useState<ScanCardState>(null);

  const cardTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const manualInputRef = useRef<HTMLInputElement | null>(null);
  const isProcessingRef = useRef<boolean>(false);
  const lastCodeScannedRef = useRef<string>('');
  const lastScanTimeRef = useRef<number>(0);

  useEffect(() => {
    setManualDate(filterDate || todayStr);
  }, [filterDate]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => {
      window.clearInterval(timer);
      if (cardTimerRef.current) clearTimeout(cardTimerRef.current);
    };
  }, []);

  const formattedTimeShort = currentTime
    .toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
    .replace(/\./g, ':');

  const processAttendanceScan = useCallback(
    async (rawCode: string) => {
      const cleanCode = extractCleanCode(rawCode);
      if (!cleanCode) return;

      const now = Date.now();
      if (lastCodeScannedRef.current === cleanCode && now - lastScanTimeRef.current < 2500) {
        return;
      }

      if (isProcessingRef.current) return;
      isProcessingRef.current = true;
      lastCodeScannedRef.current = cleanCode;
      lastScanTimeRef.current = now;

      setManualCode(cleanCode);

      const { matchedEmployee, verificationStatus, warningReason } = matchEmployeeFromScanCode(
        cleanCode,
        employees
      );

      const sysTimeShort = new Date()
        .toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
        .replace(/\./g, ':');

      const sysTimeFull = new Date()
        .toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        })
        .replace(/\./g, ':');

      const targetDate = isAutoDate
        ? filterDate || todayStr
        : manualDate || filterDate || todayStr;
      const nowTimeStr = isAutoTime ? sysTimeShort : manualTime || sysTimeShort;
      const nowTimeFull = isAutoTime ? sysTimeFull : `${nowTimeStr}:00`;

      if (!matchedEmployee) {
        if (soundEnabled) playBeep('error');

        if (cardTimerRef.current) clearTimeout(cardTimerRef.current);
        setScanCardState({ type: 'ERROR' });
        cardTimerRef.current = setTimeout(() => {
          setScanCardState(null);
          setManualCode('');
        }, 2000);

        isProcessingRef.current = false;
        return;
      }

      const existingRecord = await db.attendance
        .where('date')
        .equals(targetDate)
        .filter((a) => a.employeeId === matchedEmployee.id)
        .first();

      const dName =
        getDepartmentName(
          deptMap.get(matchedEmployee.departmentId) || matchedEmployee.departmentId,
          matchedEmployee.positionId
        ) || 'Umum';
      const pName =
        getPositionName(matchedEmployee.positionId) ||
        posMap.get(matchedEmployee.positionId) ||
        'Staff';

      let actionType: 'IN' | 'OUT' | 'UPDATE' = 'IN';
      let newCheckIn = existingRecord?.checkIn || '';
      let newCheckOut = existingRecord?.checkOut || '';
      let statusText = 'CHECK IN BERHASIL';

      if (isAutoType) {
        if (!existingRecord || !existingRecord.checkIn) {
          actionType = 'IN';
          newCheckIn = nowTimeStr;
          statusText = 'CHECK IN BERHASIL';
        } else if (existingRecord.checkIn && !existingRecord.checkOut) {
          actionType = 'OUT';
          newCheckOut = nowTimeStr;
          statusText = 'CHECK OUT BERHASIL';
        } else {
          actionType = 'UPDATE';
          newCheckOut = nowTimeStr;
          statusText = 'UPDATE PULANG BERHASIL';
        }
      } else {
        if (manualType === 'IN') {
          actionType = 'IN';
          newCheckIn = nowTimeStr;
          newCheckOut = existingRecord?.checkOut || '';
          statusText = 'CHECK IN (MANUAL) BERHASIL';
        } else {
          actionType = 'OUT';
          newCheckIn = existingRecord?.checkIn || '';
          newCheckOut = nowTimeStr;
          statusText = 'CHECK OUT (MANUAL) BERHASIL';
        }
      }

      const calcResult = calculateAttendance(
        newCheckIn,
        newCheckOut,
        attendanceConfig || {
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
        }
      );

      const payload: Attendance = {
        id: existingRecord ? existingRecord.id : uuidv4(),
        employeeId: matchedEmployee.id,
        date: targetDate,
        checkIn: newCheckIn,
        checkOut: newCheckOut,
        status: calcResult.status as Attendance['status'],
        shiftId: existingRecord?.shiftId,
        shiftName: existingRecord?.shiftName,
        notes: existingRecord?.notes ? existingRecord.notes : `Scan (${actionType})`,
        lateMinutes: calcResult.lateMinutes,
        earlyLeaveMinutes: calcResult.earlyLeaveMinutes,
        overtimeMinutes: calcResult.overtimeMinutes,
        workDurationMinutes: calcResult.workDurationMinutes,
      };

      if (cardTimerRef.current) clearTimeout(cardTimerRef.current);

      if (verificationStatus === 'NEEDS_VERIFICATION') {
        if (soundEnabled) playBeep('warning');
        setScanCardState({
          type: 'PENDING_CONFIRMATION',
          employee: matchedEmployee,
          posName: pName,
          deptName: dName,
          actionType,
          timeStr: nowTimeFull,
          dateStr: targetDate,
          statusText,
          verificationStatus: 'NEEDS_VERIFICATION',
          warningReason,
          pendingPayload: payload,
        });
      } else if (isAutoSubmit) {
        if (soundEnabled) playBeep('success');
        await db.attendance.put(payload);

        setScanCardState({
          type: 'SUCCESS',
          employee: matchedEmployee,
          posName: pName,
          deptName: dName,
          actionType,
          timeStr: nowTimeFull,
          dateStr: targetDate,
          statusText,
          verificationStatus: 'VERIFIED',
        });

        cardTimerRef.current = setTimeout(() => {
          setScanCardState(null);
          setManualCode('');
        }, 2000);
      } else {
        if (soundEnabled) playBeep('success');
        setScanCardState({
          type: 'PENDING_CONFIRMATION',
          employee: matchedEmployee,
          posName: pName,
          deptName: dName,
          actionType,
          timeStr: nowTimeFull,
          dateStr: targetDate,
          statusText,
          verificationStatus: 'VERIFIED',
          pendingPayload: payload,
        });
      }

      isProcessingRef.current = false;
    },
    [
      employees,
      filterDate,
      attendanceConfig,
      deptMap,
      posMap,
      soundEnabled,
      isAutoType,
      manualType,
      isAutoTime,
      manualTime,
      isAutoDate,
      manualDate,
      isAutoSubmit,
    ]
  );

  const handleConfirmManualSubmit = async () => {
    if (!scanCardState || scanCardState.type !== 'PENDING_CONFIRMATION') return;

    try {
      await db.attendance.put(scanCardState.pendingPayload);
      if (soundEnabled) playBeep('success');
      setScanCardState({
        type: 'SUCCESS',
        employee: scanCardState.employee,
        posName: scanCardState.posName,
        deptName: scanCardState.deptName,
        actionType: scanCardState.actionType,
        timeStr: scanCardState.timeStr,
        dateStr: scanCardState.dateStr,
        statusText: scanCardState.statusText,
        verificationStatus: 'VERIFIED',
      });
      setManualCode('');
      if (cardTimerRef.current) clearTimeout(cardTimerRef.current);
      cardTimerRef.current = setTimeout(() => {
        setScanCardState(null);
      }, 2000);
    } catch (err) {
      console.error('Failed to confirm attendance:', err);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setManualCode(val);

    const clean = extractCleanCode(val);
    if (!clean) return;

    if (clean.includes('/')) {
      const parts = clean.split('/');
      const p1 = parts[0]?.trim().toLowerCase();
      const p2 = parts[1]?.trim().toLowerCase();

      if (p1 && p2 && p2.length >= 2) {
        const found = employees.some(
          (emp) =>
            (emp.employeeId && emp.employeeId.toLowerCase() === p1) ||
            (emp.nik && emp.nik.toLowerCase() === p1) ||
            (emp.nik && emp.nik.toLowerCase() === p2)
        );
        if (found) {
          processAttendanceScan(clean);
        }
      }
    } else {
      const lower = clean.toLowerCase();
      const matched = employees.some(
        (emp) =>
          (emp.employeeId && emp.employeeId.toLowerCase() === lower) ||
          (emp.nik && emp.nik.toLowerCase() === lower)
      );

      if (matched) {
        processAttendanceScan(clean);
      }
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (manualCode.trim()) {
        lastCodeScannedRef.current = '';
        processAttendanceScan(manualCode.trim());
      }
    }
  };

  const soundToggleButton = (
    <button
      type="button"
      onClick={() => setSoundEnabled(!soundEnabled)}
      className={`h-8 w-8 sm:h-9 sm:w-9 rounded-lg border transition-colors cursor-pointer flex items-center justify-center shrink-0 shadow-2xs ${
        soundEnabled
          ? 'bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100'
          : 'bg-white text-slate-400 border-slate-200 hover:bg-slate-50 hover:text-slate-700'
      }`}
      title={soundEnabled ? 'Suara Beep Aktif' : 'Suara Beep Senyap'}
      aria-label="Toggle Suara Beep"
    >
      {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
    </button>
  );

  return (
    <div className="w-full flex-1 flex flex-col space-y-4 pb-6">
      <HideBottomNav id="presensi-scan-page-nav" />

      <PageHeaderTitle
        title="Scan Presensi"
        subtitle="Scan QR atau ketik ID/NIK"
        onBack={() => navigate(backTo)}
      />

      <DesktopHeaderActions>{soundToggleButton}</DesktopHeaderActions>
      <MobileHeaderActions>{soundToggleButton}</MobileHeaderActions>

      {/* 3 WHITE CONFIG CARDS IN ONE ROW */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {/* CARD 1: IN / OUT */}
        <div className="p-2.5 sm:p-3 bg-white border border-slate-200/90 rounded-2xl space-y-2 shadow-2xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-semibold text-slate-700 truncate">In / Out</span>
            <MiniToggleSwitch
              checked={isAutoType}
              onChange={setIsAutoType}
              title={isAutoType ? 'Auto: Deteksi Otomatis Status Presensi' : 'Manual: Pilih IN/OUT'}
            />
          </div>

          {isAutoType ? (
            <div className="flex items-center justify-center h-8 px-2 bg-slate-100/90 border border-slate-200/80 rounded-xl text-slate-700 text-xs font-normal">
              <span>Auto</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl h-8 items-center">
              <button
                type="button"
                onClick={() => setManualType('IN')}
                className={`h-6 text-[10px] font-semibold rounded-lg transition-all cursor-pointer flex items-center justify-center ${
                  manualType === 'IN'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                IN
              </button>
              <button
                type="button"
                onClick={() => setManualType('OUT')}
                className={`h-6 text-[10px] font-semibold rounded-lg transition-all cursor-pointer flex items-center justify-center ${
                  manualType === 'OUT'
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                OUT
              </button>
            </div>
          )}
        </div>

        {/* CARD 2: JAM */}
        <div className="p-2.5 sm:p-3 bg-white border border-slate-200/90 rounded-2xl space-y-2 shadow-2xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-semibold text-slate-700 truncate">Jam</span>
            <MiniToggleSwitch
              checked={isAutoTime}
              onChange={setIsAutoTime}
              title={isAutoTime ? 'Auto: Gunakan Jam Realtime' : 'Manual: Set Jam'}
            />
          </div>

          {isAutoTime ? (
            <div className="flex items-center justify-center h-8 px-2 bg-slate-100/90 border border-slate-200/80 rounded-xl text-slate-700 text-xs font-normal">
              <span>Auto</span>
            </div>
          ) : (
            <div className="relative flex items-center justify-center h-8 px-2 bg-[#f3f6fa] border border-slate-200/90 rounded-xl text-xs font-normal text-slate-900 cursor-pointer hover:border-blue-500 transition-all">
              <span>{manualTime || formattedTimeShort}</span>
              <input
                type="time"
                aria-label="Jam presensi manual"
                value={manualTime}
                onChange={(e) => e.target.value && setManualTime(e.target.value)}
                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
              />
            </div>
          )}
        </div>

        {/* CARD 3: TANGGAL */}
        <div className="p-2.5 sm:p-3 bg-white border border-slate-200/90 rounded-2xl space-y-2 shadow-2xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-semibold text-slate-700 truncate">Tanggal</span>
            <MiniToggleSwitch
              checked={isAutoDate}
              onChange={setIsAutoDate}
              title={isAutoDate ? 'Auto: Tanggal Hari Ini' : 'Manual: Set Tanggal'}
            />
          </div>

          {isAutoDate ? (
            <div className="flex items-center justify-center h-8 px-2 bg-slate-100/90 border border-slate-200/80 rounded-xl text-slate-700 text-xs font-normal">
              <span>Auto</span>
            </div>
          ) : (
            <div className="relative flex items-center justify-center h-8 px-2 bg-[#f3f6fa] border border-slate-200/90 rounded-xl text-xs font-normal text-slate-900 cursor-pointer hover:border-blue-500 transition-all">
              <span>{formatDateShortNumeric(manualDate || filterDate || todayStr)}</span>
              <input
                type="date"
                aria-label="Tanggal presensi manual"
                value={manualDate}
                onChange={(e) => e.target.value && setManualDate(e.target.value)}
                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
              />
            </div>
          )}
        </div>
      </div>

      {/* CAMERA SCANNER CARD & OVERLAY RESULT CARD */}
      <div className="relative w-full rounded-2xl overflow-hidden min-h-[240px] sm:min-h-[280px] border border-slate-200/80 bg-white shadow-2xs">
        <CameraScanner isOpen={true} onScanSuccess={processAttendanceScan} />

        {scanCardState && (
          <div className="absolute inset-0 z-20 flex items-center justify-center">
            {scanCardState.type === 'ERROR' ? (
              <div className="w-full h-full bg-red-600 flex items-center justify-center p-6 text-center animate-in fade-in zoom-in-95 duration-200 shadow-md">
                <span className="text-white text-base sm:text-lg font-bold tracking-wide">
                  Data Tidak Terdeteksi
                </span>
              </div>
            ) : (
              <div className="w-full h-full bg-white flex flex-col items-center justify-center p-6 text-center space-y-2.5 animate-in fade-in zoom-in-95 duration-200 shadow-sm">
                {scanCardState.verificationStatus === 'NEEDS_VERIFICATION' ? (
                  <div className="px-4 py-1 bg-amber-500 text-white font-bold text-xs rounded-full uppercase tracking-wider shadow-2xs">
                    Perlu Di Verifikasi
                  </div>
                ) : (
                  <div className="px-4 py-1 bg-emerald-600 text-white font-bold text-xs rounded-full uppercase tracking-wider shadow-2xs">
                    {scanCardState.type === 'PENDING_CONFIRMATION'
                      ? 'Menunggu Konfirmasi'
                      : 'Presensi Tervalidasi'}
                  </div>
                )}

                <div className="space-y-1">
                  <h4 className="text-base sm:text-lg font-bold text-slate-800 leading-tight">
                    {scanCardState.employee.fullName}
                  </h4>
                  <p className="text-xs font-light text-slate-500">
                    {scanCardState.posName}
                  </p>
                </div>

                <div className="text-[11px] font-semibold text-slate-600 tabular-nums">
                  {scanCardState.actionType} • {scanCardState.timeStr}
                </div>

                {scanCardState.type === 'PENDING_CONFIRMATION' && scanCardState.warningReason && (
                  <div className="text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200/80 px-3 py-1 rounded-xl max-w-xs">
                    {scanCardState.warningReason}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* MANUAL / HARDWARE USB SCANNER INPUT FORM */}
      <div className="w-full p-4 bg-white border border-slate-200/90 rounded-2xl space-y-2 shadow-2xs box-border">
        <div className="flex items-center justify-between">
          <label
            htmlFor="scan-manual-code-input"
            className="block text-xs font-semibold text-slate-700"
          >
            ID Karyawan / NIK
          </label>
          <div className="flex items-center gap-1.5">
            <span
              className={`text-[11px] transition-colors ${
                isAutoSubmit ? 'text-blue-600 font-semibold' : 'text-slate-400 font-normal'
              }`}
            >
              Auto Submit
            </span>
            <MiniToggleSwitch
              checked={isAutoSubmit}
              onChange={setIsAutoSubmit}
              title={
                isAutoSubmit
                  ? 'Auto Submit: Aktif (Otomatis Kirim Presensi)'
                  : 'Auto Submit: Matikan (Memerlukan Konfirmasi)'
              }
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            id="scan-manual-code-input"
            ref={manualInputRef}
            type="text"
            value={manualCode}
            onChange={handleInputChange}
            onKeyDown={handleInputKeyDown}
            placeholder="Ketik ID karyawan / NIK lalu tekan Enter..."
            className="flex h-10 w-full rounded-xl border border-slate-200/90 bg-[#f3f6fa] px-3 py-1.5 text-xs font-normal text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent box-border leading-5 font-mono"
          />
          <button
            type="button"
            onClick={() => {
              if (manualCode.trim()) {
                lastCodeScannedRef.current = '';
                processAttendanceScan(manualCode.trim());
              }
            }}
            className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shrink-0 cursor-pointer transition-colors"
          >
            Cek
          </button>
        </div>
      </div>

      {/* BOTTOM KONFIRMASI ACTION WHEN PENDING CONFIRMATION EXISTS */}
      {scanCardState && scanCardState.type === 'PENDING_CONFIRMATION' && (
        <div className="sticky bottom-3 z-20 p-3 bg-white border border-slate-200 rounded-2xl shadow-lg animate-in slide-in-from-bottom-2 duration-200">
          <button
            type="button"
            onClick={handleConfirmManualSubmit}
            className={`w-full h-11 ${
              scanCardState.verificationStatus === 'NEEDS_VERIFICATION'
                ? 'bg-amber-500 hover:bg-amber-600 active:bg-amber-700'
                : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
            } text-white font-bold text-sm rounded-xl transition-all shadow-md active:scale-[0.99] flex items-center justify-center cursor-pointer`}
          >
            Konfirmasi
          </button>
        </div>
      )}
    </div>
  );
}

export default PresensiScanPage;

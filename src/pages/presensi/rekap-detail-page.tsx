import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { format } from 'date-fns';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  CalendarDays,
  CalendarOff,
  ClipboardList,
  FileCheck2,
  HeartPulse,
  Info,
  Users,
} from 'lucide-react';
import { AttendanceConfig, LeaveTypePolicy } from '../../types';
import { db } from '../../db/database';
import { getAttendanceConfig } from '../../services/attendance-config-service';
import { getLeavePolicies } from '../../services/leave-service';
import { getDepartmentName, getPositionName } from '../../services/position-service';
import {
  PageHeaderTitle,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { EmployeeAvatar } from '../../components/ui/employee-avatar';
import { RouteLoadingIndicator } from '../../components/ui/route-loading-indicator';
import { StatCard } from '../../components/ui/stat-card';
import { MONTHS } from './modal-rekap-filter';
import { getMonthDaysList, computeEmployeeSummary } from './rekap-helper';

type DetailTab = 'log' | 'leave';

export function RekapDetailPage() {
  const navigate = useNavigate();
  const { employeeId } = useParams<{ employeeId: string }>();
  const [searchParams] = useSearchParams();

  const currentMonthStr = (new Date().getMonth() + 1).toString().padStart(2, '0');
  const currentYearStr = new Date().getFullYear().toString();

  const selectedMonth = searchParams.get('month') || currentMonthStr;
  const selectedYear = searchParams.get('year') || currentYearStr;

  const [activeTab, setActiveTab] = useState<DetailTab>('log');
  const [leavePolicies, setLeavePolicies] = useState<LeaveTypePolicy[]>([]);
  const [fallbackConfig, setFallbackConfig] = useState<AttendanceConfig | null>(null);

  useEffect(() => {
    getLeavePolicies().then(setLeavePolicies).catch(() => {});
    getAttendanceConfig().then(setFallbackConfig).catch(() => {});
  }, []);

  const employeesQuery = useLiveQuery(() => db.employees.toArray());
  const attendancesQuery = useLiveQuery(() => db.attendance.toArray());
  const leavesQuery = useLiveQuery(() => db.leaves.toArray());
  const departmentsQuery = useLiveQuery(() => db.departments.toArray());
  const positionsQuery = useLiveQuery(() => db.positions.toArray());
  const shiftSchedulesQuery = useLiveQuery(async () => {
    try {
      if (!db.shiftSchedules) return [];
      return await db.shiftSchedules.toArray();
    } catch {
      return [];
    }
  });
  const liveSettingsRecord = useLiveQuery(() => db.settings.get('attendanceConfig'));

  const isLoading =
    employeesQuery === undefined ||
    attendancesQuery === undefined ||
    leavesQuery === undefined;

  const employees = employeesQuery || [];
  const attendances = attendancesQuery || [];
  const leaves = leavesQuery || [];
  const departments = departmentsQuery || [];
  const positions = positionsQuery || [];
  const shiftSchedules = shiftSchedulesQuery || [];

  const config: AttendanceConfig | null = useMemo(() => {
    if (liveSettingsRecord && (liveSettingsRecord as unknown as AttendanceConfig).systemType) {
      return liveSettingsRecord as unknown as AttendanceConfig;
    }
    return fallbackConfig;
  }, [liveSettingsRecord, fallbackConfig]);

  const deptMap = useMemo(() => new Map(departments.map((d) => [d.id, d.name])), [departments]);
  const posMap = useMemo(() => new Map(positions.map((p) => [p.id, p.name])), [positions]);

  const selectedMonthLabel = useMemo(() => {
    const found = MONTHS.find((m) => m.value === selectedMonth);
    return found ? found.label : selectedMonth;
  }, [selectedMonth]);

  const absenceReasonsList = useMemo(() => {
    if (!config?.absenceReasons) return [];
    return config.absenceReasons.map((r) => (typeof r === 'string' ? r : r.name));
  }, [config]);

  const employee = useMemo(() => {
    if (!employeeId) return null;
    return (
      employees.find((e) => e.id === employeeId || e.employeeId === employeeId) ||
      null
    );
  }, [employees, employeeId]);

  const targetPrefix = `${selectedYear}-${selectedMonth}`;

  const employeeAttendances = useMemo(() => {
    if (!employee) return [];
    return attendances
      .filter((a) => a.employeeId === employee.id && a.date.startsWith(targetPrefix))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [attendances, employee, targetPrefix]);

  const employeeLeaves = useMemo(() => {
    if (!employee) return [];
    return leaves.filter(
      (l) =>
        l.employeeId === employee.id &&
        (l.startDate.startsWith(targetPrefix) || l.endDate.startsWith(targetPrefix)) &&
        l.status === 'Approved'
    );
  }, [leaves, employee, targetPrefix]);

  const employeeShiftSchedules = useMemo(() => {
    if (!employee) return [];
    return shiftSchedules.filter(
      (s) => s.employeeId === employee.id && s.date.startsWith(targetPrefix)
    );
  }, [shiftSchedules, employee, targetPrefix]);

  const cutoffDateStr = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);

  const summary = useMemo(() => {
    if (!employee) return null;
    const daysInMonth = getMonthDaysList(selectedYear, selectedMonth);
    const deptName =
      getDepartmentName(
        deptMap.get(employee.departmentId) || employee.departmentId,
        employee.positionId
      ) || '-';
    const posName =
      getPositionName(employee.positionId) || posMap.get(employee.positionId) || '-';

    return computeEmployeeSummary({
      employee,
      deptName,
      posName,
      daysInMonth,
      records: employeeAttendances,
      empLeaves: employeeLeaves,
      absenceReasonsList,
      leavePolicies,
      config,
      shiftSchedules: employeeShiftSchedules,
      cutoffDateStr,
    });
  }, [
    employee,
    selectedYear,
    selectedMonth,
    deptMap,
    posMap,
    employeeAttendances,
    employeeLeaves,
    absenceReasonsList,
    leavePolicies,
    config,
    employeeShiftSchedules,
    cutoffDateStr,
  ]);

  const backHref = `/presensi?tab=rekap&month=${selectedMonth}&year=${selectedYear}`;

  const formatDateIndo = (dateStr: string) => {
    try {
      const d = new Date(dateStr + 'T00:00:00');
      return d.toLocaleDateString('id-ID', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const getStatusBadge = (status: string, notes?: string) => {
    const notesLower = (notes || '').toLowerCase();

    if (status === 'Present') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          Hadir
        </span>
      );
    }

    if (status === 'WFH') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-700 border border-teal-200">
          <span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span>
          WFH
        </span>
      );
    }

    if (status === 'Late') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
          Terlambat
        </span>
      );
    }

    if (status === 'Sick') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
          <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
          Sakit
        </span>
      );
    }

    if (status === 'Holiday') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
          Libur
        </span>
      );
    }

    if (status === 'Leave') {
      const isIzin = notesLower.includes('izin') && !notesLower.includes('cuti');
      if (isIzin) {
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
            Izin
          </span>
        );
      }
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
          Cuti
        </span>
      );
    }

    if (status === 'Absent') {
      if (notesLower.includes('izin')) {
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
            Izin
          </span>
        );
      }
      if (notesLower.includes('sakit')) {
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
            Sakit
          </span>
        );
      }
      if (notesLower.includes('libur')) {
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
            Libur
          </span>
        );
      }
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
          Alpa
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600">
        {status}
      </span>
    );
  };

  const statCards = summary
    ? [
        {
          label: 'Total Presensi',
          mobileLabel: 'Presensi',
          value: summary.totalPresensiCount,
          icon: ClipboardList,
          iconColor: 'text-slate-500',
        },
        {
          label: 'Kehadiran',
          mobileLabel: 'Hadir',
          value: summary.kehadiranCount,
          icon: CheckCircle2,
          iconColor: 'text-emerald-600',
        },
        {
          label: 'Terlambat',
          value: summary.terlambatCount,
          icon: Clock,
          iconColor: 'text-amber-600',
        },
        {
          label: 'Cuti',
          value: summary.cutiCount,
          icon: CalendarDays,
          iconColor: 'text-blue-600',
        },
        {
          label: 'Izin',
          value: summary.izinCount,
          icon: FileCheck2,
          iconColor: 'text-indigo-600',
        },
        {
          label: 'Sakit',
          value: summary.sakitCount,
          icon: HeartPulse,
          iconColor: 'text-sky-600',
        },
        {
          label: 'Libur',
          value: summary.liburCount,
          icon: CalendarOff,
          iconColor: 'text-purple-600',
        },
        {
          label: 'Alpa',
          value: summary.alpaCount,
          icon: AlertCircle,
          iconColor: 'text-rose-600',
        },
      ]
    : [];

  return (
    <div
      data-testid="rekap-detail-root"
      className="w-full flex-1 flex flex-col space-y-4 pb-8"
    >
      <HideBottomNav id="presensi-rekap-detail-nav" />

      <PageHeaderTitle
        title="Detail Rekap"
        subtitle={`Periode ${selectedMonthLabel} ${selectedYear}`}
        onBack={() => navigate(backHref)}
      />

      {isLoading ? (
        <RouteLoadingIndicator showDelayMs={0} label="Memuat detail rekap presensi karyawan..." />
      ) : !employee || !summary ? (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-8 text-center space-y-3 shadow-2xs">
          <Users className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-slate-900">Data Karyawan Tidak Ditemukan</h2>
            <p className="text-xs text-slate-500">
              Data rekap karyawan yang Anda cari tidak tersedia atau telah dihapus.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(backHref)}
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer transition-colors"
          >
            Kembali ke Rekapitulasi
          </button>
        </div>
      ) : (
        <>
          {/* Employee Identity Strip */}
          <div className="pb-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <EmployeeAvatar employee={employee} size="lg" />
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-slate-500 truncate">
                  {employee.employeeId || employee.id} • {summary.deptName}
                </div>
                <h1 className="font-bold text-lg sm:text-xl text-slate-900 truncate leading-tight mt-0.5">
                  {employee.fullName}
                </h1>
                <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
                  {summary.posName || 'Staff'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
              <span className="px-3 py-1 rounded-xl bg-blue-50 text-blue-700 border border-blue-200/80 text-xs font-semibold">
                {selectedMonthLabel} {selectedYear}
              </span>
            </div>
          </div>

          {/* 8 Statistics Cards */}
          <div
            data-testid="rekap-stats-grid"
            className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3"
          >
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <StatCard
                  key={card.label}
                  title={card.label}
                  mobileTitle={'mobileLabel' in card ? card.mobileLabel : undefined}
                  icon={<Icon className={`w-3.5 h-3.5 ${card.iconColor}`} />}
                  value={`${card.value} Hari`}
                  mobileValue={`${card.value} Hr`}
                  className="p-3 sm:p-3.5"
                  valueClassName="text-lg sm:text-xl"
                />
              );
            })}
          </div>

          {/* Navigation Segmented Tab (2 Tabs: Log & Hak Cuti) */}
          <div
            role="tablist"
            aria-label="Detail Rekap Tabs"
            className="grid grid-cols-2 gap-1 w-full bg-white p-1 rounded-xl border border-slate-200 shadow-2xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'log'}
              onClick={() => setActiveTab('log')}
              className={`w-full py-2.5 px-3 text-center font-bold text-xs sm:text-sm rounded-lg transition-all cursor-pointer flex items-center justify-center ${
                activeTab === 'log'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              Log
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'leave'}
              onClick={() => setActiveTab('leave')}
              className={`w-full py-2.5 px-3 text-center font-bold text-xs sm:text-sm rounded-lg transition-all cursor-pointer flex items-center justify-center ${
                activeTab === 'leave'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              Hak Cuti
            </button>
          </div>

          {/* Tab 1: Log Presensi Harian */}
          {activeTab === 'log' && (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-[11px]">
                      <th className="px-3.5 py-2.5 whitespace-nowrap">Tanggal</th>
                      <th className="px-3 py-2.5 whitespace-nowrap">Shift / Jadwal</th>
                      <th className="px-3 py-2.5 text-center whitespace-nowrap">Jam Masuk</th>
                      <th className="px-3 py-2.5 text-center whitespace-nowrap">Jam Pulang</th>
                      <th className="px-3 py-2.5 text-center whitespace-nowrap">Status</th>
                      <th className="px-3.5 py-2.5 whitespace-nowrap">Catatan / Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {employeeAttendances.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                          Tidak ada catatan presensi pada periode ini.
                        </td>
                      </tr>
                    ) : (
                      employeeAttendances.map((rec) => (
                        <tr key={rec.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-3.5 py-2.5 whitespace-nowrap font-medium text-slate-800">
                            {formatDateIndo(rec.date)}
                          </td>
                          <td className="px-3 py-2.5 whitespace-nowrap text-slate-600">
                            {rec.shiftName || 'Normal'}
                          </td>
                          <td className="px-3 py-2.5 text-center whitespace-nowrap font-mono font-medium text-slate-700">
                            {rec.checkIn || '-'}
                          </td>
                          <td className="px-3 py-2.5 text-center whitespace-nowrap font-mono font-medium text-slate-700">
                            {rec.checkOut || '-'}
                          </td>
                          <td className="px-3 py-2.5 text-center whitespace-nowrap">
                            {getStatusBadge(rec.status, rec.notes)}
                          </td>
                          <td className="px-3.5 py-2.5 text-slate-500 max-w-xs truncate">
                            {rec.notes || '-'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab 2: Hak Cuti */}
          {activeTab === 'leave' && (
            <div className="space-y-6">
              <section className="pb-5 border-b border-slate-200 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4 text-blue-600" />
                  Rincian Pengambilan Cuti Periode {selectedMonthLabel} {selectedYear}
                </h4>
                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-4">
                  {leavePolicies.map((p) => {
                    const daysTaken = summary.cutiDetails[p.id] || 0;
                    return (
                      <div key={p.id} className="min-w-0">
                        <dt className="text-[11px] text-slate-500 truncate" title={p.name}>
                          {p.name}
                        </dt>
                        <dd className="text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                          {daysTaken}{' '}
                          <span className="text-[11px] font-medium text-slate-400">Hari</span>
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </section>

              <section className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    Daftar Permohonan Cuti Resmi Disetujui
                  </h4>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {employeeLeaves.length} permohonan
                  </span>
                </div>
                <div className="divide-y divide-slate-200 border-y border-slate-200">
                  {employeeLeaves.length === 0 ? (
                    <div className="py-8 text-center text-slate-400 text-xs">
                      Tidak ada permohonan cuti pada periode bulan ini.
                    </div>
                  ) : (
                    employeeLeaves.map((l) => (
                      <div
                        key={l.id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs sm:text-sm text-slate-900">
                              {l.leaveType}
                            </span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {l.status}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                            <span>
                              {formatDateIndo(l.startDate)} s/d {formatDateIndo(l.endDate)}
                            </span>
                            <span>•</span>
                            <span className="font-semibold text-slate-700 tabular-nums">
                              {l.duration} Hari Kerja
                            </span>
                          </div>
                          {l.reason && (
                            <p className="text-xs text-slate-600 pt-0.5 italic">
                              &ldquo;{l.reason}&rdquo;
                            </p>
                          )}
                        </div>
                        {l.approvedBy && (
                          <div className="text-[11px] text-slate-400 sm:text-right shrink-0">
                            Disetujui oleh:{' '}
                            <span className="font-medium text-slate-700">{l.approvedBy}</span>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>
          )}

          {/* Info Summary Note */}
          <div className="flex items-center justify-center p-3 bg-blue-50/60 rounded-xl border border-blue-100/80">
            <div className="text-xs text-blue-800 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-blue-500 shrink-0" />
              <span>
                Total <b>{summary.totalPresensiCount} hari presensi</b> dan{' '}
                <b>{summary.liburCount} hari libur</b> tercatat pada periode ini
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default RekapDetailPage;

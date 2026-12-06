import React, { useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Pencil, Trash2, AlertCircle } from 'lucide-react';
import { Button } from '../../components/ui';
import {
  PageHeaderTitle,
  HideBottomNav,
  DesktopHeaderActions,
  MobileHeaderActions,
} from '../../context/mobile-nav-context';
import { useScrollToTop } from '../../components/layout/scroll-to-top';
import { RouteLoadingIndicator } from '../../components/ui/route-loading-indicator';
import {
  getAttendanceConfig,
  saveAttendanceConfig,
  FIVE_DEFAULT_SHIFTS,
} from '../../services/attendance-config-service';
import { getShiftBadgeClasses, getShiftBadgeStyle } from './utils-helper';

export function JadwalShiftDetailPage() {
  useScrollToTop();
  const navigate = useNavigate();
  const location = useLocation();
  const { shiftId } = useParams<{ shiftId: string }>();
  const backTo =
    (location.state as { backTo?: string } | null)?.backTo || '/jadwal?tab=pengaturan';

  const activeConfig = useLiveQuery(() => getAttendanceConfig(), []);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const availableShifts =
    activeConfig?.shifts && activeConfig.shifts.length > 0
      ? activeConfig.shifts
      : FIVE_DEFAULT_SHIFTS;

  const shift = availableShifts.find((s) => s.id === shiftId) || null;

  const handleDelete = async () => {
    if (!shift) return;
    const currentConfig = activeConfig || (await getAttendanceConfig());
    const baseShifts =
      currentConfig.shifts && currentConfig.shifts.length > 0
        ? currentConfig.shifts
        : FIVE_DEFAULT_SHIFTS;
    await saveAttendanceConfig({
      ...currentConfig,
      shifts: baseShifts.filter((s) => s.id !== shift.id),
    });
    navigate(backTo, { replace: true });
  };

  if (activeConfig === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Detail Shift"
          subtitle="Memuat detail shift..."
          onBack={() => navigate(backTo)}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat detail shift..." />
      </div>
    );
  }

  if (!shift) {
    return (
      <div className="w-full flex-1 flex flex-col space-y-4">
        <HideBottomNav />
        <PageHeaderTitle
          title="Detail Shift"
          subtitle="Data tidak ditemukan"
          onBack={() => navigate(backTo)}
          hideHamburger={true}
        />
        <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center space-y-3">
          <p className="text-sm font-semibold text-slate-700">Master shift tidak ditemukan.</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(backTo)}
            className="rounded-xl text-xs font-semibold cursor-pointer"
          >
            Kembali ke Pengaturan
          </Button>
        </div>
      </div>
    );
  }

  const headerActions = (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() =>
          navigate(`/jadwal/shift/${shift.id}/edit`, {
            state: { backTo: `/jadwal/shift/${shift.id}` },
          })
        }
        className="h-8 sm:h-9 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-all"
      >
        <Pencil className="w-3.5 h-3.5" />
        <span>Edit</span>
      </button>
    </div>
  );

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 pb-8 animate-in fade-in duration-200">
      <HideBottomNav />
      <PageHeaderTitle
        title="Detail Shift"
        subtitle={shift.name}
        onBack={() => navigate(backTo)}
        hideHamburger={true}
      />
      <DesktopHeaderActions>{headerActions}</DesktopHeaderActions>
      <MobileHeaderActions>{headerActions}</MobileHeaderActions>

      <div className="pb-5 border-b border-slate-200 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span
            style={getShiftBadgeStyle(shift.color)}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${getShiftBadgeClasses(shift.color)}`}
          >
            {shift.code}
          </span>
          {shift.isOff && (
            <span className="bg-rose-50 text-rose-600 px-2.5 py-1 rounded-lg text-xs font-bold border border-rose-200">
              LIBUR / OFF
            </span>
          )}
          {shift.crossDay && !shift.isOff && (
            <span className="bg-amber-50 text-amber-700 px-2.5 py-1 rounded-lg text-xs font-semibold border border-amber-200 inline-flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> Lintas Hari (+1)
            </span>
          )}
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{shift.name}</h2>
      </div>

      <section className="space-y-3 pb-5 border-b border-slate-200">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
          Jadwal Operasional
        </h3>
        {shift.isOff ? (
          <div className="py-4 px-5 bg-rose-50/70 border border-rose-200 rounded-xl space-y-1">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-rose-600">
              Status Operasional
            </span>
            <p className="text-sm font-bold text-rose-700">Hari Libur / Bebas Tugas</p>
            <p className="text-xs text-slate-600">
              Karyawan dengan shift ini tidak memiliki jam kerja wajib.
            </p>
          </div>
        ) : (
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4">
            <div>
              <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                Jam Kerja
              </dt>
              <dd className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                {shift.startTime} - {shift.endTime}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                Tipe Pergantian Hari
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-800">
                {shift.crossDay ? 'Melewati tengah malam (+1 hari)' : 'Shift hari yang sama'}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                Jam Istirahat
              </dt>
              <dd className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                {shift.breakStartTime && shift.breakEndTime
                  ? `${shift.breakStartTime} - ${shift.breakEndTime}`
                  : '-'}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                Keterangan Istirahat
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-800">
                {shift.breakStartTime && shift.breakEndTime
                  ? 'Waktu istirahat resmi'
                  : 'Tanpa waktu istirahat'}
              </dd>
            </div>
          </dl>
        )}
      </section>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
        {confirmDelete ? (
          <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2">
            <span className="text-xs font-semibold text-rose-800">Hapus shift master ini?</span>
            <button
              type="button"
              onClick={handleDelete}
              className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg cursor-pointer"
            >
              Ya, Hapus
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="px-2.5 py-1 bg-white border border-slate-200 text-slate-600 text-xs font-semibold rounded-lg cursor-pointer"
            >
              Batal
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold cursor-pointer transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Hapus Shift</span>
          </button>
        )}

        <div className="flex items-center gap-2.5 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(backTo)}
            className="flex-1 sm:flex-none rounded-xl text-xs sm:text-sm font-semibold cursor-pointer"
          >
            Kembali
          </Button>
          <Button
            type="button"
            onClick={() =>
              navigate(`/jadwal/shift/${shift.id}/edit`, {
                state: { backTo: `/jadwal/shift/${shift.id}` },
              })
            }
            className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs sm:text-sm font-bold cursor-pointer"
          >
            Edit Shift
          </Button>
        </div>
      </div>
    </div>
  );
}

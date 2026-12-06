import React, { useCallback, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, Pencil, Plus, Trash2, User, X } from 'lucide-react';
import { db } from '../../db/database';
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
  FIVE_DEFAULT_SHIFTS,
} from '../../services/attendance-config-service';
import {
  deleteExtraShift,
  isShiftOff,
  resolveWageCategory,
} from '../../services/shift-service';
import { renderShiftBadge } from './shift-badge-helper';

export function JadwalTambahanDetailPage() {
  useScrollToTop();
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams<{ id: string }>();
  const backTo =
    (location.state as { backTo?: string } | null)?.backTo || '/jadwal?tab=lembur';

  const activeConfig = useLiveQuery(() => getAttendanceConfig(), []);
  const selectedExtra = useLiveQuery(async () => {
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
  const positions =
    useLiveQuery(async () => {
      try {
        return await db.positions.toArray();
      } catch {
        return [];
      }
    }, []) || [];

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

  const handleDelete = async () => {
    if (!selectedExtra) return;
    setErrorMsg(null);
    try {
      await deleteExtraShift(selectedExtra.id);
      navigate(backTo, { replace: true });
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menghapus catatan shift tambahan.');
    }
  };

  if (selectedExtra === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Detail Lembur"
          subtitle="Informasi jadwal shift tambahan"
          onBack={() => navigate(backTo)}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat detail lembur..." />
      </div>
    );
  }

  if (!selectedExtra) {
    return (
      <div className="w-full flex-1 flex flex-col space-y-4">
        <HideBottomNav />
        <PageHeaderTitle
          title="Detail Lembur"
          subtitle="Data tidak ditemukan"
          onBack={() => navigate(backTo)}
          hideHamburger={true}
        />
        <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center space-y-3">
          <p className="text-sm font-semibold text-slate-700">
            Catatan shift tambahan / lembur tidak ditemukan.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(backTo)}
            className="rounded-xl text-xs font-semibold cursor-pointer"
          >
            Kembali ke Daftar
          </Button>
        </div>
      </div>
    );
  }

  const emp = employees.find((e) => e.id === selectedExtra.employeeId);
  const posName =
    emp?.positionId && positions.find((p) => p.id === emp.positionId)?.name
      ? positions.find((p) => p.id === emp.positionId)?.name
      : 'Staff';

  const dateObj = new Date(selectedExtra.workDate);
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const shortMonths = [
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
  let dayName = '-';
  let dateFormatted = selectedExtra.workDate || '-';
  if (!isNaN(dateObj.getTime())) {
    dayName = days[dateObj.getDay()];
    dateFormatted = `${dateObj.getDate()} ${shortMonths[dateObj.getMonth()]} ${dateObj.getFullYear()}`;
  }

  let rawHours = 0;
  if (selectedExtra.extraType === 'full_shift') {
    rawHours = selectedExtra.durationHours || 8;
  } else if (selectedExtra.extraType === 'half_shift') {
    rawHours = selectedExtra.durationHours || 4;
  } else {
    rawHours = selectedExtra.durationHours || 0;
  }
  const hoursNumber = Math.round(Number(rawHours) || 0);

  const dayMode = activeConfig?.overtimeConfig?.dayMode || 'separate';
  const categoryCode = selectedExtra.wageCategory
    ? String(selectedExtra.wageCategory).toUpperCase()
    : resolveWageCategory(selectedExtra, activeConfig, dayMode);
  const isMandatoryOff = isShiftOff(
    selectedExtra.mandatoryShiftId,
    selectedExtra.mandatoryShiftName
  );

  const getCategoryColorClass = (code: string) => {
    switch (code) {
      case 'OFFDAY':
        return 'text-rose-600';
      case 'SERAGAM':
        return 'text-emerald-600';
      default:
        return 'text-blue-600';
    }
  };

  const headerActions = (
    <button
      type="button"
      onClick={() =>
        navigate(`/jadwal/tambahan/${selectedExtra.id}/edit`, {
          state: { backTo: `/jadwal/tambahan/${selectedExtra.id}` },
        })
      }
      className="h-8 sm:h-9 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-all"
    >
      <Pencil className="w-3.5 h-3.5" />
      <span>Edit</span>
    </button>
  );

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 pb-8 animate-in fade-in duration-200">
      <HideBottomNav />
      <PageHeaderTitle
        title="Detail Lembur"
        subtitle="Informasi jadwal shift tambahan"
        onBack={() => navigate(backTo)}
        hideHamburger={true}
      />
      <DesktopHeaderActions>{headerActions}</DesktopHeaderActions>
      <MobileHeaderActions>{headerActions}</MobileHeaderActions>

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

      <div className="pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-base shrink-0">
            {emp?.fullName ? emp.fullName.charAt(0).toUpperCase() : <User className="w-5 h-5" />}
          </div>
          <div className="min-w-0">
            <h2 className="font-bold text-slate-900 text-lg sm:text-xl truncate">
              {emp?.fullName || selectedExtra.employeeId}
            </h2>
            <p className="text-xs text-slate-500 font-medium truncate">{posName}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 sm:text-right">
          <div>
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">
              Tanggal Lembur
            </span>
            <span className="text-sm font-bold text-slate-900 tabular-nums">
              {dayName}, {dateFormatted}
            </span>
          </div>
          <div>
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">
              Durasi
            </span>
            <span className="text-lg font-black text-slate-900 tabular-nums">
              {hoursNumber} Jam
            </span>
          </div>
          <div>
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">
              Kategori Upah
            </span>
            <span
              className={`text-sm font-extrabold uppercase tracking-wide ${getCategoryColorClass(
                categoryCode
              )}`}
            >
              {categoryCode}
            </span>
          </div>
        </div>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-5 border-b border-slate-200">
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
            Perubahan Shift
          </h3>
          <div className="flex items-center gap-4 pt-1">
            <div>
              {selectedExtra.mandatoryShiftId ? (
                getShiftBadge(selectedExtra.mandatoryShiftId, selectedExtra.mandatoryShiftName)
              ) : (
                <span className="text-slate-400 font-medium text-xs">-</span>
              )}
            </div>
            <div>
              {isMandatoryOff ? (
                <ArrowRight className="w-4 h-4 text-blue-500 shrink-0" />
              ) : (
                <Plus className="w-4 h-4 text-blue-500 shrink-0" />
              )}
            </div>
            <div>
              {getShiftBadge(
                selectedExtra.shiftId === 'HOURLY' ? 'shift-reguler' : selectedExtra.shiftId,
                selectedExtra.shiftId === 'HOURLY' ? 'Non-Shift' : selectedExtra.shiftName
              )}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
            Keterangan
          </h3>
          <p className="text-slate-700 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
            {selectedExtra.reason || 'Tidak ada keterangan tambahan.'}
          </p>
        </div>
      </section>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
        {confirmDelete ? (
          <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2">
            <span className="text-xs font-semibold text-rose-800">Hapus jadwal lembur ini?</span>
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
            <span>Hapus Catatan</span>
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
              navigate(`/jadwal/tambahan/${selectedExtra.id}/edit`, {
                state: { backTo: `/jadwal/tambahan/${selectedExtra.id}` },
              })
            }
            className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs sm:text-sm font-bold cursor-pointer"
          >
            Edit Shift Tambahan
          </Button>
        </div>
      </div>
    </div>
  );
}

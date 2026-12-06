import React, { useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Pencil, Trash2 } from 'lucide-react';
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

export function JadwalPatternDetailPage() {
  useScrollToTop();
  const navigate = useNavigate();
  const location = useLocation();
  const { patternId } = useParams<{ patternId: string }>();
  const backTo =
    (location.state as { backTo?: string } | null)?.backTo || '/jadwal?tab=pengaturan';

  const activeConfig = useLiveQuery(() => getAttendanceConfig(), []);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const availableShifts =
    activeConfig?.shifts && activeConfig.shifts.length > 0
      ? activeConfig.shifts
      : FIVE_DEFAULT_SHIFTS;

  const pattern = (activeConfig?.shiftPatterns || []).find((p) => p.id === patternId) || null;

  const handleDelete = async () => {
    if (!pattern || !activeConfig) return;
    await saveAttendanceConfig({
      ...activeConfig,
      shiftPatterns: (activeConfig.shiftPatterns || []).filter((p) => p.id !== pattern.id),
    });
    navigate(backTo, { replace: true });
  };

  if (activeConfig === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Detail Pola Rotasi"
          subtitle="Siklus Pergantian Shift Harian"
          onBack={() => navigate(backTo)}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat detail pola rotasi..." />
      </div>
    );
  }

  if (!pattern) {
    return (
      <div className="w-full flex-1 flex flex-col space-y-4">
        <HideBottomNav />
        <PageHeaderTitle
          title="Pola Rotasi"
          subtitle="Data tidak ditemukan"
          onBack={() => navigate(backTo)}
          hideHamburger={true}
        />
        <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center space-y-3">
          <p className="text-sm font-semibold text-slate-700">Pola rotasi shift tidak ditemukan.</p>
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

  const editAction = (
    <button
      type="button"
      onClick={() =>
        navigate(`/jadwal/pola-rotasi/${pattern.id}/edit`, {
          state: { backTo: `/jadwal/pola-rotasi/${pattern.id}` },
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
        title="Detail Pola Rotasi"
        subtitle={`Siklus ${pattern.cycle.length} Hari`}
        onBack={() => navigate(backTo)}
        hideHamburger={true}
      />
      <DesktopHeaderActions>{editAction}</DesktopHeaderActions>
      <MobileHeaderActions>{editAction}</MobileHeaderActions>

      <div className="pb-5 border-b border-slate-200 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{pattern.name}</h2>
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            Siklus {pattern.cycle.length} Hari
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {pattern.cycle.map((sId, idx) => {
            const isOff = sId === 'OFF';
            const s = availableShifts.find((x) => x.id === sId);
            const isActualOff = isOff || s?.isOff || s?.code?.toUpperCase() === 'OFF';
            const color = isActualOff ? 'rose' : s?.color || 'blue';
            const code = isOff ? 'OFF' : s?.code || sId;
            return (
              <span
                key={idx}
                style={getShiftBadgeStyle(color)}
                className={`text-xs font-bold px-2.5 py-0.5 rounded-md border ${getShiftBadgeClasses(color)}`}
              >
                {code}
              </span>
            );
          })}
        </div>
      </div>

      <section className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
          Urutan Siklus Rotasi
        </h3>
        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {pattern.cycle.map((sId, index) => {
            const isOff = sId === 'OFF';
            const s = availableShifts.find((x) => x.id === sId);
            const shiftCode = isOff ? 'OFF' : s?.code || sId;
            const shiftTime = !isOff && s && !s.isOff ? `${s.startTime} - ${s.endTime}` : 'Libur';
            const isActualOff = isOff || s?.isOff || s?.code?.toUpperCase() === 'OFF';
            const color = isActualOff ? 'rose' : s?.color || 'blue';

            return (
              <div
                key={index}
                className="flex items-center justify-between py-3 gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="text-xs sm:text-sm font-semibold text-slate-900 tabular-nums w-20 shrink-0">
                    Hari Ke-{index + 1}
                  </span>
                  <span className="text-xs text-slate-500 tabular-nums truncate">{shiftTime}</span>
                </div>
                <span
                  style={getShiftBadgeStyle(color)}
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md border shrink-0 ${getShiftBadgeClasses(color)}`}
                >
                  {shiftCode}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
        {confirmDelete ? (
          <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2">
            <span className="text-xs font-semibold text-rose-800">Hapus pola roster ini?</span>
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
            <span>Hapus Pola</span>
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
              navigate(`/jadwal/pola-rotasi/${pattern.id}/edit`, {
                state: { backTo: `/jadwal/pola-rotasi/${pattern.id}` },
              })
            }
            className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs sm:text-sm font-bold cursor-pointer"
          >
            Edit Pola
          </Button>
        </div>
      </div>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Check, Pencil, Trash2, X } from 'lucide-react';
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
  activateSavedSchedulePattern,
  deleteSavedSchedulePattern,
} from '../../services/roster-service';
import { formatIndoDate, getShiftBadgeClasses, getShiftBadgeStyle } from './utils-helper';

export function JadwalSchedulePatternDetailPage() {
  useScrollToTop();
  const navigate = useNavigate();
  const location = useLocation();
  const { patternId } = useParams<{ patternId: string }>();
  const backTo =
    (location.state as { backTo?: string } | null)?.backTo || '/jadwal?tab=pengaturan';

  const activeConfig = useLiveQuery(() => getAttendanceConfig(), []);
  const departments =
    useLiveQuery(async () => {
      try {
        return await db.departments.toArray();
      } catch {
        return [];
      }
    }, []) || [];

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isActivating, setIsActivating] = useState(false);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const availableShifts =
    activeConfig?.shifts && activeConfig.shifts.length > 0
      ? activeConfig.shifts
      : FIVE_DEFAULT_SHIFTS;

  const savedPattern = useMemo(() => {
    return (activeConfig?.savedSchedulePatterns || []).find((p) => p.id === patternId) || null;
  }, [activeConfig, patternId]);

  const handleActivate = async () => {
    if (!activeConfig || !savedPattern) return;
    setIsActivating(true);
    setErrorMsg(null);
    try {
      await activateSavedSchedulePattern(activeConfig, savedPattern.id);
      setNoticeMsg(`Pola "${savedPattern.name}" kini aktif diterapkan pada jadwal sistem.`);
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal mengaktifkan pola jadwal.');
    } finally {
      setIsActivating(false);
    }
  };

  const handleDelete = async () => {
    if (!activeConfig || !savedPattern) return;
    setErrorMsg(null);
    try {
      await deleteSavedSchedulePattern(activeConfig, savedPattern.id);
      navigate(backTo, { replace: true });
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menghapus pola jadwal.');
    }
  };

  if (activeConfig === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Detail Pola Jadwal"
          subtitle="Memuat detail pola jadwal..."
          onBack={() => navigate(backTo)}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat detail pola jadwal..." />
      </div>
    );
  }

  if (!savedPattern) {
    return (
      <div className="w-full flex-1 flex flex-col space-y-4">
        <HideBottomNav />
        <PageHeaderTitle
          title="Detail Pola Jadwal"
          subtitle="Data tidak ditemukan"
          onBack={() => navigate(backTo)}
          hideHamburger={true}
        />
        <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center space-y-3">
          <p className="text-sm font-semibold text-slate-700">
            Pola jadwal tersimpan tidak ditemukan.
          </p>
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

  const deptAssignments = savedPattern.departmentAssignments || [];
  const groupAssignments = savedPattern.groupAssignments || [];
  const hasNoAssignments = deptAssignments.length === 0 && groupAssignments.length === 0;

  const renderCycleBadges = (cycle?: string[]) => {
    if (!cycle || cycle.length === 0) {
      return <span className="text-slate-400">-</span>;
    }
    return cycle.map((c, i) => {
      const s = availableShifts.find((x) => x.id === c);
      const isOff = c === 'OFF' || s?.isOff || s?.code?.toUpperCase() === 'OFF';
      const color = isOff ? 'rose' : s?.color || 'blue';
      const codeLabel = isOff ? 'OFF' : s?.code || c;
      return (
        <span
          key={i}
          style={getShiftBadgeStyle(color)}
          className={`px-1.5 py-0.5 text-[9.5px] font-bold rounded border ${getShiftBadgeClasses(
            color
          )}`}
        >
          {codeLabel}
        </span>
      );
    });
  };

  const headerActions = (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() =>
          navigate(`/jadwal/pola-kerja/${savedPattern.id}/edit`, {
            state: { backTo: `/jadwal/pola-kerja/${savedPattern.id}` },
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
        title="Detail Pola Jadwal"
        subtitle={savedPattern.name}
        onBack={() => navigate(backTo)}
        hideHamburger={true}
      />
      <DesktopHeaderActions>{headerActions}</DesktopHeaderActions>
      <MobileHeaderActions>{headerActions}</MobileHeaderActions>

      {noticeMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center justify-between gap-2">
          <span>{noticeMsg}</span>
          <button
            type="button"
            onClick={() => setNoticeMsg(null)}
            className="text-emerald-600 hover:text-emerald-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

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

      <div className="pb-5 border-b border-slate-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{savedPattern.name}</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Diperbarui: {formatIndoDate(savedPattern.updatedAt || savedPattern.createdAt)}
            </p>
          </div>
          {savedPattern.isActive ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
              <Check className="w-3.5 h-3.5 stroke-[2.5]" /> Pola Aktif
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 text-xs font-semibold">
              Tersimpan
            </span>
          )}
        </div>

        {savedPattern.description && (
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1">
            {savedPattern.description}
          </p>
        )}
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
            Penugasan Pola Shift
          </h3>
          <span className="text-xs text-slate-500">
            {deptAssignments.length} departemen &amp; {groupAssignments.length} group
          </span>
        </div>

        {hasNoAssignments ? (
          <div className="p-8 border border-dashed border-slate-200 rounded-xl text-center text-slate-400">
            <p className="text-xs font-semibold">Belum ada penugasan bagian pada pola ini</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {deptAssignments.map((assign) => {
              const deptObj = departments.find((d) => d.id === assign.departmentId);
              const patternObj = (activeConfig?.shiftPatterns || []).find(
                (p) => p.id === assign.shiftPatternId
              );

              return (
                <div
                  key={`dept-${assign.departmentId}`}
                  className="p-4 bg-white rounded-xl border border-slate-200 space-y-2.5"
                >
                  <div>
                    <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400 block">
                      Departemen
                    </span>
                    <h5 className="font-bold text-xs sm:text-sm text-slate-900 leading-tight truncate mt-0.5">
                      {deptObj?.name || assign.departmentId}
                    </h5>
                  </div>
                  <div className="pt-2.5 border-t border-slate-100 space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400">Siklus Shift</span>
                      <span className="font-medium text-slate-700 tabular-nums">
                        {patternObj ? `${patternObj.cycle?.length || 0} Hari` : 'Pola Default'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400">Pola Shift</span>
                      <span className="font-semibold text-slate-800 truncate">
                        {patternObj ? patternObj.name : '-'}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-2 py-0.5">
                      <span className="text-slate-400 shrink-0 pt-0.5">Detail Pola</span>
                      <div className="flex flex-wrap gap-1 justify-end max-w-[70%]">
                        {renderCycleBadges(patternObj?.cycle)}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400">Tanggal Aktif</span>
                      <span className="text-slate-700 tabular-nums">
                        {assign.anchorDate ? formatIndoDate(assign.anchorDate) : '-'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}

            {groupAssignments.map((grp, grpIdx) => {
              const patternObj = (activeConfig?.shiftPatterns || []).find(
                (p) => p.id === grp.shiftPatternId
              );

              return (
                <div
                  key={`grp-${grp.id || grpIdx}`}
                  className="p-4 bg-white rounded-xl border border-slate-200 space-y-2.5"
                >
                  <div>
                    <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400 block">
                      Group / Regu Bagian
                    </span>
                    <h5 className="font-bold text-xs sm:text-sm text-slate-900 leading-tight truncate mt-0.5">
                      {grp.name}
                    </h5>
                  </div>
                  <div className="pt-2.5 border-t border-slate-100 space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400">Siklus Shift</span>
                      <span className="font-medium text-slate-700 tabular-nums">
                        {patternObj ? `${patternObj.cycle?.length || 0} Hari` : 'Pola Default'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400">Pola Shift</span>
                      <span className="font-semibold text-slate-800 truncate">
                        {patternObj ? patternObj.name : '-'}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-2 py-0.5">
                      <span className="text-slate-400 shrink-0 pt-0.5">Detail Pola</span>
                      <div className="flex flex-wrap gap-1 justify-end max-w-[70%]">
                        {renderCycleBadges(patternObj?.cycle)}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400">Tanggal Aktif</span>
                      <span className="text-slate-700 tabular-nums">
                        {grp.anchorDate ? formatIndoDate(grp.anchorDate) : '-'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
        {confirmDelete ? (
          <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2">
            <span className="text-xs font-semibold text-rose-800">Hapus pola jadwal ini?</span>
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
          {!savedPattern.isActive && (
            <Button
              type="button"
              disabled={isActivating}
              onClick={handleActivate}
              className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs sm:text-sm font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>{isActivating ? 'Mengaktifkan...' : 'Aktifkan Pola Ini'}</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

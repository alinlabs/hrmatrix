import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, Clock, Search, SlidersHorizontal } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { AttendanceConfig, WorkShift } from '../../types';
import {
  PageHeaderTitle,
  PageHeaderSearch,
  DesktopHeaderActions,
  MobileHeaderActions,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { useScrollToTop } from '../../components/layout/scroll-to-top';
import { deleteExtraShift } from '../../services/shift-service';
import { InitialEmptyCard } from '../../components/ui/initial-empty-card';
import emptyShiftAnimation from '../../assets/animations/empty-shift.json';
import { TambahanTable } from './tambahan-table';

interface Props {
  activeConfig?: AttendanceConfig | null;
  availableShifts: WorkShift[];
  getShiftBadge: (shiftId: string, shiftNameStr?: string) => React.ReactNode;
  onBack?: () => void;
}

export function JadwalTambahan({ activeConfig, getShiftBadge, onBack }: Props) {
  useScrollToTop();
  const navigate = useNavigate();

  const [searchTable, setSearchTable] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const employees =
    useLiveQuery(async () => {
      try {
        return await db.employees.toArray();
      } catch {
        return [];
      }
    }) || [];

  const positions =
    useLiveQuery(async () => {
      try {
        return await db.positions.toArray();
      } catch {
        return [];
      }
    }) || [];

  const extraShifts =
    useLiveQuery(async () => {
      try {
        if (!db.extraShifts) return [];
        const list = await db.extraShifts.toArray();
        return list.sort((a, b) =>
          (b.workDate || b.createdAt).localeCompare(a.workDate || a.createdAt)
        );
      } catch {
        return [];
      }
    }) || [];

  const empMap = useMemo(() => new Map(employees.map((e) => [e.id, e])), [employees]);
  const posMap = useMemo(() => new Map(positions.map((p) => [p.id, p])), [positions]);

  const dayMode: 'separate' | 'unified' = useMemo(() => {
    const oc = activeConfig?.overtimeConfig;
    if (oc?.dayMode) return oc.dayMode;
    if (oc?.normalWorkday && oc?.offday) {
      const same =
        oc.normalWorkday.calculationType === oc.offday.calculationType &&
        oc.normalWorkday.calculationBasis === oc.offday.calculationBasis &&
        oc.normalWorkday.ratePerHour === oc.offday.ratePerHour &&
        oc.normalWorkday.baseDivider === oc.offday.baseDivider;
      return same ? 'unified' : 'separate';
    }
    return 'separate';
  }, [activeConfig]);

  const filteredExtraShifts = useMemo(() => {
    if (!searchTable.trim()) return extraShifts;
    const q = searchTable.toLowerCase();
    return extraShifts.filter((extra) => {
      const empName = empMap.get(extra.employeeId)?.fullName.toLowerCase() || '';
      const shiftName = (extra.shiftName || '').toLowerCase();
      const reason = (extra.reason || '').toLowerCase();
      return empName.includes(q) || shiftName.includes(q) || reason.includes(q);
    });
  }, [extraShifts, searchTable, empMap]);

  const isNormalMode = (activeConfig?.systemType || 'normal') === 'normal';
  const pageTitle = isNormalMode ? 'Lembur' : 'Shift Tambahan';

  const handleOpenCreate = () => {
    navigate('/jadwal/tambahan/baru', {
      state: { backTo: '/jadwal?tab=lembur' },
    });
  };

  const handleOpenConfig = () => {
    navigate('/jadwal/konfigurasi-lembur', {
      state: { backTo: '/jadwal?tab=lembur' },
    });
  };

  const headerActionsContent = (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={() => setIsSearchOpen(true)}
        className={`relative h-8 w-8 sm:h-9 sm:w-9 rounded-lg bg-white border hover:bg-slate-50 active:bg-slate-100 flex items-center justify-center shrink-0 shadow-2xs cursor-pointer transition-all ${
          searchTable
            ? 'border-blue-300 text-blue-600 bg-blue-50/50'
            : 'border-slate-200 text-slate-700 hover:text-blue-600'
        }`}
        title="Cari"
      >
        <Search className="w-4 h-4 stroke-[1.8]" />
        {searchTable && (
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-white" />
        )}
      </button>

      <button
        type="button"
        onClick={handleOpenConfig}
        title="Konfigurasi Lembur & Upah Lemburan"
        className="h-8 w-8 sm:h-9 sm:w-9 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-blue-600 rounded-lg shadow-2xs transition-all cursor-pointer flex items-center justify-center shrink-0"
      >
        <SlidersHorizontal className="w-4 h-4 stroke-[1.8]" />
      </button>

      <button
        type="button"
        onClick={handleOpenCreate}
        title={isNormalMode ? 'Buat Jadwal Lembur' : 'Buat Shift Tambahan / Lembur'}
        className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg bg-blue-600 hover:bg-blue-700 active:scale-95 text-white flex items-center justify-center shadow-xs shrink-0 transition-all cursor-pointer"
      >
        <PlusCircle className="w-4 h-4 stroke-[2]" />
      </button>
    </div>
  );

  return (
    <div className="w-full flex-1 flex flex-col space-y-4">
      <HideBottomNav />
      <PageHeaderTitle
        title={pageTitle}
        subtitle="Penjadwalan Lembur & Jam Tambahan"
        onBack={onBack}
        hideHamburger={true}
      />

      {!isSearchOpen && (
        <>
          <DesktopHeaderActions>{headerActionsContent}</DesktopHeaderActions>
          <MobileHeaderActions>{headerActionsContent}</MobileHeaderActions>
        </>
      )}

      {isSearchOpen && (
        <PageHeaderSearch
          searchQuery={searchTable}
          onSearchChange={setSearchTable}
          onClose={() => setIsSearchOpen(false)}
          placeholder="Cari karyawan / catatan..."
        />
      )}

      {filteredExtraShifts.length === 0 ? (
        <div className="mt-2 w-full flex-1 flex flex-col">
          <InitialEmptyCard
            title="Catat Shift Tambahan & Lembur!"
            description="Buat dan kelola jam lembur atau jadwal shift ekstra karyawan dengan mudah."
            buttonText={isNormalMode ? 'Buat Jadwal Lembur' : 'Buat Shift Tambahan / Lembur'}
            ButtonIcon={Clock}
            onAction={handleOpenCreate}
            animationData={emptyShiftAnimation}
          />
        </div>
      ) : (
        <TambahanTable
          filteredExtraShifts={filteredExtraShifts}
          empMap={empMap}
          posMap={posMap}
          getShiftBadge={getShiftBadge}
          activeConfig={activeConfig}
          dayMode={dayMode}
          deleteExtraShift={deleteExtraShift}
        />
      )}
    </div>
  );
}

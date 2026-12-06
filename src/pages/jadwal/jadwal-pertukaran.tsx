import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, ArrowRightLeft, Trash2, Search } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { ShiftSwapType, ShiftSwapInitiator } from '../../types';
import { useScrollLock } from '../../hooks/use-scroll-lock';
import { deleteShiftSwap, migrateAndSeedShiftSwaps } from '../../services/shift-service';
import { JadwalPertukaranProps } from './types';
import {
  getJenisPengajuanLabel,
  formatTanggalIndo,
  formatShortName,
} from './utils-pertukaran-helper';
import { ModalFilter } from './modal-pertukaran-filter';
import {
  PageHeaderTitle,
  PageHeaderSearch,
  PageHeaderTools,
  DesktopHeaderActions,
  MobileHeaderActions,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { TableCardTools } from '../../components/ui/table-card-tools';
import { useScrollToTop } from '../../components/layout/scroll-to-top';
import { InitialEmptyCard } from '../../components/ui/initial-empty-card';
import emptyShiftAnimation from '../../assets/animations/empty-shift.json';

export function JadwalPertukaran({ getShiftBadge, onBack }: JadwalPertukaranProps) {
  useScrollToTop();
  const navigate = useNavigate();

  const [searchTable, setSearchTable] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [zoomOffset, setZoomOffset] = useState<number>(0);
  const handleZoomIn = () => setZoomOffset((prev) => Math.min(prev + 1, 4));
  const handleZoomOut = () => setZoomOffset((prev) => Math.max(prev - 1, -4));
  const handleResetZoom = () => setZoomOffset(0);

  // Filter Modal & Criteria State
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filterInitiator, setFilterInitiator] = useState<'ALL' | ShiftSwapInitiator>('ALL');
  const [filterSwapType, setFilterSwapType] = useState<'ALL' | ShiftSwapType>('ALL');

  const employees =
    useLiveQuery(async () => {
      try {
        return await db.employees.toArray();
      } catch {
        return [];
      }
    }) || [];

  const shiftSwaps =
    useLiveQuery(async () => {
      try {
        if (!db.shiftSwaps) return [];
        const list = await db.shiftSwaps.toArray();
        return list.sort((a, b) => (b.requesterDate || '').localeCompare(a.requesterDate || ''));
      } catch {
        return [];
      }
    }) || [];

  const empMap = useMemo(() => new Map(employees.map((e) => [e.id, e])), [employees]);

  useEffect(() => {
    if (employees.length > 0) {
      migrateAndSeedShiftSwaps(employees);
    }
  }, [employees]);

  useScrollLock(isFilterModalOpen);

  const hasActiveFilters = filterInitiator !== 'ALL' || filterSwapType !== 'ALL';

  const handleOpenCreate = () => {
    navigate('/jadwal/pertukaran/baru', {
      state: { backTo: '/jadwal?tab=tukar-shift' },
    });
  };

  const filteredSwaps = useMemo(() => {
    let list = shiftSwaps;
    if (filterSwapType !== 'ALL') {
      list = list.filter((s) => (s.swapType || 'peer_to_peer') === filterSwapType);
    }
    if (filterInitiator !== 'ALL') {
      list = list.filter((s) => (s.initiator || 'Employee') === filterInitiator);
    }
    if (!searchTable.trim()) return list;
    const q = searchTable.toLowerCase();
    return list.filter((swap) => {
      const reqName = empMap.get(swap.requesterEmployeeId)?.fullName.toLowerCase() || '';
      const reqNik = empMap.get(swap.requesterEmployeeId)?.employeeId?.toLowerCase() || '';
      const targetName = swap.targetEmployeeId
        ? empMap.get(swap.targetEmployeeId)?.fullName.toLowerCase() || ''
        : '';
      const targetNik = swap.targetEmployeeId
        ? empMap.get(swap.targetEmployeeId)?.employeeId?.toLowerCase() || ''
        : '';
      const reason = (swap.reason || '').toLowerCase();
      const initiatorText = swap.initiator === 'Company' ? 'perusahaan' : 'karyawan';
      return (
        reqName.includes(q) ||
        reqNik.includes(q) ||
        targetName.includes(q) ||
        targetNik.includes(q) ||
        reason.includes(q) ||
        initiatorText.includes(q)
      );
    });
  }, [shiftSwaps, filterSwapType, filterInitiator, searchTable, empMap]);

  const headerActionsContent = (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={() => setIsSearchOpen(true)}
        className={`relative h-8 w-8 sm:h-9 sm:w-9 rounded-lg bg-white border hover:bg-slate-50 active:bg-slate-100 flex items-center justify-center shrink-0 shadow-2xs cursor-pointer transition-all ${
          searchTable || hasActiveFilters
            ? 'border-blue-300 text-blue-600 bg-blue-50/50'
            : 'border-slate-200 text-slate-700 hover:text-blue-600'
        }`}
        title="Cari & Filter Pertukaran Shift"
      >
        <Search className="w-4 h-4 stroke-[1.8]" />
        {(searchTable || hasActiveFilters) && (
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-white" />
        )}
      </button>

      <button
        type="button"
        onClick={handleOpenCreate}
        title="Buat Pertukaran / Ganti Shift"
        className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg bg-blue-600 hover:bg-blue-700 active:scale-95 text-white flex items-center justify-center shadow-xs shrink-0 transition-all cursor-pointer"
      >
        <PlusCircle className="w-4 h-4 stroke-[2]" />
      </button>
    </div>
  );

  return (
    <div className="w-full flex-1 flex flex-col space-y-3.5">
      <HideBottomNav />
      <PageHeaderTitle
        title="Tukar Shift"
        subtitle="Pengajuan Tukar & Ganti Shift"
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
          placeholder="Cari nama karyawan, NIK, alasan..."
          onFilterClick={() => setIsFilterModalOpen(true)}
          isFilterActive={hasActiveFilters}
        />
      )}

      {shiftSwaps.length > 0 && (
        <PageHeaderTools>
          <TableCardTools
            periodLabel="Semua Periode"
            onPeriodClick={() => setIsFilterModalOpen(true)}
            periodTitle="Filter Data Pertukaran Shift"
            zoomOffset={zoomOffset}
            onZoomOut={handleZoomOut}
            onZoomIn={handleZoomIn}
            onResetZoom={handleResetZoom}
            zoomOutTitle="Perkecil Skala Teks"
            zoomInTitle="Perbesar Skala Teks"
          />
        </PageHeaderTools>
      )}

      {hasActiveFilters && (
        <div className="flex items-center gap-1.5 flex-wrap text-[11px] text-slate-600 bg-blue-50/70 border border-blue-100 px-3 py-1.5 rounded-xl">
          <span className="font-semibold text-blue-900">Filter Aktif:</span>
          {filterInitiator !== 'ALL' && (
            <span className="px-2 py-0.5 bg-white rounded-md border border-blue-200 text-blue-700 font-medium">
              Inisiator: {filterInitiator === 'Company' ? 'Perusahaan (HR)' : 'Karyawan'}
            </span>
          )}
          {filterSwapType !== 'ALL' && (
            <span className="px-2 py-0.5 bg-white rounded-md border border-blue-200 text-blue-700 font-medium">
              Tipe: {getJenisPengajuanLabel(filterSwapType)}
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setFilterInitiator('ALL');
              setFilterSwapType('ALL');
            }}
            className="text-blue-600 hover:text-blue-800 font-bold ml-1 cursor-pointer underline"
          >
            Reset
          </button>
        </div>
      )}

      {shiftSwaps.length === 0 ? (
        <div className="mt-2 w-full flex-1 flex flex-col">
          <InitialEmptyCard
            title="Kelola Pertukaran Shift!"
            description="Atur pergantian shift karyawan dengan mudah dan terpusat."
            buttonText="Buat Pertukaran / Ganti Shift"
            ButtonIcon={ArrowRightLeft}
            onAction={handleOpenCreate}
            animationData={emptyShiftAnimation}
          />
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          {(() => {
            const tableFontSize = 11.5 + zoomOffset * 1;
            const tablePx = Math.max(4, Math.round(14 + zoomOffset * 2.0));
            const tablePy = Math.max(3, Math.round(10 + zoomOffset * 1.5));

            return (
              <div className="overflow-x-auto">
                <table
                  className="w-full text-left border-collapse"
                  style={
                    {
                      fontSize: `${tableFontSize}px`,
                      '--tbl-px': `${tablePx}px`,
                      '--tbl-py': `${tablePy}px`,
                    } as React.CSSProperties
                  }
                >
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                      <th
                        style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}
                        className="whitespace-nowrap"
                      >
                        Jenis Pengajuan
                      </th>
                      <th
                        style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}
                        className="min-w-[140px]"
                      >
                        Jadwal Awal
                      </th>
                      <th
                        style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}
                        className="min-w-[140px]"
                      >
                        Jadwal Pengganti
                      </th>
                      <th
                        style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}
                        className="min-w-[185px] max-w-[300px]"
                      >
                        Inisiator &amp; Keterangan
                      </th>
                      <th
                        style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}
                        className="text-center whitespace-nowrap"
                      >
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredSwaps.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}
                          className="py-10 text-center text-slate-500"
                        >
                          <div className="flex flex-col items-center justify-center gap-1.5">
                            <ArrowRightLeft className="w-6 h-6 text-slate-300" />
                            <p className="font-medium text-slate-600">
                              Belum ada riwayat pertukaran/penyesuaian shift.
                            </p>
                            <p className="text-[0.9em] text-slate-400">
                              Klik tombol &quot;+&quot; di atas untuk mencatat penyesuaian baru.
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredSwaps.map((swap) => {
                        const currentType = swap.swapType || 'peer_to_peer';
                        const reqEmp = empMap.get(swap.requesterEmployeeId);
                        const targetEmp = swap.targetEmployeeId
                          ? empMap.get(swap.targetEmployeeId)
                          : null;
                        const isCompany = swap.initiator === 'Company';
                        const jenisPengajuanText = getJenisPengajuanLabel(currentType);
                        const reqEmpName = reqEmp?.fullName || swap.requesterEmployeeId;
                        const targetEmpName = targetEmp?.fullName || swap.targetEmployeeId || '';

                        return (
                          <tr
                            key={swap.id}
                            onClick={() =>
                              navigate(`/jadwal/pertukaran/${swap.id}`, {
                                state: { backTo: '/jadwal?tab=tukar-shift' },
                              })
                            }
                            className="hover:bg-blue-50/50 transition-colors cursor-pointer"
                          >
                            <td
                              style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}
                              className="whitespace-nowrap"
                            >
                              <span className="font-bold text-slate-800">
                                {jenisPengajuanText}
                              </span>
                            </td>

                            <td
                              style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}
                              className="min-w-[140px]"
                            >
                              <div
                                className="font-semibold text-slate-900 leading-tight whitespace-nowrap"
                                title={reqEmpName}
                              >
                                {formatShortName(reqEmpName)}
                              </div>
                              <div className="mt-1 w-fit text-[0.9em]">
                                {getShiftBadge(swap.requesterShiftId)}
                              </div>
                              <div className="text-[0.9em] text-slate-500 mt-1 font-normal">
                                {formatTanggalIndo(swap.requesterDate)}
                              </div>
                            </td>

                            <td
                              style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}
                              className="min-w-[140px]"
                            >
                              {currentType === 'tukar_shift' || currentType === 'peer_to_peer' ? (
                                <>
                                  <div
                                    className="font-semibold text-slate-900 leading-tight whitespace-nowrap"
                                    title={targetEmpName}
                                  >
                                    {formatShortName(targetEmpName)}
                                  </div>
                                  <div className="mt-1 w-fit text-[0.9em]">
                                    {getShiftBadge(swap.targetShiftId)}
                                  </div>
                                  <div className="text-[0.9em] text-slate-500 mt-1 font-normal">
                                    {formatTanggalIndo(swap.targetDate || swap.requesterDate)}
                                  </div>
                                </>
                              ) : currentType === 'tukar_off' ||
                                currentType === 'self_date_swap' ? (
                                <>
                                  <div className="font-semibold text-slate-900 leading-tight whitespace-nowrap">
                                    Bekerja Pada
                                  </div>
                                  <div className="mt-1 w-fit text-[0.9em]">
                                    {getShiftBadge(swap.targetShiftId || 'OFF')}
                                  </div>
                                  <div className="text-[0.9em] text-slate-500 mt-1 font-normal">
                                    {formatTanggalIndo(swap.targetDate || swap.requesterDate)}
                                  </div>
                                </>
                              ) : !swap.targetDate || swap.targetDate === swap.requesterDate ? (
                                <>
                                  <div className="font-semibold text-slate-900 leading-tight whitespace-nowrap">
                                    Shift Diganti
                                  </div>
                                  <div className="mt-1 w-fit text-[0.9em]">
                                    {getShiftBadge(swap.targetShiftId)}
                                  </div>
                                  <div className="text-[0.9em] text-slate-500 mt-1 font-normal">
                                    Pada hari yang sama
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div className="font-semibold text-slate-900 leading-tight whitespace-nowrap">
                                    Shift Baru
                                  </div>
                                  <div className="mt-1 w-fit text-[0.9em]">
                                    {getShiftBadge(swap.targetShiftId)}
                                  </div>
                                  <div className="text-[0.9em] text-slate-500 mt-1 font-normal">
                                    {formatTanggalIndo(swap.targetDate)}
                                  </div>
                                </>
                              )}
                            </td>

                            <td
                              style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}
                              className="min-w-[185px] max-w-[300px]"
                              title={swap.reason || undefined}
                            >
                              <div className="font-semibold text-slate-800 leading-tight">
                                {isCompany ? 'Perusahaan (HR)' : 'Karyawan'}
                              </div>
                              <p className="line-clamp-2 leading-relaxed text-[0.95em] text-slate-500 mt-0.5">
                                {swap.reason || '-'}
                              </p>
                            </td>

                            <td
                              style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}
                              className="text-center whitespace-nowrap"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {confirmDeleteId === swap.id ? (
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await deleteShiftSwap(swap.id);
                                      setConfirmDeleteId(null);
                                    }}
                                    className="px-2 py-0.5 bg-rose-600 hover:bg-rose-700 text-white rounded text-[10px] font-bold cursor-pointer"
                                  >
                                    Hapus
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded text-[10px] font-semibold cursor-pointer"
                                  >
                                    Batal
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(swap.id)}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                  title="Hapus Catatan"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            );
          })()}
        </div>
      )}

      <ModalFilter
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        filterInitiator={filterInitiator}
        setFilterInitiator={setFilterInitiator}
        filterSwapType={filterSwapType}
        setFilterSwapType={setFilterSwapType}
        hasActiveFilters={hasActiveFilters}
      />
    </div>
  );
}

export default JadwalPertukaran;

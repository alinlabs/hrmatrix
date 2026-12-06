import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Trash2 } from 'lucide-react';
import { resolveWageCategory } from '../../services/shift-service';
import { AttendanceConfig, Employee, ExtraShift, Position } from '../../types';
import { PageHeaderTools } from '../../context/mobile-nav-context';
import { TableCardTools } from '../../components/ui/table-card-tools';

interface TambahanTableProps {
  filteredExtraShifts: ExtraShift[];
  empMap: Map<string, Employee>;
  posMap: Map<string, Position>;
  getShiftBadge: (shiftId: string, shiftNameStr?: string) => React.ReactNode;
  activeConfig?: AttendanceConfig | null;
  dayMode: 'separate' | 'unified';
  deleteExtraShift: (id: string) => Promise<void>;
}

export function TambahanTable({
  filteredExtraShifts,
  empMap,
  posMap,
  getShiftBadge,
  activeConfig,
  dayMode,
  deleteExtraShift,
}: TambahanTableProps) {
  const navigate = useNavigate();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [zoomOffset, setZoomOffset] = useState<number>(0);

  const handleZoomIn = () => setZoomOffset((prev) => Math.min(prev + 1, 4));
  const handleZoomOut = () => setZoomOffset((prev) => Math.max(prev - 1, -4));
  const handleResetZoom = () => setZoomOffset(0);

  const formatShortName = (fullName: string) => {
    if (!fullName) return '';
    const parts = fullName.trim().split(/\s+/);
    if (parts.length > 2) return `${parts[0]} ${parts[1]}`;
    return fullName;
  };

  const tableFontSize = 11.5 + zoomOffset * 1;
  const tablePx = Math.max(4, Math.round(14 + zoomOffset * 2.0));
  const tablePy = Math.max(3, Math.round(10 + zoomOffset * 1.5));

  return (
    <>
      <PageHeaderTools>
        <TableCardTools
          periodLabel="Semua Periode"
          zoomOffset={zoomOffset}
          onZoomOut={handleZoomOut}
          onZoomIn={handleZoomIn}
          onResetZoom={handleResetZoom}
          zoomOutTitle="Perkecil Skala Teks"
          zoomInTitle="Perbesar Skala Teks"
        />
      </PageHeaderTools>

      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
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
                <th style={{ padding: 'var(--tbl-py) var(--tbl-px)' }} className="whitespace-nowrap">
                  Tanggal
                </th>
                <th style={{ padding: 'var(--tbl-py) var(--tbl-px)' }} className="w-[24%]">
                  Karyawan
                </th>
                <th style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}>Jadwal</th>
                <th style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}>Lembur</th>
                <th style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}>Durasi</th>
                <th style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}>Upah</th>
                <th style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}>Keterangan</th>
                <th style={{ padding: 'var(--tbl-py) var(--tbl-px)' }} className="text-center">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredExtraShifts.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}
                    className="py-10 text-center text-slate-500"
                  >
                    <div className="flex flex-col items-center justify-center gap-1.5">
                      <Zap className="w-6 h-6 text-slate-300" />
                      <p className="font-medium text-slate-600">
                        Belum ada catatan shift tambahan / lembur.
                      </p>
                      <p className="text-[0.9em] text-slate-400">
                        Klik tombol &quot;+&quot; untuk menjadwalkan lemburan atau ikon pengaturan
                        untuk tarif lembur.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredExtraShifts.map((extra) => {
                  const emp = empMap.get(extra.employeeId);
                  const dateObj = new Date(extra.workDate);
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
                  let dBlock = { day: '-', month: '-', year: '-' };
                  if (!isNaN(dateObj.getTime())) {
                    dBlock = {
                      day: dateObj.getDate().toString(),
                      month: months[dateObj.getMonth()],
                      year: dateObj.getFullYear().toString(),
                    };
                  } else {
                    const parts = (extra.workDate || '').split(/[- /]/);
                    if (parts.length === 3) {
                      if (parts[0].length === 4) {
                        const mIndex = parseInt(parts[1], 10) - 1;
                        dBlock = {
                          day: parts[2],
                          month: months[mIndex] || parts[1],
                          year: parts[0],
                        };
                      } else if (parts[2].length === 4) {
                        const mIndex = parseInt(parts[1], 10) - 1;
                        dBlock = {
                          day: parts[0],
                          month: months[mIndex] || parts[1],
                          year: parts[2],
                        };
                      }
                    } else {
                      dBlock = { day: extra.workDate || '-', month: '', year: '' };
                    }
                  }

                  let rawHours = 0;
                  if (extra.extraType === 'full_shift') {
                    rawHours = extra.durationHours || 8;
                  } else if (extra.extraType === 'half_shift') {
                    rawHours = extra.durationHours || 4;
                  } else {
                    rawHours = extra.durationHours || 0;
                  }
                  const typeLabel = `${Math.round(Number(rawHours) || 0)} Jam`;
                  const shortName = formatShortName(emp?.fullName || extra.employeeId);
                  const posName =
                    emp?.positionId && posMap.get(emp.positionId)?.name
                      ? posMap.get(emp.positionId)?.name
                      : 'Staff';
                  const wageCategoryTitle = extra.wageCategory
                    ? String(extra.wageCategory).toUpperCase()
                    : resolveWageCategory(extra, activeConfig, dayMode);

                  return (
                    <tr
                      key={extra.id}
                      onClick={() => navigate(`/jadwal/tambahan/${extra.id}`)}
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <td
                        style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}
                        className="whitespace-nowrap"
                      >
                        <div className="text-left leading-tight">
                          <div className="text-[1.15em] font-extrabold text-slate-900">
                            {dBlock.day}
                          </div>
                          <div className="text-[0.8em] font-bold text-blue-600 uppercase tracking-wider">
                            {dBlock.month}
                          </div>
                          <div className="text-[0.8em] text-slate-400 font-medium">
                            {dBlock.year}
                          </div>
                        </div>
                      </td>
                      <td
                        style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}
                        className="w-[24%] font-semibold text-slate-900 max-w-xs"
                      >
                        <div className="truncate text-slate-950 font-bold" title={emp?.fullName}>
                          {shortName}
                        </div>
                        <div
                          className="text-[0.85em] text-slate-400 font-normal mt-0.5 line-clamp-2 leading-tight"
                          title={posName}
                        >
                          {posName}
                        </div>
                      </td>
                      <td style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}>
                        {extra.mandatoryShiftId ? (
                          <div className="w-24 text-[0.9em]">
                            {getShiftBadge(extra.mandatoryShiftId, extra.mandatoryShiftName)}
                          </div>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}>
                        <div className="w-24 text-[0.9em]">
                          {getShiftBadge(
                            extra.shiftId === 'HOURLY' ? 'shift-reguler' : extra.shiftId,
                            extra.shiftId === 'HOURLY' ? 'Non-Shift' : extra.shiftName
                          )}
                        </div>
                      </td>
                      <td
                        style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}
                        className="font-bold text-slate-700 whitespace-nowrap"
                      >
                        {typeLabel}
                      </td>
                      <td
                        style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}
                        className="font-bold text-slate-900 uppercase whitespace-nowrap"
                      >
                        {wageCategoryTitle}
                      </td>
                      <td
                        style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}
                        className="text-slate-600"
                      >
                        <div
                          className="line-clamp-2 max-w-[200px] leading-snug text-[0.95em]"
                          title={extra.reason}
                        >
                          {extra.reason || '-'}
                        </div>
                      </td>
                      <td
                        style={{ padding: 'var(--tbl-py) var(--tbl-px)' }}
                        className="text-center whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {confirmDeleteId === extra.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteExtraShift(extra.id);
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
                            onClick={() => setConfirmDeleteId(extra.id)}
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
      </div>
    </>
  );
}

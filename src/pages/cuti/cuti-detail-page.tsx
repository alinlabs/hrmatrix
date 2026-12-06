import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { User, Pencil, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { db } from '../../db/database';
import { deleteLeave } from '../../services/leave-service';
import { getLeaveTypeLabel } from './utils-helper';
import { Button, RouteLoadingIndicator } from '../../components/ui';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
  HideBottomNav,
  MobileBottomBar,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';

export function CutiDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    scrollToTop(false);
  }, []);

  const leave = useLiveQuery(() => (id ? db.leaves.get(id) : undefined), [id]);
  const employee = useLiveQuery(
    () => (leave?.employeeId ? db.employees.get(leave.employeeId) : undefined),
    [leave?.employeeId]
  );

  const handleBack = () => navigate('/cuti?tab=pengajuan');

  const handleDelete = async () => {
    if (!id) return;
    await deleteLeave(id);
    navigate('/cuti?tab=pengajuan');
  };

  if (leave === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Detail Pengajuan"
          subtitle="Permohonan cuti karyawan"
          onBack={handleBack}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat detail pengajuan cuti..." />
      </div>
    );
  }

  if (!leave) {
    return (
      <div className="w-full flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
        <HideBottomNav />
        <PageHeaderTitle
          title="Detail Pengajuan"
          subtitle="Data tidak ditemukan"
          onBack={handleBack}
          hideHamburger={true}
        />
        <p className="text-xs text-slate-500">Pengajuan cuti tidak ditemukan.</p>
        <Button type="button" variant="outline" onClick={handleBack} className="text-xs rounded-xl">
          Kembali ke Pengajuan
        </Button>
      </div>
    );
  }

  const statusBadge =
    leave.status === 'Approved' ? (
      <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
        Disetujui
      </span>
    ) : leave.status === 'Rejected' ? (
      <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
        Ditolak
      </span>
    ) : (
      <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
        Menunggu
      </span>
    );

  const headerActions = (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => setConfirmDelete((p) => !p)}
        className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-500 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
        title="Hapus Pengajuan"
      >
        <Trash2 className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => navigate(`/cuti/pengajuan/${leave.id}/edit`)}
        className="h-8 sm:h-9 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
      >
        <Pencil className="w-3.5 h-3.5" />
        <span>Edit</span>
      </button>
    </div>
  );

  return (
    <div className="w-full flex-1 flex flex-col space-y-4 sm:space-y-5 pb-24 sm:pb-8">
      <HideBottomNav />

      <PageHeaderTitle
        title="Detail Pengajuan"
        subtitle="Informasi rincian cuti/izin"
        onBack={handleBack}
        hideHamburger={true}
      />

      <DesktopHeaderActions>{headerActions}</DesktopHeaderActions>
      <MobileHeaderActions>{headerActions}</MobileHeaderActions>

      <div className="w-full space-y-6 text-xs">
        {confirmDelete && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-rose-800 font-medium">
              Hapus pengajuan cuti/izin ini secara permanen?
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        )}

        {/* Top Identity Strip */}
        <div className="pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <User className="w-4 h-4 text-slate-400 shrink-0" />
              <h2 className="text-base sm:text-xl font-bold text-slate-900 truncate">
                {employee?.fullName || leave.employeeId}
              </h2>
              {statusBadge}
            </div>
            <p className="text-xs sm:text-sm text-slate-500">
              {getLeaveTypeLabel(leave.leaveType)}
            </p>
          </div>
          <div className="sm:text-right shrink-0">
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              Durasi Pengajuan
            </div>
            <div className="text-2xl font-black text-blue-700 tabular-nums mt-0.5">
              {leave.duration} Hari
            </div>
          </div>
        </div>

        {/* Key Metadata Grid */}
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-4 pb-6 border-b border-slate-200">
          <div>
            <dt className="text-[11px] text-slate-400">Karyawan</dt>
            <dd className="text-sm font-semibold text-slate-900 mt-0.5">
              {employee?.fullName || leave.employeeId}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-400">Jenis Cuti / Izin</dt>
            <dd className="text-sm font-semibold text-slate-900 mt-0.5">
              {getLeaveTypeLabel(leave.leaveType)}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-400">Tanggal Mulai</dt>
            <dd className="text-sm font-semibold text-slate-900 tabular-nums mt-0.5">
              {format(new Date(leave.startDate), 'dd MMM yyyy', { locale: idLocale })}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-400">Tanggal Selesai</dt>
            <dd className="text-sm font-semibold text-slate-900 tabular-nums mt-0.5">
              {format(new Date(leave.endDate), 'dd MMM yyyy', { locale: idLocale })}
            </dd>
          </div>
        </dl>

        {/* Reason Block */}
        <section className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
            Keterangan / Alasan
          </h3>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
            {leave.reason || '-'}
          </p>
        </section>
      </div>

      <MobileBottomBar>
        <Button
          type="button"
          onClick={() => navigate(`/cuti/pengajuan/${leave.id}/edit`)}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm py-3 rounded-xl shadow-xs cursor-pointer"
        >
          Edit Pengajuan
        </Button>
      </MobileBottomBar>
    </div>
  );
}

export default CutiDetailPage;

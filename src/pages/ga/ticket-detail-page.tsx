import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Edit3,
  Trash2,
  Plus,
  History,
  Wrench,
  CheckCircle2,
  X,
} from 'lucide-react';
import { MaintenanceTicket, TicketHistoryRecord } from './types';
import { GAStorage } from './ga-storage';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { CurrencyInput, Textarea } from '../../components/ui';
import { scrollToTop } from '../../components/layout/scroll-to-top';
import { sortRecordsNewestFirst } from './service-utils';

const PRIORITY_META: Record<MaintenanceTicket['priority'], { label: string; colorClass: string }> = {
  LOW: { label: 'Prioritas Rendah', colorClass: 'text-slate-500' },
  MEDIUM: { label: 'Prioritas Sedang', colorClass: 'text-amber-600' },
  HIGH: { label: 'Prioritas Tinggi', colorClass: 'text-rose-600' },
  EMERGENCY: { label: 'Darurat', colorClass: 'text-rose-700' },
};

const TICKET_STATUS_META: Record<MaintenanceTicket['status'], { label: string; colorClass: string }> = {
  OPEN: { label: 'Menunggu Penanganan', colorClass: 'text-amber-600' },
  IN_PROGRESS: { label: 'Dalam Pengerjaan', colorClass: 'text-blue-600' },
  RESOLVED: { label: 'Selesai Diperbaiki', colorClass: 'text-emerald-600' },
  CLOSED: { label: 'Ditutup', colorClass: 'text-slate-500' },
};

const TICKET_RECORD_TYPE_META: Record<
  TicketHistoryRecord['actionType'],
  { label: string; colorClass: string }
> = {
  DILAPORKAN: { label: 'Laporan Masuk', colorClass: 'text-slate-600' },
  PENUGASAN: { label: 'Penugasan Teknisi', colorClass: 'text-blue-600' },
  TINDAK_LANJUT: { label: 'Tindak Lanjut Perbaikan', colorClass: 'text-amber-600' },
  SELESAI: { label: 'Perbaikan Selesai', colorClass: 'text-emerald-600' },
  PEMBARUAN_DATA: { label: 'Pembaruan Data Utama', colorClass: 'text-slate-700' },
};

export const TicketDetailPage: React.FC = () => {
  const { ticketId } = useParams<{ ticketId: string }>();
  const navigate = useNavigate();

  const [ticket, setTicket] = useState<MaintenanceTicket | null>(() =>
    ticketId ? GAStorage.getMaintenanceTicketById(ticketId) ?? null : null
  );
  const [showRecordForm, setShowRecordForm] = useState(false);

  const [actionType, setActionType] = useState<TicketHistoryRecord['actionType']>('TINDAK_LANJUT');
  const [title, setTitle] = useState('');
  const [actorName, setActorName] = useState('');
  const [statusAfter, setStatusAfter] = useState<MaintenanceTicket['status']>('IN_PROGRESS');
  const [cost, setCost] = useState<number>(0);
  const [notes, setNotes] = useState('');

  const loadTicket = () => {
    if (!ticketId) {
      setTicket(null);
      return;
    }
    setTicket(GAStorage.getMaintenanceTicketById(ticketId) ?? null);
  };

  useEffect(() => {
    scrollToTop();
    loadTicket();
    const handleUpdate = () => loadTicket();
    window.addEventListener('hrmatrix_ga_update', handleUpdate);
    return () => window.removeEventListener('hrmatrix_ga_update', handleUpdate);
  }, [ticketId]);

  const openRecordForm = (nextAction: TicketHistoryRecord['actionType'] = 'TINDAK_LANJUT') => {
    if (!ticket) return;
    setActionType(nextAction);
    setStatusAfter(nextAction === 'SELESAI' ? 'RESOLVED' : 'IN_PROGRESS');
    setTitle(
      nextAction === 'SELESAI'
        ? 'Perbaikan selesai & diuji berfungsi normal'
        : 'Pengecekan lapangan & penanganan perbaikan'
    );
    setActorName(ticket.assignedStaff || '');
    setCost(ticket.cost || 0);
    setNotes('');
    setShowRecordForm(true);
  };

  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticket || !title.trim()) return;
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

    const record: TicketHistoryRecord = {
      id: `trec-${Date.now()}`,
      recordedAt: nowStr,
      actionType,
      title: title.trim(),
      actorName: actorName.trim() || ticket.assignedStaff || 'Tim Teknisi GA',
      cost: cost || undefined,
      notes: notes.trim() || undefined,
      statusAfter,
    };

    const ticketUpdates: Partial<MaintenanceTicket> = {
      status: statusAfter,
      assignedStaff: actorName.trim() || ticket.assignedStaff,
      cost: cost > 0 ? cost : ticket.cost,
      resolvedAt: statusAfter === 'RESOLVED' || statusAfter === 'CLOSED' ? nowStr : ticket.resolvedAt,
      resolutionNotes:
        (statusAfter === 'RESOLVED' || statusAfter === 'CLOSED') && notes.trim()
          ? notes.trim()
          : ticket.resolutionNotes,
    };

    GAStorage.addTicketRecord(ticket.id, record, ticketUpdates);
    setShowRecordForm(false);
    loadTicket();
  };

  const handleDelete = () => {
    if (!ticket) return;
    if (window.confirm(`Hapus permanen tiket perbaikan "${ticket.ticketNumber}"?`)) {
      GAStorage.deleteMaintenanceTicket(ticket.id);
      navigate('/ga/keluhan', { replace: true });
    }
  };

  const records = useMemo(() => sortRecordsNewestFirst(ticket?.records), [ticket?.records]);

  if (!ticket) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle
          title="Detail Work Order Service"
          subtitle="Tiket tidak ditemukan"
          onBack={() => navigate('/ga/keluhan')}
          hideHamburger={true}
        />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">Tiket perbaikan tidak ditemukan</h2>
          <button
            type="button"
            onClick={() => navigate('/ga/keluhan')}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
          >
            Kembali ke Keluhan Kerusakan
          </button>
        </div>
      </div>
    );
  }

  const priorityMeta = PRIORITY_META[ticket.priority] || {
    label: ticket.priority,
    colorClass: 'text-slate-600',
  };
  const statusMeta = TICKET_STATUS_META[ticket.status] || {
    label: ticket.status,
    colorClass: 'text-slate-600',
  };

  const headerActionsContent = (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={() => openRecordForm(ticket.status === 'RESOLVED' ? 'TINDAK_LANJUT' : 'SELESAI')}
        className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-blue-600 flex items-center gap-1.5 shadow-2xs shrink-0 transition-all cursor-pointer text-xs font-semibold"
      >
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
        <span className="hidden sm:inline">Catat Tindak Lanjut</span>
      </button>

      <button
        type="button"
        onClick={() => navigate(`/ga/keluhan/${ticket.id}/edit`)}
        className="h-8 sm:h-9 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 active:scale-95 text-white flex items-center gap-1.5 shadow-xs shrink-0 transition-all cursor-pointer text-xs font-semibold"
      >
        <Edit3 className="w-3.5 h-3.5" />
        <span>Edit</span>
      </button>
    </div>
  );

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 pb-12">
      <PageHeaderTitle
        title="Detail Tiket Perbaikan"
        subtitle={ticket.ticketNumber}
        onBack={() => navigate('/ga/keluhan')}
        hideHamburger={true}
      />
      <HideBottomNav />
      <DesktopHeaderActions>{headerActionsContent}</DesktopHeaderActions>
      <MobileHeaderActions>{headerActionsContent}</MobileHeaderActions>

      {/* Editorial Summary & Specification */}
      <div className="pb-5 border-b border-slate-200 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
              <span className="font-mono font-bold text-blue-600">{ticket.ticketNumber}</span>
              <span>·</span>
              <span className={`font-semibold ${priorityMeta.colorClass}`}>{priorityMeta.label}</span>
              <span>·</span>
              <span className={`font-semibold ${statusMeta.colorClass}`}>{statusMeta.label}</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-bold text-slate-900 leading-snug">
              {ticket.title}
            </h2>
            <p className="text-xs text-slate-500">
              Lokasi: <strong className="text-slate-800">{ticket.location}</strong>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate(`/ga/keluhan/${ticket.id}/edit`)}
              className="h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-blue-600 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Data Utama</span>
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="h-9 px-2.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
              title="Hapus Tiket"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4 pt-4 border-t border-slate-200">
          <div>
            <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Dilaporkan Pada
            </dt>
            <dd className="text-xs sm:text-sm font-bold font-mono text-slate-900 tabular-nums mt-1">
              {ticket.createdAt}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Diselesaikan Pada
            </dt>
            <dd className="text-xs sm:text-sm font-bold font-mono text-slate-900 tabular-nums mt-1">
              {ticket.resolvedAt || '-'}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Teknisi Penanggung Jawab
            </dt>
            <dd className="text-xs sm:text-sm font-bold text-slate-900 mt-1">
              {ticket.assignedStaff || 'Belum ditugaskan'}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Biaya Perbaikan
            </dt>
            <dd className="text-xs sm:text-sm font-bold font-mono text-slate-900 tabular-nums mt-1">
              {ticket.cost ? `Rp ${ticket.cost.toLocaleString('id-ID')}` : '-'}
            </dd>
          </div>
        </dl>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 pt-4 border-t border-slate-200 text-xs">
          <div>
            <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Pelapor
            </dt>
            <dd className="font-semibold text-slate-900 mt-1">
              {ticket.reporterName} ({ticket.department})
            </dd>
          </div>
          {ticket.resolutionNotes && (
            <div>
              <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                Ringkasan Penyelesaian
              </dt>
              <dd className="text-slate-700 mt-1">{ticket.resolutionNotes}</dd>
            </div>
          )}
        </dl>

        <div className="pt-4 border-t border-slate-200 text-xs sm:text-sm text-slate-700 leading-relaxed space-y-1">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Deskripsi Masalah / Gejala Awal
          </h3>
          <p>{ticket.description || '-'}</p>
        </div>
      </div>

      {/* Record Timeline */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-blue-600 shrink-0" />
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Riwayat Tindak Lanjut &amp; Perbaikan
              </h3>
              <p className="text-xs text-slate-500">
                Jejak penanganan teknisi, suku cadang, biaya, serta perubahan status dari waktu ke waktu.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openRecordForm('TINDAK_LANJUT')}
            className="h-8 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Catat Tindak Lanjut</span>
          </button>
        </div>

        {showRecordForm && (
          <form
            onSubmit={handleSaveRecord}
            className="rounded-2xl bg-slate-50/90 border border-blue-200 overflow-hidden shadow-2xs"
          >
            <div className="h-[3px] w-full bg-gradient-to-r from-[#CBD5E1] via-[#E2E8F0] to-[#F3F6FA]" aria-hidden="true" />
            <div className="p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#000000]">
                  <Wrench className="w-4 h-4 text-blue-600" />
                  <span>Tambah Record Tindak Lanjut Perbaikan</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRecordForm(false)}
                  className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
                  title="Tutup Form"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Jenis Aktivitas *
                </label>
                <select
                  value={actionType}
                  onChange={(e) => {
                    const nextAct = e.target.value as TicketHistoryRecord['actionType'];
                    setActionType(nextAct);
                    if (nextAct === 'SELESAI') setStatusAfter('RESOLVED');
                  }}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium"
                >
                  <option value="PENUGASAN">Penugasan Teknisi</option>
                  <option value="TINDAK_LANJUT">Tindak Lanjut Lapangan</option>
                  <option value="SELESAI">Perbaikan Selesai</option>
                </select>
              </div>
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Status Tiket Setelah Aktivitas
                </label>
                <select
                  value={statusAfter}
                  onChange={(e) => setStatusAfter(e.target.value as MaintenanceTicket['status'])}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold"
                >
                  <option value="OPEN">Terbuka (Open)</option>
                  <option value="IN_PROGRESS">Dalam Pengerjaan (In Progress)</option>
                  <option value="RESOLVED">Selesai Diperbaiki (Resolved)</option>
                  <option value="CLOSED">Ditutup (Closed)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Ringkasan Pekerjaan *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <CurrencyInput
                  label="Biaya Perbaikan"
                  value={cost || ''}
                  onChange={(e) => setCost(Number(e.target.value) || 0)}
                />
              </div>
            </div>

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Nama Teknisi / Petugas
              </label>
              <input
                type="text"
                placeholder="Contoh: Joko (Teknisi Internal)"
                value={actorName}
                onChange={(e) => setActorName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Catatan Teknis / Hasil Perbaikan
              </label>
              <Textarea
                placeholder="Rincian komponen yang diganti atau kendala yang ditemukan..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowRecordForm(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
              >
                Simpan Record
              </button>
            </div>
            </div>
          </form>
        )}

        {records.length === 0 ? (
          <div className="py-8 border-y border-slate-200 text-center text-xs text-slate-500">
            Tiket dibuat pada {ticket.createdAt}. Catat tindak lanjut teknisi di atas untuk merekam kronologi perbaikan.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {records.map((rec) => {
              const typeMeta = TICKET_RECORD_TYPE_META[rec.actionType] || {
                label: rec.actionType,
                colorClass: 'text-slate-600',
              };
              return (
                <div
                  key={rec.id}
                  className="py-4 space-y-1.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div className="flex flex-wrap items-center gap-x-2 text-[11px]">
                      <span className="font-mono font-bold text-slate-800 tabular-nums">
                        {rec.recordedAt}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className={`font-semibold ${typeMeta.colorClass}`}>
                        {typeMeta.label}
                      </span>
                      {rec.actorName && (
                        <>
                          <span className="text-slate-300">·</span>
                          <span className="text-slate-600">{rec.actorName}</span>
                        </>
                      )}
                    </div>
                    {typeof rec.cost === 'number' && rec.cost > 0 && (
                      <span className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                        Rp {rec.cost.toLocaleString('id-ID')}
                      </span>
                    )}
                  </div>

                  <div className="font-bold text-xs sm:text-sm text-slate-900">{rec.title}</div>
                  {rec.notes && <p className="text-xs text-slate-600 leading-relaxed">{rec.notes}</p>}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

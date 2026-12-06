import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MaintenanceTicket, TicketHistoryRecord } from './types';
import { GAStorage } from './ga-storage';
import {
  PageHeaderTitle,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import {
  CurrencyInput,
  Textarea,
  FormSectionCard,
  FormHeaderActions,
  FormSaveBar,
} from '../../components/ui';
import { scrollToTop } from '../../components/layout/scroll-to-top';
import { buildTicketChangeSummary } from './service-utils';

export const TicketFormPage: React.FC = () => {
  const { ticketId } = useParams<{ ticketId?: string }>();
  const navigate = useNavigate();

  const existingTicket = useMemo(
    () => (ticketId ? GAStorage.getMaintenanceTicketById(ticketId) ?? null : null),
    [ticketId]
  );
  const isEditMode = Boolean(ticketId && existingTicket);

  const [reporterName, setReporterName] = useState('');
  const [department, setDepartment] = useState('General Affairs');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [priority, setPriority] = useState<MaintenanceTicket['priority']>('MEDIUM');
  const [status, setStatus] = useState<MaintenanceTicket['status']>('OPEN');
  const [assignedStaff, setAssignedStaff] = useState('');
  const [cost, setCost] = useState<number>(0);
  const [description, setDescription] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    scrollToTop();
    if (existingTicket) {
      setReporterName(existingTicket.reporterName || '');
      setDepartment(existingTicket.department || 'General Affairs');
      setTitle(existingTicket.title || '');
      setLocation(existingTicket.location || '');
      setPriority(existingTicket.priority || 'MEDIUM');
      setStatus(existingTicket.status || 'OPEN');
      setAssignedStaff(existingTicket.assignedStaff || '');
      setCost(existingTicket.cost || 0);
      setDescription(existingTicket.description || '');
      setResolutionNotes(existingTicket.resolutionNotes || '');
    }
  }, [ticketId, existingTicket?.id]);

  const backTarget = existingTicket
    ? `/ga/keluhan/${existingTicket.id}`
    : '/ga/keluhan';

  const handleDelete = () => {
    if (!existingTicket) return;
    GAStorage.deleteMaintenanceTicket(existingTicket.id);
    navigate('/ga/keluhan', { replace: true });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !reporterName.trim()) return;

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

    if (isEditMode && existingTicket) {
      const payload: Partial<MaintenanceTicket> = {
        reporterName: reporterName.trim(),
        department: department.trim() || 'General Affairs',
        title: title.trim(),
        location: location.trim() || 'Gedung Kantor',
        priority,
        status,
        assignedStaff: assignedStaff.trim() || undefined,
        cost: cost > 0 ? cost : undefined,
        description: description.trim(),
        resolutionNotes: resolutionNotes.trim() || undefined,
        resolvedAt:
          status === 'RESOLVED' || status === 'CLOSED'
            ? existingTicket.resolvedAt || nowStr
            : existingTicket.resolvedAt,
      };
      const diff = buildTicketChangeSummary(existingTicket, payload);
      if (diff) {
        const rec: TicketHistoryRecord = {
          id: `trec-${Date.now()}`,
          recordedAt: nowStr,
          actionType: 'PEMBARUAN_DATA',
          title: 'Pembaruan Data Utama Work Order',
          actorName: payload.assignedStaff || payload.reporterName,
          cost: payload.cost,
          notes: diff,
          statusAfter: payload.status,
        };
        GAStorage.addTicketRecord(existingTicket.id, rec, payload);
      } else {
        GAStorage.updateMaintenanceTicket(existingTicket.id, payload);
      }
      navigate(`/ga/keluhan/${existingTicket.id}`, { replace: true });
    } else {
      const newId = `tkt-${Date.now()}`;
      const ticketNumber = `WO-GA-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
      const initialRec: TicketHistoryRecord = {
        id: `trec-${Date.now()}`,
        recordedAt: nowStr,
        actionType: 'DILAPORKAN',
        title: 'Tiket laporan kerusakan dibuat',
        actorName: reporterName.trim(),
        statusAfter: 'OPEN',
      };
      GAStorage.addMaintenanceTicket({
        id: newId,
        ticketNumber,
        title: title.trim(),
        reporterName: reporterName.trim(),
        department: department.trim() || 'General Affairs',
        location: location.trim() || 'Gedung Kantor',
        priority,
        status,
        createdAt: nowStr,
        description: description.trim(),
        assignedStaff: assignedStaff.trim() || undefined,
        cost: cost > 0 ? cost : undefined,
        resolutionNotes: resolutionNotes.trim() || undefined,
        records: [initialRec],
      });
      navigate(`/ga/keluhan/${newId}`, { replace: true });
    }
  };

  if (ticketId && !existingTicket) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle
          title="Edit Tiket Perbaikan"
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

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <PageHeaderTitle
        title={isEditMode ? 'Edit Tiket Perbaikan' : 'Buat Tiket Perbaikan Baru'}
        subtitle={
          isEditMode
            ? `Pembaruan data utama ${existingTicket?.ticketNumber || ''}`
            : 'Formulir laporan kerusakan & work order perbaikan fasilitas'
        }
        onBack={() => navigate(backTarget)}
        hideHamburger={true}
      />
      <HideBottomNav />
      {isEditMode && (
        <FormHeaderActions
          onDelete={() => setConfirmingDelete(true)}
          confirmingDelete={confirmingDelete}
          onConfirmDelete={handleDelete}
          onCancelDelete={() => setConfirmingDelete(false)}
          deleteTitle="Hapus tiket perbaikan"
        />
      )}

      <form id="ga-ticket-form" onSubmit={handleSubmit} className="space-y-5 w-full">
        <FormSectionCard title="Data Utama Tiket Perbaikan" bodyClassName="p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Nama Pelapor *
              </label>
              <input
                type="text"
                required
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Departemen *
              </label>
              <input
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Judul Keluhan / Masalah Fasilitas *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Lokasi Spesifik *
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Tingkat Prioritas
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as MaintenanceTicket['priority'])}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold"
              >
                <option value="LOW">Rendah</option>
                <option value="MEDIUM">Sedang</option>
                <option value="HIGH">Tinggi</option>
                <option value="EMERGENCY">Emergency</option>
              </select>
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Status Penanganan
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as MaintenanceTicket['status'])}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold"
              >
                <option value="OPEN">Terbuka (Open)</option>
                <option value="IN_PROGRESS">Dalam Pengerjaan</option>
                <option value="RESOLVED">Selesai Diperbaiki</option>
                <option value="CLOSED">Ditutup</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Teknisi / Vendor Ditugaskan
              </label>
              <input
                type="text"
                value={assignedStaff}
                onChange={(e) => setAssignedStaff(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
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
              Rincian Kerusakan / Gejala
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Catatan Penyelesaian (Opsional)
            </label>
            <Textarea
              value={resolutionNotes}
              onChange={(e) => setResolutionNotes(e.target.value)}
            />
          </div>
        </FormSectionCard>
      </form>

      <FormSaveBar
        type="submit"
        form="ga-ticket-form"
        label={isEditMode ? 'Simpan Perubahan Tiket' : 'Kirim Tiket Perbaikan'}
      />
    </div>
  );
};

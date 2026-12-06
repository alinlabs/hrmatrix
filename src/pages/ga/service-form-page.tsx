import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  FacilityMaintenanceSchedule,
  FacilityType,
  MaintenanceStatus,
  ServiceHistoryRecord,
} from './types';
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
import { formatISODateLocal } from './permit-utils';
import { buildScheduleChangeSummary, calculateNextScheduleDate } from './service-utils';

export const ServiceFormPage: React.FC = () => {
  const { serviceId } = useParams<{ serviceId?: string }>();
  const navigate = useNavigate();

  const existingSchedule = useMemo(
    () => (serviceId ? GAStorage.getMaintenanceScheduleById(serviceId) ?? null : null),
    [serviceId]
  );
  const isEditMode = Boolean(serviceId && existingSchedule);

  const todayStr = formatISODateLocal(new Date());

  const [title, setTitle] = useState('');
  const [facilityType, setFacilityType] = useState<FacilityType>('AC_HVAC');
  const [frequency, setFrequency] = useState<FacilityMaintenanceSchedule['frequency']>('BULANAN');
  const [status, setStatus] = useState<MaintenanceStatus>('TERJADWAL');
  const [location, setLocation] = useState('Lantai 1, 2, 3 Kantor Pusat');
  const [assetCodeOrUnit, setAssetCodeOrUnit] = useState('');
  const [technicianVendor, setTechnicianVendor] = useState('');
  const [picName, setPicName] = useState('');
  const [scheduledDate, setScheduledDate] = useState(calculateNextScheduleDate(todayStr, 'BULANAN'));
  const [nextDueDate, setNextDueDate] = useState(calculateNextScheduleDate(todayStr, 'BULANAN'));
  const [lastDoneDate, setLastDoneDate] = useState('');
  const [estimatedCost, setEstimatedCost] = useState<number>(1500000);
  const [notes, setNotes] = useState('');
  const [changeLogNote, setChangeLogNote] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    scrollToTop();
    if (existingSchedule) {
      setTitle(existingSchedule.title || '');
      setFacilityType(existingSchedule.facilityType || 'AC_HVAC');
      setFrequency(existingSchedule.frequency || 'BULANAN');
      setStatus(existingSchedule.status || 'TERJADWAL');
      setLocation(existingSchedule.location || '');
      setAssetCodeOrUnit(existingSchedule.assetCodeOrUnit || '');
      setTechnicianVendor(existingSchedule.technicianVendor || '');
      setPicName(existingSchedule.picName || '');
      setScheduledDate(existingSchedule.scheduledDate || todayStr);
      setNextDueDate(existingSchedule.nextDueDate || existingSchedule.scheduledDate || todayStr);
      setLastDoneDate(existingSchedule.lastDoneDate || '');
      setEstimatedCost(existingSchedule.estimatedCost || 0);
      setNotes(existingSchedule.notes || '');
    }
  }, [serviceId, existingSchedule?.id]);

  const backTarget = existingSchedule
    ? `/ga/fasilitas/servis/${existingSchedule.id}`
    : '/ga/fasilitas?tab=servis';

  const handleDelete = () => {
    if (!existingSchedule) return;
    GAStorage.deleteMaintenanceSchedule(existingSchedule.id);
    navigate('/ga/fasilitas?tab=servis', { replace: true });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !technicianVendor.trim()) return;

    const payload: Omit<FacilityMaintenanceSchedule, 'id'> = {
      title: title.trim(),
      facilityType,
      location: location.trim() || 'Gedung Kantor',
      scheduledDate: nextDueDate || scheduledDate,
      frequency,
      technicianVendor: technicianVendor.trim(),
      estimatedCost: Math.max(0, Number(estimatedCost) || 0),
      status,
      lastDoneDate: lastDoneDate || undefined,
      nextDueDate: nextDueDate || scheduledDate,
      assetCodeOrUnit: assetCodeOrUnit.trim() || undefined,
      picName: picName.trim() || undefined,
      notes: notes.trim() || undefined,
    };

    if (isEditMode && existingSchedule) {
      const diff = buildScheduleChangeSummary(existingSchedule, payload);
      if (diff || changeLogNote.trim()) {
        const updateRec: ServiceHistoryRecord = {
          id: `srec-${Date.now()}`,
          serviceDate: todayStr,
          actionType: 'PEMBARUAN_JADWAL',
          title: 'Pembaruan Data Utama Jadwal Servis',
          technicianVendor: payload.technicianVendor,
          nextScheduledDate: payload.nextDueDate,
          findings: [diff, changeLogNote.trim()].filter(Boolean).join(' · '),
          picName: payload.picName,
          statusAfter: payload.status,
        };
        GAStorage.addMaintenanceRecord(existingSchedule.id, updateRec, payload);
      } else {
        GAStorage.updateMaintenanceSchedule(existingSchedule.id, payload);
      }
      navigate(`/ga/fasilitas/servis/${existingSchedule.id}`, { replace: true });
    } else {
      const newId = `mnt-${Date.now()}`;
      const initialRecord: ServiceHistoryRecord = {
        id: `srec-${Date.now()}`,
        serviceDate: lastDoneDate || todayStr,
        actionType: 'PEMBARUAN_JADWAL',
        title: `Pendaftaran Jadwal Servis — ${payload.title}`,
        technicianVendor: payload.technicianVendor,
        actualCost: payload.estimatedCost || undefined,
        nextScheduledDate: payload.nextDueDate,
        findings: payload.notes,
        picName: payload.picName,
        statusAfter: payload.status,
      };
      GAStorage.addMaintenanceSchedule({
        id: newId,
        ...payload,
        records: [initialRecord],
      });
      navigate(`/ga/fasilitas/servis/${newId}`, { replace: true });
    }
  };

  if (serviceId && !existingSchedule) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle
          title="Edit Jadwal Service"
          subtitle="Jadwal tidak ditemukan"
          onBack={() => navigate('/ga/fasilitas?tab=servis')}
          hideHamburger={true}
        />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">Jadwal servis tidak ditemukan</h2>
          <button
            type="button"
            onClick={() => navigate('/ga/fasilitas?tab=servis')}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
          >
            Kembali ke Jadwal Service
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <PageHeaderTitle
        title={isEditMode ? 'Edit Data Utama Service' : 'Buat Jadwal Service Baru'}
        subtitle={
          isEditMode
            ? `Pembaruan data utama pemeliharaan rutin`
            : 'Penjadwalan servis berkala fasilitas, unit AC, genset, atau kendaraan'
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
          deleteTitle="Hapus jadwal servis"
        />
      )}

      <form id="ga-service-form" onSubmit={handleSubmit} className="space-y-5 w-full">
        <FormSectionCard title="Data Utama Jadwal Service" bodyClassName="p-4 sm:p-6 space-y-4">

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Judul Jadwal Servis / Pemeliharaan *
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
                Jenis Fasilitas *
              </label>
              <select
                value={facilityType}
                onChange={(e) => setFacilityType(e.target.value as FacilityType)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium"
              >
                <option value="AC_HVAC">AC & Sistem HVAC</option>
                <option value="LISTRIK_GENSET">Kelistrikan & Genset</option>
                <option value="KEAMANAN_CCTV">Keamanan, CCTV & APAR</option>
                <option value="PLUMBING_TOILET">Plumbing, Toilet & Kebersihan</option>
                <option value="RUANG_MEETING">Ruang Meeting & Interior</option>
                <option value="KENDARAAN_KANTOR">Kendaraan Operasional</option>
              </select>
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Frekuensi Pemeliharaan *
              </label>
              <select
                value={frequency}
                onChange={(e) => {
                  const nextFreq = e.target.value as FacilityMaintenanceSchedule['frequency'];
                  setFrequency(nextFreq);
                  if (!isEditMode) {
                    const computed = calculateNextScheduleDate(lastDoneDate || todayStr, nextFreq);
                    setScheduledDate(computed);
                    setNextDueDate(computed);
                  }
                }}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium"
              >
                <option value="MINGGUAN">Mingguan</option>
                <option value="BULANAN">Bulanan</option>
                <option value="TRIWULAN">Triwulan (3 Bulan)</option>
                <option value="SEMESTERAN">Semesteran (6 Bulan)</option>
                <option value="TAHUNAN">Tahunan</option>
              </select>
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Status Saat Ini *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as MaintenanceStatus)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold text-slate-800"
              >
                <option value="TERJADWAL">Terjadwal</option>
                <option value="DALAM_PROSES">Dalam Proses</option>
                <option value="SELESAI">Selesai</option>
                <option value="TERTUNDA">Tertunda</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Vendor / Teknisi Pelaksana *
              </label>
              <input
                type="text"
                required
                value={technicianVendor}
                onChange={(e) => setTechnicianVendor(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Lokasi Fasilitas *
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Kode Unit / Nomor Aset Terkait (Opsional)
              </label>
              <input
                type="text"
                value={assetCodeOrUnit}
                onChange={(e) => setAssetCodeOrUnit(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                PIC Pengawas Internal GA
              </label>
              <input
                type="text"
                value={picName}
                onChange={(e) => setPicName(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Terakhir Dikerjakan
              </label>
              <input
                type="date"
                value={lastDoneDate}
                onChange={(e) => setLastDoneDate(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Jadwal Berikutnya (Jatuh Tempo) *
              </label>
              <input
                type="date"
                required
                value={nextDueDate}
                onChange={(e) => {
                  setNextDueDate(e.target.value);
                  setScheduledDate(e.target.value);
                }}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-bold"
              />
            </div>
            <div>
              <CurrencyInput
                label="Estimasi Biaya Servis"
                value={estimatedCost || ''}
                onChange={(e) => setEstimatedCost(Number(e.target.value) || 0)}
              />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Standar Pekerjaan & Catatan Teknis
            </label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </FormSectionCard>

        {isEditMode && (
          <FormSectionCard title="Catatan Pembaruan Record (Opsional)" bodyClassName="p-4 sm:p-6 space-y-2.5">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Ringkasan Perubahan (Opsional)
              </label>
              <input
                type="text"
                value={changeLogNote}
                onChange={(e) => setChangeLogNote(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </FormSectionCard>
        )}
      </form>

      <FormSaveBar
        type="submit"
        form="ga-service-form"
        label={isEditMode ? 'Simpan Perubahan Data Utama' : 'Simpan Jadwal Servis'}
      />
    </div>
  );
};

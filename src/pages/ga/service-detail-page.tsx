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
import {
  FacilityMaintenanceSchedule,
  FacilityType,
  MaintenanceStatus,
  ServiceHistoryRecord,
} from './types';
import { GAStorage } from './ga-storage';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { CurrencyInput, Textarea } from '../../components/ui';
import { scrollToTop } from '../../components/layout/scroll-to-top';
import { formatISODateLocal, formatValidityCountdown } from './permit-utils';
import {
  calculateNextScheduleDate,
  sortRecordsNewestFirst,
  sumServiceHistoricalCosts,
} from './service-utils';

const FACILITY_TYPE_LABELS: Record<FacilityType, string> = {
  AC_HVAC: 'AC & Sistem HVAC',
  LISTRIK_GENSET: 'Kelistrikan & Genset',
  PLUMBING_TOILET: 'Plumbing & Sanitasi',
  KEAMANAN_CCTV: 'Keamanan, CCTV & APAR',
  RUANG_MEETING: 'Ruang Meeting & Interior',
  KENDARAAN_KANTOR: 'Kendaraan Operasional',
};

const FREQUENCY_LABELS: Record<FacilityMaintenanceSchedule['frequency'], string> = {
  MINGGUAN: 'Mingguan',
  BULANAN: 'Bulanan',
  TRIWULAN: 'Triwulan',
  SEMESTERAN: 'Semesteran',
  TAHUNAN: 'Tahunan',
};

const SCHEDULE_STATUS_META: Record<MaintenanceStatus, { label: string; colorClass: string }> = {
  TERJADWAL: { label: 'Terjadwal', colorClass: 'text-blue-600' },
  DALAM_PROSES: { label: 'Dalam Proses', colorClass: 'text-amber-600' },
  SELESAI: { label: 'Selesai', colorClass: 'text-emerald-600' },
  TERTUNDA: { label: 'Tertunda', colorClass: 'text-rose-600' },
};

const RECORD_TYPE_META: Record<
  ServiceHistoryRecord['actionType'],
  { label: string; colorClass: string }
> = {
  SERVIS_RUTIN: { label: 'Servis Rutin', colorClass: 'text-emerald-600' },
  PERBAIKAN: { label: 'Perbaikan / Penggantian', colorClass: 'text-blue-600' },
  INSPEKSI: { label: 'Inspeksi / Pengecekan', colorClass: 'text-slate-700' },
  PEMBARUAN_JADWAL: { label: 'Pembaruan Data Utama', colorClass: 'text-amber-600' },
};

export const ServiceDetailPage: React.FC = () => {
  const { serviceId } = useParams<{ serviceId: string }>();
  const navigate = useNavigate();

  const [schedule, setSchedule] = useState<FacilityMaintenanceSchedule | null>(() =>
    serviceId ? GAStorage.getMaintenanceScheduleById(serviceId) ?? null : null
  );
  const [showRecordForm, setShowRecordForm] = useState(false);

  // Record logging form state
  const [actionType, setActionType] = useState<ServiceHistoryRecord['actionType']>('SERVIS_RUTIN');
  const [serviceDate, setServiceDate] = useState(formatISODateLocal(new Date()));
  const [recordTitle, setRecordTitle] = useState('');
  const [technicianVendor, setTechnicianVendor] = useState('');
  const [actualCost, setActualCost] = useState<number>(0);
  const [partsReplaced, setPartsReplaced] = useState('');
  const [findings, setFindings] = useState('');
  const [nextScheduledDate, setNextScheduledDate] = useState('');
  const [picName, setPicName] = useState('');
  const [updateMainSchedule, setUpdateMainSchedule] = useState(true);

  const loadSchedule = () => {
    if (!serviceId) {
      setSchedule(null);
      return;
    }
    setSchedule(GAStorage.getMaintenanceScheduleById(serviceId) ?? null);
  };

  useEffect(() => {
    scrollToTop();
    loadSchedule();
    const handleUpdate = () => loadSchedule();
    window.addEventListener('hrmatrix_ga_update', handleUpdate);
    return () => window.removeEventListener('hrmatrix_ga_update', handleUpdate);
  }, [serviceId]);

  const openRecordForm = (type: ServiceHistoryRecord['actionType'] = 'SERVIS_RUTIN') => {
    if (!schedule) return;
    const todayStr = formatISODateLocal(new Date());
    setActionType(type);
    setServiceDate(todayStr);
    setRecordTitle(
      type === 'INSPEKSI'
        ? `Inspeksi Kondisi — ${schedule.title}`
        : `Pelaksanaan Servis — ${schedule.title}`
    );
    setTechnicianVendor(schedule.technicianVendor || '');
    setActualCost(schedule.estimatedCost || 0);
    setPartsReplaced('');
    setFindings('');
    setNextScheduledDate(calculateNextScheduleDate(todayStr, schedule.frequency));
    setPicName(schedule.picName || '');
    setUpdateMainSchedule(true);
    setShowRecordForm(true);
  };

  const handleSaveServiceRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedule || !recordTitle.trim()) return;

    const record: ServiceHistoryRecord = {
      id: `srec-${Date.now()}`,
      serviceDate,
      actionType,
      title: recordTitle.trim(),
      technicianVendor: technicianVendor.trim() || schedule.technicianVendor,
      actualCost: actualCost || undefined,
      nextScheduledDate: nextScheduledDate || undefined,
      partsReplaced: partsReplaced.trim() || undefined,
      findings: findings.trim() || undefined,
      picName: picName.trim() || schedule.picName,
      statusAfter: 'SELESAI',
    };

    const scheduleUpdates: Partial<FacilityMaintenanceSchedule> = {};
    if (updateMainSchedule) {
      scheduleUpdates.lastDoneDate = serviceDate;
      if (nextScheduledDate) {
        scheduleUpdates.nextDueDate = nextScheduledDate;
        scheduleUpdates.scheduledDate = nextScheduledDate;
      }
      scheduleUpdates.status = 'TERJADWAL';
      if (technicianVendor.trim()) {
        scheduleUpdates.technicianVendor = technicianVendor.trim();
      }
      if (actualCost > 0) {
        scheduleUpdates.estimatedCost = actualCost;
      }
    }

    GAStorage.addMaintenanceRecord(schedule.id, record, scheduleUpdates);
    setShowRecordForm(false);
    loadSchedule();
  };

  const handleDelete = () => {
    if (!schedule) return;
    if (window.confirm(`Hapus permanen jadwal servis "${schedule.title}" beserta seluruh riwayatnya?`)) {
      GAStorage.deleteMaintenanceSchedule(schedule.id);
      navigate('/ga/fasilitas?tab=servis', { replace: true });
    }
  };

  const records = useMemo(() => sortRecordsNewestFirst(schedule?.records), [schedule?.records]);

  if (!schedule) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle
          title="Detail Service Fasilitas"
          subtitle="Jadwal servis tidak ditemukan"
          onBack={() => navigate('/ga/fasilitas?tab=servis')}
          hideHamburger={true}
        />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">Jadwal service tidak ditemukan</h2>
          <p className="text-xs text-slate-500">
            Data jadwal servis yang Anda cari tidak tersedia atau telah dihapus.
          </p>
          <button
            type="button"
            onClick={() => navigate('/ga/fasilitas?tab=servis')}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer hover:bg-blue-700"
          >
            Kembali ke Jadwal Service
          </button>
        </div>
      </div>
    );
  }

  const statusMeta = SCHEDULE_STATUS_META[schedule.status] || {
    label: schedule.status,
    colorClass: 'text-slate-600',
  };
  const countdown = formatValidityCountdown(schedule.nextDueDate, new Date(), 14);
  const totalCost = sumServiceHistoricalCosts(schedule.records, schedule.estimatedCost);

  const headerActionsContent = (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={() => openRecordForm('SERVIS_RUTIN')}
        className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-blue-600 flex items-center gap-1.5 shadow-2xs shrink-0 transition-all cursor-pointer text-xs font-semibold"
      >
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
        <span className="hidden sm:inline">Catat Hasil Servis</span>
      </button>

      <button
        type="button"
        onClick={() => navigate(`/ga/fasilitas/servis/${schedule.id}/edit`)}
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
        title="Detail Service & Pemeliharaan"
        subtitle={FACILITY_TYPE_LABELS[schedule.facilityType] || schedule.facilityType}
        onBack={() => navigate('/ga/fasilitas?tab=servis')}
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
              <span className="font-semibold text-blue-600">
                {FREQUENCY_LABELS[schedule.frequency] || schedule.frequency}
              </span>
              <span>·</span>
              <span>{FACILITY_TYPE_LABELS[schedule.facilityType] || schedule.facilityType}</span>
              <span>·</span>
              <span className={`font-semibold ${statusMeta.colorClass}`}>
                {statusMeta.label}
              </span>
              {schedule.nextDueDate && (
                <>
                  <span>·</span>
                  <span
                    className={`font-semibold tabular-nums ${
                      countdown.tone !== 'ok' ? 'text-rose-600' : 'text-slate-600'
                    }`}
                  >
                    {countdown.label}
                  </span>
                </>
              )}
            </div>
            <h2 className="text-lg sm:text-2xl font-bold text-slate-900 leading-snug">
              {schedule.title}
            </h2>
            <p className="text-xs text-slate-500">
              Lokasi: <strong className="text-slate-800">{schedule.location}</strong>
              {schedule.assetCodeOrUnit ? ` · Kode Unit: ${schedule.assetCodeOrUnit}` : ''}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate(`/ga/fasilitas/servis/${schedule.id}/edit`)}
              className="h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-blue-600 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Data Utama</span>
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="h-9 px-2.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
              title="Hapus Jadwal Servis"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Hairline Metrics Strip */}
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4 pt-4 border-t border-slate-200">
          <div>
            <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Jadwal Servis Berikutnya
            </dt>
            <dd
              className={`text-sm sm:text-base font-bold font-mono tabular-nums mt-1 ${
                countdown.tone !== 'ok' ? 'text-rose-600' : 'text-blue-600'
              }`}
            >
              {schedule.nextDueDate}
            </dd>
          </div>

          <div>
            <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Terakhir Dikerjakan
            </dt>
            <dd className="text-sm sm:text-base font-bold font-mono text-slate-900 tabular-nums mt-1">
              {schedule.lastDoneDate || '-'}
            </dd>
          </div>

          <div>
            <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Total Record Servis
            </dt>
            <dd className="text-sm sm:text-base font-bold text-slate-900 tabular-nums mt-1">
              {records.length} Pelaksanaan
            </dd>
          </div>

          <div>
            <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Akumulasi Biaya Servis
            </dt>
            <dd className="text-sm sm:text-base font-bold font-mono text-slate-900 tabular-nums mt-1">
              Rp {totalCost.toLocaleString('id-ID')}
            </dd>
          </div>
        </dl>

        {/* Detailed Metadata */}
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4 pt-4 border-t border-slate-200 text-xs">
          <div>
            <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Vendor / Teknisi Pelaksana
            </dt>
            <dd className="font-semibold text-slate-900 mt-1">
              {schedule.technicianVendor}
            </dd>
          </div>

          <div>
            <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Estimasi Biaya per Kunjungan
            </dt>
            <dd className="font-mono font-semibold text-slate-900 tabular-nums mt-1">
              Rp {schedule.estimatedCost.toLocaleString('id-ID')}
            </dd>
          </div>

          <div>
            <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              PIC Pengawas GA
            </dt>
            <dd className="font-medium text-slate-800 mt-1">
              {schedule.picName || 'Tim General Affairs'}
            </dd>
          </div>
        </dl>

        {schedule.notes && (
          <div className="pt-4 border-t border-slate-200 text-xs sm:text-sm text-slate-700 leading-relaxed space-y-1">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Standar Pekerjaan &amp; Catatan Teknis
            </h3>
            <p>{schedule.notes}</p>
          </div>
        )}
      </div>

      {/* Historical Service Records Timeline */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-blue-600 shrink-0" />
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Riwayat Record Service dari Waktu ke Waktu
              </h3>
              <p className="text-xs text-slate-500">
                Log lengkap pelaksanaan servis, penggantian suku cadang, temuan teknis, &amp; realisasi biaya.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openRecordForm('INSPEKSI')}
              className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer transition-colors"
            >
              + Catat Inspeksi
            </button>
            <button
              type="button"
              onClick={() => openRecordForm('SERVIS_RUTIN')}
              className="h-8 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Catat Hasil Servis</span>
            </button>
          </div>
        </div>

        {showRecordForm && (
          <form
            onSubmit={handleSaveServiceRecord}
            className="rounded-2xl bg-slate-50/90 border border-blue-200 overflow-hidden shadow-2xs"
          >
            <div className="h-[3px] w-full bg-gradient-to-r from-[#CBD5E1] via-[#E2E8F0] to-[#F3F6FA]" aria-hidden="true" />
            <div className="p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#000000]">
                  <Wrench className="w-4 h-4 text-blue-600" />
                  <span>Tambah Record Pelaksanaan Service</span>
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

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Jenis Pengerjaan *
                </label>
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value as ServiceHistoryRecord['actionType'])}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium"
                >
                  <option value="SERVIS_RUTIN">Servis Rutin Berkala</option>
                  <option value="PERBAIKAN">Perbaikan / Ganti Sparepart</option>
                  <option value="INSPEKSI">Inspeksi / Pengecekan</option>
                </select>
              </div>
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Tanggal Pengerjaan *
                </label>
                <input
                  type="date"
                  required
                  value={serviceDate}
                  onChange={(e) => {
                    const nextDate = e.target.value;
                    setServiceDate(nextDate);
                    setNextScheduledDate(calculateNextScheduleDate(nextDate, schedule.frequency));
                  }}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Jadwal Servis Berikutnya
                </label>
                <input
                  type="date"
                  value={nextScheduledDate}
                  onChange={(e) => setNextScheduledDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Ringkasan Pekerjaan Servis *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Ganti Oli Mesin, Filter Solar & Load Test"
                  value={recordTitle}
                  onChange={(e) => setRecordTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Vendor / Teknisi Pelaksana *
                </label>
                <input
                  type="text"
                  required
                  value={technicianVendor}
                  onChange={(e) => setTechnicianVendor(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <CurrencyInput
                  label="Biaya Realisasi Servis"
                  value={actualCost || ''}
                  onChange={(e) => setActualCost(Number(e.target.value) || 0)}
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Suku Cadang / Material Diganti
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Filter Oli, Freon R32, Seal..."
                  value={partsReplaced}
                  onChange={(e) => setPartsReplaced(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  PIC Pengawas Lapangan
                </label>
                <input
                  type="text"
                  placeholder="Nama staf GA"
                  value={picName}
                  onChange={(e) => setPicName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Temuan Teknis & Rekomendasi Berikutnya
              </label>
              <Textarea
                placeholder="Catat kondisi unit setelah servis, hasil uji beban, atau hal yang perlu diperhatikan pada servis selanjutnya..."
                value={findings}
                onChange={(e) => setFindings(e.target.value)}
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={updateMainSchedule}
                  onChange={(e) => setUpdateMainSchedule(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600"
                />
                <span>Perbarui tanggal terakhir dikerjakan & jadwal berikutnya pada Data Utama</span>
              </label>

              <div className="flex items-center gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowRecordForm(false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer shadow-2xs"
                >
                  Simpan Record Servis
                </button>
              </div>
            </div>
            </div>
          </form>
        )}

        {records.length === 0 ? (
          <div className="py-8 border-y border-slate-200 text-center space-y-1.5">
            <p className="text-xs font-semibold text-slate-700">
              Belum ada catatan riwayat servis tersimpan
            </p>
            <p className="text-[11px] text-slate-500">
              Klik &quot;Catat Hasil Servis&quot; setiap kali pemeliharaan selesai dikerjakan untuk menyimpan riwayat biaya, sparepart, dan temuan teknis.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {records.map((rec) => {
              const typeMeta = RECORD_TYPE_META[rec.actionType] || {
                label: rec.actionType,
                colorClass: 'text-slate-600',
              };
              return (
                <div
                  key={rec.id}
                  className="py-4 space-y-1.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                      <span className="font-mono font-bold text-slate-800 tabular-nums">
                        {rec.serviceDate}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className={`font-semibold ${typeMeta.colorClass}`}>
                        {typeMeta.label}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-600">{rec.technicianVendor}</span>
                    </div>
                    {typeof rec.actualCost === 'number' && rec.actualCost > 0 && (
                      <span className="font-mono text-xs font-bold text-slate-900 tabular-nums shrink-0">
                        Rp {rec.actualCost.toLocaleString('id-ID')}
                      </span>
                    )}
                  </div>

                  <div className="font-bold text-xs sm:text-sm text-slate-900">{rec.title}</div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
                    {rec.partsReplaced && (
                      <span>
                        Suku Cadang/Material: <strong className="text-slate-800">{rec.partsReplaced}</strong>
                      </span>
                    )}
                    {rec.nextScheduledDate && (
                      <span className="tabular-nums">
                        Jadwal Berikutnya: <strong className="text-blue-600">{rec.nextScheduledDate}</strong>
                      </span>
                    )}
                    {rec.picName && (
                      <span>
                        Pengawas: <strong className="text-slate-800">{rec.picName}</strong>
                      </span>
                    )}
                  </div>

                  {rec.findings && (
                    <p className="text-xs text-slate-600 pt-1 leading-relaxed">
                      {rec.findings}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Edit3,
  Trash2,
  Plus,
  History,
  RefreshCw,
  Car,
  ShieldCheck,
  ExternalLink,
  X,
} from 'lucide-react';
import { OfficePermit, PermitCategory, PermitHistoryRecord } from './types';
import { GAStorage } from './ga-storage';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { CurrencyInput, Textarea } from '../../components/ui';
import { scrollToTop } from '../../components/layout/scroll-to-top';
import {
  calculateRenewalExpiry,
  computePermitStatus,
  formatISODateLocal,
  formatValidityCountdown,
  isVehiclePermitCategory,
} from './permit-utils';
import { sortRecordsNewestFirst, sumPermitHistoricalCosts } from './service-utils';

const PERMIT_CATEGORY_LABELS: Record<PermitCategory, string> = {
  STNK_KENDARAAN: 'STNK & Pajak Kendaraan',
  KIR_KENDARAAN: 'Uji KIR Kendaraan (6 Bln)',
  GEDUNG_TATA_KOTA: 'Gedung & Tata Kota',
  K3_KESELAMATAN: 'K3 & Keselamatan Kerja',
  ASURANSI_ASET: 'Asuransi Aset',
  LINGKUNGAN_AMDAL: 'Lingkungan & AMDAL',
  LEGAL_OPERASIONAL: 'Legal Operasional',
};

const ACTION_TYPE_LABELS: Record<PermitHistoryRecord['actionType'], { label: string; colorClass: string }> = {
  TERBIT_BARU: { label: 'Terbit Baru', colorClass: 'text-blue-600' },
  PERPANJANGAN: { label: 'Perpanjangan', colorClass: 'text-emerald-600' },
  PEMBARUAN_DATA: { label: 'Pembaruan Data Utama', colorClass: 'text-amber-600' },
  CATATAN_AUDIT: { label: 'Catatan Audit / Inspeksi', colorClass: 'text-slate-700' },
};

export const PermitDetailPage: React.FC = () => {
  const { permitId } = useParams<{ permitId: string }>();
  const navigate = useNavigate();

  const [permit, setPermit] = useState<OfficePermit | null>(() =>
    permitId ? GAStorage.getPermitById(permitId) ?? null : null
  );
  const [showRecordForm, setShowRecordForm] = useState(false);

  // Record creation form state
  const [actionType, setActionType] = useState<PermitHistoryRecord['actionType']>('PERPANJANGAN');
  const [recordedAt, setRecordedAt] = useState(formatISODateLocal(new Date()));
  const [recordTitle, setRecordTitle] = useState('');
  const [newExpiryDate, setNewExpiryDate] = useState('');
  const [newFiveYearPlateExpiry, setNewFiveYearPlateExpiry] = useState('');
  const [cost, setCost] = useState<number>(0);
  const [vendorOrAgency, setVendorOrAgency] = useState('');
  const [receiptOrSkNumber, setReceiptOrSkNumber] = useState('');
  const [picName, setPicName] = useState('');
  const [recordNotes, setRecordNotes] = useState('');
  const [updateMainData, setUpdateMainData] = useState(true);

  const loadPermit = () => {
    if (!permitId) {
      setPermit(null);
      return;
    }
    setPermit(GAStorage.getPermitById(permitId) ?? null);
  };

  useEffect(() => {
    scrollToTop();
    loadPermit();
    const handleUpdate = () => loadPermit();
    window.addEventListener('hrmatrix_ga_update', handleUpdate);
    return () => window.removeEventListener('hrmatrix_ga_update', handleUpdate);
  }, [permitId]);

  const initRecordFormDefaults = (current: OfficePermit, mode: PermitHistoryRecord['actionType'] = 'PERPANJANGAN') => {
    const todayStr = formatISODateLocal(new Date());
    const cycle =
      current.category === 'KIR_KENDARAAN'
        ? 'KIR_6M'
        : current.category === 'STNK_KENDARAAN' && current.stnkTaxType === 'LIMA_TAHUNAN'
          ? 'STNK_5Y'
          : current.category === 'STNK_KENDARAAN'
            ? 'STNK_1Y'
            : 'ANNUAL';

    setActionType(mode);
    setRecordedAt(todayStr);
    setRecordTitle(
      mode === 'PERPANJANGAN'
        ? current.category === 'STNK_KENDARAAN'
          ? 'Pembayaran Pajak & Pengesahan STNK'
          : current.category === 'KIR_KENDARAAN'
            ? 'Perpanjangan Uji KIR Berkala (BLU-e)'
            : `Perpanjangan ${current.name}`
        : ''
    );
    setNewExpiryDate(
      mode === 'PERPANJANGAN'
        ? calculateRenewalExpiry(current.expiryDate || todayStr, cycle)
        : current.expiryDate || ''
    );
    setNewFiveYearPlateExpiry(
      current.category === 'STNK_KENDARAAN' && current.stnkTaxType === 'LIMA_TAHUNAN'
        ? calculateRenewalExpiry(current.fiveYearPlateExpiry || current.expiryDate || todayStr, 'STNK_5Y')
        : current.fiveYearPlateExpiry || ''
    );
    setCost(current.annualCost || 0);
    setVendorOrAgency(current.issuer || '');
    setReceiptOrSkNumber('');
    setPicName(current.picName || '');
    setRecordNotes('');
    setUpdateMainData(mode === 'PERPANJANGAN');
  };

  const handleOpenRecordForm = (mode: PermitHistoryRecord['actionType'] = 'PERPANJANGAN') => {
    if (!permit) return;
    initRecordFormDefaults(permit, mode);
    setShowRecordForm(true);
  };

  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!permit || !recordTitle.trim()) return;

    const newRecord: PermitHistoryRecord = {
      id: `prec-${Date.now()}`,
      recordedAt,
      actionType,
      title: recordTitle.trim(),
      previousExpiryDate: actionType === 'PERPANJANGAN' ? permit.expiryDate : undefined,
      newExpiryDate: newExpiryDate || undefined,
      cost: cost || undefined,
      picName: picName.trim() || permit.picName,
      vendorOrAgency: vendorOrAgency.trim() || undefined,
      receiptOrSkNumber: receiptOrSkNumber.trim() || undefined,
      notes: recordNotes.trim() || undefined,
    };

    const permitUpdates: Partial<OfficePermit> = {};
    if (updateMainData && newExpiryDate) {
      permitUpdates.issuedDate = recordedAt;
      permitUpdates.expiryDate = newExpiryDate;
      permitUpdates.status = computePermitStatus(newExpiryDate);
      if (permit.category === 'STNK_KENDARAAN' && newFiveYearPlateExpiry) {
        permitUpdates.fiveYearPlateExpiry = newFiveYearPlateExpiry;
      }
      if (cost > 0) {
        permitUpdates.annualCost = cost;
      }
      if (picName.trim()) {
        permitUpdates.picName = picName.trim();
      }
    }

    GAStorage.addPermitRecord(permit.id, newRecord, permitUpdates);
    setShowRecordForm(false);
    loadPermit();
  };

  const handleDelete = () => {
    if (!permit) return;
    if (window.confirm(`Hapus permanen dokumen "${permit.name}" beserta seluruh riwayatnya?`)) {
      GAStorage.deletePermit(permit.id);
      navigate('/ga/perizinan', { replace: true });
    }
  };

  const records = useMemo(() => sortRecordsNewestFirst(permit?.records), [permit?.records]);

  if (!permit) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle
          title="Detail Legal & Izin"
          subtitle="Dokumen tidak ditemukan"
          onBack={() => navigate('/ga/perizinan')}
          hideHamburger={true}
        />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">Dokumen Izin / STNK / KIR tidak ditemukan</h2>
          <p className="text-xs text-slate-500">
            Dokumen yang Anda buka tidak tersedia atau sudah dihapus dari penyimpanan lokal.
          </p>
          <button
            type="button"
            onClick={() => navigate('/ga/perizinan')}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer hover:bg-blue-700"
          >
            Kembali ke Daftar Perizinan GA
          </button>
        </div>
      </div>
    );
  }

  const effectiveStatus = computePermitStatus(permit.expiryDate);
  const countdown = formatValidityCountdown(permit.expiryDate);
  const plateCountdown = permit.fiveYearPlateExpiry
    ? formatValidityCountdown(permit.fiveYearPlateExpiry)
    : null;
  const isVehicle = isVehiclePermitCategory(permit.category);
  const isExpired = effectiveStatus === 'KADALUWARSA';
  const isExpiring = effectiveStatus === 'PERLU_PERPANJANGAN';
  const totalHistoricalCost = sumPermitHistoricalCosts(permit.records, permit.annualCost);

  const headerActionsContent = (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={() => handleOpenRecordForm('PERPANJANGAN')}
        className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-blue-600 flex items-center gap-1.5 shadow-2xs shrink-0 transition-all cursor-pointer text-xs font-semibold"
      >
        <RefreshCw className="w-3.5 h-3.5 text-blue-600" />
        <span className="hidden sm:inline">Catat Perpanjangan</span>
      </button>

      <button
        type="button"
        onClick={() => navigate(`/ga/perizinan/${permit.id}/edit`)}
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
        title={isVehicle ? (permit.category === 'KIR_KENDARAAN' ? 'Detail Uji KIR' : 'Detail STNK') : 'Detail Legalitas & Izin'}
        subtitle={permit.permitNumber}
        onBack={() => navigate('/ga/perizinan')}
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
                {PERMIT_CATEGORY_LABELS[permit.category] || permit.category}
              </span>
              {permit.vehiclePlate && (
                <>
                  <span>·</span>
                  <span className="font-mono font-bold text-slate-800 uppercase">
                    {permit.vehiclePlate}
                  </span>
                </>
              )}
              <span>·</span>
              <span
                className={`font-semibold tabular-nums ${
                  isExpired || isExpiring ? 'text-rose-600' : 'text-emerald-600'
                }`}
              >
                {isExpired ? 'Kedaluwarsa' : isExpiring ? 'Perlu Perpanjangan' : 'Berlaku'} ({countdown.label})
              </span>
            </div>
            <h2 className="text-lg sm:text-2xl font-bold text-slate-900 leading-snug">
              {permit.name}
            </h2>
            <p className="text-xs text-slate-500">
              No. Dokumen: <strong className="font-mono text-slate-800">{permit.permitNumber}</strong> · Penerbit: {permit.issuer || '-'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate(`/ga/perizinan/${permit.id}/edit`)}
              className="h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-blue-600 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Data Utama</span>
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="h-9 px-2.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
              title="Hapus Dokumen"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4 pt-4 border-t border-slate-200">
          <div>
            <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              {permit.category === 'STNK_KENDARAAN'
                ? 'Jatuh Tempo Pajak'
                : permit.category === 'KIR_KENDARAAN'
                  ? 'Masa Berlaku KIR'
                  : 'Tanggal Jatuh Tempo'}
            </dt>
            <dd
              className={`text-sm sm:text-base font-bold font-mono tabular-nums mt-1 ${
                isExpired || isExpiring ? 'text-rose-600' : 'text-slate-900'
              }`}
            >
              {permit.expiryDate}
            </dd>
          </div>

          <div>
            <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              {isVehicle ? 'Pengesahan Terakhir' : 'Tanggal Terbit'}
            </dt>
            <dd className="text-sm sm:text-base font-bold font-mono text-slate-900 tabular-nums mt-1">
              {permit.issuedDate || '-'}
            </dd>
          </div>

          <div>
            <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Total Record Riwayat
            </dt>
            <dd className="text-sm sm:text-base font-bold text-slate-900 tabular-nums mt-1">
              {records.length} Catatan
            </dd>
          </div>

          <div>
            <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Akumulasi Biaya Tercatat
            </dt>
            <dd className="text-sm sm:text-base font-bold font-mono text-slate-900 tabular-nums mt-1">
              Rp {totalHistoricalCost.toLocaleString('id-ID')}
            </dd>
          </div>
        </dl>

        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4 pt-4 border-t border-slate-200 text-xs">
          <div>
            <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              PIC Penanggung Jawab
            </dt>
            <dd className="font-semibold text-slate-900 mt-1">{permit.picName || '-'}</dd>
          </div>

          <div>
            <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              {permit.category === 'STNK_KENDARAAN'
                ? 'Estimasi PKB & SWDKLLJ'
                : permit.category === 'KIR_KENDARAAN'
                  ? 'Biaya Retribusi Uji KIR'
                  : 'Biaya Retribusi / Premi'}
            </dt>
            <dd className="font-mono font-semibold text-slate-900 tabular-nums mt-1">
              {permit.annualCost ? `Rp ${permit.annualCost.toLocaleString('id-ID')}` : '-'}
            </dd>
          </div>

          <div>
            <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Instansi Penerbit
            </dt>
            <dd className="font-medium text-slate-800 mt-1">{permit.issuer || '-'}</dd>
          </div>

          {isVehicle && (
            <>
              <div>
                <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                  Unit Kendaraan Operasional
                </dt>
                <dd className="font-semibold text-slate-900 mt-1 flex items-center gap-1.5">
                  <Car className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>{permit.vehicleName || '-'}</span>
                </dd>
              </div>

              {permit.category === 'STNK_KENDARAAN' && (
                <>
                  <div>
                    <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                      Siklus STNK
                    </dt>
                    <dd className="font-semibold text-slate-900 mt-1">
                      {permit.stnkTaxType === 'LIMA_TAHUNAN'
                        ? 'Pajak & Ganti Kaleng (5 Tahunan)'
                        : 'Pajak Tahunan (1 Tahun)'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                      Masa Plat 5 Tahunan (Kaleng)
                    </dt>
                    <dd
                      className={`font-semibold font-mono tabular-nums mt-1 ${
                        plateCountdown && plateCountdown.tone !== 'ok' ? 'text-rose-600' : 'text-slate-900'
                      }`}
                    >
                      {permit.fiveYearPlateExpiry || '-'}
                      {plateCountdown ? ` (${plateCountdown.label})` : ''}
                    </dd>
                  </div>
                </>
              )}
            </>
          )}

          {permit.documentFileUrl && (
            <div className="sm:col-span-2 lg:col-span-3">
              <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                Tautan Arsip Digital / Scan
              </dt>
              <dd className="mt-1">
                <a
                  href={permit.documentFileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 font-semibold hover:underline break-all"
                >
                  <span>{permit.documentFileUrl}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </dd>
            </div>
          )}
        </dl>

        {permit.notes && (
          <div className="pt-4 border-t border-slate-200 text-xs sm:text-sm text-slate-700 leading-relaxed space-y-1">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Catatan Persyaratan &amp; Pengurusan
            </h3>
            <p>{permit.notes}</p>
          </div>
        )}
      </div>

      {/* Historical Record & Renewal Timeline Section */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-blue-600 shrink-0" />
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Riwayat Record &amp; Pengurusan dari Waktu ke Waktu
              </h3>
              <p className="text-xs text-slate-500">
                Arsip kronologis pembayaran pajak, perpanjangan izin, pembaruan data, dan audit lapangan.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenRecordForm('CATATAN_AUDIT')}
              className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer transition-colors"
            >
              + Catatan Audit
            </button>
            <button
              type="button"
              onClick={() => handleOpenRecordForm('PERPANJANGAN')}
              className="h-8 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Catat Perpanjangan</span>
            </button>
          </div>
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
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span>Tambah Record Riwayat Legal / STNK / KIR</span>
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
                  Jenis Record *
                </label>
                <select
                  value={actionType}
                  onChange={(e) => {
                    const nextType = e.target.value as PermitHistoryRecord['actionType'];
                    setActionType(nextType);
                    setUpdateMainData(nextType === 'PERPANJANGAN');
                  }}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium"
                >
                  <option value="PERPANJANGAN">Perpanjangan Masa Berlaku</option>
                  <option value="CATATAN_AUDIT">Catatan Audit / Inspeksi</option>
                  <option value="TERBIT_BARU">Terbit Baru / Ganti Dokumen</option>
                </select>
              </div>
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Tanggal Transaksi / Pengesahan *
                </label>
                <input
                  type="date"
                  required
                  value={recordedAt}
                  onChange={(e) => setRecordedAt(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Jatuh Tempo Baru
                </label>
                <input
                  type="date"
                  value={newExpiryDate}
                  onChange={(e) => setNewExpiryDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Judul / Ringkasan Pengurusan *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Pembayaran Pajak STNK & SWDKLLJ Tahun 2027"
                  value={recordTitle}
                  onChange={(e) => setRecordTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  No. Bukti / SKPD / Kwitansi / BLU-e
                </label>
                <input
                  type="text"
                  placeholder="Contoh: SKPD-DKI-2027-0192"
                  value={receiptOrSkNumber}
                  onChange={(e) => setReceiptOrSkNumber(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <CurrencyInput
                  label="Biaya Realisasi"
                  value={cost || ''}
                  onChange={(e) => setCost(Number(e.target.value) || 0)}
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Instansi / Loket / Vendor
                </label>
                <input
                  type="text"
                  placeholder="Contoh: e-Samsat / Dishub"
                  value={vendorOrAgency}
                  onChange={(e) => setVendorOrAgency(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  PIC Pelaksana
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

            {permit.category === 'STNK_KENDARAAN' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Masa Plat 5 Tahunan Baru (Jika Ganti Kaleng)
                  </label>
                  <input
                    type="date"
                    value={newFiveYearPlateExpiry}
                    onChange={(e) => setNewFiveYearPlateExpiry(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Catatan Hasil / Keterangan Tambahan
              </label>
              <Textarea
                placeholder="Catat hasil uji, denda/bebas denda, atau kelengkapan berkas..."
                value={recordNotes}
                onChange={(e) => setRecordNotes(e.target.value)}
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={updateMainData}
                  onChange={(e) => setUpdateMainData(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600"
                />
                <span>Perbarui tanggal jatuh tempo & biaya pada Data Utama</span>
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
                  Simpan Record
                </button>
              </div>
            </div>
            </div>
          </form>
        )}

        {records.length === 0 ? (
          <div className="py-8 border-y border-slate-200 text-center space-y-1.5">
            <p className="text-xs font-semibold text-slate-700">
              Belum ada record historis tambahan pada dokumen ini
            </p>
            <p className="text-[11px] text-slate-500">
              Dokumen awal tercatat terbit pada {permit.issuedDate || '-'}. Setiap perpanjangan atau pembaruan data akan tersimpan otomatis di sini.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {records.map((rec) => {
              const typeMeta = ACTION_TYPE_LABELS[rec.actionType] || {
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
                        {rec.recordedAt}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className={`font-semibold ${typeMeta.colorClass}`}>
                        {typeMeta.label}
                      </span>
                      {rec.receiptOrSkNumber && (
                        <>
                          <span className="text-slate-300">·</span>
                          <span className="font-mono text-slate-600">
                            No. {rec.receiptOrSkNumber}
                          </span>
                        </>
                      )}
                    </div>
                    {typeof rec.cost === 'number' && rec.cost > 0 && (
                      <span className="font-mono text-xs font-bold text-slate-900 tabular-nums shrink-0">
                        Rp {rec.cost.toLocaleString('id-ID')}
                      </span>
                    )}
                  </div>

                  <div className="font-bold text-xs sm:text-sm text-slate-900">{rec.title}</div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
                    {(rec.previousExpiryDate || rec.newExpiryDate) && (
                      <span className="tabular-nums">
                        Masa Berlaku:{' '}
                        <strong className="text-slate-800">
                          {rec.previousExpiryDate
                            ? `${rec.previousExpiryDate} -> ${rec.newExpiryDate || '-'}`
                            : rec.newExpiryDate}
                        </strong>
                      </span>
                    )}
                    {rec.vendorOrAgency && (
                      <span>
                        Instansi/Mitra: <strong className="text-slate-800">{rec.vendorOrAgency}</strong>
                      </span>
                    )}
                    {rec.picName && (
                      <span>
                        PIC: <strong className="text-slate-800">{rec.picName}</strong>
                      </span>
                    )}
                  </div>

                  {rec.notes && (
                    <p className="text-xs text-slate-600 pt-1 leading-relaxed">
                      {rec.notes}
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

import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { OfficeAsset, OfficePermit, PermitCategory, PermitHistoryRecord } from './types';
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
import {
  calculateRenewalExpiry,
  computePermitStatus,
  formatISODateLocal,
  isVehiclePermitCategory,
  normalizeVehiclePlate,
} from './permit-utils';
import { buildPermitChangeSummary } from './service-utils';

function extractPlateFromAssetName(name: string): string {
  const match = /\(([^)]+)\)/.exec(name);
  return match ? normalizeVehiclePlate(match[1]).trim() : '';
}

function stripPlateFromAssetName(name: string): string {
  return name.replace(/\s*\([^)]+\)\s*/g, ' ').trim();
}

export const PermitFormPage: React.FC = () => {
  const { permitId } = useParams<{ permitId?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const existingPermit = useMemo(
    () => (permitId ? GAStorage.getPermitById(permitId) ?? null : null),
    [permitId]
  );
  const isEditMode = Boolean(permitId && existingPermit);

  const kategoriParam = searchParams.get('kategori') as PermitCategory | null;
  const initialCategory: PermitCategory =
    existingPermit?.category ||
    (kategoriParam &&
    [
      'STNK_KENDARAAN',
      'KIR_KENDARAAN',
      'GEDUNG_TATA_KOTA',
      'K3_KESELAMATAN',
      'ASURANSI_ASET',
      'LINGKUNGAN_AMDAL',
      'LEGAL_OPERASIONAL',
    ].includes(kategoriParam)
      ? kategoriParam
      : 'GEDUNG_TATA_KOTA');

  const todayStr = formatISODateLocal(new Date());

  const [vehicleAssets, setVehicleAssets] = useState<OfficeAsset[]>([]);
  const [permitCategory, setPermitCategory] = useState<PermitCategory>(initialCategory);
  const [permitNumber, setPermitNumber] = useState('');
  const [permitName, setPermitName] = useState('');
  const [issuer, setIssuer] = useState('');
  const [issuedDate, setIssuedDate] = useState(todayStr);
  const [expiryDate, setExpiryDate] = useState(calculateRenewalExpiry(todayStr, 'ANNUAL'));
  const [picName, setPicName] = useState('');
  const [annualCost, setAnnualCost] = useState<number>(0);
  const [documentFileUrl, setDocumentFileUrl] = useState('');
  const [permitNotes, setPermitNotes] = useState('');

  // Vehicle fields
  const [vehicleAssetId, setVehicleAssetId] = useState('');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [vehicleName, setVehicleName] = useState('');
  const [stnkTaxType, setStnkTaxType] = useState<'TAHUNAN' | 'LIMA_TAHUNAN'>('TAHUNAN');
  const [fiveYearPlateExpiry, setFiveYearPlateExpiry] = useState('');

  // Optional note recorded into history log on edit
  const [changeLogNote, setChangeLogNote] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const isVehicleCategory = isVehiclePermitCategory(permitCategory);

  useEffect(() => {
    scrollToTop();
    const vehicles = GAStorage.getAssets().filter((a) => a.category === 'KENDARAAN_OPERASIONAL');
    setVehicleAssets(vehicles);

    if (existingPermit) {
      setPermitCategory(existingPermit.category);
      setPermitNumber(existingPermit.permitNumber || '');
      setPermitName(existingPermit.name || '');
      setIssuer(existingPermit.issuer || '');
      setIssuedDate(existingPermit.issuedDate || todayStr);
      setExpiryDate(existingPermit.expiryDate || calculateRenewalExpiry(todayStr, 'ANNUAL'));
      setPicName(existingPermit.picName || '');
      setAnnualCost(existingPermit.annualCost || 0);
      setDocumentFileUrl(existingPermit.documentFileUrl || '');
      setPermitNotes(existingPermit.notes || '');
      setVehicleAssetId(existingPermit.vehicleAssetId || '');
      setVehiclePlate(existingPermit.vehiclePlate || '');
      setVehicleName(existingPermit.vehicleName || '');
      setStnkTaxType(existingPermit.stnkTaxType || 'TAHUNAN');
      setFiveYearPlateExpiry(existingPermit.fiveYearPlateExpiry || '');
    } else {
      setPermitCategory(initialCategory);
      if (initialCategory === 'STNK_KENDARAAN') {
        setIssuer('Samsat / Bapenda Provinsi');
        setExpiryDate(calculateRenewalExpiry(todayStr, 'STNK_1Y'));
        setFiveYearPlateExpiry(calculateRenewalExpiry(todayStr, 'STNK_5Y'));
      } else if (initialCategory === 'KIR_KENDARAAN') {
        setIssuer('Dinas Perhubungan (Dishub / BLU-e)');
        setExpiryDate(calculateRenewalExpiry(todayStr, 'KIR_6M'));
        setFiveYearPlateExpiry('');
      }
    }
  }, [permitId, existingPermit?.id]);

  const handleCategoryChange = (nextCategory: PermitCategory) => {
    setPermitCategory(nextCategory);
    if (isEditMode) return;

    const baseDate = issuedDate || todayStr;
    if (nextCategory === 'STNK_KENDARAAN') {
      if (!issuer || issuer === 'Dinas Perhubungan (Dishub / BLU-e)') {
        setIssuer('Samsat / Bapenda Provinsi');
      }
      setExpiryDate(
        calculateRenewalExpiry(baseDate, stnkTaxType === 'LIMA_TAHUNAN' ? 'STNK_5Y' : 'STNK_1Y')
      );
      if (!fiveYearPlateExpiry) {
        setFiveYearPlateExpiry(calculateRenewalExpiry(baseDate, 'STNK_5Y'));
      }
    } else if (nextCategory === 'KIR_KENDARAAN') {
      if (!issuer || issuer === 'Samsat / Bapenda Provinsi') {
        setIssuer('Dinas Perhubungan (Dishub / BLU-e)');
      }
      setExpiryDate(calculateRenewalExpiry(baseDate, 'KIR_6M'));
    } else {
      if (
        issuer === 'Samsat / Bapenda Provinsi' ||
        issuer === 'Dinas Perhubungan (Dishub / BLU-e)'
      ) {
        setIssuer('');
      }
    }
  };

  const handleSelectVehicleAsset = (assetId: string) => {
    setVehicleAssetId(assetId);
    const asset = vehicleAssets.find((a) => a.id === assetId);
    if (!asset) return;

    const plate = extractPlateFromAssetName(asset.name);
    const cleanName = stripPlateFromAssetName(asset.name);
    if (plate) setVehiclePlate(plate);
    setVehicleName(cleanName);

    if (!permitName.trim() || permitName.startsWith('STNK') || permitName.startsWith('Uji KIR')) {
      setPermitName(
        permitCategory === 'KIR_KENDARAAN'
          ? `Uji KIR Berkala (BLU-e) — ${cleanName}`
          : `STNK & Pajak ${stnkTaxType === 'LIMA_TAHUNAN' ? '5 Tahunan' : 'Tahunan'} — ${cleanName}`
      );
    }
  };

  const handleStnkTaxTypeChange = (nextType: 'TAHUNAN' | 'LIMA_TAHUNAN') => {
    setStnkTaxType(nextType);
    const baseDate = issuedDate || todayStr;
    if (!isEditMode) {
      setExpiryDate(
        calculateRenewalExpiry(baseDate, nextType === 'LIMA_TAHUNAN' ? 'STNK_5Y' : 'STNK_1Y')
      );
      if (nextType === 'LIMA_TAHUNAN' && !fiveYearPlateExpiry) {
        setFiveYearPlateExpiry(calculateRenewalExpiry(baseDate, 'STNK_5Y'));
      }
    }
  };

  const backTarget = existingPermit ? `/ga/perizinan/${existingPermit.id}` : '/ga/perizinan';

  const handleDelete = () => {
    if (!existingPermit) return;
    GAStorage.deletePermit(existingPermit.id);
    navigate('/ga/perizinan', { replace: true });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedPlate = normalizeVehiclePlate(vehiclePlate).trim();
    const resolvedName =
      permitName.trim() ||
      (permitCategory === 'STNK_KENDARAAN'
        ? `STNK Kendaraan ${normalizedPlate || vehicleName || ''}`.trim()
        : permitCategory === 'KIR_KENDARAAN'
          ? `Uji KIR ${normalizedPlate || vehicleName || ''}`.trim()
          : '');

    if (!resolvedName || !permitNumber.trim()) return;

    const computedStatus = computePermitStatus(expiryDate);
    const payload: Omit<OfficePermit, 'id'> = {
      permitNumber: permitNumber.trim(),
      name: resolvedName,
      issuer: issuer.trim(),
      category: permitCategory,
      issuedDate,
      expiryDate,
      status: computedStatus,
      picName: picName.trim() || 'General Affairs Lead',
      annualCost: annualCost || undefined,
      documentFileUrl: documentFileUrl.trim() || undefined,
      notes: permitNotes.trim() || undefined,
      ...(isVehicleCategory
        ? {
            vehicleAssetId: vehicleAssetId || undefined,
            vehiclePlate: normalizedPlate || undefined,
            vehicleName: vehicleName.trim() || undefined,
            stnkTaxType: permitCategory === 'STNK_KENDARAAN' ? stnkTaxType : undefined,
            fiveYearPlateExpiry:
              permitCategory === 'STNK_KENDARAAN' && fiveYearPlateExpiry
                ? fiveYearPlateExpiry
                : undefined,
          }
        : {
            vehicleAssetId: undefined,
            vehiclePlate: undefined,
            vehicleName: undefined,
            stnkTaxType: undefined,
            fiveYearPlateExpiry: undefined,
          }),
    };

    if (isEditMode && existingPermit) {
      const diffSummary = buildPermitChangeSummary(existingPermit, payload);
      if (diffSummary || changeLogNote.trim()) {
        const updateRecord: PermitHistoryRecord = {
          id: `prec-${Date.now()}`,
          recordedAt: formatISODateLocal(new Date()),
          actionType: 'PEMBARUAN_DATA',
          title: 'Pembaruan Data Utama Dokumen',
          previousExpiryDate:
            existingPermit.expiryDate !== payload.expiryDate
              ? existingPermit.expiryDate
              : undefined,
          newExpiryDate:
            existingPermit.expiryDate !== payload.expiryDate ? payload.expiryDate : undefined,
          cost: payload.annualCost,
          picName: payload.picName,
          vendorOrAgency: payload.issuer || undefined,
          notes: [diffSummary, changeLogNote.trim()].filter(Boolean).join(' · '),
        };
        GAStorage.addPermitRecord(existingPermit.id, updateRecord, payload);
      } else {
        GAStorage.updatePermit(existingPermit.id, payload);
      }
      navigate(`/ga/perizinan/${existingPermit.id}`, { replace: true });
    } else {
      const newId = `pmt-${Date.now()}`;
      const initialRecord: PermitHistoryRecord = {
        id: `prec-${Date.now()}`,
        recordedAt: issuedDate || todayStr,
        actionType: 'TERBIT_BARU',
        title: `Pencatatan Awal — ${resolvedName}`,
        newExpiryDate: expiryDate,
        cost: payload.annualCost,
        picName: payload.picName,
        vendorOrAgency: payload.issuer || undefined,
        receiptOrSkNumber: payload.permitNumber,
        notes: payload.notes,
      };
      GAStorage.addPermit({
        id: newId,
        ...payload,
        records: [initialRecord],
      });
      navigate(`/ga/perizinan/${newId}`, { replace: true });
    }
  };

  if (permitId && !existingPermit) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle
          title="Edit Legal & Izin"
          subtitle="Dokumen tidak ditemukan"
          onBack={() => navigate('/ga/perizinan')}
          hideHamburger={true}
        />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">Dokumen yang ingin diedit tidak ditemukan</h2>
          <button
            type="button"
            onClick={() => navigate('/ga/perizinan')}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
          >
            Kembali ke Daftar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <PageHeaderTitle
        title={isEditMode ? 'Edit Data Legal & Izin' : 'Catat Izin, STNK & KIR Baru'}
        subtitle={
          isEditMode
            ? `Pembaruan data utama ${existingPermit?.permitNumber || ''}`
            : 'Formulir lengkap data utama legalitas kantor & armada'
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
          deleteTitle="Hapus dokumen izin"
        />
      )}

      <form id="ga-permit-form" onSubmit={handleSubmit} className="space-y-5 w-full">
        {/* Section 1: Category & Vehicle Information */}
        <FormSectionCard title="Kategori Pengurusan & Kendaraan" bodyClassName="p-4 sm:p-6 space-y-4">

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Kategori Pengurusan & Legalitas *
              </label>
              <select
                value={permitCategory}
                onChange={(e) => handleCategoryChange(e.target.value as PermitCategory)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold text-slate-800"
              >
                <option value="STNK_KENDARAAN">STNK & Pajak Kendaraan (1 / 5 Tahunan)</option>
                <option value="KIR_KENDARAAN">Uji KIR Kendaraan Operasional (6 Bulanan)</option>
                <option value="GEDUNG_TATA_KOTA">Gedung & Tata Kota (SLF / PBG)</option>
                <option value="K3_KESELAMATAN">K3 & Keselamatan Kerja (Genset/APAR/Lift)</option>
                <option value="ASURANSI_ASET">Asuransi Property & Kendaraan</option>
                <option value="LINGKUNGAN_AMDAL">Lingkungan & AMDAL / SPPL</option>
                <option value="LEGAL_OPERASIONAL">Legalitas Domisili Kantor</option>
              </select>
            </div>
          </div>

          {isVehicleCategory && (
            <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-3.5">
              {vehicleAssets.length > 0 && (
                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Tautkan dari Inventaris Kendaraan (Opsional)
                  </label>
                  <select
                    value={vehicleAssetId}
                    onChange={(e) => handleSelectVehicleAsset(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium"
                  >
                    <option value=""></option>
                    {vehicleAssets.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.assetCode} · {v.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Nomor Polisi (Plat) *
                  </label>
                  <input
                    type="text"
                    required={isVehicleCategory}
                    value={vehiclePlate}
                    onChange={(e) => setVehiclePlate(normalizeVehiclePlate(e.target.value))}
                    className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono uppercase font-semibold"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Unit / Tipe Kendaraan
                  </label>
                  <input
                    type="text"
                    value={vehicleName}
                    onChange={(e) => setVehicleName(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
              </div>

              {permitCategory === 'STNK_KENDARAAN' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                      Siklus Pengesahan STNK
                    </label>
                    <select
                      value={stnkTaxType}
                      onChange={(e) =>
                        handleStnkTaxTypeChange(e.target.value as 'TAHUNAN' | 'LIMA_TAHUNAN')
                      }
                      className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium"
                    >
                      <option value="TAHUNAN">Pajak Tahunan (1 Tahun)</option>
                      <option value="LIMA_TAHUNAN">Pajak & Ganti Kaleng (5 Tahun)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                      Masa Plat 5 Tahunan (Kaleng)
                    </label>
                    <input
                      type="date"
                      value={fiveYearPlateExpiry}
                      onChange={(e) => setFiveYearPlateExpiry(e.target.value)}
                      className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </FormSectionCard>

        {/* Section 2: Main Data Utama */}
        <FormSectionCard title="Data Utama Dokumen & Masa Berlaku" bodyClassName="p-4 sm:p-6 space-y-4">

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              {isVehicleCategory ? 'Nama Dokumen / Kendaraan *' : 'Nama Dokumen Izin / Polis *'}
            </label>
            <input
              type="text"
              required
              value={permitName}
              onChange={(e) => setPermitName(e.target.value)}
              className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                {permitCategory === 'STNK_KENDARAAN'
                  ? 'Nomor STNK / Register *'
                  : permitCategory === 'KIR_KENDARAAN'
                    ? 'Nomor Uji KIR / BLU-e *'
                    : 'Nomor Izin / Nomor Polis *'}
              </label>
              <input
                type="text"
                required
                value={permitNumber}
                onChange={(e) => setPermitNumber(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Instansi Penerbit / Kantor Pengurusan
              </label>
              <input
                type="text"
                value={issuer}
                onChange={(e) => setIssuer(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                {isVehicleCategory ? 'Tanggal Pengesahan Terakhir' : 'Tanggal Terbit'}
              </label>
              <input
                type="date"
                value={issuedDate}
                onChange={(e) => setIssuedDate(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-normal text-slate-600/75">
                  {permitCategory === 'STNK_KENDARAAN'
                    ? 'Jatuh Tempo Pajak STNK *'
                    : permitCategory === 'KIR_KENDARAAN'
                      ? 'Masa Berlaku Uji KIR *'
                      : 'Tanggal Jatuh Tempo (Expiry) *'}
                </label>
                {isVehicleCategory && (
                  <button
                    type="button"
                    onClick={() => {
                      const base = issuedDate || todayStr;
                      setExpiryDate(
                        calculateRenewalExpiry(
                          base,
                          permitCategory === 'KIR_KENDARAAN'
                            ? 'KIR_6M'
                            : stnkTaxType === 'LIMA_TAHUNAN'
                              ? 'STNK_5Y'
                              : 'STNK_1Y'
                        )
                      );
                    }}
                    className="text-[10px] font-semibold text-blue-600 hover:underline cursor-pointer"
                  >
                    {permitCategory === 'KIR_KENDARAAN'
                      ? '+6 Bln'
                      : stnkTaxType === 'LIMA_TAHUNAN'
                        ? '+5 Thn'
                        : '+1 Thn'}
                  </button>
                )}
              </div>
              <input
                type="date"
                required
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                PIC Penanggung Jawab
              </label>
              <input
                type="text"
                value={picName}
                onChange={(e) => setPicName(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <CurrencyInput
                label={
                  permitCategory === 'STNK_KENDARAAN'
                    ? 'Biaya Pajak PKB & SWDKLLJ'
                    : permitCategory === 'KIR_KENDARAAN'
                      ? 'Biaya Retribusi Uji KIR'
                      : 'Biaya Retribusi / Premi Tahunan'
                }
                value={annualCost || ''}
                onChange={(e) => setAnnualCost(Number(e.target.value) || 0)}
              />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Tautan Arsip Digital / Scan Dokumen (Opsional)
            </label>
            <input
              type="url"
              value={documentFileUrl}
              onChange={(e) => setDocumentFileUrl(e.target.value)}
              className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Catatan Syarat Perpanjangan
            </label>
            <Textarea
              value={permitNotes}
              onChange={(e) => setPermitNotes(e.target.value)}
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
        form="ga-permit-form"
        label={
          isEditMode
            ? 'Simpan Perubahan Data Utama'
            : isVehicleCategory
              ? 'Simpan STNK / Uji KIR'
              : 'Simpan Izin Operasional'
        }
      />
    </div>
  );
};

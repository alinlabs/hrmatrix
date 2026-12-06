import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck, Plus, Trash2, Edit3, RefreshCw, History } from 'lucide-react';
import { OfficePermit, PermitCategory, PermitHistoryRecord } from './types';
import { GAStorage } from './ga-storage';
import { prefetchRoute } from '../../utils/route-prefetch';
import { InitialEmptyCard } from '../../components/ui/initial-empty-card';
import emptyGaVendorAnimation from '../../assets/animations/empty-ga-vendor.json';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
} from '../../context/mobile-nav-context';
import {
  calculateRenewalExpiry,
  computePermitStatus,
  formatISODateLocal,
  formatValidityCountdown,
  isVehiclePermitCategory,
} from './permit-utils';

const PERMIT_CATEGORY_LABELS: Record<PermitCategory, string> = {
  STNK_KENDARAAN: 'STNK & Pajak Kendaraan',
  KIR_KENDARAAN: 'Uji KIR Kendaraan (6 Bln)',
  GEDUNG_TATA_KOTA: 'Gedung & Tata Kota',
  K3_KESELAMATAN: 'K3 & Keselamatan',
  ASURANSI_ASET: 'Asuransi Aset',
  LINGKUNGAN_AMDAL: 'Lingkungan & AMDAL',
  LEGAL_OPERASIONAL: 'Legal Operasional',
};

type PermitScopeFilter = 'all' | 'vehicle' | 'building';

export const PermitsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const filterParam = searchParams.get('filter');

  const activePermitFilter: PermitScopeFilter =
    filterParam === 'kendaraan' || filterParam === 'vehicle' || filterParam === 'stnk'
      ? 'vehicle'
      : filterParam === 'gedung' || filterParam === 'building'
        ? 'building'
        : 'all';

  const handlePermitFilterChange = (nextFilter: PermitScopeFilter) => {
    const nextParams: Record<string, string> = {};
    if (nextFilter === 'vehicle') nextParams.filter = 'kendaraan';
    if (nextFilter === 'building') nextParams.filter = 'gedung';
    setSearchParams(nextParams, { replace: true });
  };

  const [permits, setPermits] = useState<OfficePermit[]>([]);

  const loadData = () => {
    setPermits(GAStorage.getPermits());
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('hrmatrix_ga_update', handleUpdate);
    return () => window.removeEventListener('hrmatrix_ga_update', handleUpdate);
  }, []);

  const enrichedPermits = useMemo(() => {
    return permits.map((pmt) => {
      const effectiveStatus = computePermitStatus(pmt.expiryDate);
      const countdown = formatValidityCountdown(pmt.expiryDate);
      const plateCountdown = pmt.fiveYearPlateExpiry
        ? formatValidityCountdown(pmt.fiveYearPlateExpiry)
        : null;
      return {
        ...pmt,
        effectiveStatus,
        countdown,
        plateCountdown,
      };
    });
  }, [permits]);

  const expiringPermits = useMemo(
    () =>
      enrichedPermits.filter(
        (p) => p.effectiveStatus === 'PERLU_PERPANJANGAN' || p.effectiveStatus === 'KADALUWARSA'
      ),
    [enrichedPermits]
  );

  const vehiclePermitsCount = useMemo(
    () => enrichedPermits.filter((p) => isVehiclePermitCategory(p.category)).length,
    [enrichedPermits]
  );

  const buildingPermitsCount = useMemo(
    () => enrichedPermits.filter((p) => !isVehiclePermitCategory(p.category)).length,
    [enrichedPermits]
  );

  const visiblePermits = useMemo(() => {
    const list =
      activePermitFilter === 'vehicle'
        ? enrichedPermits.filter((p) => isVehiclePermitCategory(p.category))
        : activePermitFilter === 'building'
          ? enrichedPermits.filter((p) => !isVehiclePermitCategory(p.category))
          : enrichedPermits;

    return [...list].sort((a, b) => {
      const aDays = a.countdown.daysRemaining ?? 99999;
      const bDays = b.countdown.daysRemaining ?? 99999;
      return aDays - bDays;
    });
  }, [enrichedPermits, activePermitFilter]);

  const handleDeletePermit = (id: string, name: string) => {
    if (window.confirm(`Hapus dokumen izin "${name}"?`)) {
      GAStorage.deletePermit(id);
      loadData();
    }
  };

  const handleQuickRenewPermit = (pmt: OfficePermit) => {
    const todayStr = formatISODateLocal(new Date());
    const cycle =
      pmt.category === 'KIR_KENDARAAN'
        ? 'KIR_6M'
        : pmt.category === 'STNK_KENDARAAN' && pmt.stnkTaxType === 'LIMA_TAHUNAN'
          ? 'STNK_5Y'
          : pmt.category === 'STNK_KENDARAAN'
            ? 'STNK_1Y'
            : 'ANNUAL';

    const cycleLabel =
      cycle === 'KIR_6M'
        ? '6 bulan (Uji KIR)'
        : cycle === 'STNK_5Y'
          ? '5 tahun (STNK & Plat)'
          : '1 tahun';

    const nextExpiry = calculateRenewalExpiry(pmt.expiryDate || todayStr, cycle);
    const nextFiveYearPlate =
      pmt.category === 'STNK_KENDARAAN' && pmt.stnkTaxType === 'LIMA_TAHUNAN'
        ? calculateRenewalExpiry(pmt.fiveYearPlateExpiry || pmt.expiryDate || todayStr, 'STNK_5Y')
        : pmt.fiveYearPlateExpiry;

    if (
      !window.confirm(
        `Perpanjang masa berlaku "${pmt.name}" selama ${cycleLabel} hingga ${nextExpiry}?`
      )
    ) {
      return;
    }

    const newRecord: PermitHistoryRecord = {
      id: `prec-${Date.now()}`,
      recordedAt: todayStr,
      actionType: 'PERPANJANGAN',
      title: `Perpanjangan cepat (${cycleLabel})`,
      previousExpiryDate: pmt.expiryDate,
      newExpiryDate: nextExpiry,
      picName: pmt.picName || 'Tim GA',
      vendorOrAgency: pmt.issuer || undefined,
      cost: pmt.annualCost,
      notes: `Masa berlaku diperpanjang hingga ${nextExpiry}${
        nextFiveYearPlate && nextFiveYearPlate !== pmt.fiveYearPlateExpiry
          ? ` · Plat 5 tahunan s/d ${nextFiveYearPlate}`
          : ''
      }.`,
    };

    GAStorage.addPermitRecord(pmt.id, newRecord, {
      issuedDate: todayStr,
      expiryDate: nextExpiry,
      fiveYearPlateExpiry: nextFiveYearPlate,
      status: computePermitStatus(nextExpiry),
    });
    loadData();
  };

  const newPermitPath =
    activePermitFilter === 'vehicle'
      ? '/ga/perizinan/baru?kategori=STNK_KENDARAAN'
      : '/ga/perizinan/baru';

  const headerActionsContent = (
    <button
      type="button"
      onClick={() => navigate(newPermitPath)}
      onMouseEnter={() => prefetchRoute('/ga/perizinan/baru')}
      className="h-8 sm:h-9 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 active:scale-95 text-white flex items-center gap-1.5 shadow-xs shrink-0 transition-all cursor-pointer text-xs font-semibold"
    >
      <Plus className="w-3.5 h-3.5" />
      <span>Catat Izin / STNK</span>
    </button>
  );

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <PageHeaderTitle
        title="Perizinan GA"
        subtitle="STNK, Uji KIR, SLF, K3 & asuransi"
        onBack={() => navigate('/ga')}
      />

      <DesktopHeaderActions>{headerActionsContent}</DesktopHeaderActions>
      <MobileHeaderActions>{headerActionsContent}</MobileHeaderActions>

      {permits.length === 0 ? (
        <div className="mt-1 w-full flex-1 flex flex-col">
          <InitialEmptyCard
            id="ga-permits-empty-card"
            title="Catat Izin, STNK & Uji KIR Kantor!"
            description="Pantau masa berlaku pajak STNK 1/5 tahunan, Uji KIR 6 bulanan, SLF, izin K3, dan asuransi sebelum jatuh tempo."
            buttonText="Catat Dokumen Pertama"
            ButtonIcon={ShieldCheck}
            onAction={() => navigate(newPermitPath)}
            animationData={emptyGaVendorAnimation}
          />
        </div>
      ) : (
        <div className="space-y-4">
          {/* Lightweight Filter Bar directly on background */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              {[
                { id: 'all' as const, label: `Semua (${enrichedPermits.length})` },
                { id: 'vehicle' as const, label: `STNK & KIR Kendaraan (${vehiclePermitsCount})` },
                { id: 'building' as const, label: `Gedung, K3 & Asuransi (${buildingPermitsCount})` },
              ].map((item) => {
                const isActive = activePermitFilter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handlePermitFilterChange(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 whitespace-nowrap border ${
                      isActive
                        ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {expiringPermits.length > 0 && (
              <span className="text-xs font-semibold text-rose-600 tabular-nums">
                {expiringPermits.length} dokumen perlu perpanjangan / lewat jatuh tempo
              </span>
            )}
          </div>

          {visiblePermits.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/90 p-6 text-center space-y-2.5">
              <p className="text-sm font-bold text-slate-800">
                Belum ada catatan {activePermitFilter === 'vehicle' ? 'STNK atau Uji KIR kendaraan' : 'izin gedung & K3'}
              </p>
              <p className="text-xs text-slate-500">
                Tambahkan masa berlaku pajak STNK 1/5 tahunan atau Uji KIR berkala kendaraan dinas di sini.
              </p>
              <button
                type="button"
                onClick={() => navigate('/ga/perizinan/baru?kategori=STNK_KENDARAAN')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah STNK / Uji KIR</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {visiblePermits.map((pmt) => {
                const isExpired = pmt.effectiveStatus === 'KADALUWARSA';
                const isExpiring = pmt.effectiveStatus === 'PERLU_PERPANJANGAN';
                const isVehicle = isVehiclePermitCategory(pmt.category);
                const statusLabel = isExpired
                  ? 'Kedaluwarsa'
                  : isExpiring
                    ? 'Perlu Perpanjangan'
                    : 'Berlaku';
                const statusColor = isExpired || isExpiring ? 'text-rose-600' : 'text-emerald-600';
                const renewText =
                  pmt.category === 'KIR_KENDARAAN'
                    ? 'Perpanjang +6 Bln'
                    : pmt.category === 'STNK_KENDARAAN' && pmt.stnkTaxType === 'LIMA_TAHUNAN'
                      ? 'Perpanjang +5 Thn'
                      : 'Perpanjang +1 Thn';

                return (
                  <div
                    key={pmt.id}
                    className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                      <div className="min-w-0">
                        <div className="text-[11px] font-medium text-slate-500 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                          <span className="font-mono font-semibold text-blue-600">
                            {pmt.permitNumber}
                          </span>
                          {pmt.vehiclePlate && (
                            <>
                              <span>·</span>
                              <span className="font-mono font-bold text-slate-800 uppercase">
                                {pmt.vehiclePlate}
                              </span>
                            </>
                          )}
                          <span>·</span>
                          <span>Penerbit: {pmt.issuer || '-'}</span>
                          <span>·</span>
                          <span className={`font-semibold ${statusColor} tabular-nums`}>
                            {statusLabel} ({pmt.countdown.label})
                          </span>
                        </div>
                        <h4
                          onClick={() => navigate(`/ga/perizinan/${pmt.id}`)}
                          onMouseEnter={() => prefetchRoute(`/ga/perizinan/${pmt.id}`)}
                          className="font-bold text-sm sm:text-base text-slate-900 hover:text-blue-600 transition-colors mt-0.5 cursor-pointer"
                        >
                          {pmt.name}
                        </h4>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 self-end sm:self-start shrink-0">
                        <button
                          type="button"
                          onClick={() => navigate(`/ga/perizinan/${pmt.id}`)}
                          onMouseEnter={() => prefetchRoute(`/ga/perizinan/${pmt.id}`)}
                          className="h-8 px-2.5 rounded-lg border border-blue-200 bg-blue-50/70 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                          title="Lihat detail & riwayat record dari waktu ke waktu"
                        >
                          <History className="w-3 h-3" />
                          <span>Detail ({pmt.records?.length || 0})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickRenewPermit(pmt)}
                          className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-blue-50 hover:border-blue-300 text-slate-700 hover:text-blue-700 text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                          title={`Catat perpanjangan masa berlaku (${renewText})`}
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>{renewText}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/ga/perizinan/${pmt.id}/edit`)}
                          onMouseEnter={() => prefetchRoute(`/ga/perizinan/${pmt.id}/edit`)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit Data Utama (Full Page)"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePermit(pmt.id, pmt.name)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Dokumen Izin"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-200/70 text-xs grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <span className="text-[11px] text-slate-400 block">Kategori</span>
                        <span className="font-semibold text-slate-800">
                          {PERMIT_CATEGORY_LABELS[pmt.category] || pmt.category}
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] text-slate-400 block">
                          {isVehicle ? 'Pengesahan Terakhir' : 'Tanggal Terbit'}
                        </span>
                        <span className="text-slate-700 tabular-nums">{pmt.issuedDate}</span>
                      </div>
                      <div>
                        <span className="text-[11px] text-slate-400 block">
                          {pmt.category === 'STNK_KENDARAAN'
                            ? 'Jatuh Tempo Pajak'
                            : pmt.category === 'KIR_KENDARAAN'
                              ? 'Masa Berlaku KIR'
                              : 'Jatuh Tempo'}
                        </span>
                        <span
                          className={`font-bold tabular-nums ${
                            isExpired || isExpiring ? 'text-rose-600' : 'text-slate-900'
                          }`}
                        >
                          {pmt.expiryDate}
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] text-slate-400 block">PIC Penanggung Jawab</span>
                        <span className="text-slate-800 font-medium">{pmt.picName}</span>
                      </div>

                      {isVehicle && (pmt.vehicleName || pmt.fiveYearPlateExpiry || pmt.annualCost) && (
                        <>
                          {pmt.vehicleName && (
                            <div>
                              <span className="text-[11px] text-slate-400 block">Unit Kendaraan</span>
                              <span className="text-slate-800 font-semibold">{pmt.vehicleName}</span>
                            </div>
                          )}
                          {pmt.fiveYearPlateExpiry && (
                            <div>
                              <span className="text-[11px] text-slate-400 block">Ganti Plat 5 Tahunan</span>
                              <span
                                className={`font-semibold tabular-nums ${
                                  pmt.plateCountdown && pmt.plateCountdown.tone !== 'ok'
                                    ? 'text-rose-600'
                                    : 'text-slate-800'
                                }`}
                              >
                                {pmt.fiveYearPlateExpiry}
                                {pmt.plateCountdown ? ` (${pmt.plateCountdown.label})` : ''}
                              </span>
                            </div>
                          )}
                          {typeof pmt.annualCost === 'number' && pmt.annualCost > 0 && (
                            <div>
                              <span className="text-[11px] text-slate-400 block">
                                {pmt.category === 'STNK_KENDARAAN' ? 'Estimasi PKB' : 'Biaya Uji KIR'}
                              </span>
                              <span className="font-mono font-semibold text-slate-800 tabular-nums">
                                Rp {pmt.annualCost.toLocaleString('id-ID')}
                              </span>
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {pmt.notes && (
                      <div className="text-xs text-slate-600 bg-slate-50/70 p-2.5 rounded-xl border border-slate-200/70">
                        {pmt.notes}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

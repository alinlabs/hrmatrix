import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Plus, RotateCcw, Check } from 'lucide-react';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
  PageHeaderSubbar,
} from '../../context/mobile-nav-context';
import { ComboboxInput, ComboboxOption } from '../../components/ui/combobox-input';
import { CurrencyInput } from '../../components/ui';
import {
  UMP_UMK_2026_LIST,
  RegionalWageReference,
  findRegionalWageById,
} from '../../data/master/ump-umk-2026';
import {
  SalaryGradingConfig,
  CompanySalaryGrade,
  GradePointReference,
  getSalaryGradingConfigSync,
  loadSalaryGradingConfig,
  saveSalaryGradingConfig,
  resolveActiveRegionMeta,
  applyActiveRegionToGrades,
  createNextGrade,
  getDefaultSalaryGradingConfig,
  getRegionalWageSummaryOptionLabel,
} from '../../services/salary-grade-service';
import { SalaryGradeEditor } from './salary-grade-editor';
import { UmpReferencePanel } from './ump-reference-panel';
import { cn } from '../../utils/cn';

type GajiTab = 'grading' | 'ump';

function formatRupiah(amount: number): string {
  return `Rp ${new Intl.NumberFormat('id-ID').format(Math.max(0, Math.round(amount || 0)))}`;
}

export const PayrollGajiPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const resolvedBackTo = (location.state as { backTo?: string } | null)?.backTo || '/payroll';

  const [activeTab, setActiveTab] = useState<GajiTab>('grading');
  const [config, setConfig] = useState<SalaryGradingConfig>(() => getSalaryGradingConfigSync());
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadSalaryGradingConfig().then((loaded) => {
      if (!cancelled) {
        setConfig(loaded);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeRegion = useMemo(() => resolveActiveRegionMeta(config), [config]);

  const locationOptions = useMemo<ComboboxOption[]>(() => {
    const regionalOpts: ComboboxOption[] = UMP_UMK_2026_LIST.map((item) => ({
      value: item.id,
      label: getRegionalWageSummaryOptionLabel(item),
      sublabel: `${formatRupiah(item.amount)} · ${item.province}`,
      amount: item.amount,
      data: item,
    }));

    return [
      ...regionalOpts,
      {
        value: 'custom',
        label: 'Lokasi Kustom Perusahaan',
        sublabel: 'Tentukan nama kota/wilayah dan nominal UMP/UMK sendiri',
      },
    ];
  }, []);

  const persistConfig = async (nextConfig: SalaryGradingConfig, notice?: string) => {
    setConfig(nextConfig);
    const saved = await saveSalaryGradingConfig(nextConfig);
    setConfig(saved);
    if (notice) {
      setStatusNotice(notice);
      window.setTimeout(() => {
        setStatusNotice((prev) => (prev === notice ? null : prev));
      }, 2600);
    }
  };

  const handleSelectActiveRegionId = (nextRegionId: string) => {
    if (nextRegionId === 'custom') {
      const fallbackAmount = config.customRegionAmount || activeRegion.amount;
      const nextGrades = applyActiveRegionToGrades(config.grades, fallbackAmount, false);
      persistConfig(
        {
          ...config,
          activeRegionId: 'custom',
          customRegionName: config.customRegionName || 'Lokasi Kustom Perusahaan',
          customRegionAmount: fallbackAmount,
          grades: nextGrades,
        },
        'Lokasi kustom dipilih sebagai acuan UMP aktif.'
      );
      return;
    }

    const found = findRegionalWageById(nextRegionId);
    if (!found) return;
    const nextGrades = applyActiveRegionToGrades(config.grades, found.amount, false);
    persistConfig(
      {
        ...config,
        activeRegionId: found.id,
        grades: nextGrades,
      },
      `Lokasi acuan diubah ke ${found.level} ${found.regionName} (${formatRupiah(found.amount)}).`
    );
  };

  const handleSelectRegionFromTable = (region: RegionalWageReference) => {
    handleSelectActiveRegionId(region.id);
    setActiveTab('grading');
  };

  const handleCustomRegionUpdate = (nextName: string, nextAmount: number) => {
    const safeAmount = Math.max(0, Math.round(nextAmount));
    const nextGrades =
      safeAmount > 0 ? applyActiveRegionToGrades(config.grades, safeAmount, false) : config.grades;
    persistConfig({
      ...config,
      activeRegionId: 'custom',
      customRegionName: nextName,
      customRegionAmount: safeAmount,
      grades: nextGrades,
    });
  };

  const handleRescaleAllToActiveRegion = () => {
    const nextGrades = applyActiveRegionToGrades(config.grades, activeRegion.amount, true);
    persistConfig(
      {
        ...config,
        grades: nextGrades,
      },
      `Seluruh Grade 1–${nextGrades.length} disesuaikan ke ${activeRegion.regionName}.`
    );
  };

  const handleUpdateGradeField = (gradeId: string, patch: Partial<CompanySalaryGrade>) => {
    const nextGrades = config.grades.map((g) => (g.id === gradeId ? { ...g, ...patch } : g));
    persistConfig({
      ...config,
      grades: nextGrades,
    });
  };

  const handleUpdateGradePoint = (
    gradeId: string,
    point: 'min' | 'mid' | 'max',
    nextValue: number,
    nextRef: GradePointReference
  ) => {
    const nextGrades = config.grades.map((g) => {
      if (g.id !== gradeId) return g;
      if (point === 'min') {
        return { ...g, minSalary: nextValue, minRef: nextRef };
      }
      if (point === 'mid') {
        return { ...g, midSalary: nextValue, midRef: nextRef };
      }
      return { ...g, maxSalary: nextValue, maxRef: nextRef };
    });
    persistConfig({
      ...config,
      grades: nextGrades,
    });
  };

  const handleAddGrade = () => {
    const nextGrade = createNextGrade(config.grades, activeRegion.amount);
    const nextGrades = [...config.grades, nextGrade];
    persistConfig(
      {
        ...config,
        grades: nextGrades,
      },
      `Grade ${nextGrades.length} berhasil ditambahkan.`
    );
  };

  const handleDeleteGrade = (gradeId: string) => {
    if (config.grades.length <= 1) return;
    const filtered = config.grades.filter((g) => g.id !== gradeId);
    persistConfig(
      {
        ...config,
        grades: filtered,
      },
      'Grade dihapus dan nomor grade diurutkan ulang.'
    );
  };

  const handleResetToStandard = () => {
    const reset = getDefaultSalaryGradingConfig(
      activeRegion.id === 'custom' ? undefined : activeRegion.id
    );
    if (activeRegion.id === 'custom' && activeRegion.amount > 0) {
      reset.activeRegionId = 'custom';
      reset.customRegionName = activeRegion.regionName;
      reset.customRegionAmount = activeRegion.amount;
      reset.grades = applyActiveRegionToGrades(reset.grades, activeRegion.amount, true);
    }
    setConfirmReset(false);
    persistConfig(reset, 'Struktur grading dikembalikan ke standar awal (Grade 1–8).');
  };

  const headerActions = (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={() => setConfirmReset((prev) => !prev)}
        className="h-8 sm:h-9 px-2.5 sm:px-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
        <span className="hidden sm:inline">Reset Standar</span>
      </button>
      <button
        type="button"
        onClick={handleAddGrade}
        className="h-8 sm:h-9 px-2.5 sm:px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        <Plus className="w-3.5 h-3.5" />
        <span>Tambah Grade</span>
      </button>
    </div>
  );

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 pb-8">
      <PageHeaderTitle
        title="Gaji & Grading"
        subtitle="Struktur grade & acuan UMP"
        onBack={() => navigate(resolvedBackTo)}
        hideHamburger={true}
      />

      <DesktopHeaderActions>{headerActions}</DesktopHeaderActions>
      <MobileHeaderActions>{headerActions}</MobileHeaderActions>

      {/* Top Subbar Navigation aligned with md:px-5 header */}
      <PageHeaderSubbar>
        <div className="flex items-center justify-between w-full px-3.5 md:px-5 overflow-x-auto no-scrollbar">
          {(
            [
              {
                id: 'grading' as const,
                label: `Struktur Grading (Grade 1–${config.grades.length})`,
              },
              {
                id: 'ump' as const,
                label: `Referensi UMP & UMK 2026 (${UMP_UMK_2026_LIST.length})`,
              },
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex-1 flex items-center justify-center py-2.5 sm:py-3 text-xs sm:text-sm transition-all relative cursor-pointer px-3 text-center shrink-0 whitespace-nowrap tabular-nums',
                  isActive
                    ? 'text-blue-600 font-bold'
                    : 'text-slate-500 hover:text-slate-800 font-medium'
                )}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full" />
                )}
              </button>
            );
          })}
        </div>
      </PageHeaderSubbar>

      {/* Confirmation Banner for Reset */}
      {confirmReset && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <span className="text-amber-900 font-medium">
            Kembalikan seluruh Grade 1–8 ke skala proporsional standar berdasarkan lokasi aktif (
            {activeRegion.regionName})?
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleResetToStandard}
              className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              Ya, Reset Standar
            </button>
          </div>
        </div>
      )}

      {/* Feedback Banner */}
      {statusNotice && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 text-xs font-medium text-emerald-800 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            {statusNotice}
          </span>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="text-emerald-700 hover:text-emerald-900 font-semibold cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {activeTab === 'grading' ? (
        <div className="space-y-5">
          {/* Active UMP / UMR / UMK Location Preset Section */}
          <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <div className="text-[11px] font-medium text-slate-500">
                  Preset Lokasi UMP / UMR / UMK Perusahaan · Tahun 2026
                </div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  {activeRegion.level === 'Kustom'
                    ? activeRegion.regionName
                    : `${activeRegion.level} ${activeRegion.regionName}`}
                  <span className="ml-2 text-blue-700 tabular-nums">
                    {formatRupiah(activeRegion.amount)}
                  </span>
                </h2>
                <p className="text-xs text-slate-500">
                  {activeRegion.province} · {activeRegion.legalBasis}. Menjadi acuan selisih persentase (+ / - / Sesuai) pada setiap kolom Minimum, Mid, dan Maksimum.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleRescaleAllToActiveRegion}
                  className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Sesuaikan Semua Grade ke Lokasi Ini
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('ump')}
                  className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Lihat Tabel UMP/UMK 2026
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-3 border-t border-slate-100">
              <div className={config.activeRegionId === 'custom' ? 'md:col-span-5' : 'md:col-span-12'}>
                <ComboboxInput
                  label="Pilih Preset Wilayah UMP / UMK Aktif"
                  value={config.activeRegionId}
                  options={locationOptions}
                  onChange={handleSelectActiveRegionId}
                  onSelectOption={(opt) => handleSelectActiveRegionId(opt.value)}
                  placeholder="Ketik provinsi atau kota (mis. DKI Jakarta, Bekasi, Surabaya)..."
                />
              </div>

              {config.activeRegionId === 'custom' && (
                <>
                  <div className="md:col-span-4">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nama Kota / Wilayah Kustom
                    </label>
                    <input
                      type="text"
                      value={config.customRegionName || ''}
                      onChange={(e) =>
                        handleCustomRegionUpdate(e.target.value, config.customRegionAmount || 0)
                      }
                      placeholder="Contoh: UMK Kab. Purwakarta"
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-50/70 text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <CurrencyInput
                      label="Nominal UMP/UMK Kustom"
                      value={config.customRegionAmount || 0}
                      onChange={(e) => {
                        const parsed = parseInt(String(e.target.value || '').replace(/\D/g, ''), 10);
                        handleCustomRegionUpdate(
                          config.customRegionName || 'Lokasi Kustom Perusahaan',
                          Number.isFinite(parsed) ? parsed : 0
                        );
                      }}
                    />
                  </div>
                </>
              )}
            </div>
          </section>

          <SalaryGradeEditor
            grades={config.grades}
            activeRegionLevel={activeRegion.level}
            activeBaseAmount={activeRegion.amount}
            onUpdateField={handleUpdateGradeField}
            onUpdatePoint={handleUpdateGradePoint}
            onDeleteGrade={handleDeleteGrade}
          />

          {/* Bottom Add Grade & Info Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <p className="text-xs text-slate-500">
              Seluruh perubahan struktur grade dan lokasi UMP tersimpan otomatis dan langsung tersedia saat penyesuaian gaji karyawan.
            </p>
            <button
              type="button"
              onClick={handleAddGrade}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Grade {config.grades.length + 1}</span>
            </button>
          </div>
        </div>
      ) : (
        <UmpReferencePanel
          activeRegionId={config.activeRegionId}
          onSelectActiveRegion={handleSelectRegionFromTable}
        />
      )}
    </div>
  );
};

export default PayrollGajiPage;

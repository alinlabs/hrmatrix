import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Check, Info, Minus, Plus } from 'lucide-react';
import { AttendanceConfig, OvertimeCalculationBasis, OvertimeConfig } from '../../types';
import { FormSectionCard, FormSaveBar } from '../../components/ui';
import { PageHeaderTitle, HideBottomNav } from '../../context/mobile-nav-context';
import { useScrollToTop } from '../../components/layout/scroll-to-top';
import { RouteLoadingIndicator } from '../../components/ui/route-loading-indicator';
import {
  getAttendanceConfig,
  saveAttendanceConfig,
} from '../../services/attendance-config-service';
import { renderOvertimeInfoCard } from './utils-tambahan-helper';
import { OvertimeSchemeInputs } from './form-overtime-scheme-inputs';

const normalizeBasis = (b?: string): OvertimeCalculationBasis => {
  if (
    b === 'government' ||
    b === 'manual_divider' ||
    b === 'nominal' ||
    b === 'salary_hourly'
  ) {
    return b;
  }
  return 'salary_hourly';
};

export function JadwalOvertimeConfigPage() {
  useScrollToTop();
  const navigate = useNavigate();
  const location = useLocation();
  const backTo =
    (location.state as { backTo?: string } | null)?.backTo || '/jadwal?tab=lembur';

  const activeConfig = useLiveQuery(() => getAttendanceConfig(), []);

  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const [minOvertimeMinutes, setMinOvertimeMinutes] = useState<number>(60);
  const [isAutoOvertime, setIsAutoOvertime] = useState<boolean>(true);
  const [showPresensiInfo, setShowPresensiInfo] = useState(false);
  const [dayMode, setDayMode] = useState<'separate' | 'unified'>('separate');

  // Normal day
  const [normalCalcType, setNormalCalcType] = useState<'multiplier' | 'static'>('multiplier');
  const [normalCalcBasis, setNormalCalcBasis] =
    useState<OvertimeCalculationBasis>('salary_hourly');
  const [normalStaticRate, setNormalStaticRate] = useState<number>(25000);
  const [normalStaticFirstHourRate, setNormalStaticFirstHourRate] = useState<number>(35000);
  const [normalStaticNextHoursRate, setNormalStaticNextHoursRate] = useState<number>(45000);
  const [normalBaseDivider, setNormalBaseDivider] = useState<number>(173);
  const [normalMultFirst, setNormalMultFirst] = useState<number>(1.5);
  const [normalMultNext, setNormalMultNext] = useState<number>(2.0);
  const [normalFlatMult, setNormalFlatMult] = useState<number>(1.5);
  const [normalTieredMults, setNormalTieredMults] = useState<number[]>([1.5, 2.0]);
  const [normalTieredNominals, setNormalTieredNominals] = useState<number[]>([35000, 45000]);

  // Offday
  const [offdayCalcType, setOffdayCalcType] = useState<'multiplier' | 'static'>('multiplier');
  const [offdayCalcBasis, setOffdayCalcBasis] =
    useState<OvertimeCalculationBasis>('salary_hourly');
  const [offdayStaticRate, setOffdayStaticRate] = useState<number>(50000);
  const [offdayStaticFirstHourRate, setOffdayStaticFirstHourRate] = useState<number>(50000);
  const [offdayStaticNextHoursRate, setOffdayStaticNextHoursRate] = useState<number>(60000);
  const [offdayBaseDivider, setOffdayBaseDivider] = useState<number>(173);
  const [offdayMultFirst, setOffdayMultFirst] = useState<number>(2.0);
  const [offdayMultNext, setOffdayMultNext] = useState<number>(2.0);
  const [offdayFlatMult, setOffdayFlatMult] = useState<number>(2.0);
  const [offdayTieredMults, setOffdayTieredMults] = useState<number[]>([2.0, 2.0]);
  const [offdayTieredNominals, setOffdayTieredNominals] = useState<number[]>([50000, 60000]);

  const [initialSnapshot, setInitialSnapshot] = useState<string>('');

  useEffect(() => {
    if (!activeConfig || initialized) return;

    const minMins = activeConfig.minimumOvertimeMinutes ?? 60;
    const autoOt = activeConfig.autoOvertime !== false;
    setMinOvertimeMinutes(minMins);
    setIsAutoOvertime(autoOt);

    const oc = activeConfig.overtimeConfig;
    let initDayMode: 'separate' | 'unified' = 'separate';
    if (oc?.normalWorkday) {
      const nw = oc.normalWorkday;
      setNormalCalcType(nw.calculationType || 'multiplier');
      setNormalCalcBasis(normalizeBasis(nw.calculationBasis));
      setNormalStaticRate(nw.ratePerHour || 25000);
      setNormalStaticFirstHourRate(nw.staticFirstHourRate || 35000);
      setNormalStaticNextHoursRate(nw.staticNextHoursRate || 45000);
      setNormalBaseDivider(nw.baseDivider || 173);
      setNormalMultFirst(nw.multiplierFirstHour || 1.5);
      setNormalMultNext(nw.multiplierNextHours || 2.0);
      setNormalFlatMult(nw.flatSalaryMultiplier || nw.flatMultiplier || 1.5);
      setNormalTieredMults(
        Array.isArray(nw.tieredMultipliers) && nw.tieredMultipliers.length >= 2
          ? nw.tieredMultipliers
          : [nw.multiplierFirstHour || 1.5, nw.multiplierNextHours || 2.0]
      );
      setNormalTieredNominals(
        Array.isArray(nw.tieredNominals) && nw.tieredNominals.length >= 2
          ? nw.tieredNominals
          : [nw.staticFirstHourRate || 35000, nw.staticNextHoursRate || 45000]
      );
    }
    if (oc?.offday) {
      const od = oc.offday;
      setOffdayCalcType(od.calculationType || 'multiplier');
      setOffdayCalcBasis(normalizeBasis(od.calculationBasis));
      setOffdayStaticRate(od.ratePerHour || 50000);
      setOffdayStaticFirstHourRate(od.staticFirstHourRate || 50000);
      setOffdayStaticNextHoursRate(od.staticNextHoursRate || 60000);
      setOffdayBaseDivider(od.baseDivider || 173);
      setOffdayMultFirst(od.multiplierFirstHour || 2.0);
      setOffdayMultNext(od.multiplierNextHours || 2.0);
      setOffdayFlatMult(od.flatSalaryMultiplier || od.flatMultiplier || 2.0);
      setOffdayTieredMults(
        Array.isArray(od.tieredMultipliers) && od.tieredMultipliers.length >= 2
          ? od.tieredMultipliers
          : [od.multiplierFirstHour || 2.0, od.multiplierNextHours || 2.0]
      );
      setOffdayTieredNominals(
        Array.isArray(od.tieredNominals) && od.tieredNominals.length >= 2
          ? od.tieredNominals
          : [od.staticFirstHourRate || 50000, od.staticNextHoursRate || 60000]
      );
    }
    if (oc?.dayMode) {
      initDayMode = oc.dayMode;
    } else if (oc?.normalWorkday && oc?.offday) {
      const isSameType = oc.normalWorkday.calculationType === oc.offday.calculationType;
      const isSameBasis =
        normalizeBasis(oc.normalWorkday.calculationBasis) ===
        normalizeBasis(oc.offday.calculationBasis);
      const isSameRate = oc.normalWorkday.ratePerHour === oc.offday.ratePerHour;
      const isSameDivider = oc.normalWorkday.baseDivider === oc.offday.baseDivider;
      initDayMode = isSameType && isSameBasis && isSameRate && isSameDivider ? 'unified' : 'separate';
    }
    setDayMode(initDayMode);
    setInitialized(true);
  }, [activeConfig, initialized]);

  const currentSnapshotStr = useMemo(
    () =>
      JSON.stringify({
        minOvertimeMinutes,
        isAutoOvertime,
        dayMode,
        normalCalcType,
        normalCalcBasis,
        normalStaticRate,
        normalStaticFirstHourRate,
        normalStaticNextHoursRate,
        normalBaseDivider,
        normalMultFirst,
        normalMultNext,
        normalFlatMult,
        normalTieredMults,
        normalTieredNominals,
        offdayCalcType,
        offdayCalcBasis,
        offdayStaticRate,
        offdayStaticFirstHourRate,
        offdayStaticNextHoursRate,
        offdayBaseDivider,
        offdayMultFirst,
        offdayMultNext,
        offdayFlatMult,
        offdayTieredMults,
        offdayTieredNominals,
      }),
    [
      minOvertimeMinutes,
      isAutoOvertime,
      dayMode,
      normalCalcType,
      normalCalcBasis,
      normalStaticRate,
      normalStaticFirstHourRate,
      normalStaticNextHoursRate,
      normalBaseDivider,
      normalMultFirst,
      normalMultNext,
      normalFlatMult,
      normalTieredMults,
      normalTieredNominals,
      offdayCalcType,
      offdayCalcBasis,
      offdayStaticRate,
      offdayStaticFirstHourRate,
      offdayStaticNextHoursRate,
      offdayBaseDivider,
      offdayMultFirst,
      offdayMultNext,
      offdayFlatMult,
      offdayTieredMults,
      offdayTieredNominals,
    ]
  );

  // Capture baseline snapshot once initialized
  useEffect(() => {
    if (initialized && !initialSnapshot) {
      setInitialSnapshot(currentSnapshotStr);
    }
  }, [initialized, initialSnapshot, currentSnapshotStr]);

  const hasChanges = initialSnapshot !== '' && currentSnapshotStr !== initialSnapshot;

  const isConfigValid = useMemo(() => {
    if (minOvertimeMinutes < 0) return false;
    const validateScheme = (
      calcType: 'multiplier' | 'static',
      calcBasis: OvertimeCalculationBasis,
      baseDivider: number,
      staticRate: number,
      flatMult: number,
      tieredMults: number[],
      tieredNominals: number[]
    ) => {
      if (calcType === 'multiplier') {
        if (calcBasis === 'manual_divider' && (!baseDivider || baseDivider <= 0)) return false;
        if (calcBasis === 'nominal') {
          if (
            !tieredNominals ||
            tieredNominals.length < 2 ||
            tieredNominals.some((n) => !n || n <= 0 || isNaN(n))
          )
            return false;
        } else if (
          !tieredMults ||
          tieredMults.length < 2 ||
          tieredMults.some((m) => isNaN(m) || m < 0)
        ) {
          return false;
        }
      } else {
        if (calcBasis === 'manual_divider' && (!baseDivider || baseDivider <= 0)) return false;
        if (calcBasis === 'nominal' && (!staticRate || staticRate <= 0)) return false;
        if (
          (calcBasis === 'salary_hourly' ||
            calcBasis === 'government' ||
            calcBasis === 'manual_divider') &&
          isNaN(flatMult)
        )
          return false;
      }
      return true;
    };

    if (
      !validateScheme(
        normalCalcType,
        normalCalcBasis,
        normalBaseDivider,
        normalStaticRate,
        normalFlatMult,
        normalTieredMults,
        normalTieredNominals
      )
    )
      return false;

    if (
      dayMode === 'separate' &&
      !validateScheme(
        offdayCalcType,
        offdayCalcBasis,
        offdayBaseDivider,
        offdayStaticRate,
        offdayFlatMult,
        offdayTieredMults,
        offdayTieredNominals
      )
    )
      return false;

    return true;
  }, [
    minOvertimeMinutes,
    dayMode,
    normalCalcType,
    normalCalcBasis,
    normalBaseDivider,
    normalStaticRate,
    normalFlatMult,
    normalTieredMults,
    normalTieredNominals,
    offdayCalcType,
    offdayCalcBasis,
    offdayBaseDivider,
    offdayStaticRate,
    offdayFlatMult,
    offdayTieredMults,
    offdayTieredNominals,
  ]);

  const persistConfig = async () => {
    const normalMults =
      normalTieredMults.length >= 2 ? normalTieredMults : [normalMultFirst, normalMultNext];
    const normalNominals =
      normalTieredNominals.length >= 2
        ? normalTieredNominals
        : [normalStaticFirstHourRate, normalStaticNextHoursRate];
    const offdayMults =
      offdayTieredMults.length >= 2 ? offdayTieredMults : [offdayMultFirst, offdayMultNext];
    const offdayNominals =
      offdayTieredNominals.length >= 2
        ? offdayTieredNominals
        : [offdayStaticFirstHourRate, offdayStaticNextHoursRate];

    const normalWorkday = {
      calculationType: normalCalcType,
      calculationBasis: normalCalcBasis,
      ratePerHour: Number(normalStaticRate) || 0,
      baseDivider: Number(normalBaseDivider) || 173,
      multiplierFirstHour: Number(normalMults[0]) || 1.5,
      multiplierNextHours: Number(normalMults[normalMults.length - 1]) || 2.0,
      flatMultiplier:
        normalCalcType === 'static'
          ? Number(normalFlatMult) || 1.5
          : Number(normalMults[0]) || 1.5,
      flatSalaryMultiplier: Number(normalFlatMult) || 1.5,
      staticFirstHourRate: Number(normalNominals[0]) || 0,
      staticNextHoursRate: Number(normalNominals[normalNominals.length - 1]) || 0,
      tieredMultipliers: normalMults,
      tieredNominals: normalNominals,
    };

    const offday =
      dayMode === 'unified'
        ? { ...normalWorkday }
        : {
            calculationType: offdayCalcType,
            calculationBasis: offdayCalcBasis,
            ratePerHour: Number(offdayStaticRate) || 0,
            baseDivider: Number(offdayBaseDivider) || 173,
            multiplierFirstHour: Number(offdayMults[0]) || 2.0,
            multiplierNextHours: Number(offdayMults[offdayMults.length - 1]) || 2.0,
            flatMultiplier:
              offdayCalcType === 'static'
                ? Number(offdayFlatMult) || 2.0
                : Number(offdayMults[0]) || 2.0,
            flatSalaryMultiplier: Number(offdayFlatMult) || 2.0,
            staticFirstHourRate: Number(offdayNominals[0]) || 0,
            staticNextHoursRate: Number(offdayNominals[offdayNominals.length - 1]) || 0,
            tieredMultipliers: offdayMults,
            tieredNominals: offdayNominals,
          };

    const updatedOvertimeConfig: OvertimeConfig = {
      dayMode,
      minimumOvertimeMinutes: Number(minOvertimeMinutes) || 0,
      autoOvertime: isAutoOvertime,
      normalWorkday,
      offday,
      updatedAt: new Date().toISOString(),
    };

    setIsSavingConfig(true);
    try {
      const currentCfg = activeConfig || (await getAttendanceConfig());
      const updatedConfig: AttendanceConfig = {
        ...currentCfg,
        minimumOvertimeMinutes: Number(minOvertimeMinutes) || 0,
        autoOvertime: isAutoOvertime,
        overtimeConfig: updatedOvertimeConfig,
      };
      await saveAttendanceConfig(updatedConfig);
      setInitialSnapshot(currentSnapshotStr);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    } catch (err) {
      console.error('Error saving overtime config:', err);
    } finally {
      setIsSavingConfig(false);
    }
  };

  // Debounced auto-save when valid changes occur
  useEffect(() => {
    if (!initialized || !hasChanges || !isConfigValid) return;
    const timer = setTimeout(() => {
      void persistConfig();
    }, 450);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialized, hasChanges, isConfigValid, currentSnapshotStr]);

  if (activeConfig === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Konfigurasi Lembur"
          subtitle="Atur durasi & skema upah lembur"
          onBack={() => navigate(backTo)}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat konfigurasi lembur..." />
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 animate-in fade-in duration-200">
      <HideBottomNav />
      <PageHeaderTitle
        title="Konfigurasi Lembur"
        subtitle="Atur durasi & skema upah lembur"
        onBack={() => navigate(backTo)}
        hideHamburger={true}
      />

      {savedNotice && (
        <div className="p-2.5 px-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-medium text-emerald-800 inline-flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>Perubahan konfigurasi lembur tersimpan otomatis.</span>
        </div>
      )}

      <FormSectionCard
        title="Pembagian Jenis Lembur"
        description="Pilih apakah tarif lembur dibedakan antara hari kerja dan hari libur."
        bodyClassName="space-y-4 text-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setDayMode('separate')}
            className={`p-3.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
              dayMode === 'separate'
                ? 'bg-blue-50/60 border-blue-200 ring-1 ring-blue-100'
                : 'bg-slate-50/80 border-slate-200 hover:bg-slate-100/50 hover:border-slate-300'
            }`}
          >
            <span
              className={`text-xs ${
                dayMode === 'separate' ? 'font-semibold text-blue-900' : 'font-normal text-slate-700'
              }`}
            >
              Normal &amp; Weekend
            </span>
            <span className="text-[11px] text-slate-500 leading-tight">
              Tarif berbeda antara hari kerja &amp; hari libur
            </span>
          </button>

          <button
            type="button"
            onClick={() => setDayMode('unified')}
            className={`p-3.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
              dayMode === 'unified'
                ? 'bg-blue-50/60 border-blue-200 ring-1 ring-blue-100'
                : 'bg-slate-50/80 border-slate-200 hover:bg-slate-100/50 hover:border-slate-300'
            }`}
          >
            <span
              className={`text-xs ${
                dayMode === 'unified' ? 'font-semibold text-blue-900' : 'font-normal text-slate-700'
              }`}
            >
              Tarif Seragam
            </span>
            <span className="text-[11px] text-slate-500 leading-tight">
              Tarif seragam disamakan untuk seluruh hari
            </span>
          </button>
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="block text-xs font-normal text-slate-500">Durasi Minimum</label>
            <div className="flex items-center gap-2">
              <span
                onClick={() => setIsAutoOvertime(!isAutoOvertime)}
                className="text-xs font-normal text-slate-500 cursor-pointer select-none hover:text-slate-800"
              >
                Otomatisasi Presensi
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={isAutoOvertime}
                onClick={() => setIsAutoOvertime(!isAutoOvertime)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  isAutoOvertime ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition duration-200 ${
                    isAutoOvertime ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={() => setShowPresensiInfo(!showPresensiInfo)}
                className={`p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer ${
                  showPresensiInfo ? 'bg-slate-100 text-slate-600 ring-1 ring-slate-200' : ''
                }`}
                title="Informasi Mekanisme"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center h-10 rounded-xl border border-slate-300 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 shadow-2xs">
            <button
              type="button"
              onClick={() => {
                const currentVal = Number((minOvertimeMinutes / 60).toFixed(2));
                const newVal = Math.max(0, currentVal - 0.5);
                setMinOvertimeMinutes(Math.round(newVal * 60));
              }}
              className="w-10 h-full flex items-center justify-center bg-slate-100/90 text-slate-700 hover:bg-slate-200 cursor-pointer border-r border-slate-200 shrink-0"
              title="Kurangi Durasi Minimum"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <input
              type="number"
              min={0}
              max={12}
              step={0.1}
              value={Number((minOvertimeMinutes / 60).toFixed(2))}
              onChange={(e) => {
                const val = parseFloat(e.target.value) || 0;
                setMinOvertimeMinutes(Math.round(val * 60));
              }}
              className="w-full h-full px-3 text-center text-xs font-bold text-slate-900 bg-[#f3f6fa] outline-none border-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
            <span className="text-xs font-semibold text-slate-400 shrink-0 pr-3 select-none bg-[#f3f6fa] h-full flex items-center">
              Jam
            </span>
            <button
              type="button"
              onClick={() => {
                const currentVal = Number((minOvertimeMinutes / 60).toFixed(2));
                const newVal = Math.min(12, currentVal + 0.5);
                setMinOvertimeMinutes(Math.round(newVal * 60));
              }}
              className="w-10 h-full flex items-center justify-center bg-slate-100/90 text-slate-700 hover:bg-slate-200 cursor-pointer border-l border-slate-200 shrink-0"
              title="Tambah Durasi Minimum"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {showPresensiInfo && (
            <div className="p-3 bg-slate-50 rounded-xl text-slate-600 space-y-1 text-center animate-in fade-in duration-150">
              <div className="font-semibold text-slate-700 text-[11px]">
                Mekanisme Lembur &amp; Presensi
              </div>
              <p className="text-[11px] leading-relaxed text-slate-500">
                {minOvertimeMinutes > 0 ? (
                  <>
                    Batas kerja ekstra minimum adalah{' '}
                    <strong className="text-slate-700">
                      {minOvertimeMinutes / 60} Jam ({minOvertimeMinutes} menit)
                    </strong>
                    . Kerja ekstra di bawah durasi ini tidak dihitung sebagai lembur.
                  </>
                ) : (
                  <>
                    Durasi minimum lembur diatur <strong className="text-slate-700">0 Jam</strong>{' '}
                    (setiap menit kelebihan jam kerja langsung dihitung).
                  </>
                )}{' '}
                {isAutoOvertime ? (
                  <>
                    Sistem <strong className="text-slate-700">otomatis mendeteksi</strong>{' '}
                    check-out yang melebihi jadwal reguler sebagai lembur.
                  </>
                ) : (
                  <>
                    Otomatisasi <strong className="text-slate-700">nonaktif</strong>, lemburan
                    wajib diajukan atau diinput manual.
                  </>
                )}
              </p>
            </div>
          )}
        </div>
      </FormSectionCard>

      {dayMode === 'unified' ? (
        <FormSectionCard title="Skema Upah Lembur — Semua Hari" bodyClassName="space-y-4 text-xs">
          <div className="w-full py-2 px-3 bg-slate-50 border border-slate-200/80 rounded-xl text-center">
            <span className="font-bold text-emerald-600 text-xs tracking-wider uppercase">
              SEMUA HARI
            </span>
          </div>
          <OvertimeSchemeInputs
            calcType={normalCalcType}
            onCalcTypeChange={(type) => {
              setNormalCalcType(type);
              setOffdayCalcType(type);
            }}
            calcBasis={normalCalcBasis}
            onCalcBasisChange={(basis) => {
              setNormalCalcBasis(basis);
              setOffdayCalcBasis(basis);
              if (basis === 'government') {
                setNormalBaseDivider(173);
                setOffdayBaseDivider(173);
              } else if (basis === 'manual_divider') {
                setNormalBaseDivider(0);
                setOffdayBaseDivider(0);
              }
            }}
            baseDivider={normalBaseDivider}
            onBaseDividerChange={(div) => {
              setNormalBaseDivider(div);
              setOffdayBaseDivider(div);
            }}
            tieredMults={normalTieredMults}
            onTieredMultsChange={(mults) => {
              setNormalTieredMults(mults);
              setOffdayTieredMults(mults);
            }}
            tieredNominals={normalTieredNominals}
            onTieredNominalsChange={(noms) => {
              setNormalTieredNominals(noms);
              setOffdayTieredNominals(noms);
            }}
            flatMult={normalFlatMult}
            onFlatMultChange={(mult) => {
              setNormalFlatMult(mult);
              setOffdayFlatMult(mult);
            }}
            staticRate={normalStaticRate}
            onStaticRateChange={(rate) => {
              setNormalStaticRate(rate);
              setOffdayStaticRate(rate);
            }}
            renderInfoCard={() =>
              renderOvertimeInfoCard({
                type: normalCalcType,
                basis: normalCalcBasis,
                multFirst: normalMultFirst,
                multNext: normalMultNext,
                flatMult: normalFlatMult,
                divider: normalBaseDivider,
                firstHourRate: normalStaticFirstHourRate,
                nextHoursRate: normalStaticNextHoursRate,
                staticRate: normalStaticRate,
                labelPrefix: 'Informasi Lembur Semua Hari',
                tieredMults: normalTieredMults,
                tieredNominals: normalTieredNominals,
              })
            }
          />
        </FormSectionCard>
      ) : (
        <>
          <FormSectionCard
            title="Skema Upah — Lembur Hari Kerja"
            bodyClassName="space-y-4 text-xs"
          >
            <div className="w-full py-2 px-3 bg-slate-50 border border-slate-200/80 rounded-xl text-center">
              <span className="font-bold text-blue-600 text-xs tracking-wider uppercase">
                LEMBUR HARI KERJA
              </span>
            </div>
            <OvertimeSchemeInputs
              calcType={normalCalcType}
              onCalcTypeChange={setNormalCalcType}
              calcBasis={normalCalcBasis}
              onCalcBasisChange={(basis) => {
                setNormalCalcBasis(basis);
                if (basis === 'government') setNormalBaseDivider(173);
                else if (basis === 'manual_divider') setNormalBaseDivider(0);
              }}
              baseDivider={normalBaseDivider}
              onBaseDividerChange={setNormalBaseDivider}
              tieredMults={normalTieredMults}
              onTieredMultsChange={setNormalTieredMults}
              tieredNominals={normalTieredNominals}
              onTieredNominalsChange={setNormalTieredNominals}
              flatMult={normalFlatMult}
              onFlatMultChange={setNormalFlatMult}
              staticRate={normalStaticRate}
              onStaticRateChange={setNormalStaticRate}
              renderInfoCard={() =>
                renderOvertimeInfoCard({
                  type: normalCalcType,
                  basis: normalCalcBasis,
                  multFirst: normalMultFirst,
                  multNext: normalMultNext,
                  flatMult: normalFlatMult,
                  divider: normalBaseDivider,
                  firstHourRate: normalStaticFirstHourRate,
                  nextHoursRate: normalStaticNextHoursRate,
                  staticRate: normalStaticRate,
                  labelPrefix: 'Informasi Lembur Hari Kerja',
                  tieredMults: normalTieredMults,
                  tieredNominals: normalTieredNominals,
                })
              }
            />
          </FormSectionCard>

          <FormSectionCard
            title="Skema Upah — Lembur Hari Libur"
            bodyClassName="space-y-4 text-xs"
          >
            <div className="w-full py-2 px-3 bg-slate-50 border border-slate-200/80 rounded-xl text-center">
              <span className="font-bold text-rose-600 text-xs tracking-wider uppercase">
                LEMBUR HARI LIBUR
              </span>
            </div>
            <OvertimeSchemeInputs
              calcType={offdayCalcType}
              onCalcTypeChange={setOffdayCalcType}
              calcBasis={offdayCalcBasis}
              onCalcBasisChange={(basis) => {
                setOffdayCalcBasis(basis);
                if (basis === 'government') setOffdayBaseDivider(173);
                else if (basis === 'manual_divider') setOffdayBaseDivider(0);
              }}
              baseDivider={offdayBaseDivider}
              onBaseDividerChange={setOffdayBaseDivider}
              tieredMults={offdayTieredMults}
              onTieredMultsChange={setOffdayTieredMults}
              tieredNominals={offdayTieredNominals}
              onTieredNominalsChange={setOffdayTieredNominals}
              flatMult={offdayFlatMult}
              onFlatMultChange={setOffdayFlatMult}
              staticRate={offdayStaticRate}
              onStaticRateChange={setOffdayStaticRate}
              renderInfoCard={() =>
                renderOvertimeInfoCard({
                  type: offdayCalcType,
                  basis: offdayCalcBasis,
                  multFirst: offdayMultFirst,
                  multNext: offdayMultNext,
                  flatMult: offdayFlatMult,
                  divider: offdayBaseDivider,
                  firstHourRate: offdayStaticFirstHourRate,
                  nextHoursRate: offdayStaticNextHoursRate,
                  staticRate: offdayStaticRate,
                  labelPrefix: 'Informasi Lembur Hari Libur',
                  tieredMults: offdayTieredMults,
                  tieredNominals: offdayTieredNominals,
                })
              }
            />
          </FormSectionCard>
        </>
      )}

      <div className="flex items-start gap-2 text-slate-500 px-1">
        <Info className="w-3.5 h-3.5 shrink-0 text-slate-400 mt-0.5" />
        <p className="text-[11px] leading-relaxed">
          Pengaturan lembur ini tersimpan terpusat secara otomatis dan diterapkan pada kalkulator
          payroll serta modul presensi.
        </p>
      </div>

      <FormSaveBar
        type="button"
        label="Simpan"
        disabled={!isConfigValid}
        loading={isSavingConfig}
        onClick={async () => {
          await persistConfig();
          navigate(backTo);
        }}
      />
    </div>
  );
}

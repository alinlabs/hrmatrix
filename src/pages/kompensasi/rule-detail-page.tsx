import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { Pencil, Trash2, AlertCircle } from 'lucide-react';
import { db } from '../../db/database';
import { PayrollRule } from '../../types';
import { DEFAULT_PAYROLL_RULES } from '../../data/master';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
  MobileBottomBar,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import {
  formatDisplayDate,
  formatCurrency,
  getRuleIconAndColors,
  getRuleCategoryGroup,
} from './utils-helper';
import { scrollToTop } from '../../components/layout/scroll-to-top';
import { RouteLoadingIndicator } from '../../components/ui/route-loading-indicator';

export const RuleDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { ruleId } = useParams<{ ruleId: string }>();
  const state = (location.state || {}) as { backTo?: string };

  const [rule, setRule] = useState<PayrollRule | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    scrollToTop();
    let mounted = true;
    const load = async () => {
      if (!ruleId) {
        if (mounted) setLoaded(true);
        return;
      }
      try {
        const doc = await db.payrollRules.get(ruleId);
        if (mounted && doc) {
          setRule(doc);
          setLoaded(true);
          return;
        }
      } catch (err) {
        console.warn('Failed loading payroll rule:', err);
      }
      const fallback = DEFAULT_PAYROLL_RULES.find((r) => r.id === ruleId) || null;
      if (mounted) {
        setRule(fallback);
        setLoaded(true);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [ruleId]);

  const defaultBack = rule?.category === 'Tax'
    ? '/payroll/pajak'
    : rule?.category === 'Allowance' || rule?.category === 'Deduction'
    ? '/payroll/tunjangan'
    : '/payroll/bpjs';
  const backTarget = state.backTo || defaultBack;

  const handleDelete = async () => {
    if (!rule) return;
    setDeleteError(null);
    try {
      await db.payrollRules.delete(rule.id);
      navigate(backTarget);
    } catch (err) {
      console.error('Failed to delete rule:', err);
      setDeleteError('Gagal menghapus aturan kompensasi.');
    }
  };

  if (loaded && !rule) {
    return (
      <div className="w-full flex-1 flex flex-col items-center justify-center p-8 text-center">
        <HideBottomNav />
        <PageHeaderTitle
          title="Detail Aturan"
          subtitle="Data tidak ditemukan"
          onBack={() => navigate(backTarget)}
          hideHamburger={true}
        />
        <AlertCircle className="w-12 h-12 text-slate-400 mb-3" />
        <h2 className="text-base font-bold text-slate-800">Aturan kompensasi tidak ditemukan</h2>
        <button
          type="button"
          onClick={() => navigate(backTarget)}
          className="mt-4 px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 cursor-pointer"
        >
          Kembali
        </button>
      </div>
    );
  }

  if (!loaded) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Detail Aturan"
          subtitle="Memuat detail aturan..."
          onBack={() => navigate(backTarget)}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat detail aturan..." />
      </div>
    );
  }

  if (!rule) return null;

  const name = rule.nama || rule.name;
  const rawVersion = rule.version || '1.0';
  const versionText = rawVersion.toLowerCase().startsWith('v') ? rawVersion.toLowerCase() : `v${rawVersion}`;
  const effectiveDateText = formatDisplayDate(rule.effectiveFrom);
  const { icon: IconComp, bgColor, textColor } = getRuleIconAndColors(rule);
  const { label: groupLabel, type: groupType } = getRuleCategoryGroup(rule);

  const shortTitle = name.length > 20 ? `${name.slice(0, 19)}…` : name;
  const rawSub = `${groupLabel} • ${versionText}`;
  const shortSub = rawSub.length > 30 ? `${rawSub.slice(0, 29)}…` : rawSub;

  const isTax = rule.category === 'Tax';
  const isAllowance = rule.category === 'Allowance' || rule.category === 'Deduction';
  const isTER = (rule.name || rule.nama || '').includes('TER') || rule.id.includes('ter') || rule.ruleType === 'Formula';
  const isPasal17 = !isTER || (rule.name || rule.nama || '').includes('Pasal 17') || (rule.name || rule.nama || '').includes('Tahunan');
  const displayMetode = rule.metode_perhitungan ? rule.metode_perhitungan.replace(/_/g, ' ') : rule.ruleType || 'Tetap';
  const displayDasar = rule.dasar_perhitungan ? rule.dasar_perhitungan.replace(/_/g, ' ') : 'Nominal';
  const isTiered = rule.metode_perhitungan === 'berjenjang';
  const isPercent =
    rule.dasar_perhitungan === 'Gaji Pokok' ||
    rule.dasar_perhitungan === 'gaji_pokok' ||
    rule.metode_perhitungan === 'persentase' ||
    (rule as unknown as { satuan_nilai?: string }).satuan_nilai === 'persen';

  const taxCfg = (rule as unknown as {
    taxCustomConfig?: {
      taxSchemeType?: string;
      terCategories?: { A?: string[]; B?: string[]; C?: string[] };
      terBracketsA?: unknown[];
      terBracketsB?: unknown[];
      terBracketsC?: unknown[];
      pasal17Tiers?: Array<{ name?: string; minPkp: number; maxPkp: number; ratePercent: number }>;
    };
  }).taxCustomConfig;

  const handleEdit = () => {
    navigate(`/kompensasi/edit/${rule.id}`, { state: { backTo: backTarget } });
  };

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 pb-20 sm:pb-8">
      <HideBottomNav />
      <PageHeaderTitle
        title={shortTitle}
        subtitle={shortSub}
        onBack={() => navigate(backTarget)}
        hideHamburger={true}
      />

      <DesktopHeaderActions>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsConfirmingDelete(true)}
            className="h-9 px-3 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Hapus</span>
          </button>
          <button
            type="button"
            onClick={handleEdit}
            className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit Aturan</span>
          </button>
        </div>
      </DesktopHeaderActions>

      <MobileHeaderActions>
        <button
          type="button"
          onClick={() => setIsConfirmingDelete(true)}
          className="h-8 w-8 rounded-lg border border-rose-200 bg-white text-rose-600 flex items-center justify-center cursor-pointer"
          aria-label="Hapus Aturan"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </MobileHeaderActions>

      <MobileBottomBar>
        <button
          type="button"
          onClick={handleEdit}
          className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs flex items-center justify-center gap-2 cursor-pointer"
        >
          <Pencil className="w-4 h-4" />
          <span>Edit Aturan</span>
        </button>
      </MobileBottomBar>

      <div className="w-full space-y-7 text-xs text-slate-700">
        {deleteError && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 font-medium">
            {deleteError}
          </div>
        )}

        {isConfirmingDelete && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-rose-800 font-semibold">
              Yakin ingin menghapus aturan &ldquo;{name}&rdquo;?
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsConfirmingDelete(false)}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                Batalkan
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-3.5 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
              >
                Hapus Sekarang
              </button>
            </div>
          </div>
        )}

        {/* Editorial Identity Summary */}
        <section className="pb-6 border-b border-slate-200 flex items-start gap-4">
          {isTax ? (
            <div className="p-1.5 bg-white border border-slate-200 rounded-xl shrink-0 w-11 h-11 flex items-center justify-center">
              <img src="/gambar/logo/logo-djp.webp" alt="Pajak" className="w-7 h-7 object-contain" referrerPolicy="no-referrer" />
            </div>
          ) : isAllowance ? (
            <div className={`p-2.5 rounded-xl shrink-0 ${bgColor} ${textColor}`}>
              <IconComp className="w-5 h-5" />
            </div>
          ) : (
            <div className="p-1.5 bg-white border border-slate-200 rounded-xl shrink-0 w-11 h-11 flex items-center justify-center">
              {groupType === 'bpjs_kesehatan' ? (
                <img src="/gambar/logo/logo-bpjs-kesehatan.webp" alt="BPJS Kesehatan" className="w-7 h-7 object-contain" referrerPolicy="no-referrer" />
              ) : (
                <img src="/gambar/logo/logo-bpjs-ketenagakerjaan.webp" alt="BPJS Ketenagakerjaan" className="w-7 h-7 object-contain" referrerPolicy="no-referrer" />
              )}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h2 className="text-base sm:text-xl font-bold text-slate-900">{name}</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {groupLabel} • <span className="font-mono">{versionText}</span> • Berlaku {effectiveDateText}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2">
              {rule.description ||
                (rule as unknown as { deskripsi?: string }).deskripsi ||
                (isTax
                  ? 'Skema pemotongan pajak penghasilan pasal 21 sesuai perundang-undangan perpajakan.'
                  : isAllowance
                  ? 'Master template komponen tunjangan karyawan.'
                  : 'Program jaminan sosial nasional berbasis regulasi pemerintah.')}
            </p>
            <p className="text-[11px] text-slate-400 mt-1.5">
              Sumber: {rule.origin || (isTax ? 'PP No. 58/2023 & PMK No. 168/2023' : isAllowance ? 'Peraturan Perusahaan / SK' : 'UU / Peraturan Pemerintah')}
            </p>
          </div>
        </section>

        {/* TAX DETAIL */}
        {isTax && (
          <>
            {isTER && (
              <section className="space-y-4 pb-6 border-b border-slate-200">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    Struktur Kategori TER Bulanan
                  </h3>
                  {taxCfg?.taxSchemeType && (
                    <span className="text-xs text-slate-500 font-medium">
                      Skema: {taxCfg.taxSchemeType === 'gross' ? 'Gross' : taxCfg.taxSchemeType === 'gross_up' ? 'Gross-Up' : 'Nett'}
                    </span>
                  )}
                </div>
                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="border-t sm:border-t-0 sm:border-r border-slate-200 pt-3 sm:pt-0 sm:pr-6">
                    <dt className="font-semibold text-sm text-slate-900">Kategori A</dt>
                    <dd className="text-xs text-slate-600 mt-1 font-mono">
                      {taxCfg?.terCategories?.A ? taxCfg.terCategories.A.join(', ') : 'TK/0, TK/1, K/0'}
                    </dd>
                    {taxCfg?.terBracketsA && (
                      <dd className="text-[11px] text-slate-400 mt-1 tabular-nums">
                        {taxCfg.terBracketsA.length} Lapisan Tarif
                      </dd>
                    )}
                  </div>
                  <div className="border-t sm:border-t-0 sm:border-r border-slate-200 pt-3 sm:pt-0 sm:pr-6">
                    <dt className="font-semibold text-sm text-slate-900">Kategori B</dt>
                    <dd className="text-xs text-slate-600 mt-1 font-mono">
                      {taxCfg?.terCategories?.B ? taxCfg.terCategories.B.join(', ') : 'TK/2, TK/3, K/1, K/2'}
                    </dd>
                    {taxCfg?.terBracketsB && (
                      <dd className="text-[11px] text-slate-400 mt-1 tabular-nums">
                        {taxCfg.terBracketsB.length} Lapisan Tarif
                      </dd>
                    )}
                  </div>
                  <div className="border-t sm:border-t-0 border-slate-200 pt-3 sm:pt-0">
                    <dt className="font-semibold text-sm text-slate-900">Kategori C</dt>
                    <dd className="text-xs text-slate-600 mt-1 font-mono">
                      {taxCfg?.terCategories?.C ? taxCfg.terCategories.C.join(', ') : 'K/3, K/I/0, K/I/1...'}
                    </dd>
                    {taxCfg?.terBracketsC && (
                      <dd className="text-[11px] text-slate-400 mt-1 tabular-nums">
                        {taxCfg.terBracketsC.length} Lapisan Tarif
                      </dd>
                    )}
                  </div>
                </dl>
              </section>
            )}

            {isPasal17 && (
              <section className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Lapisan Tarif Progresif (UU HPP)
                </h3>
                <div className="divide-y divide-slate-200 border-y border-slate-200">
                  {(taxCfg?.pasal17Tiers || [
                    { name: 'Lapisan I', minPkp: 0, maxPkp: 60000000, ratePercent: 5 },
                    { name: 'Lapisan II', minPkp: 60000000, maxPkp: 250000000, ratePercent: 15 },
                    { name: 'Lapisan III', minPkp: 250000000, maxPkp: 500000000, ratePercent: 25 },
                    { name: 'Lapisan IV', minPkp: 500000000, maxPkp: 5000000000, ratePercent: 30 },
                    { name: 'Lapisan V', minPkp: 5000000000, maxPkp: Infinity, ratePercent: 35 },
                  ]).map((t, idx) => (
                    <div key={idx} className="flex justify-between items-center py-3 px-1 tabular-nums">
                      <span className="text-slate-700 font-medium">
                        {t.name || `Lapisan ${idx + 1}`}:{' '}
                        {t.maxPkp === Infinity
                          ? `Diatas Rp ${new Intl.NumberFormat('id-ID').format(t.minPkp)}`
                          : `s/d Rp ${new Intl.NumberFormat('id-ID').format(t.maxPkp)}`}
                      </span>
                      <span className="font-bold text-blue-600 text-sm">{t.ratePercent}%</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* ALLOWANCE DETAIL */}
        {isAllowance && (
          <>
            <section className="space-y-5 pb-6 border-b border-slate-200">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Parameter Perhitungan
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <dt className="text-[11px] text-slate-400">Frekuensi Pembayaran</dt>
                  <dd className="text-sm font-bold text-slate-900 capitalize mt-0.5">
                    {rule.frekuensi_pembayaran || 'Bulanan'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-400">Metode Perhitungan</dt>
                  <dd className="text-sm font-bold text-slate-900 capitalize mt-0.5">
                    {displayMetode}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-400">Dasar Perhitungan</dt>
                  <dd className="text-sm font-bold text-slate-900 capitalize mt-0.5">
                    {displayDasar}
                  </dd>
                </div>
              </dl>

              {!isTiered && rule.nilai !== null && rule.nilai !== undefined && (
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Nilai Komponen</span>
                    <span className="text-[11px] text-slate-500">Nominal acuan pembayaran standar</span>
                  </div>
                  <span className="text-xl font-extrabold text-blue-600 tabular-nums font-mono">
                    {isPercent ? `${rule.nilai}%` : formatCurrency(rule.nilai)}
                  </span>
                </div>
              )}
            </section>

            {isTiered && (
              <section className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Skema Nominal Berjenjang
                </h3>
                <div className="divide-y divide-slate-200 border-y border-slate-200">
                  {(((rule as unknown as { daftarJenjang?: Array<Record<string, unknown>> }).daftarJenjang ||
                    (rule.aturan as unknown as Array<Record<string, unknown>>) ||
                    [])).map((tier, idx) => (
                    <div key={idx} className="flex justify-between items-center py-3 px-1">
                      <span className="font-semibold text-slate-800">
                        {String(tier.label || tier.nama || tier.kategori || tier.level || `Jenjang ${idx + 1}`)}
                      </span>
                      <span className="font-bold text-blue-600 tabular-nums font-mono">
                        {typeof tier.nilai === 'number'
                          ? formatCurrency(tier.nilai)
                          : tier.nominal
                          ? formatCurrency(Number(tier.nominal))
                          : `${Number(tier.persen || tier.rate || 0)}%`}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* BPJS DETAIL */}
        {!isTax && !isAllowance && (
          <>
            <section className="space-y-5 pb-6 border-b border-slate-200">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Struktur Persentase Iuran
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-5 border-b border-slate-100">
                <div>
                  <dt className="text-[11px] text-slate-400">Tanggungan Karyawan</dt>
                  <dd className="text-xl font-extrabold text-blue-600 mt-0.5 tabular-nums">
                    {rule.employeeShare ?? 0}%
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-400">Tanggungan Perusahaan</dt>
                  <dd className="text-xl font-extrabold text-slate-800 mt-0.5 tabular-nums">
                    {rule.employerShare ?? 0}%
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-400">Total Iuran Gabungan</dt>
                  <dd className="text-xl font-extrabold text-slate-900 mt-0.5 tabular-nums">
                    {((rule.employeeShare || 0) + (rule.employerShare || 0)).toFixed(2)}%
                  </dd>
                </div>
              </dl>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <dt className="text-[11px] text-slate-400">Batas Upah Minimum (Floor)</dt>
                  <dd className="text-sm font-bold text-slate-900 mt-0.5 tabular-nums">
                    {rule.minimumBase ? formatCurrency(rule.minimumBase) : 'Mengikuti UMK / UMP'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-400">Batas Upah Maksimum (Cap)</dt>
                  <dd className="text-sm font-bold text-slate-900 mt-0.5 tabular-nums">
                    {rule.maximumBase ? formatCurrency(rule.maximumBase) : 'Tidak Dibatasi (No Cap)'}
                  </dd>
                </div>
              </dl>
            </section>

            {rule.isMultiTier && rule.tiers && rule.tiers.length > 0 && (
              <section className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Tingkat Risiko &amp; Klasifikasi Iuran
                </h3>
                <div className="divide-y divide-slate-200 border-y border-slate-200">
                  {rule.tiers.map((t, idx) => (
                    <div key={idx} className="flex justify-between items-center py-3 px-1">
                      <span className="font-semibold text-slate-800">{t.name}</span>
                      <span className="font-bold text-blue-600 tabular-nums">
                        {t.rate ?? t.employerShare + t.employeeShare}%
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default RuleDetailPage;

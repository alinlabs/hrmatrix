import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  Briefcase,
  ChevronRight,
  Check,
  Sparkles,
  Pencil,
  Trash2,
  Tag,
  Percent,
  Gift,
  ShieldCheck,
  Calculator,
  Building2,
  Clock,
  Calendar,
  Coffee,
  Sun,
  Moon,
  CheckCircle2,
  FileText,
  AlertTriangle,
  Layers,
  AlertCircle,
} from 'lucide-react';
import {
  PageHeaderTitle,
  PageHeaderSubbar,
  DesktopHeaderActions,
  MobileBottomBar,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { db } from '../../db/database';
import { PayrollRule } from '../../types';
import { JobTemplate, ModalTab, IndexJobTemplate } from './types';
import { getStoredCustomTemplates } from './storage-helper';
import { formatCurrency, getLevelBadgeStyle, resolveJobWorkSchedule, getShiftBadgeInfo } from './utils-helper';
import { scrollToTop } from '../../components/layout/scroll-to-top';
import { RouteLoadingIndicator } from '../../components/ui/route-loading-indicator';
import {
  TunjanganItem,
  BpjsItem,
  MASTER_TUNJANGAN_LIST,
  MASTER_BPJS_LIST,
  mapPayrollRuleToTunjanganItem,
  mapPayrollRuleToBpjsItem,
  isTunjanganSelected,
  isBpjsSelected,
  normalizeTunjanganId,
  normalizePajakId,
  getTunjanganName,
} from '../../data/catalogs/job-desk/compensation-catalog';
import {
  getSalaryGradingConfigSync,
  findCompanyGradeByIdOrCode,
} from '../../services/salary-grade-service';

interface LocationState {
  template?: JobTemplate;
  backTo?: string;
  actionButtonText?: string;
  returnToVacancyForm?: boolean;
}

export const JobDeskDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { templateId } = useParams<{ templateId: string }>();
  const location = useLocation();
  const state = (location.state || {}) as LocationState;

  const [selectedRoleDetail, setSelectedRoleDetail] = useState<JobTemplate | null>(
    state.template || null
  );
  const [indexTemplates, setIndexTemplates] = useState<IndexJobTemplate[]>([]);
  const [loading, setLoading] = useState(!state.template);
  const [activeModalTab, setActiveModalTab] = useState<ModalTab>('seputar');

  useEffect(() => {
    scrollToTop();
    setActiveModalTab('seputar');
    let mounted = true;

    const loadTemplate = async () => {
      if (state.template && (!templateId || state.template.id === templateId)) {
        setSelectedRoleDetail(state.template);
        setLoading(false);
      } else if (templateId) {
        setLoading(true);
        const custom = getStoredCustomTemplates();
        const foundCustom = custom.find((t) => t.id === templateId);
        if (foundCustom) {
          if (mounted) {
            setSelectedRoleDetail(foundCustom);
            setLoading(false);
          }
        } else {
          try {
            const { default: baseIndex, allTemplates } = await import('../../data/catalogs/jobs');
            if (!mounted) return;
            setIndexTemplates(baseIndex || []);
            const foundMaster = (allTemplates || []).find((t) => t.id === templateId) || null;
            setSelectedRoleDetail(foundMaster);
          } catch (err) {
            console.error('Failed to load job template:', err);
          } finally {
            if (mounted) setLoading(false);
          }
          return;
        }
      }

      try {
        const { default: baseIndex } = await import('../../data/catalogs/jobs');
        if (mounted) setIndexTemplates(baseIndex || []);
      } catch {
        // Ignore index preload failure
      }
    };

    loadTemplate();
    return () => {
      mounted = false;
    };
  }, [templateId, state.template]);

  const atasanMatch = selectedRoleDetail?.atasanLangsung
    ? indexTemplates.find(
        (tpl) =>
          tpl.id === selectedRoleDetail.atasanLangsung ||
          tpl.nama.toLowerCase() === selectedRoleDetail.atasanLangsung.toLowerCase()
      )
    : null;

  const onOpenRelatedRole = (tpl: IndexJobTemplate) => {
    navigate(`/job-desk/detail/${tpl.id}`, {
      state: { backTo: state.backTo || '/job-desk' },
    });
  };

  // Fetch dynamic payroll rules from IndexedDB (synced with Kompensasi master)
  const [dbRules, setDbRules] = useState<PayrollRule[]>([]);

  useEffect(() => {
    let isMounted = true;
    db.payrollRules.toArray().then(rules => {
      if (isMounted) {
        setDbRules(rules || []);
      }
    }).catch(err => {
      console.warn('Failed to load payroll rules in ModalTemplateDetail:', err);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Available Tunjangan list (Dynamic from db.payrollRules if available, fallback to MASTER_TUNJANGAN_LIST)
  const availableTunjanganList: TunjanganItem[] = useMemo(() => {
    const allowanceRules = dbRules.filter(
      r => r.category === 'Allowance' ||
           (r as any).kategori === 'Tunjangan Tetap' ||
           (r as any).kategori === 'Tunjangan Tidak Tetap' ||
           r.allowanceGroup === 'tunjangan' ||
           r.allowanceGroup === 'insentif'
    );
    if (allowanceRules.length > 0) {
      return allowanceRules.map(r => mapPayrollRuleToTunjanganItem(r));
    }
    return MASTER_TUNJANGAN_LIST;
  }, [dbRules]);

  // Available BPJS list (Dynamic from db.payrollRules if available, fallback to MASTER_BPJS_LIST)
  const availableBpjsList: BpjsItem[] = useMemo(() => {
    const bpjsRules = dbRules.filter(r => r.category === 'BPJS Health' || r.category === 'BPJS Employment');
    if (bpjsRules.length > 0) {
      return bpjsRules.map(r => mapPayrollRuleToBpjsItem(r));
    }
    return MASTER_BPJS_LIST;
  }, [dbRules]);

  // Compensation categories items calculation
  const {
    selectedTunjanganTetap,
    selectedTunjanganTidakTetap,
    selectedBonusInsentif,
    selectedBpjsKesehatan,
    selectedBpjsKetenagakerjaan,
    matchedTax
  } = useMemo(() => {
    if (!selectedRoleDetail?.kompensasi) {
      return {
        selectedTunjanganTetap: [],
        selectedTunjanganTidakTetap: [],
        selectedBonusInsentif: [],
        selectedBpjsKesehatan: [],
        selectedBpjsKetenagakerjaan: [],
        matchedTax: null
      };
    }

    const rawTunjangan: string[] = [];
    if (Array.isArray(selectedRoleDetail.kompensasi.tunjangan)) rawTunjangan.push(...selectedRoleDetail.kompensasi.tunjangan);
    if (Array.isArray(selectedRoleDetail.kompensasi.tunjanganTetap)) rawTunjangan.push(...selectedRoleDetail.kompensasi.tunjanganTetap);
    if (Array.isArray(selectedRoleDetail.kompensasi.tunjanganTidakTetap)) rawTunjangan.push(...selectedRoleDetail.kompensasi.tunjanganTidakTetap);
    if (Array.isArray((selectedRoleDetail.kompensasi as any).insentif)) rawTunjangan.push(...(selectedRoleDetail.kompensasi as any).insentif);
    if (Array.isArray((selectedRoleDetail.kompensasi as any).bonus)) rawTunjangan.push(...(selectedRoleDetail.kompensasi as any).bonus);
    const uniqueRawTunjangan = Array.from(new Set(rawTunjangan));

    const tetapList = availableTunjanganList.filter(
      item => item.kategori !== 'Tunjangan Tidak Tetap' &&
              item.kategori !== 'Bonus & Insentif' &&
              isTunjanganSelected(uniqueRawTunjangan, item.id, availableTunjanganList)
    );

    const tidakTetapList = availableTunjanganList.filter(
      item => item.kategori === 'Tunjangan Tidak Tetap' &&
              isTunjanganSelected(uniqueRawTunjangan, item.id, availableTunjanganList)
    );

    const bonusList = availableTunjanganList.filter(
      item => item.kategori === 'Bonus & Insentif' &&
              isTunjanganSelected(uniqueRawTunjangan, item.id, availableTunjanganList)
    );

    // Capture any raw tunjangan items that might not have matched available catalog
    const matchedIds = new Set([
      ...tetapList.map(t => t.id),
      ...tidakTetapList.map(t => t.id),
      ...bonusList.map(t => t.id),
    ]);
    const unmatched = uniqueRawTunjangan.filter(rawId => {
      const norm = normalizeTunjanganId(rawId, availableTunjanganList);
      return !matchedIds.has(norm) && !matchedIds.has(rawId);
    });
    unmatched.forEach(rawId => {
      const isBonus = rawId.toLowerCase().includes('bonus') || rawId.toLowerCase().includes('insentif');
      const isVar = rawId.toLowerCase().includes('tidak_tetap') || rawId.toLowerCase().includes('harian') || rawId.toLowerCase().includes('makan') || rawId.toLowerCase().includes('transport');
      const item: TunjanganItem = {
        id: rawId,
        nama: getTunjanganName(rawId),
        kategori: isBonus ? 'Bonus & Insentif' : isVar ? 'Tunjangan Tidak Tetap' : 'Tunjangan Tetap',
        nominalFormula: 'Nominal Sesuai Ketentuan'
      };
      if (item.kategori === 'Bonus & Insentif') bonusList.push(item);
      else if (item.kategori === 'Tunjangan Tidak Tetap') tidakTetapList.push(item);
      else tetapList.push(item);
    });

    // BPJS
    const rawBpjs = selectedRoleDetail.kompensasi.bpjs || [];
    const bpjsKes = availableBpjsList.filter(
      b => b.program === 'BPJS Kesehatan' && isBpjsSelected(rawBpjs, b.id, availableBpjsList)
    );
    const bpjsTk = availableBpjsList.filter(
      b => b.program !== 'BPJS Kesehatan' && isBpjsSelected(rawBpjs, b.id, availableBpjsList)
    );

    // Pajak
    const rawTax = selectedRoleDetail.kompensasi.pajakRuleId || selectedRoleDetail.kompensasi.pajak?.[0];
    let matchedTax: { id: string; name: string; desc: string } | null = null;
    if (rawTax) {
      const normTax = normalizePajakId(rawTax);
      const taxOptions = [
        {
          id: 'pajak-pph21-ter',
          name: 'PPh 21 Tarif Efektif Rata Rata',
          desc: 'Tarif Efektif Rata-rata Kategori A, B, C untuk pegawai tetap / bulanan'
        },
        {
          id: 'pajak-pph21-pasal17',
          name: 'PPh 21 Tarif Progresif',
          desc: 'Lapis Tarif Progresif UU HPP (5% s/d 35%) berbasis PKP setelah PTKP'
        },
        {
          id: 'pajak-pph21-harian',
          name: 'PPh 21 Pegawai Harian / Lepas',
          desc: 'Perhitungan khusus upah harian / tidak tetap sesuai PMK 168 Pasal 5'
        }
      ];
      matchedTax = taxOptions.find(t => t.id === normTax) || {
        id: normTax,
        name: normTax,
        desc: 'Regulasi Pajak Penghasilan (PPh 21)'
      };
    }

    return {
      selectedTunjanganTetap: tetapList,
      selectedTunjanganTidakTetap: tidakTetapList,
      selectedBonusInsentif: bonusList,
      selectedBpjsKesehatan: bpjsKes,
      selectedBpjsKetenagakerjaan: bpjsTk,
      matchedTax
    };
  }, [selectedRoleDetail, availableTunjanganList, availableBpjsList]);

  const backTarget = state.backTo || '/job-desk';

  const handleAction = () => {
    if (!selectedRoleDetail) return;
    if (state.returnToVacancyForm) {
      navigate('/screening/baru', { state: { selectedTemplate: selectedRoleDetail } });
    } else {
      navigate('/job-desk', { state: { editTemplateId: selectedRoleDetail.id } });
    }
  };

  if (loading) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Detail Job Desk"
          subtitle="Rincian peran & tugas"
          onBack={() => navigate(backTarget)}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat detail posisi..." />
      </div>
    );
  }

  if (!selectedRoleDetail) {
    return (
      <div className="w-full flex-1 flex flex-col items-center justify-center p-8 text-center">
        <HideBottomNav />
        <PageHeaderTitle
          title="Detail Job Desk"
          subtitle="Data tidak ditemukan"
          onBack={() => navigate(backTarget)}
          hideHamburger={true}
        />
        <AlertCircle className="w-12 h-12 text-slate-400 mb-3" />
        <h2 className="text-base font-bold text-slate-800">Template job desk tidak ditemukan</h2>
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

  const shortTitle =
    selectedRoleDetail.nama.length > 20
      ? `${selectedRoleDetail.nama.slice(0, 19)}…`
      : selectedRoleDetail.nama;
  const rawSub = `${selectedRoleDetail.level || 'Staff'} • ${selectedRoleDetail.departemen || 'Umum'}`;
  const shortSub = rawSub.length > 30 ? `${rawSub.slice(0, 29)}…` : rawSub;

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 pb-20 sm:pb-8">
      <HideBottomNav />
      <PageHeaderTitle
        title={shortTitle}
        subtitle={shortSub}
        onBack={() => navigate(backTarget)}
        hideHamburger={true}
      />

      {state.returnToVacancyForm && (
        <>
          <DesktopHeaderActions>
            <button
              type="button"
              onClick={handleAction}
              className="h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs"
            >
              {state.actionButtonText || 'Buat Lowongan Ini'}
            </button>
          </DesktopHeaderActions>
          <MobileBottomBar>
            <button
              type="button"
              onClick={handleAction}
              className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs"
            >
              {state.actionButtonText || 'Buat Lowongan Ini'}
            </button>
          </MobileBottomBar>
        </>
      )}

      <PageHeaderSubbar>
        <div className="flex items-center justify-between sm:justify-start sm:gap-2 w-full px-2 sm:px-5 overflow-x-auto no-scrollbar">
          {(['seputar', 'tugas', 'kpi', 'kualifikasi', 'kompensasi', 'waktu_kerja'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setActiveModalTab(tab);
                scrollToTop();
              }}
              className={`py-3 text-xs capitalize transition-all relative cursor-pointer px-2.5 sm:px-3.5 shrink-0 whitespace-nowrap ${
                activeModalTab === tab
                  ? 'text-blue-600 font-bold'
                  : 'text-slate-500 hover:text-slate-800 font-medium'
              }`}
            >
              <span>{tab === 'kpi' ? 'KPI' : tab === 'waktu_kerja' ? 'Waktu Kerja' : tab}</span>
              {activeModalTab === tab && (
                <div className="absolute bottom-0 left-2 right-2 h-0.5 bg-blue-600 rounded-t-full" />
              )}
            </button>
          ))}
        </div>
      </PageHeaderSubbar>

      <div className="w-full space-y-6">
          {/* TAB 1: SEPUTAR */}
          {activeModalTab === 'seputar' && (
            <div className="w-full animate-in fade-in duration-300 space-y-6">
              <section className="pb-5 border-b border-slate-200">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2">
                  Tujuan Jabatan
                </h4>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {selectedRoleDetail.tujuanJabatan}
                </p>
              </section>

              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4 pb-5 border-b border-slate-200">
                <div>
                  <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
                    Kategori
                  </dt>
                  <dd className="text-sm font-semibold text-slate-900">
                    {selectedRoleDetail.kategori}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
                    Departemen
                  </dt>
                  <dd className="text-sm font-semibold text-slate-900">
                    {selectedRoleDetail.departemen}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
                    Level
                  </dt>
                  <dd>
                    <span className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-md border ${getLevelBadgeStyle(selectedRoleDetail.level)}`}>
                      {selectedRoleDetail.level}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-1">
                    Atasan Langsung
                  </dt>
                  <dd>
                    {atasanMatch ? (
                      <button
                        type="button"
                        onClick={() => onOpenRelatedRole?.(atasanMatch)}
                        className="text-left group inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                      >
                        <span>{atasanMatch.nama}</span>
                        <ChevronRight className="w-4 h-4 shrink-0" />
                      </button>
                    ) : (
                      <span className="text-sm font-semibold text-slate-900">
                        {selectedRoleDetail.atasanLangsung ? selectedRoleDetail.atasanLangsung : 'Dewan Komisaris / Pemilik Perusahaan (Top Level)'}
                      </span>
                    )}
                  </dd>
                </div>
              </dl>

              <section className="space-y-4">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Hubungan Kerja
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-900 block">Internal</span>
                    <ul className="space-y-1.5 text-sm text-slate-700">
                      {selectedRoleDetail.hubunganKerja.internal.map((rel: string, i: number) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0 mt-2" />
                          <span>{rel}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-900 block">Eksternal</span>
                    <ul className="space-y-1.5 text-sm text-slate-700">
                      {selectedRoleDetail.hubunganKerja.eksternal.map((rel: string, i: number) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0 mt-2" />
                          <span>{rel}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* TAB 2: TUGAS */}
          {activeModalTab === 'tugas' && (
            <div className="w-full animate-in fade-in duration-300 space-y-6">
              <section className="pb-5 border-b border-slate-200 space-y-3">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Fungsi Utama
                </h4>
                <ul className="space-y-2.5">
                  {selectedRoleDetail.fungsiUtama.map((func: string, index: number) => (
                    <li key={index} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-2" />
                      <span className="leading-relaxed">{func}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="pb-5 border-b border-slate-200 space-y-3">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Tanggung Jawab Utama
                </h4>
                <ul className="space-y-2.5">
                  {selectedRoleDetail.tanggungJawab.map((task: string, index: number) => (
                    <li key={index} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 mt-2" />
                      <span className="leading-relaxed">{task}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {selectedRoleDetail.tugasHarian && selectedRoleDetail.tugasHarian.length > 0 && (
                <section className="pb-5 border-b border-slate-200 space-y-3">
                  <h4 className="text-xs font-bold text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    <span>Rutinitas &amp; Tugas Harian (Daily Work / SOP Checklist)</span>
                  </h4>
                  <ul className="space-y-2.5">
                    {selectedRoleDetail.tugasHarian.map((dh: string, index: number) => (
                      <li key={index} className="flex items-start gap-2.5 text-sm text-slate-800">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-2" />
                        <span className="leading-relaxed">{dh}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <section className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Wewenang
                  </h4>
                  <ul className="space-y-2">
                    {selectedRoleDetail.wewenang.map((auth: string, index: number) => (
                      <li key={index} className="flex gap-2.5 text-sm text-slate-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-2" />
                        <span className="leading-relaxed">{auth}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Output / Target Posisi
                  </h4>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {selectedRoleDetail.outputDiharapkan.map((out: string, i: number) => (
                      <li key={i} className="flex gap-2.5 text-sm text-slate-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-2" />
                        <span className="leading-relaxed">{out}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>
          )}

          {/* TAB 3: KPI */}
          {activeModalTab === 'kpi' && (
            <div className="w-full animate-in fade-in duration-300">
              <div className="divide-y divide-slate-200 border-y border-slate-200">
                {selectedRoleDetail.kpi.map((kpi: any) => {
                  const minSkor = kpi.minimumSkor !== undefined ? kpi.minimumSkor : 75;
                  const dasarUkur = kpi.dasarUkur || kpi.caraPengukuran || 'Laporan Kinerja & Supervisi';

                  return (
                    <div key={kpi.id} className="py-4 space-y-2.5">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h6 className="font-bold text-sm text-slate-900">{kpi.nama}</h6>
                          {kpi.deskripsi && (
                            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{kpi.deskripsi}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-4 shrink-0 text-xs tabular-nums">
                          <span>
                            Min Skor: <strong className="text-slate-900">{minSkor}</strong>
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200 font-bold text-blue-700">
                            Bobot {kpi.bobot}%
                          </span>
                        </div>
                      </div>
                      <div className="text-xs text-slate-600">
                        <span className="font-semibold text-slate-700">Dasar Ukur:</span> {dasarUkur}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: KUALIFIKASI & KOMPETENSI */}
          {activeModalTab === 'kualifikasi' && (
            <div className="w-full animate-in fade-in duration-300">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <section className="space-y-5">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-200">
                    Persyaratan Kualifikasi Relevan
                  </h4>

                  <div className="pb-4 border-b border-slate-200 space-y-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                      Pendidikan Minimal
                    </span>
                    <div className="text-sm font-bold text-slate-900">
                      {selectedRoleDetail.kualifikasi.detailPendidikan?.tingkatPendidikan || selectedRoleDetail.kualifikasi.pendidikan}
                    </div>
                    {selectedRoleDetail.kualifikasi.detailPendidikan?.jurusan && selectedRoleDetail.kualifikasi.detailPendidikan.jurusan.length > 0 && (
                      <div className="pt-1">
                        <span className="text-[11px] font-medium text-slate-500 block mb-1.5">Jurusan / Bidang Studi Relevan:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedRoleDetail.kualifikasi.detailPendidikan.jurusan.map((j, i) => (
                            <span key={i} className="px-2.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-200/80 rounded-md text-xs font-semibold">{j}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pb-4 border-b border-slate-200 space-y-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                      Pengalaman Kerja
                    </span>
                    {selectedRoleDetail.kualifikasi.detailPengalaman && selectedRoleDetail.kualifikasi.detailPengalaman.length > 0 ? (
                      <div className="divide-y divide-slate-100">
                        {selectedRoleDetail.kualifikasi.detailPengalaman.map((exp, i) => (
                          <div key={i} className="py-2 first:pt-0 last:pb-0 text-xs sm:text-sm">
                            <span className="font-bold text-slate-900 block">{exp.lamaPengalaman}</span>
                            <span className="text-slate-600 block">{exp.posisi ? `Posisi: ${exp.posisi}` : ''} {exp.bidangIndustri ? `• Industri: ${exp.bidangIndustri}` : ''}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">{selectedRoleDetail.kualifikasi.pengalaman}</p>
                    )}
                  </div>

                  {((selectedRoleDetail.kualifikasi.detailSertifikasi && selectedRoleDetail.kualifikasi.detailSertifikasi.length > 0) || selectedRoleDetail.kualifikasi.sertifikasi.length > 0) && (
                    <div className="pb-4 border-b border-slate-200 space-y-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                        Sertifikasi &amp; Lisensi
                      </span>
                      {selectedRoleDetail.kualifikasi.detailSertifikasi && selectedRoleDetail.kualifikasi.detailSertifikasi.length > 0 ? (
                        <div className="divide-y divide-slate-100">
                          {selectedRoleDetail.kualifikasi.detailSertifikasi.map((cert, i) => (
                            <div key={i} className="flex items-center justify-between py-2 first:pt-0 last:pb-0 text-xs sm:text-sm gap-2">
                              <span className="font-bold text-slate-900">{cert.namaSertifikasi}</span>
                              <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-800 border border-purple-200 text-[10px] font-bold shrink-0">{cert.jenisSertifikasi}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <ul className="space-y-1.5 text-xs sm:text-sm text-slate-800">
                          {selectedRoleDetail.kualifikasi.sertifikasi.map((c: string, i: number) => (
                            <li key={i} className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0" />
                              <span>{c}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  {selectedRoleDetail.kualifikasi.syaratKhusus.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                        Persyaratan Khusus
                      </span>
                      <ul className="space-y-1.5 text-xs sm:text-sm text-slate-800">
                        {selectedRoleDetail.kualifikasi.syaratKhusus.map((c: string, i: number) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 mt-1.5" />
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>

                <div className="space-y-6">
                  <section className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-200">
                      Kompetensi &amp; Level Kemahiran
                    </h4>

                    <div className="pb-4 border-b border-slate-200 space-y-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                        Technical Skills (Hard Skills)
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedRoleDetail.kompetensi.detailTeknis && selectedRoleDetail.kompetensi.detailTeknis.length > 0 ? (
                          selectedRoleDetail.kompetensi.detailTeknis.map((item, i) => (
                            <span key={i} className="px-2.5 py-1 bg-blue-50 text-blue-800 border border-blue-200 rounded-lg text-xs font-bold flex items-center gap-1">
                              <span>{item.namaSkill}</span>
                              <span className="px-1.5 py-0.2 bg-blue-600 text-white rounded text-[9px] uppercase font-extrabold">{item.tingkatKemahiran}</span>
                            </span>
                          ))
                        ) : (
                          selectedRoleDetail.kompetensi.teknis.map((c: string, i: number) => (
                            <span key={i} className="px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200/80 rounded-lg text-xs font-semibold">{c}</span>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="pb-4 border-b border-slate-200 space-y-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                        Soft Skills (Non-Teknis)
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedRoleDetail.kompetensi.detailNonTeknis && selectedRoleDetail.kompetensi.detailNonTeknis.length > 0 ? (
                          selectedRoleDetail.kompetensi.detailNonTeknis.map((item, i) => (
                            <span key={i} className="px-2.5 py-1 bg-indigo-50 text-indigo-800 border border-indigo-200 rounded-lg text-xs font-bold flex items-center gap-1">
                              <span>{item.namaSkill}</span>
                              <span className="px-1.5 py-0.2 bg-indigo-600 text-white rounded text-[9px] uppercase font-extrabold">{item.tingkatKemahiran}</span>
                            </span>
                          ))
                        ) : (
                          selectedRoleDetail.kompetensi.nonTeknis.map((c: string, i: number) => (
                            <span key={i} className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-semibold border border-indigo-200/80">{c}</span>
                          ))
                        )}
                      </div>
                    </div>
                  </section>

                  <section className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-200">
                      Dokumen Administratif
                    </h4>
                    <ul className="space-y-2 text-sm text-slate-700">
                      {selectedRoleDetail.dokumenAdministrasi.wajib.map((doc: string, i: number) => (
                        <li key={`m-${i}`} className="flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 mt-2" />
                          <span className="leading-relaxed font-normal">{doc}</span>
                          <span className="text-[9px] bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded font-bold ml-auto shrink-0 mt-0.5">WAJIB</span>
                        </li>
                      ))}
                      {selectedRoleDetail.dokumenAdministrasi.pendukung.map((doc: string, i: number) => (
                        <li key={`s-${i}`} className="flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0 mt-2" />
                          <span className="leading-relaxed font-normal text-slate-600">{doc}</span>
                        </li>
                      ))}
                      {selectedRoleDetail.dokumenAdministrasi.khusus.map((doc: string, i: number) => (
                        <li key={`sp-${i}`} className="flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-2" />
                          <span className="leading-relaxed font-normal text-slate-600">{doc}</span>
                          <span className="text-[9px] bg-amber-50 text-amber-600 border border-amber-200 px-1.5 py-0.5 rounded font-bold ml-auto shrink-0 mt-0.5">KHUSUS</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: KOMPENSASI */}
          {activeModalTab === 'kompensasi' && (
            <div className="w-full animate-in fade-in duration-300 space-y-6">
              {(() => {
                const companyGrades = getSalaryGradingConfigSync().grades;
                const matchedGrade = findCompanyGradeByIdOrCode(
                  companyGrades,
                  selectedRoleDetail.kompensasi.gradeId || selectedRoleDetail.kompensasi.gradeCode
                );
                const minVal = matchedGrade
                  ? matchedGrade.minSalary
                  : selectedRoleDetail.kompensasi.gajiPokok.minimal;
                const midVal = matchedGrade
                  ? matchedGrade.midSalary
                  : selectedRoleDetail.kompensasi.gajiPokok.standar;
                const maxVal = matchedGrade
                  ? matchedGrade.maxSalary
                  : selectedRoleDetail.kompensasi.gajiPokok.maksimal;

                return (
                  <section className="pb-5 border-b border-slate-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                        Struktur Gaji Pokok
                      </h4>
                      {matchedGrade && (
                        <span className="text-xs font-semibold text-slate-700">
                          {matchedGrade.code} &mdash; {matchedGrade.title}
                        </span>
                      )}
                    </div>
                    <dl className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-4">
                      <div>
                        <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                          Minimum
                        </dt>
                        <dd className="text-base font-bold text-slate-900 tabular-nums mt-1">
                          {formatCurrency(minVal)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                          Mid
                        </dt>
                        <dd className="text-base font-bold text-slate-900 tabular-nums mt-1">
                          {formatCurrency(midVal)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                          Maksimum
                        </dt>
                        <dd className="text-base font-bold text-slate-900 tabular-nums mt-1">
                          {formatCurrency(maxVal)}
                        </dd>
                      </div>
                    </dl>
                  </section>
                );
              })()}

              {/* DAFTAR KOMPONEN KOMPENSASI */}
              <div className="space-y-5 pt-1">
                {/* 1. Tunjangan Tetap */}
                {selectedTunjanganTetap.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-slate-800">
                      Tunjangan Tetap
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      {selectedTunjanganTetap.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-xl border border-slate-200/90 text-slate-900 shadow-2xs hover:shadow-xs bg-white flex items-center gap-3 transition-all"
                        >
                          <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 shadow-2xs shrink-0 flex items-center justify-center">
                            <Tag className="w-4 h-4 text-blue-600 stroke-[2.4]" />
                          </div>
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <span className="block text-xs sm:text-sm font-bold text-slate-900 tracking-tight truncate">
                              {item.nama}
                            </span>
                            <span className="block text-[11px] font-medium text-slate-500 truncate">
                              {item.nominalFormula || item.deskripsi || '-'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 2. Tunjangan Tidak Tetap */}
                {selectedTunjanganTidakTetap.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-slate-800">
                      Tunjangan Tidak Tetap
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      {selectedTunjanganTidakTetap.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-xl border border-slate-200/90 text-slate-900 shadow-2xs hover:shadow-xs bg-white flex items-center gap-3 transition-all"
                        >
                          <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 shadow-2xs shrink-0 flex items-center justify-center">
                            <Tag className="w-4 h-4 text-blue-600 stroke-[2.4]" />
                          </div>
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <span className="block text-xs sm:text-sm font-bold text-slate-900 tracking-tight truncate">
                              {item.nama}
                            </span>
                            <span className="block text-[11px] font-medium text-slate-500 truncate">
                              {item.nominalFormula || item.deskripsi || '-'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. Bonus & Insentif */}
                {selectedBonusInsentif.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-slate-800">
                      Bonus & Insentif
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      {selectedBonusInsentif.map((item) => {
                        const nameLower = (item.nama || item.id).toLowerCase();
                        const isInsentif = nameLower.includes('komisi') || nameLower.includes('insentif');
                        return (
                          <div
                            key={item.id}
                            className="p-3 rounded-xl border border-slate-200/90 text-slate-900 shadow-2xs hover:shadow-xs bg-white flex items-center gap-3 transition-all"
                          >
                            <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 shadow-2xs shrink-0 flex items-center justify-center">
                              {isInsentif ? (
                                <Percent className="w-4 h-4 text-red-600 stroke-[2.4]" />
                              ) : (
                                <Gift className="w-4 h-4 text-purple-600 stroke-[2.4]" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <span className="block text-xs sm:text-sm font-bold text-slate-900 tracking-tight truncate">
                                {item.nama}
                              </span>
                              <span className="block text-[11px] font-medium text-slate-500 truncate">
                                {item.nominalFormula || item.deskripsi || '-'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 4. BPJS Kesehatan */}
                {selectedBpjsKesehatan.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-slate-800">
                      BPJS Kesehatan
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      {selectedBpjsKesehatan.map((prog) => (
                        <div
                          key={prog.id}
                          className="p-3 rounded-xl border border-slate-200/90 text-slate-900 shadow-2xs hover:shadow-xs bg-white flex items-center gap-3 transition-all"
                        >
                          <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 shadow-2xs shrink-0 flex items-center justify-center">
                            <img src="/gambar/logo/logo-bpjs-kesehatan.webp" alt="BPJS Kesehatan" className="w-5 h-5 object-contain" />
                          </div>
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <span className="block text-xs sm:text-sm font-bold text-slate-900 tracking-tight truncate">
                              {prog.nama}
                            </span>
                            <span className="block text-[11px] font-medium text-slate-500 truncate">
                              {prog.nominalFormula || prog.deskripsi || `ID: ${prog.id}`}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. BPJS Ketenagakerjaan */}
                {selectedBpjsKetenagakerjaan.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-slate-800">
                      BPJS Ketenagakerjaan
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      {selectedBpjsKetenagakerjaan.map((prog) => (
                        <div
                          key={prog.id}
                          className="p-3 rounded-xl border border-slate-200/90 text-slate-900 shadow-2xs hover:shadow-xs bg-white flex items-center gap-3 transition-all"
                        >
                          <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 shadow-2xs shrink-0 flex items-center justify-center">
                            <img src="/gambar/logo/logo-bpjs-ketenagakerjaan.webp" alt="BPJS Ketenagakerjaan" className="w-5 h-5 object-contain" />
                          </div>
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <span className="block text-xs sm:text-sm font-bold text-slate-900 tracking-tight truncate">
                              {prog.nama}
                            </span>
                            <span className="block text-[11px] font-medium text-slate-500 truncate">
                              {prog.nominalFormula || prog.deskripsi || `ID: ${prog.id}`}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 6. Pajak Penghasilan */}
                {matchedTax && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-slate-800">
                      Pajak Penghasilan
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      <div
                        className="p-3 rounded-xl border border-slate-200/90 text-slate-900 shadow-2xs hover:shadow-xs bg-white flex items-center gap-3 transition-all"
                      >
                        <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 shadow-2xs shrink-0 flex items-center justify-center">
                          <img src="/gambar/logo/logo-djp.webp" alt="Pajak" className="w-5 h-5 object-contain" />
                        </div>
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <span className="block text-xs sm:text-sm font-bold text-slate-900 tracking-tight truncate">
                            {matchedTax.name}
                          </span>
                          <span className="block text-[11px] font-medium text-slate-500 truncate">
                            {matchedTax.desc}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 7. Fasilitas Kerja (Opsional jika ada) */}
                {selectedRoleDetail.kompensasi.fasilitas && selectedRoleDetail.kompensasi.fasilitas.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-slate-800">
                      Fasilitas Kerja
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      {selectedRoleDetail.kompensasi.fasilitas.map((f: string, i: number) => (
                        <div
                          key={i}
                          className="p-3 rounded-xl border border-[#d2dbe8] bg-[#f0f4f9] shadow-2xs flex items-center gap-3 transition-all hover:bg-[#eaf0f7]"
                        >
                          <div className="p-2 rounded-xl bg-white shadow-xs shrink-0 flex items-center justify-center border border-slate-200/60">
                            <Building2 className="w-4 h-4 text-blue-600 stroke-[2.2]" />
                          </div>
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <span className="block text-xs sm:text-sm font-bold text-blue-700 tracking-tight truncate">
                              {f}
                            </span>
                            <span className="block text-[11px] font-medium text-slate-600 truncate">
                              Fasilitas & Inventaris Perusahaan
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Fallback jika tidak ada sama sekali komponen terdaftar */}
                {selectedTunjanganTetap.length === 0 &&
                 selectedTunjanganTidakTetap.length === 0 &&
                 selectedBonusInsentif.length === 0 &&
                 selectedBpjsKesehatan.length === 0 &&
                 selectedBpjsKetenagakerjaan.length === 0 &&
                 !matchedTax &&
                 (!selectedRoleDetail.kompensasi.fasilitas || selectedRoleDetail.kompensasi.fasilitas.length === 0) && (
                  <div className="py-8 text-center bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                    <p className="text-xs text-slate-400 italic">Tidak ada tunjangan, benefit jaminan sosial, atau fasilitas tambahan yang terdaftar</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 6: WAKTU KERJA & POLA JADWAL */}
          {activeModalTab === 'waktu_kerja' && (() => {
            const schedule = resolveJobWorkSchedule(selectedRoleDetail);
            const polaKerja = schedule.polaKerja || (schedule.scheduleType === 'SHIFT' ? 'Shift' : 'Non Shift');
            const hariKerja = schedule.hariKerja || (schedule.scheduleType === '6_HARI' ? '6 Hari' : schedule.scheduleType === 'SHIFT' ? '6 Hari' : '5 Hari');
            const istirahatMenit = schedule.waktuIstirahatMenit ?? 60;
            const totalJam = schedule.totalJamKerja ?? schedule.totalHoursPerWeek ?? 40;
            const isOverLegal = totalJam > 40;

            return (
              <div className="w-full animate-in fade-in duration-300 space-y-6">
                <div className="pb-4 border-b border-slate-200 flex items-start gap-3">
                  <FileText className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5 text-xs text-slate-700">
                    <span className="font-bold text-slate-900 block">Integrasi Otomatis Dokumen &amp; Kontrak Kerja</span>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Konfigurasi pola kerja, hari kerja, jam istirahat, dan total jam kerja ini secara otomatis tertaut ke <strong>Pasal 3 (Hari &amp; Waktu Kerja)</strong> pada pembuatan Kontrak PKWT/PKWTT, Surat Keputusan (SK), dan modul presensi karyawan.
                    </p>
                  </div>
                </div>

                {/* Single-elevation full-width schedule grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-5 border-b border-slate-200">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-slate-900">
                      <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-900">
                        Pola &amp; Hari Kerja
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        polaKerja === 'Shift' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {polaKerja} · {hariKerja}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">{schedule.workDays}</p>
                    {schedule.hariKerjaList && schedule.hariKerjaList.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                        {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'].map(day => {
                          const isActive = schedule.hariKerjaList?.includes(day);
                          return (
                            <span
                              key={day}
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                                isActive
                                  ? 'bg-blue-600 text-white border-blue-600'
                                  : 'bg-slate-100 text-slate-400 border-slate-200 line-through opacity-60'
                              }`}
                            >
                              {day}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-900">
                          Jam Operasional Harian
                        </span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded border border-emerald-200">
                        24 Jam
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-emerald-800">{schedule.workingHours}</p>
                    <dl className="grid grid-cols-2 gap-4 pt-1 text-xs">
                      <div>
                        <dt className="text-[11px] text-slate-500">Jam Masuk</dt>
                        <dd className="font-bold text-slate-900 text-sm tabular-nums">
                          {schedule.jamMasuk || (polaKerja === 'Shift' ? '07:00' : '08:30')}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-slate-500">Jam Pulang</dt>
                        <dd className="font-bold text-slate-900 text-sm tabular-nums">
                          {schedule.jamPulang || (polaKerja === 'Shift' ? '16:00' : '17:30')}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Coffee className="w-4 h-4 text-amber-700 shrink-0" />
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-900">
                          Istirahat ({istirahatMenit} Menit Jeda)
                        </span>
                      </div>
                    </div>
                    <p className="text-sm font-semibold text-slate-800">
                      {schedule.restHours || `${schedule.jamIstirahatMulai || '12:00'} - ${schedule.jamIstirahatSelesai || '13:00'} WIB (${istirahatMenit} Menit)`}
                    </p>
                    <dl className="grid grid-cols-2 gap-4 pt-1 text-xs">
                      <div>
                        <dt className="text-[11px] text-slate-500">Mulai Istirahat</dt>
                        <dd className="font-bold text-slate-900 text-sm tabular-nums">
                          {schedule.jamIstirahatMulai || '12:00'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-slate-500">Selesai Istirahat</dt>
                        <dd className="font-bold text-slate-900 text-sm tabular-nums">
                          {schedule.jamIstirahatSelesai || '13:00'}
                        </dd>
                      </div>
                    </dl>
                    <span className="text-[11px] text-slate-500 block">
                      Sesuai regulasi UU No. 27/2026 jo. PP 35/2021 (Transisional), istirahat minimal 30 menit dan tidak dihitung jam kerja.
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      {isOverLegal ? <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" /> : <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />}
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-900">
                        Total Beban Jam Kerja
                      </span>
                    </div>
                    <p className={`text-sm font-bold tabular-nums ${isOverLegal ? 'text-rose-700' : 'text-slate-900'}`}>
                      {totalJam} Jam / Minggu {isOverLegal ? '(Melebihi Batas Legal 40 Jam)' : '(Sesuai Batas Legal 40 Jam)'}
                    </p>
                    <span className="text-[11px] text-slate-500 block">
                      {isOverLegal
                        ? 'Wajib diperhitungkan kompensasi Upah Kerja Lembur resmi.'
                        : 'Memenuhi batas maksimum UU No. 27 Tahun 2026 & PP 35/2021 (Transisional).'}
                    </span>
                  </div>
                </div>

                {(polaKerja === 'Shift' || schedule.polaShiftName) && (
                  <div className="pb-5 border-b border-slate-200 space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-purple-700 shrink-0" />
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block">Pola Shift &amp; Rotasi Roster</span>
                          <span className="text-sm font-bold text-slate-900">
                            {schedule.polaShiftName || 'Pola 4 Regu 3 Shift Pabrik (2P-2S-2M-2OFF)'}
                          </span>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 bg-emerald-50 text-emerald-800 rounded-md border border-emerald-200 self-start sm:self-center">
                        Tersinkron Pengaturan Jadwal
                      </span>
                    </div>
                    {schedule.polaShiftCycle && schedule.polaShiftCycle.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap pt-1">
                        {schedule.polaShiftCycle.map((shiftCode, idx) => {
                          const badge = getShiftBadgeInfo(shiftCode);
                          return (
                            <React.Fragment key={`modal-shift-c-${idx}`}>
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold border ${badge.colorClass}`}
                                title={`${badge.label}: ${badge.timeRange}`}
                              >
                                {badge.label}
                              </span>
                              {idx < (schedule.polaShiftCycle?.length ?? 0) - 1 && (
                                <span className="text-slate-300 text-[10px]">→</span>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {isOverLegal && (
                  <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3 text-rose-900">
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <div className="space-y-1 text-xs">
                      <span className="font-bold text-rose-950 block text-sm">
                        Peringatan Regulasi Ketenagakerjaan (Batas Maksimal 40 Jam / Minggu)
                      </span>
                      <p className="text-xs text-rose-800 leading-relaxed font-normal">
                        Total jam kerja pada posisi ini adalah <strong>{totalJam} jam per minggu</strong>. Berdasarkan <strong>Pasal 116 &amp; 125 UU No. 27 Tahun 2026 jo. PP No. 35 Tahun 2021 (Transisional)</strong>, batas waktu kerja standar maksimal adalah <strong>40 jam dalam 1 minggu</strong>. Kelebihan jam kerja di atas ketentuan wajib dihitung dan dibayarkan sebagai <strong>Upah Kerja Lembur</strong> resmi.
                      </p>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                    <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Ketentuan Lembur &amp; Rotasi Shift
                    </span>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md border ${
                      schedule.overtimeEligible
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}>
                      {schedule.overtimeEligible ? 'Eligible Lembur (UU 27/2026)' : 'Non-Overtime (Manajerial)'}
                    </span>
                  </div>

                  <div className="space-y-3 text-xs text-slate-700">
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-slate-800 block">Klausul Lembur Resmi:</span>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {schedule.overtimeClause || 'Pekerjaan melebihi jam kerja normal atas instruksi tertulis atasan dihitung sebagai upah lembur resmi sesuai UU No. 27/2026 & PP 35/2021.'}
                      </p>
                    </div>

                    {schedule.shiftDescription && (
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-slate-800 block">Pembagian Giliran Kerja (Shift):</span>
                        <p className="text-xs text-slate-600 font-mono leading-relaxed">
                          {schedule.shiftDescription}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

      </div>
    </div>
  );
};

export default JobDeskDetailPage;

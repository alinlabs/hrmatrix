import React, { useState, useMemo, useEffect } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  Calculator,
  Copy,
  Check,
  Printer,
  Plus,
} from 'lucide-react';
import {
  RegulationMainTab,
  RegulationCategory,
  RegulationItem,
  CompanyRegulationChapter,
  IsoDomainCategory,
  IsoStandardItem,
} from './types';
import { RegulationCalculatorModal } from './regulation-calculator-modal';
import { RegulationFilterModal } from './regulation-filter-modal';
import { RegulationPdfPreviewModal } from './regulation-pdf-preview';
import { RegulasiStorage, REGULASI_UPDATE_EVENT } from './regulasi-storage';
import {
  RegulationSubbar,
  RegulationListCard,
  RegulationEmptyState,
} from './regulation-list-views';
import { RouteLoadingIndicator } from '../../components/ui/route-loading-indicator';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
  PageHeaderSearch,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';

interface RegulasiHukumPageProps {
  initialTab?: RegulationMainTab;
}

export const RegulasiHukumPage: React.FC<RegulasiHukumPageProps> = ({ initialTab }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const getInitialTab = (): RegulationMainTab => {
    if (initialTab) return initialTab;
    const path = location.pathname;
    if (path.includes('peraturan-perusahaan')) return 'peraturan_perusahaan';
    if (path.includes('undang-undang')) return 'undang_undang';
    if (path.includes('standar-iso') || path.includes('iso')) return 'standar_iso';

    const tabParam = searchParams.get('tab');
    if (tabParam === 'pp' || tabParam === 'peraturan_perusahaan' || tabParam === 'peraturan-perusahaan') return 'peraturan_perusahaan';
    if (tabParam === 'uu' || tabParam === 'undang_undang' || tabParam === 'undang-undang') return 'undang_undang';
    if (tabParam === 'iso' || tabParam === 'standar_iso' || tabParam === 'standar-iso') return 'standar_iso';

    return 'peraturan_perusahaan';
  };

  const [activeMainTab, setActiveMainTab] = useState<RegulationMainTab>(getInitialTab);

  useEffect(() => {
    setActiveMainTab(getInitialTab());
  }, [location.pathname, searchParams]);

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [selectedLawCategory, setSelectedLawCategory] = useState<RegulationCategory>('ALL');
  const [selectedCompanyChapterId, setSelectedCompanyChapterId] = useState<string>('ALL');
  const [selectedIsoDomain, setSelectedIsoDomain] = useState<IsoDomainCategory>('ALL');
  const hasActiveFilter =
    (activeMainTab === 'peraturan_perusahaan' && selectedCompanyChapterId !== 'ALL') ||
    (activeMainTab === 'undang_undang' && selectedLawCategory !== 'ALL') ||
    (activeMainTab === 'standar_iso' && selectedIsoDomain !== 'ALL');

  const detailBasePrefix = location.pathname.startsWith('/regulasi') ? '/regulasi' : '/legal';
  const isoListPrefix = location.pathname.startsWith('/legal/iso')
    ? '/legal/iso'
    : `${detailBasePrefix}/standar-iso`;

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeCalculator, setActiveCalculator] = useState<'pkwt_compensation' | 'severance' | 'overtime' | 'bpjs' | null>(null);
  const [isPpPdfPreviewOpen, setIsPpPdfPreviewOpen] = useState(false);

  const [companyRegulations, setCompanyRegulations] = useState<CompanyRegulationChapter[] | null>(null);
  const [lawRegulations, setLawRegulations] = useState<RegulationItem[] | null>(null);
  const [isoStandards, setIsoStandards] = useState<IsoStandardItem[] | null>(null);

  const [regVersion, setRegVersion] = useState(0);

  useEffect(() => {
    const onUpdate = () => setRegVersion((v) => v + 1);
    window.addEventListener(REGULASI_UPDATE_EVENT, onUpdate);
    return () => window.removeEventListener(REGULASI_UPDATE_EVENT, onUpdate);
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (activeMainTab === 'peraturan_perusahaan') {
      import('../../data/catalogs/regulasi/company-regulation-data').then((m) => {
        if (!cancelled) {
          setCompanyRegulations(RegulasiStorage.getMergedPpChapters(m.COMPANY_REGULATION_DATA));
        }
      });
    } else if (activeMainTab === 'undang_undang') {
      import('../../data/catalogs/regulasi/regulation-data').then((m) => {
        if (!cancelled) {
          setLawRegulations(RegulasiStorage.getMergedLaws(m.REGULATION_DATA));
        }
      });
    } else if (activeMainTab === 'standar_iso') {
      import('../../data/catalogs/regulasi/iso-standards-data').then((m) => {
        if (!cancelled) {
          setIsoStandards(RegulasiStorage.getMergedIsoStandards(m.ISO_STANDARDS_DATA));
        }
      });
    }
    return () => {
      cancelled = true;
    };
  }, [activeMainTab, regVersion]);

  const filteredCompanyRegulations = useMemo(() => {
    if (activeMainTab !== 'peraturan_perusahaan' || !companyRegulations) return [];
    return companyRegulations.filter((chapter) => {
      if (selectedCompanyChapterId !== 'ALL' && chapter.id !== selectedCompanyChapterId) {
        return false;
      }

      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase();
      const matchChapterTitle =
        chapter.title.toLowerCase().includes(q) || chapter.chapterNumber.toLowerCase().includes(q);
      const matchDescription = chapter.description.toLowerCase().includes(q);
      const matchArticles = chapter.articles.some(
        (art) =>
          art.title.toLowerCase().includes(q) ||
          art.content.toLowerCase().includes(q) ||
          (art.legalReference && art.legalReference.toLowerCase().includes(q)) ||
          (art.hrImplementationNote && art.hrImplementationNote.toLowerCase().includes(q))
      );

      return matchChapterTitle || matchDescription || matchArticles;
    });
  }, [activeMainTab, companyRegulations, selectedCompanyChapterId, searchQuery]);

  const filteredLaws = useMemo(() => {
    if (activeMainTab !== 'undang_undang' || !lawRegulations) return [];
    return lawRegulations.filter((item) => {
      const matchCategory = selectedLawCategory === 'ALL' || item.category === selectedLawCategory;
      if (!matchCategory) return false;

      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase();
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchCode = item.code.toLowerCase().includes(q);
      const matchLawBasis = item.lawBasis.toLowerCase().includes(q);
      const matchSummary = item.summary.toLowerCase().includes(q);
      const matchTags = item.tags.some((t) => t.toLowerCase().includes(q));
      const matchArticles = item.articles.some(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.number.toLowerCase().includes(q) ||
          a.fullText.toLowerCase().includes(q)
      );

      return matchTitle || matchCode || matchLawBasis || matchSummary || matchTags || matchArticles;
    });
  }, [activeMainTab, lawRegulations, selectedLawCategory, searchQuery]);

  const filteredIsoStandards = useMemo(() => {
    if (activeMainTab !== 'standar_iso' || !isoStandards) return [];
    return isoStandards.filter((iso) => {
      const matchDomain = selectedIsoDomain === 'ALL' || iso.domain === selectedIsoDomain;
      if (!matchDomain) return false;

      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase();
      const matchCode = iso.code.toLowerCase().includes(q);
      const matchName = iso.name.toLowerCase().includes(q);
      const matchIdTitle = iso.indonesianTitle.toLowerCase().includes(q);
      const matchSummary = iso.summary.toLowerCase().includes(q);
      const matchHr = iso.hrRelevance.toLowerCase().includes(q);
      const matchClauses = iso.keyClauses.some(
        (c) =>
          c.number.toLowerCase().includes(q) ||
          c.name.toLowerCase().includes(q) ||
          c.requirement.toLowerCase().includes(q) ||
          c.hrAction.toLowerCase().includes(q)
      );
      const matchChecklist = iso.auditChecklist.some((chk) => chk.toLowerCase().includes(q));

      return matchCode || matchName || matchIdTitle || matchSummary || matchHr || matchClauses || matchChecklist;
    });
  }, [activeMainTab, isoStandards, selectedIsoDomain, searchQuery]);

  const handleCopyText = async (id: string, textToCopy: string) => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2500);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handlePrint = () => {
    if (activeMainTab === 'peraturan_perusahaan') {
      setIsPpPdfPreviewOpen(true);
      return;
    }
    window.print();
  };

  const handleMainTabChange = (tab: RegulationMainTab) => {
    setSearchQuery('');
    setActiveMainTab(tab);

    const path = location.pathname;
    const isLegalPrefix = path.startsWith('/legal');
    const isDedicatedSubroute =
      path.includes('peraturan-perusahaan') ||
      path.includes('undang-undang') ||
      path.includes('standar-iso') ||
      path.includes('/iso');

    if (isDedicatedSubroute) {
      const routeSlug =
        tab === 'peraturan_perusahaan'
          ? 'peraturan-perusahaan'
          : tab === 'undang_undang'
            ? 'undang-undang'
            : 'standar-iso';
      navigate(`${isLegalPrefix ? '/legal' : '/regulasi'}/${routeSlug}`);
    } else {
      const tabSlug =
        tab === 'peraturan_perusahaan' ? 'pp' : tab === 'undang_undang' ? 'uu' : 'iso';
      setSearchParams({ tab: tabSlug }, { replace: true });
    }
    scrollToTop();
  };

  const headerMeta = useMemo(() => {
    switch (activeMainTab) {
      case 'peraturan_perusahaan':
        return {
          title: 'Peraturan Kantor',
          subtitle: 'Klausul PP & tata tertib',
        };
      case 'undang_undang':
        return {
          title: 'Regulasi & UU',
          subtitle: 'UU No. 27/2026 & Aturan Pelaksana',
        };
      case 'standar_iso':
        return {
          title: 'Standar ISO',
          subtitle: 'Audit & kepatuhan mutu ISO',
        };
    }
  }, [activeMainTab]);

  const headerActionsContent = (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={() => setIsSearchOpen(true)}
        className={`h-8 w-8 sm:h-9 sm:w-9 bg-white hover:bg-slate-50 border rounded-lg shadow-2xs transition-all cursor-pointer flex items-center justify-center relative ${
          searchQuery || hasActiveFilter
            ? 'border-blue-300 text-blue-600 bg-blue-50/50'
            : 'border-slate-200 text-slate-700 hover:text-blue-600'
        }`}
        title="Cari Regulasi & Standar"
      >
        <Search className="w-4 h-4" />
        {(searchQuery || hasActiveFilter) && (
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-white" />
        )}
      </button>
    </div>
  );

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <PageHeaderTitle title={headerMeta.title} subtitle={headerMeta.subtitle} />

      {!isSearchOpen && (
        <>
          <DesktopHeaderActions>{headerActionsContent}</DesktopHeaderActions>
          <MobileHeaderActions>{headerActionsContent}</MobileHeaderActions>
        </>
      )}

      {isSearchOpen && (
        <PageHeaderSearch
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onClose={() => {
            setIsSearchOpen(false);
            setSearchQuery('');
          }}
          placeholder="Cari pasal peraturan, undang-undang, atau standar ISO..."
          onFilterClick={() => setIsFilterModalOpen(true)}
          isFilterActive={hasActiveFilter}
        />
      )}

      {/* Top Page Subbar Navigation for Regulasi */}
      <RegulationSubbar
        activeMainTab={activeMainTab}
        onSelectMainTab={handleMainTabChange}
        onOpenSopWorkflow={() => {
          const isRegulasiPrefix = location.pathname.startsWith('/regulasi');
          navigate(`${isRegulasiPrefix ? '/regulasi' : '/legal'}/sop-workflow`);
          scrollToTop();
        }}
      />

      {/* Main Content */}
      <div className="space-y-4">
        {/* TAB 1: PERATURAN PERUSAHAAN */}
        {activeMainTab === 'peraturan_perusahaan' && (
          <div className="space-y-4">
            {/* Blue Gradient Hero Card */}
            <div className="p-5 sm:p-6 bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 border border-blue-700/60 rounded-2xl shadow-sm text-white space-y-4">
              <div className="space-y-1.5 max-w-3xl">
                <div className="text-[11px] font-semibold text-blue-100 uppercase tracking-wider">
                  Format Standar Peraturan Perusahaan (PP)
                </div>
                <h2 className="text-base sm:text-lg font-bold text-white leading-tight">
                  Kompilasi Draf Naskah Peraturan Perusahaan untuk HR
                </h2>
                <p className="text-xs sm:text-[13px] text-white/90 leading-relaxed">
                  Disusun lengkap 11 Bab memuat 29 Pasal berpedoman pada UU No. 27 Tahun 2026 tentang Pelindungan Ketenagakerjaan (mencabut UU No. 13/2003), UU 21/2000, UU 2/2004, UU 1/1970, UU 24/2011, serta peraturan pelaksanaan yang disesuaikan.
                </p>
                <div className="pt-0.5 text-[11px] text-blue-100 font-medium">
                  Wajib bagi perusahaan ≥ 10 pekerja · Masa berlaku pengesahan Disnaker 2 Tahun
                </div>
              </div>

              <div className="pt-3.5 border-t border-white/20 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate(`${detailBasePrefix}/peraturan-perusahaan/baru`)}
                  className="px-3.5 py-2 bg-white hover:bg-blue-50 text-blue-700 font-bold text-xs rounded-xl transition-all shadow-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 text-blue-600" />
                  <span>Tambah Bab</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCalculator('pkwt_compensation')}
                  className="px-3.5 py-2 bg-white hover:bg-blue-50 text-blue-700 font-semibold text-xs rounded-xl transition-all shadow-2xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  title="Kalkulator Kompensasi PKWT"
                >
                  <Calculator className="w-3.5 h-3.5 text-blue-600" />
                  <span>Kompensasi</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCalculator('severance')}
                  className="px-3.5 py-2 bg-white hover:bg-blue-50 text-blue-700 font-semibold text-xs rounded-xl transition-all shadow-2xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  title="Kalkulator Pesangon PHK"
                >
                  <Calculator className="w-3.5 h-3.5 text-blue-600" />
                  <span>Pesangon</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPpPdfPreviewOpen(true)}
                  className="px-3.5 py-2 bg-white hover:bg-blue-50 text-blue-700 font-semibold text-xs rounded-xl transition-all shadow-2xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5 text-blue-600" />
                  <span>Pratinjau &amp; PDF Kemnaker</span>
                </button>
                <Link
                  to="/kontrak"
                  className="px-3.5 py-2 bg-white hover:bg-blue-50 text-blue-700 font-semibold text-xs rounded-xl transition-all shadow-2xs inline-flex items-center justify-center whitespace-nowrap"
                >
                  Buat Kontrak / Offering Kerja
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    const fullPPText = (companyRegulations || [])
                      .map(
                        (ch) =>
                          `========================================\n${ch.chapterNumber}: ${ch.title}\n========================================\n${ch.articles
                            .map(
                              (a) =>
                                `PASAL ${a.number}: ${a.title}\n${a.content}\n[Rujukan: ${a.legalReference || '-'}]\n`
                            )
                            .join('\n')}`
                      )
                      .join('\n\n');
                    handleCopyText('full-pp-copy', fullPPText);
                  }}
                  className="px-3.5 py-2 bg-white hover:bg-blue-50 text-blue-700 font-semibold text-xs rounded-xl transition-all shadow-2xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  {copiedId === 'full-pp-copy' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-blue-600" />
                      <span>Naskah Lengkap Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-blue-600" />
                      <span>Salin Seluruh Naskah PP</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {companyRegulations === null ? (
              <RouteLoadingIndicator showDelayMs={0} />
            ) : filteredCompanyRegulations.length === 0 ? (
              <RegulationEmptyState
                title="Tidak ditemukan pasal Peraturan Perusahaan yang cocok"
                description='Coba kata kunci lain seperti "waktu kerja", "cuti tahunan", "SP 1", "pesangon", atau reset filter.'
                onReset={() => {
                  setSearchQuery('');
                  setSelectedCompanyChapterId('ALL');
                }}
              />
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {filteredCompanyRegulations.map((chapter) => {
                  const firstPasal = chapter.articles[0]?.number;
                  const lastPasal = chapter.articles[chapter.articles.length - 1]?.number;
                  const pasalRange =
                    firstPasal !== undefined
                      ? lastPasal !== undefined && lastPasal !== firstPasal
                        ? `Pasal ${firstPasal}–${lastPasal}`
                        : `Pasal ${firstPasal}`
                      : `${chapter.articles.length} Pasal`;

                  return (
                    <RegulationListCard
                      key={chapter.id}
                      meta={`${chapter.chapterNumber} · ${pasalRange}`}
                      title={chapter.title}
                      description={chapter.description}
                      onClick={() => navigate(`${detailBasePrefix}/peraturan-perusahaan/${chapter.id}`)}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: UNDANG-UNDANG & PP */}
        {activeMainTab === 'undang_undang' && (
          <div className="space-y-4">
            {/* Blue Gradient Hero Card */}
            <div className="p-5 sm:p-6 bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 border border-blue-700/60 rounded-2xl shadow-sm text-white space-y-4">
              <div className="space-y-1.5 max-w-3xl">
                <div className="text-[11px] font-semibold text-blue-100 uppercase tracking-wider">
                  Dasar Hukum Ketenagakerjaan Indonesia
                </div>
                <h2 className="text-base sm:text-lg font-bold text-white leading-tight">
                  Kompilasi Undang-Undang &amp; Peraturan Pemerintah Berlaku
                </h2>
                <p className="text-xs sm:text-[13px] text-white/90 leading-relaxed">
                  Rujukan UU No. 27/2026 (Pelindungan Ketenagakerjaan), UU No. 21/2000 (Serikat Pekerja), UU No. 2/2004 (PPHI), UU No. 1/1970 (K3), UU No. 24/2011 (BPJS), PP No. 35/2021 (transisional), PP No. 51/2023 (Pengupahan), PP No. 6/2025 (JKP), dan Permenaker No. 7/2026 (Alih Daya).
                </p>
              </div>

              <div className="pt-3.5 border-t border-white/20 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate(`${detailBasePrefix}/undang-undang/baru`)}
                  className="px-3.5 py-2 bg-white hover:bg-blue-50 text-blue-700 font-bold text-xs rounded-xl transition-all shadow-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 text-blue-600" />
                  <span>Tambah UU</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCalculator('pkwt_compensation')}
                  className="px-3.5 py-2 bg-white hover:bg-blue-50 text-blue-700 font-semibold text-xs rounded-xl transition-all shadow-2xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  title="Kalkulator Kompensasi PKWT"
                >
                  <Calculator className="w-3.5 h-3.5 text-blue-600" />
                  <span>Kompensasi</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCalculator('severance')}
                  className="px-3.5 py-2 bg-white hover:bg-blue-50 text-blue-700 font-semibold text-xs rounded-xl transition-all shadow-2xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  title="Kalkulator Pesangon PHK"
                >
                  <Calculator className="w-3.5 h-3.5 text-blue-600" />
                  <span>Pesangon</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCalculator('overtime')}
                  className="px-3.5 py-2 bg-white hover:bg-blue-50 text-blue-700 font-semibold text-xs rounded-xl transition-all shadow-2xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  title="Kalkulator Lembur"
                >
                  <Calculator className="w-3.5 h-3.5 text-blue-600" />
                  <span>Kalkulator Lembur</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-3.5 py-2 bg-white hover:bg-blue-50 text-blue-700 font-semibold text-xs rounded-xl transition-all shadow-2xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  title="Cetak Regulasi"
                >
                  <Printer className="w-3.5 h-3.5 text-blue-600" />
                  <span>Cetak</span>
                </button>
              </div>
            </div>

            {lawRegulations === null ? (
              <RouteLoadingIndicator showDelayMs={0} />
            ) : filteredLaws.length === 0 ? (
              <RegulationEmptyState
                title="Tidak ada topik regulasi UU yang sesuai pencarian"
                description='Coba kata kunci lain seperti "PKWT", "pesangon", "lembur", "BPJS", atau reset kategori.'
                onReset={() => {
                  setSearchQuery('');
                  setSelectedLawCategory('ALL');
                }}
              />
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {filteredLaws.map((reg) => (
                  <RegulationListCard
                    key={reg.id}
                    meta={reg.lawBasis}
                    title={reg.title}
                    description={reg.summary}
                    onClick={() => navigate(`${detailBasePrefix}/undang-undang/${reg.id}`)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: STANDAR ISO */}
        {activeMainTab === 'standar_iso' && (
          <div className="space-y-4">
            {/* Blue Gradient Hero Card */}
            <div className="p-5 sm:p-6 bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 border border-blue-700/60 rounded-2xl shadow-sm text-white space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5 max-w-3xl">
                  <div className="text-[11px] font-semibold text-blue-100 uppercase tracking-wider">
                    Standar Internasional Organisasi &amp; SDM
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-white leading-tight">
                    Ensiklopedia Standar ISO &amp; Pedoman Audit Kepatuhan HR
                  </h2>
                  <p className="text-xs sm:text-[13px] text-white/90 leading-relaxed">
                    Referensi standar ISO lintas bidang: Manajemen Mutu (9001), K3 (45001), Keamanan Informasi (27001), Diversity &amp; Inclusion (30415), Anti Penyuapan (37001), Rekrutmen (30405), dan Kelangsungan Bisnis (22301).
                  </p>
                </div>

                <div className="shrink-0 bg-white rounded-xl px-4 py-2.5 shadow-2xs md:text-right self-start md:self-center">
                  <div className="text-xl sm:text-2xl font-bold text-blue-700 tabular-nums leading-tight">
                    {isoStandards ? isoStandards.length : 11} Standar
                  </div>
                  <div className="text-[11px] text-blue-600/80 font-medium">Tersedia checklist audit HR</div>
                </div>
              </div>

              <div className="pt-3.5 border-t border-white/20 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate(`${isoListPrefix}/baru`)}
                  className="px-3.5 py-2 bg-white hover:bg-blue-50 text-blue-700 font-bold text-xs rounded-xl transition-all shadow-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 text-blue-600" />
                  <span>Tambah ISO</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCalculator('pkwt_compensation')}
                  className="px-3.5 py-2 bg-white hover:bg-blue-50 text-blue-700 font-semibold text-xs rounded-xl transition-all shadow-2xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  title="Kalkulator Kompensasi PKWT"
                >
                  <Calculator className="w-3.5 h-3.5 text-blue-600" />
                  <span>Kompensasi</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCalculator('severance')}
                  className="px-3.5 py-2 bg-white hover:bg-blue-50 text-blue-700 font-semibold text-xs rounded-xl transition-all shadow-2xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  title="Kalkulator Pesangon PHK"
                >
                  <Calculator className="w-3.5 h-3.5 text-blue-600" />
                  <span>Pesangon</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-3.5 py-2 bg-white hover:bg-blue-50 text-blue-700 font-semibold text-xs rounded-xl transition-all shadow-2xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  title="Cetak Standar ISO"
                >
                  <Printer className="w-3.5 h-3.5 text-blue-600" />
                  <span>Cetak</span>
                </button>
              </div>
            </div>

            {isoStandards === null ? (
              <RouteLoadingIndicator showDelayMs={0} />
            ) : filteredIsoStandards.length === 0 ? (
              <RegulationEmptyState
                title="Tidak ada Standar ISO yang sesuai pencarian"
                description='Coba kata kunci lain seperti "9001", "K3", "security", "diversity", atau reset domain.'
                onReset={() => {
                  setSearchQuery('');
                  setSelectedIsoDomain('ALL');
                }}
              />
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {filteredIsoStandards.map((iso) => (
                  <RegulationListCard
                    key={iso.id}
                    meta={`${iso.code} · ${iso.domainLabel}`}
                    title={iso.name}
                    description={iso.summary}
                    onClick={() => navigate(`${isoListPrefix}/${iso.id}`)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <RegulationCalculatorModal
        type={activeCalculator}
        onClose={() => setActiveCalculator(null)}
      />

      <RegulationFilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        activeMainTab={activeMainTab}
        companyRegulations={companyRegulations}
        selectedCompanyChapterId={selectedCompanyChapterId}
        onSelectCompanyChapterId={setSelectedCompanyChapterId}
        selectedLawCategory={selectedLawCategory}
        onSelectLawCategory={setSelectedLawCategory}
        selectedIsoDomain={selectedIsoDomain}
        onSelectIsoDomain={setSelectedIsoDomain}
      />

      <RegulationPdfPreviewModal
        isOpen={isPpPdfPreviewOpen}
        onClose={() => setIsPpPdfPreviewOpen(false)}
        chapters={companyRegulations || undefined}
      />
    </div>
  );
};

export const PeraturanPerusahaanPage: React.FC = () => (
  <RegulasiHukumPage initialTab="peraturan_perusahaan" />
);

export const UndangUndangPage: React.FC = () => (
  <RegulasiHukumPage initialTab="undang_undang" />
);

export const StandarIsoPage: React.FC = () => (
  <RegulasiHukumPage initialTab="standar_iso" />
);

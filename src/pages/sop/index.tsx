import React, { useState, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  Printer,
  ChevronRight,
  ArrowRight,
  Workflow,
  BookOpen,
  Scale,
  Award,
  X,
} from 'lucide-react';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
  PageHeaderSearch,
  PageHeaderSubbar,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';
import { Modal } from '../../components/ui/modal';
import { STANDARD_SOP_DATA } from './sop-data';
import { SopCategory, SopDocument, SOP_CATEGORIES_META } from './types';
import { getCustomSops, saveCustomSop } from './sop-storage';
import { SopEditorModal } from './sop-editor-modal';

function resolveSopBasePath(pathname: string): string {
  if (pathname.startsWith('/legal/sop-workflow')) return '/legal/sop-workflow';
  if (pathname.startsWith('/legal/sop')) return '/legal/sop';
  if (pathname.startsWith('/regulasi/sop-workflow')) return '/regulasi/sop-workflow';
  if (pathname.startsWith('/sop-workflow')) return '/sop-workflow';
  if (pathname.startsWith('/workflow')) return '/workflow';
  return '/sop';
}

export const SopWorkflowPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const sopBasePath = resolveSopBasePath(location.pathname);
  const [customSops, setCustomSops] = useState<SopDocument[]>(() => getCustomSops());
  const [selectedCategory, setSelectedCategory] = useState<SopCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<SopDocument | null>(null);

  const allSops = useMemo(() => {
    return [...customSops, ...STANDARD_SOP_DATA];
  }, [customSops]);

  const totalWorkflowSteps = useMemo(() => {
    return allSops.reduce((acc, doc) => acc + doc.steps.length, 0);
  }, [allSops]);

  const departmentCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: allSops.length };
    for (const doc of allSops) {
      counts[doc.category] = (counts[doc.category] || 0) + 1;
    }
    return counts;
  }, [allSops]);

  const activeDepartmentCount = useMemo(() => {
    return SOP_CATEGORIES_META.filter((c) => c.id !== 'ALL' && (departmentCounts[c.id] || 0) > 0)
      .length;
  }, [departmentCounts]);

  const hasActiveFilter = selectedCategory !== 'ALL';

  const filteredSops = useMemo(() => {
    return allSops.filter((doc) => {
      if (selectedCategory !== 'ALL' && doc.category !== selectedCategory) {
        return false;
      }

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();

      return (
        doc.code.toLowerCase().includes(q) ||
        doc.title.toLowerCase().includes(q) ||
        doc.categoryLabel.toLowerCase().includes(q) ||
        doc.ownerRole.toLowerCase().includes(q) ||
        doc.objective.toLowerCase().includes(q) ||
        (doc.crossDepartments || []).some((d) => d.toLowerCase().includes(q)) ||
        doc.legalBasis.some((l) => l.toLowerCase().includes(q)) ||
        doc.steps.some(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            s.actor.toLowerCase().includes(q) ||
            s.actionDetail.toLowerCase().includes(q)
        )
      );
    });
  }, [allSops, selectedCategory, searchQuery]);

  const groupedByDepartment = useMemo(() => {
    if (selectedCategory !== 'ALL' || searchQuery.trim()) return null;

    const groups: {
      id: string;
      title: string;
      description: string;
      items: SopDocument[];
      filterCategory?: SopCategory;
    }[] = [];

    if (customSops.length > 0) {
      groups.push({
        id: 'CUSTOM',
        title: 'SOP & Workflow Kustom Internal',
        description: 'Prosedur khusus perusahaan yang Anda buat atau sesuaikan secara lokal.',
        items: customSops,
      });
    }

    for (const dept of SOP_CATEGORIES_META) {
      if (dept.id === 'ALL') continue;
      const items = STANDARD_SOP_DATA.filter((s) => s.category === dept.id);
      if (items.length > 0) {
        groups.push({
          id: dept.id,
          title: dept.label,
          description: dept.description,
          items,
          filterCategory: dept.id,
        });
      }
    }

    return groups;
  }, [selectedCategory, searchQuery, customSops]);

  const handleOpenCreateNew = () => {
    setEditingDoc(null);
    setIsEditorOpen(true);
  };

  const handleSaveCustomSop = (saved: SopDocument) => {
    const updated = saveCustomSop(saved);
    setCustomSops(updated);
    setIsEditorOpen(false);
    setEditingDoc(null);
    navigate(`${sopBasePath}/${saved.id}`);
  };

  const renderSopCard = (doc: SopDocument) => (
    <button
      key={doc.id}
      type="button"
      onClick={() => navigate(`${sopBasePath}/${doc.id}`)}
      className="w-full bg-white rounded-xl border border-slate-200/90 p-4 sm:p-4.5 text-left flex flex-col justify-between gap-3 shadow-2xs hover:border-blue-300 hover:bg-slate-50/40 transition-all cursor-pointer group"
    >
      <div className="flex items-start justify-between gap-3.5 w-full">
        <div className="space-y-1 min-w-0 flex-1">
          <div className="text-[11px] font-medium text-slate-500 truncate tabular-nums">
            <span className="font-mono font-semibold text-slate-700">{doc.code}</span> ·{' '}
            {doc.categoryLabel} · {doc.steps.length} Tahap · SLA {doc.slaTotal}
            {doc.isCustom && <span className="text-blue-600 font-semibold"> · Kustom</span>}
          </div>
          <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
            {doc.title}
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{doc.objective}</p>
          {doc.crossDepartments && doc.crossDepartments.length > 0 && (
            <div className="text-[11px] text-slate-400 truncate pt-0.5">
              Lintas unit: {doc.crossDepartments.join(', ')}
            </div>
          )}
        </div>

        <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-blue-600 group-hover:bg-blue-50 transition-colors shrink-0">
          <ChevronRight className="w-4 h-4" />
        </div>
      </div>

      {/* Compact Visual Workflow Actor Flow Strip */}
      <div className="pt-2.5 border-t border-slate-100 w-full flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[11px] text-slate-500">
        {doc.steps.map((step, sIdx) => (
          <React.Fragment key={step.id}>
            <span className="whitespace-nowrap shrink-0 font-medium text-slate-600 tabular-nums">
              <span className="font-mono text-slate-400">
                {String(step.stepNumber).padStart(2, '0')}
              </span>{' '}
              {step.actor}
            </span>
            {sIdx < doc.steps.length - 1 && (
              <ArrowRight className="w-3 h-3 text-slate-300 shrink-0" />
            )}
          </React.Fragment>
        ))}
      </div>
    </button>
  );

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
        title="Cari SOP & Workflow"
      >
        <Search className="w-4 h-4" />
        {(searchQuery || hasActiveFilter) && (
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-white" />
        )}
      </button>

      <button
        type="button"
        onClick={handleOpenCreateNew}
        className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white inline-flex items-center gap-1.5 shadow-xs shrink-0 transition-all cursor-pointer text-xs font-semibold whitespace-nowrap"
        title="Buat SOP & Workflow Baru"
      >
        <Plus className="w-4 h-4" />
        <span className="hidden sm:inline">Buat SOP</span>
      </button>

      <button
        type="button"
        onClick={() => window.print()}
        className="h-8 w-8 sm:h-9 sm:w-9 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-blue-600 rounded-lg shadow-2xs flex items-center justify-center transition-all cursor-pointer"
        title="Cetak Daftar SOP"
      >
        <Printer className="w-3.5 h-3.5" />
      </button>
    </div>
  );

  const activeCategoryMeta = SOP_CATEGORIES_META.find((c) => c.id === selectedCategory);

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <PageHeaderTitle title="SOP & Workflow" subtitle="Blueprint prosedur lintas departemen" />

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
          placeholder="Cari kode SOP, departemen (IT, Finance, Logistik, Sales), PIC, atau pasal hukum..."
          onFilterClick={() => setIsFilterModalOpen(true)}
          isFilterActive={hasActiveFilter}
        />
      )}

      {/* Top Page Subbar Navigation matching Regulasi */}
      <PageHeaderSubbar>
        <div className="flex items-center justify-between w-full px-3.5 md:px-5 overflow-x-auto no-scrollbar">
          {([
            { id: 'peraturan_perusahaan' as const, label: 'Peraturan Perusahaan', icon: BookOpen, slug: 'peraturan-perusahaan' },
            { id: 'sop_workflow' as const, label: 'SOP & Workflow', icon: Workflow, slug: 'sop-workflow' },
            { id: 'undang_undang' as const, label: 'Undang-Undang', icon: Scale, slug: 'undang-undang' },
            { id: 'standar_iso' as const, label: 'Standar ISO', icon: Award, slug: 'standar-iso' },
          ]).map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.id === 'sop_workflow';
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (tab.id !== 'sop_workflow') {
                    const isRegulasiPrefix = location.pathname.startsWith('/regulasi');
                    navigate(`${isRegulasiPrefix ? '/regulasi' : '/legal'}/${tab.slug}`);
                  }
                  scrollToTop();
                }}
                className={`flex-1 flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold transition-all relative cursor-pointer px-2 text-center shrink-0 whitespace-nowrap ${
                  isActive
                    ? 'text-blue-600 font-bold'
                    : 'text-slate-500 hover:text-slate-800 font-medium'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
                    isActive ? 'text-blue-600 stroke-[2.2]' : 'text-slate-400 stroke-[1.8]'
                  }`}
                />
                <span>{tab.label}</span>
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full shadow-2xs" />
                )}
              </button>
            );
          })}
        </div>
      </PageHeaderSubbar>

      {/* Light Crisp Summary Header Card */}
      <div className="p-4 sm:p-5 bg-white border border-slate-200/90 rounded-2xl shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-3xl">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Blueprint Tata Kelola Lintas Departemen
          </div>
          <h2 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
            Direktori SOP & Workflow Seluruh Departemen Perusahaan
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Referensi terpadu bagi HR Manager dan pimpinan unit: mencakup HR & Personalia, Finance & Pajak, GA & K3, Legal, IT & Keamanan Siber, Operasional/Produksi, Procurement & Logistik, Sales & Marketing, Customer Care, R&D, hingga Internal Audit & GCG.
          </p>
          <div className="pt-1 text-[11px] text-slate-400 font-medium tabular-nums">
            {STANDARD_SOP_DATA.length} SOP Standar · {activeDepartmentCount} Departemen ·{' '}
            {customSops.length} SOP Kustom · {totalWorkflowSteps} Tahap Workflow
          </div>
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
          <button
            type="button"
            onClick={handleOpenCreateNew}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl transition-colors shadow-2xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Buat SOP & Workflow</span>
          </button>
          <Link
            to="/legal/peraturan-perusahaan"
            className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl transition-colors border border-slate-200 text-center whitespace-nowrap"
          >
            Lihat Peraturan Perusahaan
          </Link>
        </div>
      </div>

      {/* Horizontal Department Filter Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {SOP_CATEGORIES_META.map((cat) => {
          const isActive = selectedCategory === cat.id;
          const count = departmentCounts[cat.id] || 0;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 border tabular-nums ${
                isActive
                  ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {cat.shortLabel} ({count})
            </button>
          );
        })}
      </div>

      {/* Filtered / Searched Flat Grid OR Grouped-by-Department Blueprint */}
      {filteredSops.length === 0 ? (
        <div className="p-10 text-center bg-white rounded-2xl border border-slate-200/90 space-y-2.5 shadow-2xs">
          <Workflow className="w-8 h-8 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">
            Tidak ditemukan SOP & Workflow yang cocok
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Coba kata kunci lain seperti "PKWT", "payroll", "ISO 27001", "stock opname", "QC", "CRM", atau reset filter departemen.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('ALL');
            }}
            className="px-4 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Reset Pencarian
          </button>
        </div>
      ) : groupedByDepartment ? (
        <div className="space-y-6">
          {groupedByDepartment.map((group) => {
            const groupStepCount = group.items.reduce((sum, item) => sum + item.steps.length, 0);
            return (
              <section key={group.id} className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-0.5 border-b border-slate-200/80 pb-2">
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider tabular-nums">
                      {group.items.length} SOP · {groupStepCount} Tahap Workflow
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">
                      {group.title}
                    </h3>
                    <p className="text-xs text-slate-500">{group.description}</p>
                  </div>
                  {group.filterCategory && (
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(group.filterCategory!)}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer whitespace-nowrap self-start sm:self-end"
                    >
                      Fokus Departemen →
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {group.items.map(renderSopCard)}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          {activeCategoryMeta && selectedCategory !== 'ALL' && (
            <div className="flex items-center justify-between px-0.5">
              <div>
                <h3 className="text-sm font-bold text-slate-900">{activeCategoryMeta.label}</h3>
                <p className="text-xs text-slate-500">{activeCategoryMeta.description}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCategory('ALL')}
                className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                Semua Departemen
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {filteredSops.map(renderSopCard)}
          </div>
        </div>
      )}

      {/* Create / Edit Custom SOP Modal */}
      <SopEditorModal
        isOpen={isEditorOpen}
        initialDoc={editingDoc}
        onClose={() => {
          setIsEditorOpen(false);
          setEditingDoc(null);
        }}
        onSave={handleSaveCustomSop}
      />

      {/* Department Filter Modal */}
      <Modal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        contentClassName="sm:max-w-md"
        hideBottomNav={false}
      >
        <div className="flex flex-col flex-1 min-h-0">
          <div className="flex justify-between items-center p-4 sm:p-5 border-b border-slate-100 shrink-0">
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base text-slate-900 leading-tight truncate">
                Filter Departemen SOP & Workflow
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5 truncate">
                Pilih departemen untuk memfokuskan prosedur kerja
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsFilterModalOpen(false)}
              className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0 ml-2"
              title="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 sm:p-6 overflow-y-auto space-y-2 text-xs font-semibold">
            {SOP_CATEGORIES_META.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                  selectedCategory === cat.id
                    ? 'bg-blue-50 border-blue-600 text-blue-700 font-bold shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="truncate">{cat.label}</span>
                <span className="text-[11px] opacity-75 tabular-nums shrink-0">
                  {departmentCounts[cat.id] || 0} SOP
                </span>
              </button>
            ))}
          </div>

          <div className="p-4 sm:p-5 border-t border-slate-100 shrink-0 bg-white space-y-2">
            <button
              type="button"
              onClick={() => setIsFilterModalOpen(false)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-2xs cursor-pointer"
            >
              Terapkan Filter
            </button>
            <div className="text-center">
              <button
                type="button"
                onClick={() => setSelectedCategory('ALL')}
                className="text-xs font-semibold text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
              >
                Reset Filter
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';
import { STANDARD_SOP_DATA } from './sop-data';
import { SopDocument, RACI_LABELS } from './types';
import {
  getCustomSops,
  saveCustomSop,
  deleteCustomSop,
  formatSopAsPlainText,
  getSopChecklistProgress,
  saveSopChecklistProgress,
} from './sop-storage';
import { SopEditorModal } from './sop-editor-modal';

type DetailTab = 'workflow' | 'raci_legal' | 'checklist';

function truncateText(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1).trimEnd()}…`;
}

function resolveSopListPath(pathname: string): string {
  if (pathname.startsWith('/legal/sop-workflow')) return '/legal/sop-workflow';
  if (pathname.startsWith('/legal/sop')) return '/legal/sop';
  if (pathname.startsWith('/regulasi/sop-workflow')) return '/regulasi/sop-workflow';
  if (pathname.startsWith('/sop-workflow')) return '/sop-workflow';
  if (pathname.startsWith('/workflow')) return '/workflow';
  return '/sop';
}

export const SopDetailPage: React.FC = () => {
  const { sopId } = useParams<{ sopId: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const listPath = resolveSopListPath(location.pathname);

  const [customSops, setCustomSops] = useState<SopDocument[]>(() => getCustomSops());
  const [activeTab, setActiveTab] = useState<DetailTab>('workflow');
  const [isCopied, setIsCopied] = useState(false);
  const [checklistState, setChecklistState] = useState<Record<string, boolean>>({});
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<SopDocument | null>(null);

  const allSops = useMemo(() => [...customSops, ...STANDARD_SOP_DATA], [customSops]);

  const sopIndex = useMemo(() => allSops.findIndex((s) => s.id === sopId), [allSops, sopId]);
  const sop = sopIndex >= 0 ? allSops[sopIndex] : null;
  const prevSop = sopIndex > 0 ? allSops[sopIndex - 1] : null;
  const nextSop =
    sopIndex >= 0 && sopIndex < allSops.length - 1 ? allSops[sopIndex + 1] : null;

  useEffect(() => {
    scrollToTop();
    setActiveTab('workflow');
    setConfirmDelete(false);
    if (sop) {
      setChecklistState(getSopChecklistProgress(sop.id));
    }
  }, [sopId, sop?.id]);

  const handleBack = () => {
    navigate(listPath);
  };

  const handleToggleStepCheck = (stepId: string) => {
    if (!sop) return;
    const next = {
      ...checklistState,
      [stepId]: !checklistState[stepId],
    };
    setChecklistState(next);
    saveSopChecklistProgress(sop.id, next);
  };

  const handleResetChecklist = () => {
    if (!sop) return;
    setChecklistState({});
    saveSopChecklistProgress(sop.id, {});
  };

  const handleCopy = async () => {
    if (!sop) return;
    try {
      await navigator.clipboard.writeText(formatSopAsPlainText(sop));
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2200);
    } catch (err) {
      console.error('Gagal menyalin SOP:', err);
    }
  };

  const handleDownloadTxt = () => {
    if (!sop) return;
    const content = formatSopAsPlainText(sop);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${sop.code.toLowerCase().replace(/[^a-z0-9-_]/g, '-')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDuplicateToCustom = (source: SopDocument) => {
    const customCopy: SopDocument = {
      ...JSON.parse(JSON.stringify(source)),
      id: `sop-custom-${Date.now()}`,
      code: `${source.code}-INT`,
      version: 'Rev. 1.0',
      title: `${source.title} (Internal)`,
      isCustom: true,
    };
    setEditingDoc(customCopy);
    setIsEditorOpen(true);
  };

  const handleEditCustom = (doc: SopDocument) => {
    setEditingDoc(doc);
    setIsEditorOpen(true);
  };

  const handleSaveCustomSop = (saved: SopDocument) => {
    const updated = saveCustomSop(saved);
    setCustomSops(updated);
    setIsEditorOpen(false);
    setEditingDoc(null);
    if (saved.id !== sopId) {
      navigate(`${listPath}/${saved.id}`, { replace: true });
    }
  };

  const handleDeleteCustomSop = (id: string) => {
    const updated = deleteCustomSop(id);
    setCustomSops(updated);
    navigate(listPath, { replace: true });
  };

  if (!sop) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle title="SOP & Workflow" subtitle="Dokumen tidak ditemukan" onBack={handleBack} hideHamburger={true} />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">Dokumen SOP tidak ditemukan</h2>
          <p className="text-xs text-slate-500">
            Dokumen SOP yang Anda buka tidak tersedia atau telah dihapus dari penyimpanan lokal.
          </p>
          <button
            type="button"
            onClick={handleBack}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Kembali ke Direktori SOP
          </button>
        </div>
      </div>
    );
  }

  const completedStepsCount = sop.steps.filter((s) => checklistState[s.id]).length;
  const totalStepsCount = sop.steps.length;
  const progressPercent =
    totalStepsCount > 0 ? Math.round((completedStepsCount / totalStepsCount) * 100) : 0;

  const headerActions = (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={handleCopy}
        className="h-8 sm:h-9 px-2.5 sm:px-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
      >
        {isCopied ? 'Tersalin' : 'Salin'}
      </button>
      <button
        type="button"
        onClick={handleDownloadTxt}
        className="hidden sm:inline-flex items-center h-9 px-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
      >
        Unduh TXT
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="h-8 sm:h-9 px-2.5 sm:px-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
      >
        Cetak
      </button>
      {sop.isCustom ? (
        <>
          <button
            type="button"
            onClick={() => handleEditCustom(sop)}
            className="h-8 sm:h-9 px-2.5 sm:px-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => setConfirmDelete((prev) => !prev)}
            className="h-8 sm:h-9 px-2.5 sm:px-3 bg-white hover:bg-rose-50 border border-slate-200 rounded-lg text-xs font-semibold text-rose-600 transition-colors cursor-pointer whitespace-nowrap"
          >
            Hapus
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => handleDuplicateToCustom(sop)}
          className="hidden sm:inline-flex items-center h-9 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          Sesuaikan
        </button>
      )}
    </div>
  );

  return (
    <div className="w-full flex-1 flex flex-col space-y-6 pb-8">
      <PageHeaderTitle
        title={truncateText(sop.code, 20)}
        subtitle={truncateText(sop.categoryLabel, 30)}
        onBack={handleBack}
        hideHamburger={true}
      />
      <HideBottomNav />

      <DesktopHeaderActions>{headerActions}</DesktopHeaderActions>
      <MobileHeaderActions>{headerActions}</MobileHeaderActions>

      {/* Konfirmasi Hapus SOP Kustom */}
      {confirmDelete && sop.isCustom && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <span className="text-rose-900 font-medium">
            Hapus SOP kustom {sop.code} secara permanen dari penyimpanan lokal?
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => handleDeleteCustomSop(sop.id)}
              className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold hover:bg-rose-700 cursor-pointer whitespace-nowrap"
            >
              Ya, Hapus
            </button>
          </div>
        </div>
      )}

      {/* Ringkasan SOP */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3">
        <div className="text-xs font-medium text-slate-500 tabular-nums">
          {sop.code} · {sop.version} · {sop.categoryLabel} · SLA {sop.slaTotal}
          {sop.isCustom ? ' · SOP Kustom Internal' : ''}
        </div>
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">{sop.title}</h2>
        <div className="text-xs text-slate-500 leading-relaxed">
          PIC Utama: <span className="font-semibold text-slate-700">{sop.ownerRole}</span>
          {sop.frequency ? ` · Frekuensi: ${sop.frequency}` : ''} · Berlaku {sop.effectiveDate}
        </div>
        <p className="text-sm text-slate-600 leading-relaxed pt-1">{sop.objective}</p>

        {sop.crossDepartments && sop.crossDepartments.length > 0 && (
          <div className="pt-2 border-t border-slate-100 text-xs text-slate-500">
            Koordinasi lintas departemen: {sop.crossDepartments.join(' · ')}
          </div>
        )}

        <div className="pt-2 flex flex-wrap gap-2 sm:hidden">
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Unduh TXT
          </button>
          {!sop.isCustom && (
            <button
              type="button"
              onClick={() => handleDuplicateToCustom(sop)}
              className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold cursor-pointer"
            >
              Sesuaikan sebagai SOP Kustom
            </button>
          )}
        </div>
      </section>

      {/* Navigasi Tab Konten (Tanpa Icon & Tanpa Badge) */}
      <div className="flex items-center border-b border-slate-200 overflow-x-auto no-scrollbar">
        {(
          [
            { id: 'workflow' as const, label: 'Alur Workflow' },
            { id: 'raci_legal' as const, label: 'RACI & Dasar Hukum' },
            {
              id: 'checklist' as const,
              label: `Checklist (${completedStepsCount}/${totalStepsCount})`,
            },
          ] as const
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-3 px-4 text-xs sm:text-sm font-semibold relative transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                isActive ? 'text-slate-900' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>{tab.label}</span>
              {isActive && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-slate-900" />
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ALUR WORKFLOW */}
      {activeTab === 'workflow' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-sm font-bold text-slate-900">Urutan Alur Kerja & PIC</h3>
            <span className="text-xs text-slate-500 tabular-nums">
              {sop.steps.length} Tahap · Total SLA {sop.slaTotal}
            </span>
          </div>

          <div className="space-y-4">
            {sop.steps.map((step) => (
              <article
                key={step.id}
                className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="space-y-1 min-w-0">
                    <div className="text-xs font-mono font-semibold text-slate-500 tabular-nums">
                      Tahap {String(step.stepNumber).padStart(2, '0')} · {step.actor} · SLA {step.sla}
                    </div>
                    <h4 className="text-base font-bold text-slate-900 leading-snug">
                      {step.title}
                    </h4>
                  </div>

                  {step.linkedRoute && (
                    <button
                      type="button"
                      onClick={() => navigate(step.linkedRoute!.href)}
                      className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:text-blue-600 transition-colors cursor-pointer shrink-0 self-start whitespace-nowrap"
                    >
                      Buka {step.linkedRoute.label}
                    </button>
                  )}
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">{step.actionDetail}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1">
                    <div className="text-xs font-semibold text-slate-700">
                      Dokumen / Input Dibutuhkan
                    </div>
                    <div className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {step.inputDocs.length > 0 ? step.inputDocs.join(' · ') : '-'}
                    </div>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1">
                    <div className="text-xs font-semibold text-slate-700">Output / Deliverable</div>
                    <div className="text-xs sm:text-sm text-slate-800 font-medium leading-relaxed">
                      {step.outputArtifact || '-'}
                    </div>
                  </div>
                </div>

                {step.decisionRule && (
                  <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <span className="font-semibold text-slate-900">
                      Aturan Keputusan & Eskalasi:{' '}
                    </span>
                    {step.decisionRule}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* TAB 2: RACI, DASAR HUKUM & KPI */}
      {activeTab === 'raci_legal' && (
        <section className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
              <h3 className="text-sm font-bold text-slate-900">Tujuan SOP</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{sop.objective}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
              <h3 className="text-sm font-bold text-slate-900">Ruang Lingkup</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{sop.scope}</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Matriks Tanggung Jawab (RACI)</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {sop.rolesRaci.map((item, idx) => (
                <div
                  key={idx}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-slate-900">{item.role}</div>
                    <div className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                      {item.note}
                    </div>
                  </div>
                  <div className="text-xs font-mono font-semibold text-slate-700 shrink-0 whitespace-nowrap">
                    {item.responsibility} · {RACI_LABELS[item.responsibility]}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Dasar Hukum & Referensi Standar</h3>
            <ol className="space-y-2 text-sm text-slate-600">
              {sop.legalBasis.map((law, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-slate-400 shrink-0 tabular-nums pt-0.5">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span className="leading-relaxed">{law}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900">Indikator Keberhasilan (KPI)</h3>
              <ol className="space-y-2 text-sm text-slate-600">
                {sop.kpiMetrics.map((metric, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs text-slate-400 shrink-0 tabular-nums pt-0.5">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span className="leading-relaxed">{metric}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
              <h3 className="text-sm font-bold text-slate-900">
                Ketentuan Pengecualian & Eskalasi
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{sop.exceptions}</p>
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: CHECKLIST EKSEKUSI */}
      {activeTab === 'checklist' && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Pelacak Eksekusi Tahapan Workflow
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {completedStepsCount} dari {totalStepsCount} tahap selesai ({progressPercent}%)
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetChecklist}
              disabled={completedStepsCount === 0}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed self-start sm:self-auto whitespace-nowrap"
            >
              Reset Checklist
            </button>
          </div>

          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-slate-900 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="divide-y divide-slate-100 border-t border-slate-100">
            {sop.steps.map((step) => {
              const checked = Boolean(checklistState[step.id]);
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => handleToggleStepCheck(step.id)}
                  className="w-full py-3.5 text-left flex items-start gap-3 cursor-pointer hover:bg-slate-50/70 transition-colors"
                >
                  <span
                    aria-hidden="true"
                    className={`mt-1 w-4 h-4 rounded border shrink-0 flex items-center justify-center transition-colors ${
                      checked ? 'bg-slate-900 border-slate-900' : 'bg-white border-slate-300'
                    }`}
                  >
                    {checked && <span className="w-1.5 h-1.5 bg-white rounded-xs block" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-slate-500 tabular-nums">
                      Tahap {String(step.stepNumber).padStart(2, '0')} · {step.actor} · SLA {step.sla}
                    </div>
                    <div
                      className={`text-sm font-bold mt-0.5 ${
                        checked ? 'text-slate-400 line-through' : 'text-slate-900'
                      }`}
                    >
                      {step.title}
                    </div>
                    <div className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Output: {step.outputArtifact}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Navigasi Antar SOP */}
      <nav
        aria-label="Navigasi Dokumen SOP"
        className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
      >
        {prevSop ? (
          <button
            type="button"
            onClick={() => navigate(`${listPath}/${prevSop.id}`)}
            className="text-left p-3.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors cursor-pointer sm:max-w-md"
          >
            <div className="text-[11px] font-medium text-slate-400">SOP Sebelumnya</div>
            <div className="text-xs font-bold text-slate-800 truncate mt-0.5">
              {prevSop.code} · {prevSop.title}
            </div>
          </button>
        ) : (
          <div />
        )}

        {nextSop && (
          <button
            type="button"
            onClick={() => navigate(`${listPath}/${nextSop.id}`)}
            className="text-left sm:text-right p-3.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors cursor-pointer sm:max-w-md sm:ml-auto"
          >
            <div className="text-[11px] font-medium text-slate-400">SOP Berikutnya</div>
            <div className="text-xs font-bold text-slate-800 truncate mt-0.5">
              {nextSop.code} · {nextSop.title}
            </div>
          </button>
        )}
      </nav>

      <SopEditorModal
        isOpen={isEditorOpen}
        initialDoc={editingDoc}
        onClose={() => {
          setIsEditorOpen(false);
          setEditingDoc(null);
        }}
        onSave={handleSaveCustomSop}
      />
    </div>
  );
};

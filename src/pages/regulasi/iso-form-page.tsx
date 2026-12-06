import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Plus, Trash2, RotateCcw, Award, ClipboardCheck } from 'lucide-react';
import {
  PageHeaderTitle,
  PageHeaderSubbar,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { FormSectionCard, FormHeaderActions, FormSaveBar } from '../../components/ui';
import { scrollToTop } from '../../components/layout/scroll-to-top';
import { ISO_STANDARDS_DATA } from '../../data/catalogs/regulasi/iso-standards-data';
import { IsoDomainCategory, IsoStandardClause, IsoStandardItem } from './types';
import { RegulasiStorage } from './regulasi-storage';

type IsoFormTab = 'info' | 'clauses';

const DOMAIN_OPTIONS: { id: Exclude<IsoDomainCategory, 'ALL'>; label: string }[] = [
  { id: 'MUTU_OPERASIONAL', label: 'Mutu & Operasional' },
  { id: 'K3_LINGKUNGAN', label: 'K3 & Lingkungan' },
  { id: 'KEAMANAN_DATA_ETIKA', label: 'Keamanan Data & Etika' },
  { id: 'HRM_TALENT_DIVERSITY', label: 'HRM, Talent & Diversity' },
  { id: 'KELANGSUNGAN_BISNIS', label: 'Kelangsungan Bisnis' },
];

const createEmptyClause = (): IsoStandardClause => ({
  number: '',
  name: '',
  requirement: '',
  hrAction: '',
});

export const IsoFormPage: React.FC = () => {
  const { isoId } = useParams<{ isoId?: string }>();
  const isEditMode = Boolean(isoId);

  const navigate = useNavigate();
  const location = useLocation();
  const isRegulasiPrefix = location.pathname.startsWith('/regulasi');
  const isShortIsoPrefix = location.pathname.startsWith('/legal/iso');
  const listPath = isRegulasiPrefix
    ? '/regulasi/standar-iso'
    : isShortIsoPrefix
      ? '/legal/iso'
      : '/legal/standar-iso';

  const existing = useMemo(() => {
    if (!isoId) return undefined;
    return RegulasiStorage.getIsoById(ISO_STANDARDS_DATA, isoId);
  }, [isoId]);

  const isCatalogItem = useMemo(
    () => Boolean(isoId && ISO_STANDARDS_DATA.some((i) => i.id === isoId)),
    [isoId]
  );
  const isModified = Boolean(isoId && RegulasiStorage.isIsoModifiedOrCustom(isoId));

  const [activeTab, setActiveTab] = useState<IsoFormTab>('info');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [indonesianTitle, setIndonesianTitle] = useState('');
  const [domain, setDomain] = useState<Exclude<IsoDomainCategory, 'ALL'>>('MUTU_OPERASIONAL');
  const [summary, setSummary] = useState('');
  const [hrRelevance, setHrRelevance] = useState('');
  const [benefitsText, setBenefitsText] = useState('');
  const [clauses, setClauses] = useState<IsoStandardClause[]>([createEmptyClause()]);
  const [auditChecklistText, setAuditChecklistText] = useState('');
  const [practicalTips, setPracticalTips] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    scrollToTop();
    setErrorMsg(null);
    if (existing) {
      setCode(existing.code);
      setName(existing.name);
      setIndonesianTitle(existing.indonesianTitle);
      setDomain(existing.domain === 'ALL' ? 'MUTU_OPERASIONAL' : existing.domain);
      setSummary(existing.summary);
      setHrRelevance(existing.hrRelevance);
      setBenefitsText(existing.benefits.join('\n'));
      setClauses(
        existing.keyClauses.length > 0
          ? existing.keyClauses.map((c) => ({ ...c }))
          : [createEmptyClause()]
      );
      setAuditChecklistText(existing.auditChecklist.join('\n'));
      setPracticalTips(existing.practicalTips);
    } else if (!isEditMode) {
      setCode('ISO ');
      setName('');
      setIndonesianTitle('');
      setDomain('MUTU_OPERASIONAL');
      setSummary('');
      setHrRelevance('');
      setBenefitsText('');
      setClauses([createEmptyClause()]);
      setAuditChecklistText('');
      setPracticalTips('');
    }
  }, [existing, isEditMode]);

  const handleBack = () => {
    if (isEditMode && isoId) {
      navigate(`${listPath}/${isoId}`);
    } else {
      navigate(listPath);
    }
  };

  const handleClauseChange = (idx: number, field: keyof IsoStandardClause, value: string) => {
    setClauses((prev) => prev.map((c, i) => (i === idx ? { ...c, [field]: value } : c)));
  };

  const handleResetDefault = () => {
    if (!isoId || !isCatalogItem) return;
    if (window.confirm('Kembalikan standar ISO ini ke data standar bawaan katalog?')) {
      RegulasiStorage.removeIsoOverrideOrCustom(isoId);
      navigate(`${listPath}/${isoId}`, { replace: true });
    }
  };

  const handleDeleteCustom = () => {
    if (!isoId || isCatalogItem) return;
    RegulasiStorage.removeIsoOverrideOrCustom(isoId);
    navigate(listPath, { replace: true });
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!code.trim() || !name.trim()) {
      setActiveTab('info');
      setErrorMsg('Kode ISO dan Nama Standar wajib diisi.');
      return;
    }

    const validClauses = clauses
      .filter((c) => c.number.trim() && c.name.trim())
      .map((c) => ({
        number: c.number.trim(),
        name: c.name.trim(),
        requirement: c.requirement.trim() || '-',
        hrAction: c.hrAction.trim() || '-',
      }));

    if (validClauses.length === 0) {
      setActiveTab('clauses');
      setErrorMsg('Minimal harus terdapat 1 klausul kunci dengan nomor dan nama klausul.');
      return;
    }

    const domainMeta = DOMAIN_OPTIONS.find((d) => d.id === domain);
    const savedId = isoId || `iso-custom-${Date.now()}`;
    const payload: IsoStandardItem = {
      id: savedId,
      code: code.trim(),
      name: name.trim(),
      indonesianTitle: indonesianTitle.trim() || name.trim(),
      domain,
      domainLabel: domainMeta?.label || 'Standar ISO',
      badgeColor: existing?.badgeColor || 'blue',
      summary: summary.trim() || name.trim(),
      hrRelevance: hrRelevance.trim() || '-',
      benefits: benefitsText
        .split('\n')
        .map((b) => b.trim())
        .filter(Boolean),
      keyClauses: validClauses,
      auditChecklist: auditChecklistText
        .split('\n')
        .map((a) => a.trim())
        .filter(Boolean),
      practicalTips: practicalTips.trim() || '-',
    };

    RegulasiStorage.saveIsoStandard(payload);
    navigate(`${listPath}/${savedId}`, { replace: true });
  };

  if (isEditMode && !existing) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle
          title="Edit Standar ISO"
          subtitle="Standar tidak ditemukan"
          onBack={() => navigate(listPath)}
          hideHamburger={true}
        />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">Standar ISO tidak ditemukan</h2>
          <button
            type="button"
            onClick={() => navigate(listPath)}
            className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-xl cursor-pointer"
          >
            Kembali ke Daftar ISO
          </button>
        </div>
      </div>
    );
  }

  const resetButton =
    isEditMode && isCatalogItem && isModified ? (
      <button
        type="button"
        onClick={handleResetDefault}
        className="h-8 sm:h-9 px-2.5 sm:px-3 bg-white hover:bg-amber-50 border border-slate-200 text-amber-700 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        title="Kembalikan ke standar bawaan"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Reset Default</span>
      </button>
    ) : null;

  return (
    <form onSubmit={handleSubmit} className="w-full flex-1 flex flex-col space-y-5">
      <PageHeaderTitle
        title={isEditMode ? 'Edit Standar ISO' : 'Tambah ISO'}
        subtitle="Audit & kepatuhan mutu ISO"
        onBack={handleBack}
        hideHamburger={true}
      />
      <HideBottomNav />
      <FormHeaderActions
        onDelete={isEditMode && !isCatalogItem ? () => setConfirmingDelete(true) : undefined}
        confirmingDelete={confirmingDelete}
        onConfirmDelete={handleDeleteCustom}
        onCancelDelete={() => setConfirmingDelete(false)}
        deleteTitle="Hapus standar ISO kustom"
      >
        {resetButton}
      </FormHeaderActions>

      <PageHeaderSubbar>
        <div className="flex items-center w-full px-3.5 md:px-5 overflow-x-auto no-scrollbar">
          {[
            { id: 'info' as const, label: 'Informasi Umum', icon: Award },
            {
              id: 'clauses' as const,
              label: `Klausul & Audit (${clauses.length})`,
              icon: ClipboardCheck,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold relative transition-all cursor-pointer px-3 whitespace-nowrap shrink-0 ${
                  isActive ? 'text-blue-600 font-bold' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>{tab.label}</span>
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full" />
                )}
              </button>
            );
          })}
        </div>
      </PageHeaderSubbar>

      {errorMsg && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
          {errorMsg}
        </div>
      )}

      {activeTab === 'info' && (
        <FormSectionCard title="Identitas Standar ISO">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Kode Standar <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Domain ISO
              </label>
              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value as Exclude<IsoDomainCategory, 'ALL'>)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500"
              >
                {DOMAIN_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Nama Resmi Standar <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Judul Bahasa Indonesia
              </label>
              <input
                type="text"
                value={indonesianTitle}
                onChange={(e) => setIndonesianTitle(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Ringkasan Standar
              </label>
              <textarea
                rows={3}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500 resize-y"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Relevansi & Peran HR / Personalia
              </label>
              <textarea
                rows={3}
                value={hrRelevance}
                onChange={(e) => setHrRelevance(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500 resize-y"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Manfaat Implementasi (1 baris per poin)
              </label>
              <textarea
                rows={3}
                value={benefitsText}
                onChange={(e) => setBenefitsText(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500 resize-y"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Tips Praktis Penerapan
              </label>
              <textarea
                rows={2}
                value={practicalTips}
                onChange={(e) => setPracticalTips(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500 resize-y"
              />
            </div>
          </div>
        </FormSectionCard>
      )}

      {activeTab === 'clauses' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-blue-900">
              Klausul Kunci Manajemen SDM ({clauses.length})
            </h3>
            <button
              type="button"
              onClick={() => setClauses((prev) => [...prev, createEmptyClause()])}
              className="px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Klausul</span>
            </button>
          </div>

          {clauses.map((clause, idx) => (
            <FormSectionCard
              key={idx}
              title={clause.number.trim() || `Klausul #${idx + 1}`}
              rightAction={
                clauses.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => setClauses((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                ) : undefined
              }
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Nomor Klausul <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={clause.number}
                    onChange={(e) => handleClauseChange(idx, 'number', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Nama Klausul <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={clause.name}
                    onChange={(e) => handleClauseChange(idx, 'name', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Persyaratan Standar
                  </label>
                  <textarea
                    rows={2}
                    value={clause.requirement}
                    onChange={(e) => handleClauseChange(idx, 'requirement', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500 resize-y"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Tindakan Konkret HR
                  </label>
                  <textarea
                    rows={2}
                    value={clause.hrAction}
                    onChange={(e) => handleClauseChange(idx, 'hrAction', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500 resize-y"
                  />
                </div>
              </div>
            </FormSectionCard>
          ))}

          <FormSectionCard title="Checklist Kesiapan Audit HR">
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Daftar Checklist (1 baris per item)
            </label>
            <textarea
              rows={5}
              value={auditChecklistText}
              onChange={(e) => setAuditChecklistText(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 leading-relaxed focus:outline-none focus:border-blue-500 resize-y"
            />
          </FormSectionCard>
        </div>
      )}

      <FormSaveBar label="Simpan Standar ISO" onClick={() => handleSubmit()} />
    </form>
  );
};

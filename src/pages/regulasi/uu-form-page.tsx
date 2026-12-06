import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Plus, Trash2, RotateCcw, Scale, FileText } from 'lucide-react';
import {
  PageHeaderTitle,
  PageHeaderSubbar,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { FormSectionCard, FormHeaderActions, FormSaveBar } from '../../components/ui';
import { scrollToTop } from '../../components/layout/scroll-to-top';
import { REGULATION_DATA } from '../../data/catalogs/regulasi/regulation-data';
import { LegalArticle, RegulationCategory, RegulationItem } from './types';
import { RegulasiStorage } from './regulasi-storage';

type UuFormTab = 'info' | 'articles';

const CATEGORY_OPTIONS: { id: Exclude<RegulationCategory, 'ALL'>; label: string }[] = [
  { id: 'KONTRAK_PKWT_PKWTT', label: 'Kontrak PKWT & PKWTT' },
  { id: 'ALIH_DAYA_PEMAGANGAN', label: 'Alih Daya & Pemagangan' },
  { id: 'KOMPENSASI_PESANGON', label: 'Kompensasi & Pesangon' },
  { id: 'SURAT_PERINGATAN_DISIPLIN', label: 'Disiplin & Surat Peringatan' },
  { id: 'JAM_KERJA_LEMBUR', label: 'Jam Kerja & Lembur' },
  { id: 'PENGUPAHAN_THR', label: 'Pengupahan & THR' },
  { id: 'BPJS_JAMINAN_SOSIAL', label: 'BPJS & Jaminan Sosial' },
  { id: 'CUTI_ISTIRAHAT_IZIN', label: 'Cuti, Istirahat & Izin' },
  { id: 'SERIKAT_PPHI_K3', label: 'Serikat, PPHI & K3' },
];

const createEmptyArticle = (): LegalArticle => ({
  number: '',
  title: '',
  summary: '',
  fullText: '',
  importantNote: '',
  practicalHRTip: '',
});

export const UuFormPage: React.FC = () => {
  const { regulationId, uuId } = useParams<{ regulationId?: string; uuId?: string }>();
  const targetId = regulationId || uuId;
  const isEditMode = Boolean(targetId);

  const navigate = useNavigate();
  const location = useLocation();
  const isRegulasiPrefix = location.pathname.startsWith('/regulasi');
  const listPath = isRegulasiPrefix ? '/regulasi/undang-undang' : '/legal/undang-undang';

  const existing = useMemo(() => {
    if (!targetId) return undefined;
    return RegulasiStorage.getLawById(REGULATION_DATA, targetId);
  }, [targetId]);

  const isCatalogItem = useMemo(
    () => Boolean(targetId && REGULATION_DATA.some((r) => r.id === targetId)),
    [targetId]
  );
  const isModified = Boolean(targetId && RegulasiStorage.isLawModifiedOrCustom(targetId));

  const [activeTab, setActiveTab] = useState<UuFormTab>('info');
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [lawBasis, setLawBasis] = useState('');
  const [category, setCategory] = useState<Exclude<RegulationCategory, 'ALL'>>('KONTRAK_PKWT_PKWTT');
  const [lastUpdated, setLastUpdated] = useState('2026');
  const [tagsText, setTagsText] = useState('');
  const [summary, setSummary] = useState('');
  const [keyPointsText, setKeyPointsText] = useState('');
  const [penaltiesOrRisks, setPenaltiesOrRisks] = useState('');
  const [articles, setArticles] = useState<LegalArticle[]>([createEmptyArticle()]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    scrollToTop();
    setErrorMsg(null);
    if (existing) {
      setCode(existing.code);
      setTitle(existing.title);
      setLawBasis(existing.lawBasis);
      setCategory(
        existing.category === 'ALL' ? 'KONTRAK_PKWT_PKWTT' : existing.category
      );
      setLastUpdated(existing.lastUpdated);
      setTagsText(existing.tags.join(', '));
      setSummary(existing.summary);
      setKeyPointsText(existing.keyPoints.join('\n'));
      setPenaltiesOrRisks(existing.penaltiesOrRisks || '');
      setArticles(
        existing.articles.length > 0
          ? existing.articles.map((a) => ({
              number: a.number,
              title: a.title,
              summary: a.summary,
              fullText: a.fullText,
              importantNote: a.importantNote || '',
              practicalHRTip: a.practicalHRTip || '',
            }))
          : [createEmptyArticle()]
      );
    } else if (!isEditMode) {
      setCode(`REG-${new Date().getFullYear()}`);
      setTitle('');
      setLawBasis('');
      setCategory('KONTRAK_PKWT_PKWTT');
      setLastUpdated(
        new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
      );
      setTagsText('');
      setSummary('');
      setKeyPointsText('');
      setPenaltiesOrRisks('');
      setArticles([createEmptyArticle()]);
    }
  }, [existing, isEditMode]);

  const handleBack = () => {
    if (isEditMode && targetId) {
      navigate(`${listPath}/${targetId}`);
    } else {
      navigate(listPath);
    }
  };

  const handleArticleChange = (idx: number, field: keyof LegalArticle, value: string) => {
    setArticles((prev) => prev.map((a, i) => (i === idx ? { ...a, [field]: value } : a)));
  };

  const handleResetDefault = () => {
    if (!targetId || !isCatalogItem) return;
    if (window.confirm('Kembalikan dokumen regulasi ini ke data standar bawaan katalog?')) {
      RegulasiStorage.removeLawOverrideOrCustom(targetId);
      navigate(`${listPath}/${targetId}`, { replace: true });
    }
  };

  const handleDeleteCustom = () => {
    if (!targetId || isCatalogItem) return;
    RegulasiStorage.removeLawOverrideOrCustom(targetId);
    navigate(listPath, { replace: true });
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!code.trim() || !title.trim() || !lawBasis.trim()) {
      setActiveTab('info');
      setErrorMsg('Kode Regulasi, Judul Topik, dan Dasar Hukum wajib diisi.');
      return;
    }

    const validArticles: LegalArticle[] = articles
      .filter((a) => a.number.trim() && a.fullText.trim())
      .map((a) => ({
        number: a.number.trim(),
        title: a.title.trim() || a.number.trim(),
        summary: a.summary.trim(),
        fullText: a.fullText.trim(),
        ...(a.importantNote?.trim() ? { importantNote: a.importantNote.trim() } : {}),
        ...(a.practicalHRTip?.trim() ? { practicalHRTip: a.practicalHRTip.trim() } : {}),
      }));

    if (validArticles.length === 0) {
      setActiveTab('articles');
      setErrorMsg('Minimal harus terdapat 1 pasal rujukan dengan nomor dan bunyi pasal.');
      return;
    }

    const catMeta = CATEGORY_OPTIONS.find((c) => c.id === category);
    const savedId = targetId || `uu-custom-${Date.now()}`;
    const payload: RegulationItem = {
      id: savedId,
      code: code.trim(),
      title: title.trim(),
      lawBasis: lawBasis.trim(),
      category,
      categoryLabel: catMeta?.label || 'Regulasi Ketenagakerjaan',
      tags: tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      lastUpdated: lastUpdated.trim() || String(new Date().getFullYear()),
      summary: summary.trim() || title.trim(),
      keyPoints: keyPointsText
        .split('\n')
        .map((p) => p.trim())
        .filter(Boolean),
      articles: validArticles,
      ...(penaltiesOrRisks.trim() ? { penaltiesOrRisks: penaltiesOrRisks.trim() } : {}),
      ...(existing?.calculatorType ? { calculatorType: existing.calculatorType } : {}),
    };

    RegulasiStorage.saveLaw(payload);
    navigate(`${listPath}/${savedId}`, { replace: true });
  };

  if (isEditMode && !existing) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle
          title="Edit Regulasi UU"
          subtitle="Topik tidak ditemukan"
          onBack={() => navigate(listPath)}
          hideHamburger={true}
        />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">Dokumen Undang-Undang tidak ditemukan</h2>
          <button
            type="button"
            onClick={() => navigate(listPath)}
            className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-xl cursor-pointer"
          >
            Kembali ke Daftar UU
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
        title={isEditMode ? 'Edit Regulasi UU' : 'Tambah Regulasi'}
        subtitle="Rujukan UU & aturan hukum"
        onBack={handleBack}
        hideHamburger={true}
      />
      <HideBottomNav />
      <FormHeaderActions
        onDelete={isEditMode && !isCatalogItem ? () => setConfirmingDelete(true) : undefined}
        confirmingDelete={confirmingDelete}
        onConfirmDelete={handleDeleteCustom}
        onCancelDelete={() => setConfirmingDelete(false)}
        deleteTitle="Hapus regulasi kustom"
      >
        {resetButton}
      </FormHeaderActions>

      <PageHeaderSubbar>
        <div className="flex items-center w-full px-3.5 md:px-5 overflow-x-auto no-scrollbar">
          {[
            { id: 'info' as const, label: 'Informasi Umum', icon: Scale },
            { id: 'articles' as const, label: `Poin & Pasal (${articles.length})`, icon: FileText },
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
        <FormSectionCard title="Identitas Regulasi & Dasar Hukum">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Kode Regulasi <span className="text-rose-500">*</span>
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
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Exclude<RegulationCategory, 'ALL'>)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Pembaruan Terakhir
              </label>
              <input
                type="text"
                value={lastUpdated}
                onChange={(e) => setLastUpdated(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Judul Topik Regulasi <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Dasar Hukum Resmi <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={lawBasis}
                onChange={(e) => setLawBasis(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Ringkasan Ketentuan
              </label>
              <textarea
                rows={3}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500 resize-y"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Tag Pencarian (pisahkan koma)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Risiko & Sanksi Kepatuhan
              </label>
              <textarea
                rows={2}
                value={penaltiesOrRisks}
                onChange={(e) => setPenaltiesOrRisks(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500 resize-y"
              />
            </div>
          </div>
        </FormSectionCard>
      )}

      {activeTab === 'articles' && (
        <div className="space-y-4">
          <FormSectionCard title="Poin Kunci Ketentuan Hukum">
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Daftar Poin Kunci (1 baris per poin)
            </label>
            <textarea
              rows={4}
              value={keyPointsText}
              onChange={(e) => setKeyPointsText(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 leading-relaxed focus:outline-none focus:border-blue-500 resize-y"
            />
          </FormSectionCard>

          <div className="flex items-center justify-between">
            <h3 className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-blue-900">
              Bunyi Pasal Resmi ({articles.length})
            </h3>
            <button
              type="button"
              onClick={() => setArticles((prev) => [...prev, createEmptyArticle()])}
              className="px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Pasal</span>
            </button>
          </div>

          {articles.map((art, idx) => (
            <FormSectionCard
              key={idx}
              title={art.number.trim() || `Pasal Rujukan #${idx + 1}`}
              rightAction={
                articles.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => setArticles((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                ) : undefined
              }
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Nomor Pasal <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={art.number}
                    onChange={(e) => handleArticleChange(idx, 'number', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Judul / Topik Pasal
                  </label>
                  <input
                    type="text"
                    value={art.title}
                    onChange={(e) => handleArticleChange(idx, 'title', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Ringkasan Singkat
                  </label>
                  <input
                    type="text"
                    value={art.summary}
                    onChange={(e) => handleArticleChange(idx, 'summary', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Bunyi Lengkap Pasal <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    value={art.fullText}
                    onChange={(e) => handleArticleChange(idx, 'fullText', e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 leading-relaxed focus:outline-none focus:border-blue-500 resize-y"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Catatan Kepatuhan
                  </label>
                  <textarea
                    rows={2}
                    value={art.importantNote || ''}
                    onChange={(e) => handleArticleChange(idx, 'importantNote', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500 resize-y"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Panduan Praktis HR
                  </label>
                  <textarea
                    rows={2}
                    value={art.practicalHRTip || ''}
                    onChange={(e) => handleArticleChange(idx, 'practicalHRTip', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500 resize-y"
                  />
                </div>
              </div>
            </FormSectionCard>
          ))}
        </div>
      )}

      <FormSaveBar label="Simpan Regulasi" onClick={() => handleSubmit()} />
    </form>
  );
};

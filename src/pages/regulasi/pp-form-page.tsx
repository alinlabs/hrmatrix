import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Plus, Trash2, RotateCcw, BookOpen, FileText } from 'lucide-react';
import {
  PageHeaderTitle,
  PageHeaderSubbar,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { FormSectionCard, FormHeaderActions, FormSaveBar } from '../../components/ui';
import { scrollToTop } from '../../components/layout/scroll-to-top';
import { COMPANY_REGULATION_DATA } from '../../data/catalogs/regulasi/company-regulation-data';
import { CompanyRegulationArticle, CompanyRegulationChapter } from './types';
import { RegulasiStorage } from './regulasi-storage';

type PpFormTab = 'info' | 'articles';

const createEmptyArticle = (nextNumber: number): CompanyRegulationArticle => ({
  number: nextNumber,
  title: '',
  content: '',
  legalReference: '',
  hrImplementationNote: '',
});

export const PpFormPage: React.FC = () => {
  const { chapterId, ppId } = useParams<{ chapterId?: string; ppId?: string }>();
  const targetId = chapterId || ppId;
  const isEditMode = Boolean(targetId);

  const navigate = useNavigate();
  const location = useLocation();
  const isRegulasiPrefix = location.pathname.startsWith('/regulasi');
  const listPath = isRegulasiPrefix
    ? '/regulasi/peraturan-perusahaan'
    : '/legal/peraturan-perusahaan';

  const existing = useMemo(() => {
    if (!targetId) return undefined;
    return RegulasiStorage.getPpChapterById(COMPANY_REGULATION_DATA, targetId);
  }, [targetId]);

  const isCatalogItem = useMemo(
    () => Boolean(targetId && COMPANY_REGULATION_DATA.some((c) => c.id === targetId)),
    [targetId]
  );

  const isModified = Boolean(targetId && RegulasiStorage.isPpModifiedOrCustom(targetId));

  const [activeTab, setActiveTab] = useState<PpFormTab>('info');
  const [chapterNumber, setChapterNumber] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [articles, setArticles] = useState<CompanyRegulationArticle[]>([createEmptyArticle(1)]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    scrollToTop();
    setErrorMsg(null);
    if (existing) {
      setChapterNumber(existing.chapterNumber);
      setTitle(existing.title);
      setDescription(existing.description);
      setArticles(
        existing.articles.length > 0
          ? existing.articles.map((a) => ({
              number: a.number,
              title: a.title,
              content: a.content,
              legalReference: a.legalReference || '',
              hrImplementationNote: a.hrImplementationNote || '',
            }))
          : [createEmptyArticle(1)]
      );
    } else if (!isEditMode) {
      const merged = RegulasiStorage.getMergedPpChapters(COMPANY_REGULATION_DATA);
      const maxPasal = merged.reduce(
        (max, ch) => Math.max(max, ...ch.articles.map((a) => a.number), 0),
        0
      );
      setChapterNumber(`BAB ${merged.length + 1}`);
      setTitle('');
      setDescription('');
      setArticles([createEmptyArticle(maxPasal + 1)]);
    }
  }, [existing, isEditMode]);

  const handleBack = () => {
    if (isEditMode && targetId) {
      navigate(`${listPath}/${targetId}`);
    } else {
      navigate(listPath);
    }
  };

  const handleArticleChange = (
    idx: number,
    field: keyof CompanyRegulationArticle,
    value: string | number
  ) => {
    setArticles((prev) =>
      prev.map((art, i) => (i === idx ? { ...art, [field]: value } : art))
    );
  };

  const handleAddArticle = () => {
    const maxNum = articles.reduce((m, a) => Math.max(m, Number(a.number) || 0), 0);
    setArticles((prev) => [...prev, createEmptyArticle(maxNum + 1)]);
  };

  const handleRemoveArticle = (idx: number) => {
    if (articles.length <= 1) return;
    setArticles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleResetDefault = () => {
    if (!targetId || !isCatalogItem) return;
    if (window.confirm('Kembalikan bab ini ke naskah standar bawaan katalog?')) {
      RegulasiStorage.removePpOverrideOrCustom(targetId);
      navigate(`${listPath}/${targetId}`, { replace: true });
    }
  };

  const handleDeleteCustom = () => {
    if (!targetId || isCatalogItem) return;
    RegulasiStorage.removePpOverrideOrCustom(targetId);
    navigate(listPath, { replace: true });
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!chapterNumber.trim() || !title.trim()) {
      setActiveTab('info');
      setErrorMsg('Nomor Bab dan Judul Bab wajib diisi.');
      return;
    }

    const validArticles: CompanyRegulationArticle[] = articles
      .filter((a) => a.title.trim() && a.content.trim())
      .map((a, idx) => ({
        number: Number(a.number) > 0 ? Number(a.number) : idx + 1,
        title: a.title.trim(),
        content: a.content.trim(),
        ...(a.legalReference?.trim() ? { legalReference: a.legalReference.trim() } : {}),
        ...(a.hrImplementationNote?.trim()
          ? { hrImplementationNote: a.hrImplementationNote.trim() }
          : {}),
      }));

    if (validArticles.length === 0) {
      setActiveTab('articles');
      setErrorMsg('Minimal harus terdapat 1 pasal dengan judul dan isi ketentuan.');
      return;
    }

    const savedId = targetId || `bab-custom-${Date.now()}`;
    const payload: CompanyRegulationChapter = {
      id: savedId,
      chapterNumber: chapterNumber.trim(),
      title: title.trim(),
      description:
        description.trim() ||
        `Pengaturan mengenai ${title.trim()} sesuai ketentuan perusahaan dan hukum ketenagakerjaan.`,
      articles: validArticles,
    };

    RegulasiStorage.savePpChapter(payload);
    navigate(`${listPath}/${savedId}`, { replace: true });
  };

  if (isEditMode && !existing) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle
          title="Edit Bab PP"
          subtitle="Bab tidak ditemukan"
          onBack={() => navigate(listPath)}
          hideHamburger={true}
        />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            Bab Peraturan Perusahaan tidak ditemukan
          </h2>
          <p className="text-xs text-slate-500">
            Dokumen yang diminta tidak tersedia atau telah dihapus dari penyimpanan lokal.
          </p>
          <button
            type="button"
            onClick={() => navigate(listPath)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
          >
            Kembali ke Daftar PP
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
        title={isEditMode ? 'Edit Bab PP' : 'Tambah Bab PP'}
        subtitle="Naskah peraturan perusahaan"
        onBack={handleBack}
        hideHamburger={true}
      />
      <HideBottomNav />
      <FormHeaderActions
        onDelete={isEditMode && !isCatalogItem ? () => setConfirmingDelete(true) : undefined}
        confirmingDelete={confirmingDelete}
        onConfirmDelete={handleDeleteCustom}
        onCancelDelete={() => setConfirmingDelete(false)}
        deleteTitle="Hapus bab kustom"
      >
        {resetButton}
      </FormHeaderActions>

      <PageHeaderSubbar>
        <div className="flex items-center w-full px-3.5 md:px-5 overflow-x-auto no-scrollbar">
          {[
            { id: 'info' as const, label: 'Informasi Bab', icon: BookOpen },
            { id: 'articles' as const, label: `Daftar Pasal (${articles.length})`, icon: FileText },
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
        <FormSectionCard title="Identitas Bab Peraturan Perusahaan">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Nomor Bab <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={chapterNumber}
                onChange={(e) => setChapterNumber(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Judul Bab <span className="text-rose-500">*</span>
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
                Ringkasan / Deskripsi Bab
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500 resize-y"
              />
            </div>
          </div>
        </FormSectionCard>
      )}

      {activeTab === 'articles' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-blue-900">
              Susunan Pasal ({articles.length})
            </h3>
            <button
              type="button"
              onClick={handleAddArticle}
              className="px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Pasal</span>
            </button>
          </div>

          {articles.map((art, idx) => (
            <FormSectionCard
              key={idx}
              title={`Pasal ${art.number || idx + 1}`}
              rightAction={
                articles.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => handleRemoveArticle(idx)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                    title="Hapus pasal"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                ) : undefined
              }
            >
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    No. Pasal
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={art.number}
                    onChange={(e) =>
                      handleArticleChange(idx, 'number', parseInt(e.target.value, 10) || 1)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Judul Pasal <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={art.title}
                    onChange={(e) => handleArticleChange(idx, 'title', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Isi Ketentuan / Ayat <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={5}
                    value={art.content}
                    onChange={(e) => handleArticleChange(idx, 'content', e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 leading-relaxed focus:outline-none focus:border-blue-500 resize-y"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Rujukan Hukum
                  </label>
                  <input
                    type="text"
                    value={art.legalReference || ''}
                    onChange={(e) => handleArticleChange(idx, 'legalReference', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Catatan Implementasi HR
                  </label>
                  <input
                    type="text"
                    value={art.hrImplementationNote || ''}
                    onChange={(e) =>
                      handleArticleChange(idx, 'hrImplementationNote', e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </FormSectionCard>
          ))}
        </div>
      )}

      <FormSaveBar label="Simpan Bab PP" onClick={() => handleSubmit()} />
    </form>
  );
};

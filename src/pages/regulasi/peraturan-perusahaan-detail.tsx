import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';
import { COMPANY_REGULATION_DATA } from './company-regulation-data';

function truncateText(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1).trimEnd()}…`;
}

export const PeraturanPerusahaanDetailPage: React.FC = () => {
  const { chapterId } = useParams<{ chapterId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const isRegulasiPrefix = location.pathname.startsWith('/regulasi');
  const listPath = isRegulasiPrefix
    ? '/regulasi/peraturan-perusahaan'
    : '/legal/peraturan-perusahaan';

  const chapterIndex = useMemo(
    () => COMPANY_REGULATION_DATA.findIndex((c) => c.id === chapterId),
    [chapterId]
  );

  const chapter = chapterIndex >= 0 ? COMPANY_REGULATION_DATA[chapterIndex] : null;
  const prevChapter = chapterIndex > 0 ? COMPANY_REGULATION_DATA[chapterIndex - 1] : null;
  const nextChapter =
    chapterIndex >= 0 && chapterIndex < COMPANY_REGULATION_DATA.length - 1
      ? COMPANY_REGULATION_DATA[chapterIndex + 1]
      : null;

  useEffect(() => {
    scrollToTop();
  }, [chapterId]);

  const handleBack = () => {
    navigate(listPath);
  };

  const handleCopyText = async (id: string, textToCopy: string) => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2200);
    } catch (err) {
      console.error('Gagal menyalin teks:', err);
    }
  };

  const handleJumpToArticle = (articleNumber: number) => {
    const el = document.getElementById(`pp-pasal-${articleNumber}`);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (!chapter) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle
          title="Peraturan Kantor"
          subtitle="Bab tidak ditemukan"
          onBack={handleBack}
          hideHamburger={true}
        />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            Bab Peraturan Perusahaan tidak ditemukan
          </h2>
          <p className="text-xs text-slate-500">
            Pastikan tautan bab peraturan perusahaan valid atau kembali ke daftar isi Peraturan Perusahaan.
          </p>
          <button
            type="button"
            onClick={handleBack}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Kembali ke Daftar Bab
          </button>
        </div>
      </div>
    );
  }

  const firstPasal = chapter.articles[0]?.number;
  const lastPasal = chapter.articles[chapter.articles.length - 1]?.number;
  const pasalRange =
    firstPasal !== undefined
      ? lastPasal !== undefined && lastPasal !== firstPasal
        ? `Pasal ${firstPasal}–${lastPasal}`
        : `Pasal ${firstPasal}`
      : `${chapter.articles.length} Pasal`;

  const headerSubtitle = truncateText(`${pasalRange} · ${chapter.articles.length} Pasal`, 30);

  const copyChapterText = () => {
    const fullText = `========================================\n${chapter.chapterNumber}: ${chapter.title}\n========================================\n\n${chapter.articles
      .map(
        (a) =>
          `PASAL ${a.number}: ${a.title}\n${a.content}\n[Rujukan Hukum: ${a.legalReference || '-'}]\n`
      )
      .join('\n')}`;
    handleCopyText(`chapter-${chapter.id}`, fullText);
  };

  const headerActions = (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={copyChapterText}
        className="h-8 sm:h-9 px-2.5 sm:px-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
      >
        {copiedId === `chapter-${chapter.id}` ? 'Tersalin' : 'Salin Bab'}
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="h-8 sm:h-9 px-2.5 sm:px-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
      >
        Cetak
      </button>
    </div>
  );

  return (
    <div className="w-full flex-1 flex flex-col space-y-6 pb-8">
      <PageHeaderTitle
        title={truncateText(chapter.chapterNumber, 20)}
        subtitle={headerSubtitle}
        onBack={handleBack}
        hideHamburger={true}
      />
      <HideBottomNav />

      <DesktopHeaderActions>{headerActions}</DesktopHeaderActions>
      <MobileHeaderActions>{headerActions}</MobileHeaderActions>

      {/* Ringkasan Bab */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-slate-500 tabular-nums">
            {chapter.chapterNumber} · {pasalRange} · {chapter.articles.length} Pasal · Pengesahan Disnaker 2 Tahun
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
            {chapter.title}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">{chapter.description}</p>
        </div>

        {/* Navigasi Cepat Pasal */}
        <div className="pt-4 border-t border-slate-100 space-y-2">
          <div className="text-xs font-semibold text-slate-700">Daftar Pasal dalam Bab Ini</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
            {chapter.articles.map((art) => (
              <button
                key={art.number}
                type="button"
                onClick={() => handleJumpToArticle(art.number)}
                className="text-left text-xs text-slate-600 hover:text-blue-600 py-1 transition-colors cursor-pointer truncate tabular-nums"
              >
                <span className="font-mono font-semibold text-slate-400 mr-2">
                  Pasal {art.number}
                </span>
                <span>{art.title}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Daftar Pasal Lengkap */}
      <section className="space-y-4">
        {chapter.articles.map((art) => {
          const articleCopyId = `art-${chapter.id}-${art.number}`;
          const isCopied = copiedId === articleCopyId;

          return (
            <article
              key={art.number}
              id={`pp-pasal-${art.number}`}
              className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4 scroll-mt-20"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="space-y-1 min-w-0">
                  <div className="text-xs font-mono font-semibold text-slate-500 tabular-nums">
                    Pasal {art.number}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">{art.title}</h3>
                  {art.legalReference && (
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Rujukan Hukum: {art.legalReference}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const textToCopy = `[KUTIPAN PERATURAN PERUSAHAAN]\n${chapter.chapterNumber}: ${chapter.title}\nPASAL ${art.number}: ${art.title}\n\n${art.content}\n\nDasar Rujukan: ${art.legalReference || '-'}`;
                    handleCopyText(articleCopyId, textToCopy);
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors cursor-pointer shrink-0 self-start whitespace-nowrap"
                >
                  {isCopied ? 'Tersalin' : 'Salin Pasal'}
                </button>
              </div>

              <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {art.content}
              </div>

              {art.hrImplementationNote && (
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1">
                  <div className="text-xs font-semibold text-slate-800">
                    Petunjuk Implementasi HR
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {art.hrImplementationNote}
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </section>

      {/* Navigasi Antar Bab */}
      <nav
        aria-label="Navigasi Bab Peraturan Perusahaan"
        className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
      >
        {prevChapter ? (
          <button
            type="button"
            onClick={() => navigate(`${listPath}/${prevChapter.id}`)}
            className="text-left p-3.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors cursor-pointer sm:max-w-md"
          >
            <div className="text-[11px] font-medium text-slate-400">Bab Sebelumnya</div>
            <div className="text-xs font-bold text-slate-800 truncate mt-0.5">
              {prevChapter.chapterNumber} · {prevChapter.title}
            </div>
          </button>
        ) : (
          <div />
        )}

        {nextChapter && (
          <button
            type="button"
            onClick={() => navigate(`${listPath}/${nextChapter.id}`)}
            className="text-left sm:text-right p-3.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors cursor-pointer sm:max-w-md sm:ml-auto"
          >
            <div className="text-[11px] font-medium text-slate-400">Bab Berikutnya</div>
            <div className="text-xs font-bold text-slate-800 truncate mt-0.5">
              {nextChapter.chapterNumber} · {nextChapter.title}
            </div>
          </button>
        )}
      </nav>
    </div>
  );
};

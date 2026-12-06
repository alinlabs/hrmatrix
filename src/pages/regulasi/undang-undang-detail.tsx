import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';
import { REGULATION_DATA } from '../../data/catalogs/regulasi/regulation-data';
import { RegulationCalculatorModal } from './regulation-calculator-modal';
import { RegulasiStorage, REGULASI_UPDATE_EVENT } from './regulasi-storage';

function truncateText(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1).trimEnd()}…`;
}

const CALCULATOR_LABELS: Record<
  'pkwt_compensation' | 'severance' | 'overtime' | 'bpjs',
  string
> = {
  pkwt_compensation: 'Buka Kalkulator Kompensasi PKWT',
  severance: 'Buka Kalkulator Pesangon PHK',
  overtime: 'Buka Kalkulator Upah Lembur',
  bpjs: 'Buka Kalkulator Iuran BPJS',
};

export const UndangUndangDetailPage: React.FC = () => {
  const { regulationId } = useParams<{ regulationId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeCalculator, setActiveCalculator] = useState<
    'pkwt_compensation' | 'severance' | 'overtime' | 'bpjs' | null
  >(null);

  const isRegulasiPrefix = location.pathname.startsWith('/regulasi');
  const listPath = isRegulasiPrefix ? '/regulasi/undang-undang' : '/legal/undang-undang';

  const [version, setVersion] = useState(0);
  useEffect(() => {
    const onUpdate = () => setVersion((v) => v + 1);
    window.addEventListener(REGULASI_UPDATE_EVENT, onUpdate);
    return () => window.removeEventListener(REGULASI_UPDATE_EVENT, onUpdate);
  }, []);

  const allLaws = useMemo(
    () => RegulasiStorage.getMergedLaws(REGULATION_DATA),
    [version]
  );

  const lawIndex = useMemo(
    () => allLaws.findIndex((item) => item.id === regulationId),
    [allLaws, regulationId]
  );

  const law = lawIndex >= 0 ? allLaws[lawIndex] : null;
  const prevLaw = lawIndex > 0 ? allLaws[lawIndex - 1] : null;
  const nextLaw =
    lawIndex >= 0 && lawIndex < allLaws.length - 1 ? allLaws[lawIndex + 1] : null;

  useEffect(() => {
    scrollToTop();
  }, [regulationId]);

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

  if (!law) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle title="Regulasi & UU" subtitle="Topik tidak ditemukan" onBack={handleBack} hideHamburger={true} />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            Dokumen Undang-Undang tidak ditemukan
          </h2>
          <p className="text-xs text-slate-500">
            Pastikan tautan topik regulasi valid atau kembali ke daftar Undang-Undang Ketenagakerjaan.
          </p>
          <button
            type="button"
            onClick={handleBack}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Kembali ke Daftar Regulasi
          </button>
        </div>
      </div>
    );
  }

  const copyFullLaw = () => {
    const textToCopy = `[DASAR HUKUM HR]\n${law.title}\nKode: ${law.code}\nDasar Regulasi: ${law.lawBasis}\n\nRingkasan:\n${law.summary}\n\nPoin Kunci:\n${law.keyPoints
      .map((p, i) => `${i + 1}. ${p}`)
      .join('\n')}\n\nRujukan Pasal:\n${law.articles
      .map((a) => `${a.number} - ${a.title}\n${a.fullText}`)
      .join('\n\n')}\n\nSumber: HRMatrix Legal Compliance Hub`;
    handleCopyText(law.id, textToCopy);
  };

  const headerActions = (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={copyFullLaw}
        className="h-8 sm:h-9 px-2.5 sm:px-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
      >
        {copiedId === law.id ? 'Tersalin' : 'Salin'}
      </button>
      {law.calculatorType && (
        <button
          type="button"
          onClick={() => setActiveCalculator(law.calculatorType!)}
          className="h-8 sm:h-9 px-2.5 sm:px-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
        >
          Kalkulator
        </button>
      )}
      <button
        type="button"
        onClick={() => navigate(`${listPath}/${law.id}/edit`)}
        className="h-8 sm:h-9 px-2.5 sm:px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
      >
        Edit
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
        title="Regulasi & UU"
        subtitle={truncateText(law.code, 30)}
        onBack={handleBack}
        hideHamburger={true}
      />
      <HideBottomNav />

      <DesktopHeaderActions>{headerActions}</DesktopHeaderActions>
      <MobileHeaderActions>{headerActions}</MobileHeaderActions>

      {/* Ringkasan Regulasi */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 border border-blue-700/60 rounded-2xl p-5 sm:p-6 space-y-3 shadow-sm text-white">
        <div className="text-xs font-medium text-blue-100">
          {law.code} · {law.categoryLabel} · {law.lastUpdated}
        </div>
        <h2 className="text-lg sm:text-xl font-bold text-white leading-snug">{law.title}</h2>
        <div className="text-xs sm:text-sm font-semibold text-blue-50">
          Dasar Hukum: {law.lawBasis}
        </div>
        <p className="text-sm text-white/90 leading-relaxed">{law.summary}</p>
        {law.tags.length > 0 && (
          <div className="pt-2.5 border-t border-white/20 text-xs text-blue-100">
            Topik terkait: {law.tags.join(' · ')}
          </div>
        )}
      </section>

      {/* Poin Kunci Ketentuan Hukum */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3">
        <h3 className="text-sm font-bold text-slate-900">Poin Kunci Ketentuan Hukum</h3>
        <ol className="space-y-2.5 text-sm text-slate-700">
          {law.keyPoints.map((point, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="font-mono text-xs text-slate-400 shrink-0 tabular-nums pt-0.5">
                {String(idx + 1).padStart(2, '0')}.
              </span>
              <span className="leading-relaxed">{point}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Bunyi Pasal Resmi & Pedoman Praktis HR */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="text-sm font-bold text-slate-900">
            Bunyi Pasal Resmi & Pedoman Praktis HR
          </h3>
          <span className="text-xs text-slate-500 tabular-nums">{law.articles.length} Pasal</span>
        </div>

        <div className="space-y-4">
          {law.articles.map((art, idx) => {
            const artId = `${law.id}-art-${idx}`;
            return (
              <article
                key={idx}
                className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="space-y-1 min-w-0">
                    <div className="text-xs font-mono font-semibold text-slate-500">
                      {art.number}
                    </div>
                    <h4 className="text-base font-bold text-slate-900 leading-snug">{art.title}</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">{art.summary}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(
                        artId,
                        `${law.title}\n${art.number} — ${art.title}\n\n${art.fullText}`
                      )
                    }
                    className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors cursor-pointer shrink-0 self-start whitespace-nowrap"
                  >
                    {copiedId === artId ? 'Tersalin' : 'Salin Pasal'}
                  </button>
                </div>

                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200/80 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {art.fullText}
                </div>

                {(art.importantNote || art.practicalHRTip) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {art.importantNote && (
                      <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1">
                        <div className="text-xs font-semibold text-slate-800">
                          Catatan Kepatuhan
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {art.importantNote}
                        </p>
                      </div>
                    )}
                    {art.practicalHRTip && (
                      <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1">
                        <div className="text-xs font-semibold text-slate-800">
                          Panduan Praktis HR
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {art.practicalHRTip}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Risiko & Sanksi */}
      {law.penaltiesOrRisks && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-1.5">
          <h3 className="text-sm font-bold text-slate-900">Risiko & Sanksi Kepatuhan</h3>
          <p className="text-sm text-slate-600 leading-relaxed">{law.penaltiesOrRisks}</p>
        </section>
      )}

      {/* Akses Kalkulator Terkait */}
      {law.calculatorType && (
        <section className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-sm font-bold text-slate-900">Simulasi Perhitungan Resmi</div>
            <p className="text-xs text-slate-600">
              Hitung estimasi nominal sesuai parameter ketentuan hukum pada halaman ini.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveCalculator(law.calculatorType!)}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {CALCULATOR_LABELS[law.calculatorType]}
          </button>
        </section>
      )}

      {/* Navigasi Antar Regulasi */}
      <nav
        aria-label="Navigasi Topik Undang-Undang"
        className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
      >
        {prevLaw ? (
          <button
            type="button"
            onClick={() => navigate(`${listPath}/${prevLaw.id}`)}
            className="text-left p-3.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors cursor-pointer sm:max-w-md"
          >
            <div className="text-[11px] font-medium text-slate-400">Regulasi Sebelumnya</div>
            <div className="text-xs font-bold text-slate-800 truncate mt-0.5">
              {prevLaw.title}
            </div>
          </button>
        ) : (
          <div />
        )}

        {nextLaw && (
          <button
            type="button"
            onClick={() => navigate(`${listPath}/${nextLaw.id}`)}
            className="text-left sm:text-right p-3.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors cursor-pointer sm:max-w-md sm:ml-auto"
          >
            <div className="text-[11px] font-medium text-slate-400">Regulasi Berikutnya</div>
            <div className="text-xs font-bold text-slate-800 truncate mt-0.5">
              {nextLaw.title}
            </div>
          </button>
        )}
      </nav>

      <RegulationCalculatorModal
        type={activeCalculator}
        onClose={() => setActiveCalculator(null)}
      />
    </div>
  );
};

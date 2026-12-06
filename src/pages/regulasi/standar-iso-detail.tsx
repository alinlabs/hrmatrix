import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';
import { ISO_STANDARDS_DATA } from '../../data/catalogs/regulasi/iso-standards-data';
import { RegulasiStorage, REGULASI_UPDATE_EVENT } from './regulasi-storage';

const ISO_CHECKLIST_STORAGE_KEY = 'hrmatrix_iso_audit_checklist_v1';

function truncateText(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1).trimEnd()}…`;
}

function getIsoChecklistProgress(isoId: string): Record<number, boolean> {
  try {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(ISO_CHECKLIST_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Record<number, boolean>>;
    return parsed?.[isoId] || {};
  } catch {
    return {};
  }
}

function saveIsoChecklistProgress(isoId: string, progress: Record<number, boolean>): void {
  try {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(ISO_CHECKLIST_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, Record<number, boolean>>) : {};
    parsed[isoId] = progress;
    localStorage.setItem(ISO_CHECKLIST_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // ignore storage errors
  }
}

export const StandarIsoDetailPage: React.FC = () => {
  const { isoId } = useParams<{ isoId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [checklistState, setChecklistState] = useState<Record<number, boolean>>({});

  const isRegulasiPrefix = location.pathname.startsWith('/regulasi');
  const isShortIsoPrefix = location.pathname.startsWith('/legal/iso');
  const listPath = isRegulasiPrefix
    ? '/regulasi/standar-iso'
    : isShortIsoPrefix
      ? '/legal/iso'
      : '/legal/standar-iso';

  const [version, setVersion] = useState(0);
  useEffect(() => {
    const onUpdate = () => setVersion((v) => v + 1);
    window.addEventListener(REGULASI_UPDATE_EVENT, onUpdate);
    return () => window.removeEventListener(REGULASI_UPDATE_EVENT, onUpdate);
  }, []);

  const allIsos = useMemo(
    () => RegulasiStorage.getMergedIsoStandards(ISO_STANDARDS_DATA),
    [version]
  );

  const isoIndex = useMemo(
    () => allIsos.findIndex((item) => item.id === isoId),
    [allIsos, isoId]
  );

  const iso = isoIndex >= 0 ? allIsos[isoIndex] : null;
  const prevIso = isoIndex > 0 ? allIsos[isoIndex - 1] : null;
  const nextIso =
    isoIndex >= 0 && isoIndex < allIsos.length - 1 ? allIsos[isoIndex + 1] : null;

  useEffect(() => {
    scrollToTop();
    if (iso) {
      setChecklistState(getIsoChecklistProgress(iso.id));
    }
  }, [isoId, iso?.id]);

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

  const handleToggleChecklist = (idx: number) => {
    if (!iso) return;
    const next = {
      ...checklistState,
      [idx]: !checklistState[idx],
    };
    setChecklistState(next);
    saveIsoChecklistProgress(iso.id, next);
  };

  const handleResetChecklist = () => {
    if (!iso) return;
    setChecklistState({});
    saveIsoChecklistProgress(iso.id, {});
  };

  if (!iso) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle title="Standar ISO" subtitle="Standar tidak ditemukan" onBack={handleBack} hideHamburger={true} />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">Standar ISO tidak ditemukan</h2>
          <p className="text-xs text-slate-500">
            Pastikan tautan standar ISO valid atau kembali ke daftar referensi Standar ISO.
          </p>
          <button
            type="button"
            onClick={handleBack}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Kembali ke Daftar Standar ISO
          </button>
        </div>
      </div>
    );
  }

  const totalChecklist = iso.auditChecklist.length;
  const completedChecklist = iso.auditChecklist.filter((_, idx) => Boolean(checklistState[idx])).length;
  const progressPercent =
    totalChecklist > 0 ? Math.round((completedChecklist / totalChecklist) * 100) : 0;

  const copyFullIso = () => {
    const textToCopy = `[STANDAR INTERNASIONAL ISO]\n${iso.code}: ${iso.name}\nJudul: ${iso.indonesianTitle}\nDomain: ${iso.domainLabel}\n\nRingkasan:\n${iso.summary}\n\nRelevansi bagi HR:\n${iso.hrRelevance}\n\nManfaat:\n${iso.benefits
      .map((b, i) => `${i + 1}. ${b}`)
      .join('\n')}\n\nKlausul Kunci:\n${iso.keyClauses
      .map((c) => `${c.number} - ${c.name}\nPersyaratan: ${c.requirement}\nTindakan HR: ${c.hrAction}`)
      .join('\n\n')}\n\nChecklist Audit HR:\n${iso.auditChecklist
      .map((c, i) => `${i + 1}. ${c}`)
      .join('\n')}\n\nTips Implementasi:\n${iso.practicalTips}`;
    handleCopyText(iso.id, textToCopy);
  };

  const headerActions = (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={copyFullIso}
        className="h-8 sm:h-9 px-2.5 sm:px-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
      >
        {copiedId === iso.id ? 'Tersalin' : 'Salin'}
      </button>
      <button
        type="button"
        onClick={() => navigate(`${listPath}/${iso.id}/edit`)}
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
        title={truncateText(iso.code, 20)}
        subtitle={truncateText(iso.domainLabel, 30)}
        onBack={handleBack}
        hideHamburger={true}
      />
      <HideBottomNav />

      <DesktopHeaderActions>{headerActions}</DesktopHeaderActions>
      <MobileHeaderActions>{headerActions}</MobileHeaderActions>

      {/* Ringkasan Standar */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 border border-blue-700/60 rounded-2xl p-5 sm:p-6 space-y-3 shadow-sm text-white">
        <div className="text-xs font-medium text-blue-100">
          {iso.code} · {iso.domainLabel}
        </div>
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-bold text-white leading-snug">{iso.name}</h2>
          <p className="text-xs sm:text-sm font-medium text-blue-100">{iso.indonesianTitle}</p>
        </div>
        <p className="text-sm text-white/90 leading-relaxed pt-1">{iso.summary}</p>
      </section>

      {/* Relevansi HR & Manfaat */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-2">
          <h3 className="text-sm font-bold text-slate-900">Relevansi & Peran HR / Personalia</h3>
          <p className="text-sm text-slate-600 leading-relaxed">{iso.hrRelevance}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900">Manfaat Implementasi</h3>
          <ol className="space-y-2 text-sm text-slate-600">
            {iso.benefits.map((b, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-mono text-xs text-slate-400 shrink-0 tabular-nums pt-0.5">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <span className="leading-relaxed">{b}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Klausul Kunci Manajemen SDM */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="text-sm font-bold text-slate-900">Klausul Kunci Manajemen SDM</h3>
          <span className="text-xs text-slate-500 tabular-nums">
            {iso.keyClauses.length} Klausul
          </span>
        </div>

        <div className="space-y-4">
          {iso.keyClauses.map((clause, idx) => (
            <article
              key={idx}
              className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3"
            >
              <div className="pb-2.5 border-b border-slate-100">
                <div className="text-xs font-mono font-semibold text-slate-500">
                  {clause.number}
                </div>
                <h4 className="text-base font-bold text-slate-900 mt-0.5">{clause.name}</h4>
              </div>

              <div className="text-sm text-slate-700 leading-relaxed">
                <span className="font-semibold text-slate-900">Persyaratan Standar: </span>
                {clause.requirement}
              </div>

              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80 text-sm text-slate-700 leading-relaxed">
                <span className="font-semibold text-slate-900">Tindakan Konkret HR: </span>
                {clause.hrAction}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Checklist Kesiapan Audit ISO Interaktif */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Checklist Kesiapan Audit ISO untuk HR
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {completedChecklist} dari {totalChecklist} item terverifikasi ({progressPercent}%)
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetChecklist}
            disabled={completedChecklist === 0}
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
          {iso.auditChecklist.map((item, idx) => {
            const checked = Boolean(checklistState[idx]);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleToggleChecklist(idx)}
                className="w-full py-3.5 text-left flex items-start gap-3 cursor-pointer hover:bg-slate-50/70 transition-colors"
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 w-4 h-4 rounded border shrink-0 flex items-center justify-center transition-colors ${
                    checked ? 'bg-slate-900 border-slate-900' : 'bg-white border-slate-300'
                  }`}
                >
                  {checked && <span className="w-1.5 h-1.5 bg-white rounded-xs block" />}
                </span>
                <span
                  className={`text-sm leading-relaxed ${
                    checked ? 'text-slate-400 line-through' : 'text-slate-700'
                  }`}
                >
                  {item}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Tips Praktis */}
      <section className="bg-slate-50 border border-slate-200 rounded-xl p-5 sm:p-6 space-y-1.5">
        <h3 className="text-sm font-bold text-slate-900">Tips Praktis Penerapan</h3>
        <p className="text-sm text-slate-600 leading-relaxed">{iso.practicalTips}</p>
      </section>

      {/* Navigasi Antar Standar ISO */}
      <nav
        aria-label="Navigasi Standar ISO"
        className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
      >
        {prevIso ? (
          <button
            type="button"
            onClick={() => navigate(`${listPath}/${prevIso.id}`)}
            className="text-left p-3.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors cursor-pointer sm:max-w-md"
          >
            <div className="text-[11px] font-medium text-slate-400">Standar Sebelumnya</div>
            <div className="text-xs font-bold text-slate-800 truncate mt-0.5">
              {prevIso.code} · {prevIso.name}
            </div>
          </button>
        ) : (
          <div />
        )}

        {nextIso && (
          <button
            type="button"
            onClick={() => navigate(`${listPath}/${nextIso.id}`)}
            className="text-left sm:text-right p-3.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors cursor-pointer sm:max-w-md sm:ml-auto"
          >
            <div className="text-[11px] font-medium text-slate-400">Standar Berikutnya</div>
            <div className="text-xs font-bold text-slate-800 truncate mt-0.5">
              {nextIso.code} · {nextIso.name}
            </div>
          </button>
        )}
      </nav>
    </div>
  );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  FileCheck2,
  Printer,
  RefreshCw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  CompanyRegulationChapter,
  PpDocumentConfig,
  PpExportMode,
} from './types';
import {
  COMPANY_REGULATION_DATA,
  PP_KEMNAKER_CHECKLIST,
  createDefaultPpConfig,
} from '../../data/catalogs/regulasi/company-regulation-data';
import { useCompany } from '../../context/company-context';
import { buildCompanyRegulationPdf } from '../../utils/pdf-regulation-builder';
import {
  createPdfArtifact,
  downloadPdfArtifact,
  GeneratedPdfArtifact,
  printPdfArtifact,
  revokePdfArtifact,
} from '../../utils/pdf-single-source';
import {
  PdfHeaderZoomControls,
  UnifiedPdfPreviewViewer,
} from '../../components/ui/unified-pdf-preview-viewer';

const STORAGE_KEY = 'hrmatrix_pp_kemnaker_config_v1';

interface RegulationPdfPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  chapters?: CompanyRegulationChapter[];
  singleChapter?: CompanyRegulationChapter | null;
  defaultExportMode?: PpExportMode;
}

function loadStoredPpConfig(): Partial<PpDocumentConfig> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export const RegulationPdfPreviewModal: React.FC<RegulationPdfPreviewModalProps> = ({
  isOpen,
  onClose,
  chapters = COMPANY_REGULATION_DATA,
  singleChapter = null,
  defaultExportMode,
}) => {
  const { company } = useCompany();

  const initialMode: PpExportMode =
    defaultExportMode || (singleChapter ? 'chapter_only' : 'kemnaker_clean');

  const [config, setConfig] = useState<PpDocumentConfig>(() => {
    const stored = loadStoredPpConfig();
    const base = createDefaultPpConfig(stored || undefined);
    return {
      ...base,
      exportMode: initialMode,
    };
  });

  // Sync company defaults cleanly if no user-saved config exists yet
  useEffect(() => {
    if (!isOpen) return;
    const stored = loadStoredPpConfig();
    if (!stored && company) {
      setConfig((prev) =>
        createDefaultPpConfig({
          ...prev,
          companyName: company.name || prev.companyName,
          legalEntity: company.legalEntity || prev.legalEntity,
          address: company.address || prev.address,
          city: company.city || prev.city,
          phone: company.phone || prev.phone,
          email: company.email || prev.email,
          directorName: company.userName || prev.directorName,
          directorPosition: company.userRole || prev.directorPosition,
          exportMode: defaultExportMode || (singleChapter ? 'chapter_only' : prev.exportMode),
        })
      );
    } else {
      setConfig((prev) => ({
        ...prev,
        exportMode: defaultExportMode || (singleChapter ? 'chapter_only' : prev.exportMode),
      }));
    }
  }, [isOpen, company, singleChapter, defaultExportMode]);

  useEffect(() => {
    try {
      const { exportMode: _ignored, ...persistable } = config;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
    } catch {
      // Ignore storage quota errors
    }
  }, [config]);

  const [showConfigPanel, setShowConfigPanel] = useState(false);
  const [showChecklist, setShowChecklist] = useState(false);
  const [artifact, setArtifact] = useState<GeneratedPdfArtifact | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [zoom, setZoom] = useState(1.0);
  const activeRef = useRef<GeneratedPdfArtifact | null>(null);

  const fileLabel = useMemo(() => {
    const safeComp = (config.companyName || 'Perusahaan').replace(/[^a-zA-Z0-9_-]+/g, '_');
    if (config.exportMode === 'chapter_only' && singleChapter) {
      return `PP_${safeComp}_${singleChapter.chapterNumber.replace(/\s+/g, '_')}.pdf`;
    }
    if (config.exportMode === 'kemnaker_bundle') {
      return `Paket_Pengesahan_PP_Kemnaker_${safeComp}.pdf`;
    }
    return `Naskah_PP_Kemnaker_${safeComp}.pdf`;
  }, [config.companyName, config.exportMode, singleChapter]);

  const titleLabel = useMemo(() => {
    if (config.exportMode === 'chapter_only' && singleChapter) {
      return `Kutipan ${singleChapter.chapterNumber} — ${singleChapter.title}`;
    }
    if (config.exportMode === 'kemnaker_bundle') {
      return 'Paket Pengesahan PP Kemnaker (Naskah + Permohonan + Berita Acara)';
    }
    return 'Naskah Resmi Peraturan Perusahaan (Siap Upload Kemnaker)';
  }, [config.exportMode, singleChapter]);

  useEffect(() => {
    if (!isOpen) return;
    let mounted = true;
    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const bytes = buildCompanyRegulationPdf(config, chapters, singleChapter);
        const next = await createPdfArtifact(bytes, fileLabel, titleLabel);
        if (!mounted) {
          revokePdfArtifact(next);
          return;
        }
        if (activeRef.current) revokePdfArtifact(activeRef.current);
        activeRef.current = next;
        setArtifact(next);
      } catch (err: unknown) {
        if (mounted) {
          setError(
            err instanceof Error ? err.message : 'Gagal membuat pratinjau PDF Peraturan Perusahaan.'
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    run();
    return () => {
      mounted = false;
    };
  }, [isOpen, config, chapters, singleChapter, fileLabel, titleLabel]);

  useEffect(() => {
    return () => {
      if (activeRef.current) {
        revokePdfArtifact(activeRef.current);
        activeRef.current = null;
      }
    };
  }, []);

  if (!isOpen) return null;

  const handlePrint = async () => {
    if (!artifact || isPrinting) return;
    setIsPrinting(true);
    try {
      await printPdfArtifact(artifact);
    } finally {
      setIsPrinting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pratinjau PDF Peraturan Perusahaan Kemnaker"
      className="fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-2 sm:p-5 print:p-0 print:bg-white"
    >
      <div className="fixed inset-0 print:hidden cursor-pointer" onClick={onClose} />

      <div className="relative w-full max-w-6xl h-[92vh] max-h-[94vh] bg-slate-100 rounded-2xl shadow-2xl overflow-hidden border border-slate-300 flex flex-col z-10">
        {/* Top Modal Bar */}
        <div className="px-4 py-3 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold text-slate-900 truncate">{titleLabel}</h3>
            <p className="text-xs text-slate-500 truncate">
              {config.companyName} · Standar Permenaker 28/2014 & UU No. 27/2026
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowConfigPanel((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                showConfigPanel
                  ? 'bg-blue-50 border-blue-300 text-blue-700'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Data Pengesahan</span>
              {showConfigPanel ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            <PdfHeaderZoomControls
              zoom={zoom}
              onZoomChange={setZoom}
              disabled={!artifact || loading}
            />

            <button
              type="button"
              disabled={!artifact || loading}
              onClick={() => artifact && downloadPdfArtifact(artifact)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold disabled:opacity-50 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Unduh PDF</span>
            </button>

            <button
              type="button"
              disabled={!artifact || loading || isPrinting}
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer transition-colors"
            >
              {isPrinting ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Printer className="w-3.5 h-3.5" />
              )}
              <span>{isPrinting ? 'Menyiapkan...' : 'Cetak'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer transition-colors"
              title="Tutup"
              aria-label="Tutup Pratinjau PDF Peraturan Perusahaan"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mode Switcher Bar */}
        <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5">
            {singleChapter && (
              <button
                type="button"
                onClick={() => setConfig((c) => ({ ...c, exportMode: 'chapter_only' }))}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  config.exportMode === 'chapter_only'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {singleChapter.chapterNumber} Saja
              </button>
            )}
            <button
              type="button"
              onClick={() => setConfig((c) => ({ ...c, exportMode: 'kemnaker_clean' }))}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                config.exportMode === 'kemnaker_clean'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Naskah PP Siap Upload Kemnaker
            </button>
            <button
              type="button"
              onClick={() => setConfig((c) => ({ ...c, exportMode: 'kemnaker_bundle' }))}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                config.exportMode === 'kemnaker_bundle'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Paket Lengkap + Permohonan & Berita Acara
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowChecklist((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>Syarat Upload pppkb.kemnaker.go.id ({PP_KEMNAKER_CHECKLIST.length})</span>
          </button>
        </div>

        {/* Collapsible Kemnaker Checklist Drawer */}
        {showChecklist && (
          <div className="px-4 py-3 bg-emerald-50/70 border-b border-emerald-200 shrink-0 max-h-48 overflow-y-auto space-y-2">
            <div className="text-xs font-bold text-emerald-900">
              Checklist Kelengkapan Pengesahan Peraturan Perusahaan (Permenaker No. 28/2014)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {PP_KEMNAKER_CHECKLIST.map((item) => (
                <div
                  key={item.code}
                  className="p-2.5 bg-white rounded-xl border border-emerald-200/80 text-xs space-y-0.5"
                >
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">{item.title}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">{item.requirement}</p>
                  <div className="text-[10px] font-medium text-emerald-700">{item.legalBasis}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Collapsible Identity & Signatory Form Panel */}
        {showConfigPanel && (
          <div className="px-4 py-3 bg-white border-b border-slate-200 shrink-0 max-h-64 overflow-y-auto space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <div>
                <label className="block mb-1 text-[11px] text-slate-600">Nama Perusahaan</label>
                <input
                  type="text"
                  value={config.companyName}
                  onChange={(e) => setConfig({ ...config, companyName: e.target.value })}
                  className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] text-slate-600">NIB Perusahaan</label>
                <input
                  type="text"
                  value={config.nib}
                  onChange={(e) => setConfig({ ...config, nib: e.target.value })}
                  className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] text-slate-600">No. WLKP Online</label>
                <input
                  type="text"
                  value={config.wlkpNumber}
                  onChange={(e) => setConfig({ ...config, wlkpNumber: e.target.value })}
                  className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] text-slate-600">Jumlah Pekerja (≥10 Wajib PP)</label>
                <input
                  type="number"
                  min={1}
                  value={config.employeeCount}
                  onChange={(e) =>
                    setConfig({ ...config, employeeCount: parseInt(e.target.value, 10) || 10 })
                  }
                  className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <div>
                <label className="block mb-1 text-[11px] text-slate-600">Pimpinan Penandatangan</label>
                <input
                  type="text"
                  value={config.directorName}
                  onChange={(e) => setConfig({ ...config, directorName: e.target.value })}
                  className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] text-slate-600">Jabatan Pimpinan</label>
                <input
                  type="text"
                  value={config.directorPosition}
                  onChange={(e) => setConfig({ ...config, directorPosition: e.target.value })}
                  className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] text-slate-600">Perwakilan Pekerja 1</label>
                <input
                  type="text"
                  value={config.workerRep1Name}
                  onChange={(e) => setConfig({ ...config, workerRep1Name: e.target.value })}
                  className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] text-slate-600">Perwakilan Pekerja 2</label>
                <input
                  type="text"
                  value={config.workerRep2Name}
                  onChange={(e) => setConfig({ ...config, workerRep2Name: e.target.value })}
                  className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block mb-1 text-[11px] text-slate-600">Tanggal Penetapan</label>
                <input
                  type="date"
                  value={config.establishmentDate}
                  onChange={(e) => setConfig({ ...config, establishmentDate: e.target.value })}
                  className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] text-slate-600">Kota Penetapan</label>
                <input
                  type="text"
                  value={config.city}
                  onChange={(e) => setConfig({ ...config, city: e.target.value })}
                  className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] text-slate-600">Instansi Tujuan Pengesahan</label>
                <input
                  type="text"
                  value={config.submissionAuthority}
                  onChange={(e) => setConfig({ ...config, submissionAuthority: e.target.value })}
                  className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
                />
              </div>
            </div>
          </div>
        )}

        {/* Retina PDF Body */}
        <div className="flex-1 min-h-0 overflow-hidden">
          <UnifiedPdfPreviewViewer
            artifact={artifact}
            loading={loading}
            error={error}
            zoom={zoom}
          />
        </div>
      </div>
    </div>
  );
};

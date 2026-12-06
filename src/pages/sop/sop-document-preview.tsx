import React, { useEffect, useRef, useState } from 'react';
import { Download, Printer, RefreshCw, X } from 'lucide-react';
import { SopDocument } from './types';
import { useCompany } from '../../context/company-context';
import { buildSopCompendiumPdf, buildSopPdf } from '../../utils/pdf-sop-builder';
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

interface SopDocumentPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  sop?: SopDocument | null;
  sopsCompendium?: SopDocument[] | null;
  compendiumCategoryLabel?: string;
}

export const SopDocumentPreviewModal: React.FC<SopDocumentPreviewModalProps> = ({
  isOpen,
  onClose,
  sop = null,
  sopsCompendium = null,
  compendiumCategoryLabel = 'Semua Departemen',
}) => {
  const { company } = useCompany();
  const [artifact, setArtifact] = useState<GeneratedPdfArtifact | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [zoom, setZoom] = useState(1.0);
  const activeRef = useRef<GeneratedPdfArtifact | null>(null);

  const isCompendium = !sop && Array.isArray(sopsCompendium);

  const title = sop
    ? `${sop.code} — ${sop.title}`
    : `Daftar Induk SOP & Workflow (${compendiumCategoryLabel})`;

  const subtitle = sop
    ? `${sop.version} · ${sop.categoryLabel} · SLA ${sop.slaTotal}`
    : `${sopsCompendium?.length || 0} Dokumen SOP · Standar Kontrol ISO & Kemnaker`;

  useEffect(() => {
    if (!isOpen || (!sop && !sopsCompendium)) return;
    let mounted = true;
    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const bytes = sop
          ? buildSopPdf(sop, company)
          : buildSopCompendiumPdf(sopsCompendium || [], company, compendiumCategoryLabel);
        const filename = sop
          ? `${sop.code.replace(/[^a-zA-Z0-9_-]+/g, '_')}_${sop.version.replace(/[^a-zA-Z0-9_-]+/g, '_')}.pdf`
          : `Master_List_SOP_${compendiumCategoryLabel.replace(/[^a-zA-Z0-9_-]+/g, '_')}.pdf`;
        const next = await createPdfArtifact(bytes, filename, title);
        if (!mounted) {
          revokePdfArtifact(next);
          return;
        }
        if (activeRef.current) revokePdfArtifact(activeRef.current);
        activeRef.current = next;
        setArtifact(next);
      } catch (err: unknown) {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Gagal membuat pratinjau PDF SOP.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    run();
    return () => {
      mounted = false;
    };
  }, [isOpen, sop, sopsCompendium, company, compendiumCategoryLabel, title]);

  useEffect(() => {
    return () => {
      if (activeRef.current) {
        revokePdfArtifact(activeRef.current);
        activeRef.current = null;
      }
    };
  }, []);

  if (!isOpen || (!sop && !isCompendium)) return null;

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
      aria-label="Pratinjau PDF Dokumen SOP"
      className="fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-2 sm:p-5 print:p-0 print:bg-white"
    >
      <div className="fixed inset-0 print:hidden cursor-pointer" onClick={onClose} />

      <div className="relative w-full max-w-5xl h-[90vh] max-h-[92vh] bg-slate-100 rounded-2xl shadow-2xl overflow-hidden border border-slate-300 flex flex-col z-10">
        <div className="px-4 py-3 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold text-slate-900 truncate">{title}</h3>
            <p className="text-xs text-slate-500 truncate">{subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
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
              aria-label="Tutup Pratinjau PDF SOP"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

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

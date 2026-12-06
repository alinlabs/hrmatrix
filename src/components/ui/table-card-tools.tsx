import React from 'react';
import { Calendar, ChevronDown, FoldHorizontal, UnfoldHorizontal, ZoomIn, ZoomOut } from 'lucide-react';

export interface TableCardToolsProps {
  /** Period text displayed on the left side of the sticky tools bar */
  periodLabel: string;
  /** Optional click handler to open the period/filter modal from the tools bar */
  onPeriodClick?: () => void;
  periodTitle?: string;
  onCollapseAll?: () => void;
  onExpandAll?: () => void;
  zoomOffset: number;
  onZoomOut: () => void;
  onZoomIn: () => void;
  onResetZoom: () => void;
  minZoom?: number;
  maxZoom?: number;
  baseFontSize?: number;
  zoomOutTitle?: string;
  zoomInTitle?: string;
  resetZoomTitle?: string;
}

export const TableCardTools: React.FC<TableCardToolsProps> = ({
  periodLabel,
  onPeriodClick,
  periodTitle = 'Ganti Periode & Filter',
  onCollapseAll,
  onExpandAll,
  zoomOffset,
  onZoomOut,
  onZoomIn,
  onResetZoom,
  minZoom = -4,
  maxZoom = 4,
  baseFontSize = 11.5,
  zoomOutTitle = 'Perkecil Skala Kolom & Teks',
  zoomInTitle = 'Perbesar Skala Kolom & Teks',
  resetZoomTitle = 'Klik untuk reset skala 100%',
}) => {
  const showColumnControls = Boolean(onCollapseAll && onExpandAll);
  const scalePercent = Math.round(((baseFontSize + zoomOffset * 1) / baseFontSize) * 100);

  return (
    <div
      role="region"
      aria-label="Tools Tabel"
      data-card-tools="true"
      className="w-full flex items-center justify-between gap-2 text-[11px] sm:text-xs text-slate-600 font-medium"
    >
      <div className="flex items-center min-w-0 flex-1">
        {onPeriodClick ? (
          <button
            type="button"
            onClick={onPeriodClick}
            className="inline-flex items-center gap-1.5 min-w-0 text-[11px] sm:text-xs font-semibold text-slate-700 hover:text-blue-600 transition-colors cursor-pointer group py-0.5"
            title={periodTitle}
          >
            <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="truncate">{periodLabel}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 shrink-0 transition-colors" />
          </button>
        ) : (
          <div className="inline-flex items-center gap-1.5 min-w-0 text-[11px] sm:text-xs font-semibold text-slate-700 py-0.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate" title={periodLabel}>
              {periodLabel}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {showColumnControls && (
          <div className="flex items-center gap-0.5 border-r border-slate-300/80 pr-1.5 sm:pr-2">
            <button
              type="button"
              onClick={onCollapseAll}
              className="p-1 hover:bg-slate-200/70 active:bg-slate-200 rounded-md text-slate-600 transition-colors cursor-pointer"
              title="Ringkas Semua Kolom"
              aria-label="Ringkas Semua Kolom"
            >
              <FoldHorizontal className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onExpandAll}
              className="p-1 hover:bg-slate-200/70 active:bg-slate-200 rounded-md text-slate-600 transition-colors cursor-pointer"
              title="Perluas Semua Kolom"
              aria-label="Perluas Semua Kolom"
            >
              <UnfoldHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={onZoomOut}
            disabled={zoomOffset <= minZoom}
            className="p-1 hover:bg-slate-200/70 active:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed rounded-md text-slate-600 transition-colors cursor-pointer"
            title={zoomOutTitle}
            aria-label={zoomOutTitle}
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onResetZoom}
            className="text-[10px] font-semibold text-slate-600 hover:text-blue-600 hover:bg-slate-200/70 px-1.5 py-0.5 rounded-md transition-colors cursor-pointer min-w-[36px] text-center tabular-nums"
            title={resetZoomTitle}
            aria-label={resetZoomTitle}
          >
            {scalePercent}%
          </button>
          <button
            type="button"
            onClick={onZoomIn}
            disabled={zoomOffset >= maxZoom}
            className="p-1 hover:bg-slate-200/70 active:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed rounded-md text-slate-600 transition-colors cursor-pointer"
            title={zoomInTitle}
            aria-label={zoomInTitle}
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

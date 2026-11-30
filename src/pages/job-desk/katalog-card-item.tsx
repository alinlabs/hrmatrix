import React from 'react';
import { Trash2 } from 'lucide-react';
import { IndexJobTemplate } from './types';
import { getLevelBadgeStyle } from './utils-helper';

interface KatalogCardItemProps {
  template: IndexJobTemplate;
  onSelect: (template: IndexJobTemplate) => void;
  onDelete?: (template: IndexJobTemplate) => void;
  disabled?: boolean;
}

export const KatalogCardItem: React.FC<KatalogCardItemProps> = ({
  template,
  onSelect,
  onDelete,
  disabled = false,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(template);
    }
  };

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      onClick={() => {
        if (!disabled) onSelect(template);
      }}
      onKeyDown={handleKeyDown}
      aria-disabled={disabled}
      className={`bg-white rounded-xl shadow-2xs border border-slate-200 hover:border-blue-400 hover:shadow-sm transition-all duration-150 flex flex-col justify-between group text-left focus:outline-none focus:ring-2 focus:ring-blue-500/20 p-4 h-full ${
        disabled ? 'opacity-70 cursor-wait' : 'cursor-pointer'
      }`}
    >
      <div className="w-full space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${getLevelBadgeStyle(
              template.level
            )}`}
          >
            {template.level}
          </span>

          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (!disabled) onDelete(template);
              }}
              disabled={disabled}
              className="p-1.5 -mr-1 -mt-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
              title={`Hapus ${template.nama}`}
              aria-label={`Hapus ${template.nama}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="min-w-0">
          <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug line-clamp-2">
            {template.nama}
          </h3>
          <p className="text-[11px] text-slate-500 font-medium mt-1 truncate">
            {template.departemen}
          </p>
        </div>
      </div>
    </div>
  );
};


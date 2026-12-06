import React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../../utils/cn';

export function FormCardTopBar({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'h-[3px] w-full bg-gradient-to-r from-[#CBD5E1] via-[#E2E8F0] to-[#F3F6FA]',
        className
      )}
      aria-hidden="true"
    />
  );
}

export interface FormSectionCardProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  rightAction?: React.ReactNode;
  collapsible?: boolean;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
  children?: React.ReactNode;
}

export const FormSectionCard: React.FC<FormSectionCardProps> = ({
  title,
  description,
  rightAction,
  collapsible = false,
  isCollapsed = false,
  onToggleCollapse,
  className,
  headerClassName,
  bodyClassName,
  children,
}) => {
  const showHeader = Boolean(title || description || rightAction || collapsible);
  const showBody = (!collapsible || !isCollapsed) && Boolean(children);
  const hasRightSlot = Boolean(rightAction || collapsible);

  const renderTitleNode = () => {
    if (!title) return null;
    if (typeof title === 'string') {
      return (
        <h3 className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#000000] text-center leading-snug">
          {title}
        </h3>
      );
    }
    return (
      <div className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#000000] text-center flex items-center justify-center gap-1.5 leading-snug">
        {title}
      </div>
    );
  };

  return (
    <section
      className={cn(
        'w-full bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden',
        className
      )}
    >
      <FormCardTopBar />

      {showHeader && (
        <div
          className={cn(
            'relative px-4 sm:px-6 pt-3.5 pb-3 flex items-center justify-center min-h-[46px]',
            showBody && 'border-b border-slate-100',
            headerClassName
          )}
        >
          {collapsible ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-expanded={!isCollapsed}
              className={cn(
                'w-full flex flex-col items-center justify-center gap-0.5 text-center focus:outline-none cursor-pointer',
                rightAction ? 'px-14 sm:px-20' : 'px-8'
              )}
            >
              {renderTitleNode()}
              {description && (
                <p className="text-[11px] text-slate-500 font-normal leading-snug text-center">
                  {description}
                </p>
              )}
            </button>
          ) : title || description ? (
            <div
              className={cn(
                'w-full flex flex-col items-center justify-center gap-0.5 text-center',
                rightAction ? 'px-10 sm:px-24' : ''
              )}
            >
              {renderTitleNode()}
              {description && (
                <p className="text-[11px] text-slate-500 font-normal leading-snug text-center">
                  {description}
                </p>
              )}
            </div>
          ) : (
            <div className="w-full" />
          )}

          {hasRightSlot && (
            <div className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 flex items-center gap-1.5 shrink-0">
              {rightAction}
              {collapsible && (
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  aria-expanded={!isCollapsed}
                  aria-label={isCollapsed ? 'Buka bagian' : 'Tutup bagian'}
                  className="text-slate-400 hover:text-slate-600 transition-colors focus:outline-none p-1 rounded-lg cursor-pointer"
                >
                  {isCollapsed ? (
                    <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5" />
                  ) : (
                    <ChevronUp className="w-4 h-4 sm:w-5 sm:h-5" />
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {showBody && <div className={cn('p-4 sm:p-6', bodyClassName)}>{children}</div>}
    </section>
  );
};

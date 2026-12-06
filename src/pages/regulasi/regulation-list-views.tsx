import React from 'react';
import { ChevronRight, BookOpen, Workflow, Scale, Award } from 'lucide-react';
import { PageHeaderSubbar } from '../../context/mobile-nav-context';
import { RegulationMainTab } from './types';

interface RegulationSubbarProps {
  activeMainTab: RegulationMainTab;
  onSelectMainTab: (tab: RegulationMainTab) => void;
  onOpenSopWorkflow: () => void;
}

const SUBBAR_TABS = [
  { id: 'peraturan_perusahaan' as const, label: 'Peraturan Perusahaan', icon: BookOpen },
  { id: 'sop_workflow' as const, label: 'SOP & Workflow', icon: Workflow },
  { id: 'undang_undang' as const, label: 'Undang-Undang', icon: Scale },
  { id: 'standar_iso' as const, label: 'Standar ISO', icon: Award },
];

export const RegulationSubbar: React.FC<RegulationSubbarProps> = ({
  activeMainTab,
  onSelectMainTab,
  onOpenSopWorkflow,
}) => (
  <PageHeaderSubbar>
    <div className="flex items-center justify-between w-full px-3.5 md:px-5 overflow-x-auto no-scrollbar">
      {SUBBAR_TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = tab.id !== 'sop_workflow' && activeMainTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              if (tab.id === 'sop_workflow') {
                onOpenSopWorkflow();
                return;
              }
              onSelectMainTab(tab.id);
            }}
            className={`flex-1 flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold transition-all relative cursor-pointer px-2 text-center shrink-0 whitespace-nowrap ${
              isActive
                ? 'text-blue-600 font-bold'
                : 'text-slate-500 hover:text-slate-800 font-medium'
            }`}
          >
            <Icon
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
                isActive ? 'text-blue-600 stroke-[2.2]' : 'text-slate-400 stroke-[1.8]'
              }`}
            />
            <span>{tab.label}</span>
            {isActive && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full shadow-2xs" />
            )}
          </button>
        );
      })}
    </div>
  </PageHeaderSubbar>
);

interface RegulationListCardProps {
  meta: string;
  title: string;
  description: string;
  onClick: () => void;
}

export const RegulationListCard: React.FC<RegulationListCardProps> = ({
  meta,
  title,
  description,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full bg-white rounded-xl border border-slate-200/90 p-4 sm:p-4.5 text-left flex items-center justify-between gap-3.5 shadow-2xs hover:border-blue-300 hover:bg-slate-50/50 transition-all cursor-pointer group"
  >
    <div className="space-y-1 min-w-0 flex-1">
      <div className="text-[11px] font-medium text-slate-500 truncate">{meta}</div>
      <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
        {title}
      </h3>
      <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{description}</p>
    </div>
    <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-blue-600 group-hover:bg-blue-50 transition-colors shrink-0">
      <ChevronRight className="w-4 h-4" />
    </div>
  </button>
);

interface RegulationEmptyStateProps {
  title: string;
  description: string;
  onReset: () => void;
}

export const RegulationEmptyState: React.FC<RegulationEmptyStateProps> = ({
  title,
  description,
  onReset,
}) => (
  <div className="p-10 text-center bg-white rounded-2xl border border-slate-200/90 space-y-2.5 shadow-2xs">
    <h3 className="text-sm font-bold text-slate-900">{title}</h3>
    <p className="text-xs text-slate-500 max-w-md mx-auto">{description}</p>
    <button
      type="button"
      onClick={onReset}
      className="px-4 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
    >
      Reset Pencarian
    </button>
  </div>
);

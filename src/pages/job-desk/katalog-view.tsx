import React from 'react';
import { Briefcase } from 'lucide-react';
import { IndexJobTemplate } from './types';
import { KatalogCardItem } from './katalog-card-item';
import { InitialEmptyCard } from '../../components/ui/initial-empty-card';
import { RouteLoadingIndicator } from '../../components/ui/route-loading-indicator';
import emptyJobdeskAnimation from '../../assets/animations/empty-jobdesk.json';

interface KatalogViewProps {
  templates: IndexJobTemplate[];
  isLoading: boolean;
  isLoadingDetail: boolean;
  onSelectTemplate: (template: IndexJobTemplate) => void;
  onDeleteTemplate?: (template: IndexJobTemplate) => void;
  onAddPosition: () => void;
}

export const KatalogView: React.FC<KatalogViewProps> = ({
  templates,
  isLoading,
  isLoadingDetail,
  onSelectTemplate,
  onDeleteTemplate,
  onAddPosition,
}) => {
  return (
    <div className="w-full flex-1 flex flex-col space-y-4">
      {isLoading ? (
        <RouteLoadingIndicator showDelayMs={0} label="Memuat katalog job desk..." />
      ) : templates.length === 0 ? (
        <div className="mt-2 w-full flex-1 flex flex-col">
          <InitialEmptyCard
            title="Bangun Struktur Job Desk Tim!"
            description="Tentukan tugas, tanggung jawab, dan kualifikasi untuk setiap posisi di perusahaan."
            buttonText="Buat Posisi Pertama"
            ButtonIcon={Briefcase}
            onAction={onAddPosition}
            animationData={emptyJobdeskAnimation}
          />
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
          {templates.map((tpl, idx) => (
            <KatalogCardItem
              key={`${tpl.id}-${idx}`}
              template={tpl}
              onSelect={onSelectTemplate}
              onDelete={onDeleteTemplate}
              disabled={isLoadingDetail}
            />
          ))}
        </div>
      )}
    </div>
  );
};

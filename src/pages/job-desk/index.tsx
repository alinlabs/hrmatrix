import React, { useState, useMemo } from 'react';
import { JobTemplate, IndexJobTemplate } from './types';
import { filterJobTemplates } from './utils-helper';
import {
  getStoredCustomTemplates,
  saveCustomTemplate,
  deleteCustomTemplate,
  getDeletedTemplateIds,
  convertToJobIndex,
} from './storage-helper';
import { syncPositionsToJobDesks } from '../../services/position-service';
import { db } from '../../db/database';
import { JobDeskHeader } from './job-desk-header';
import { KatalogView } from './katalog-view';
import { CreateJobDeskView } from './create-job-desk-view';
import { Modal } from '../../components/ui/modal';

export function JobDesk() {
  const [search, setSearch] = useState('');

  const initialCustom = useMemo(() => getStoredCustomTemplates(), []);
  const [baseIndexTemplates, setBaseIndexTemplates] = useState<IndexJobTemplate[]>([]);
  const [customIndexTemplates, setCustomIndexTemplates] = useState<IndexJobTemplate[]>(() =>
    initialCustom.map(convertToJobIndex)
  );
  const [deletedTemplateIds, setDeletedTemplateIds] = useState<string[]>(() =>
    getDeletedTemplateIds()
  );
  const [templateCache, setTemplateCache] = useState<{
    custom?: JobTemplate[];
    masterMap?: Record<string, JobTemplate>;
  }>(() => ({
    custom: initialCustom,
  }));
  const [isLoadingMaster, setIsLoadingMaster] = useState(true);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<JobTemplate | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<IndexJobTemplate | null>(null);

  const catalogPromiseRef = React.useRef<Promise<Record<string, JobTemplate>> | null>(null);

  const loadMasterCatalog = React.useCallback((): Promise<Record<string, JobTemplate>> => {
    if (templateCache.masterMap && Object.keys(templateCache.masterMap).length > 0) {
      setIsLoadingMaster(false);
      return Promise.resolve(templateCache.masterMap);
    }
    if (!catalogPromiseRef.current) {
      catalogPromiseRef.current = import('../../data/catalogs/jobs')
        .then(({ default: baseIndex, allTemplates }) => {
          const masterMap: Record<string, JobTemplate> = {};
          if (Array.isArray(allTemplates)) {
            allTemplates.forEach((t) => {
              if (t && t.id) {
                masterMap[t.id] = t;
              }
            });
          }
          setTemplateCache((prev) => ({
            ...prev,
            masterMap,
          }));
          setBaseIndexTemplates(baseIndex);
          setIsLoadingMaster(false);
          return masterMap;
        })
        .catch((error) => {
          catalogPromiseRef.current = null;
          setIsLoadingMaster(false);
          console.error('Failed to load job index:', error);
          return {};
        });
    }
    return catalogPromiseRef.current;
  }, [templateCache.masterMap]);

  React.useEffect(() => {
    let active = true;
    loadMasterCatalog();
    syncPositionsToJobDesks()
      .then((syncedList) => {
        if (!active) return;
        setCustomIndexTemplates(syncedList.map(convertToJobIndex));
        setTemplateCache((prev) => ({ ...prev, custom: syncedList }));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [loadMasterCatalog]);

  const allIndexTemplates = useMemo(() => {
    const deletedSet = new Set(deletedTemplateIds);
    const seen = new Set<string>();
    const combined: IndexJobTemplate[] = [];

    customIndexTemplates.forEach((t) => {
      if (t && t.id && !deletedSet.has(t.id) && !seen.has(t.id)) {
        seen.add(t.id);
        combined.push(t);
      }
    });

    baseIndexTemplates.forEach((t) => {
      if (t && t.id && !deletedSet.has(t.id) && !seen.has(t.id)) {
        seen.add(t.id);
        combined.push(t);
      }
    });

    return combined;
  }, [customIndexTemplates, baseIndexTemplates, deletedTemplateIds]);

  // Save or Update Job Desk Template
  const handleSaveTemplate = async (savedTemplate: JobTemplate) => {
    saveCustomTemplate(savedTemplate);
    setDeletedTemplateIds((prev) => prev.filter((id) => id !== savedTemplate.id));

    try {
      await db.positions.put({
        id: savedTemplate.id,
        name: savedTemplate.nama,
        departmentId: savedTemplate.departemen || 'General',
      });
    } catch (e) {
      console.error('Failed to sync to db.positions', e);
    }

    setTemplateCache((prev) => {
      const existingCustom = prev.custom || [];
      return {
        ...prev,
        custom: [savedTemplate, ...existingCustom.filter((t) => t.id !== savedTemplate.id)],
      };
    });

    const newIndexItem = convertToJobIndex(savedTemplate);
    setCustomIndexTemplates((prev) => [newIndexItem, ...prev.filter((t) => t.id !== savedTemplate.id)]);
  };

  // Open Edit/Create Job Desk page directly pre-populated with template data
  const openJobDeskEditor = async (indexItem: IndexJobTemplate) => {
    const customTemplates = templateCache.custom || getStoredCustomTemplates();
    const matchedCustom = customTemplates.find((t) => t.id === indexItem.id);
    if (matchedCustom) {
      setEditingTemplate(JSON.parse(JSON.stringify(matchedCustom)));
      setIsCreateModalOpen(true);
      return;
    }

    setIsLoadingDetail(true);
    try {
      const loadedMap = await loadMasterCatalog();
      const fullTemplate: JobTemplate | undefined = loadedMap[indexItem.id];

      if (fullTemplate) {
        setEditingTemplate(JSON.parse(JSON.stringify(fullTemplate)));
        setIsCreateModalOpen(true);
      }
    } catch (error) {
      console.error('Failed to load job desk data:', error);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  // Delete template (custom or built-in) persistently
  const handleDeleteTemplate = async (id: string) => {
    deleteCustomTemplate(id);
    setDeletedTemplateIds(getDeletedTemplateIds());

    try {
      await db.positions.delete(id);
    } catch (e) {
      console.error('Failed to delete from db.positions', e);
    }

    setTemplateCache((prev) => {
      const existingCustom = prev.custom || [];
      return {
        ...prev,
        custom: existingCustom.filter((t) => t.id !== id),
      };
    });
    setCustomIndexTemplates((prev) => prev.filter((t) => t.id !== id));
    setTemplateToDelete(null);
    setIsCreateModalOpen(false);
    setEditingTemplate(null);
  };

  const filteredTemplates = useMemo(() => {
    return filterJobTemplates(allIndexTemplates, search);
  }, [allIndexTemplates, search]);

  if (isCreateModalOpen) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <CreateJobDeskView
          initialData={editingTemplate}
          onBack={() => {
            setIsCreateModalOpen(false);
            setEditingTemplate(null);
          }}
          onSave={(template) => {
            handleSaveTemplate(template);
            setIsCreateModalOpen(false);
            setEditingTemplate(null);
          }}
          onDelete={handleDeleteTemplate}
          indexTemplates={allIndexTemplates}
        />
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-3 sm:space-y-4">
      <JobDeskHeader
        search={search}
        onSearchChange={setSearch}
        onAddPosition={() => {
          setEditingTemplate(null);
          setIsCreateModalOpen(true);
        }}
      />

      <KatalogView
        templates={filteredTemplates}
        isLoading={isLoadingMaster && allIndexTemplates.length === 0}
        isLoadingDetail={isLoadingDetail}
        onSelectTemplate={openJobDeskEditor}
        onDeleteTemplate={(tpl) => setTemplateToDelete(tpl)}
        onAddPosition={() => {
          setEditingTemplate(null);
          setIsCreateModalOpen(true);
        }}
      />

      <Modal
        isOpen={Boolean(templateToDelete)}
        onClose={() => setTemplateToDelete(null)}
        contentClassName="sm:max-w-md p-0 overflow-hidden"
      >
        {templateToDelete && (
          <div className="p-5 sm:p-6 space-y-4">
            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-slate-900">Hapus Job Desk</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Yakin ingin menghapus job desk <span className="font-semibold text-slate-900">{templateToDelete.nama}</span> dari katalog?
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTemplateToDelete(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Batalkan
              </button>
              <button
                type="button"
                onClick={() => handleDeleteTemplate(templateToDelete.id)}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 rounded-lg hover:bg-rose-700 transition-colors shadow-2xs cursor-pointer"
              >
                Hapus
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default JobDesk;

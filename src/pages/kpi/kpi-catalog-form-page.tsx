import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { AlertCircle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../../db/database';
import { useCompany } from '../../context/company-context';
import {
  PageHeaderTitle,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { FormSectionCard, FormHeaderActions, FormSaveBar, Input, Textarea, RouteLoadingIndicator } from '../../components/ui';
import { scrollToTop } from '../../components/layout/scroll-to-top';

export function KPICatalogFormPage() {
  const navigate = useNavigate();
  const { kpiId } = useParams<{ kpiId?: string }>();
  const isEdit = Boolean(kpiId);
  const { requireCompanyRegistration } = useCompany();

  const editingTemplate = useLiveQuery(
    () => (kpiId ? db.kpiTemplates.get(kpiId) : undefined),
    [kpiId]
  );

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    minimumScore: 75,
    weight: 20,
    measurementBase: '',
  });
  const [initialized, setInitialized] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    scrollToTop(false);
  }, []);

  useEffect(() => {
    if (isEdit && editingTemplate && !initialized) {
      setFormData({
        name: editingTemplate.name,
        description: editingTemplate.description || '',
        minimumScore:
          editingTemplate.minimumScore !== undefined
            ? editingTemplate.minimumScore
            : editingTemplate.targetDefault || 75,
        weight: editingTemplate.weight || 0,
        measurementBase: editingTemplate.measurementBase || '',
      });
      setInitialized(true);
    }
  }, [isEdit, editingTemplate, initialized]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);

    if (
      !requireCompanyRegistration(undefined, {
        title: 'Daftarkan Perusahaan Terlebih Dahulu',
        message:
          'Anda sedang dalam mode eksplorasi. Daftarkan profil perusahaan Anda terlebih dahulu untuk mengelola katalog KPI Umum.',
      })
    ) {
      return;
    }

    if (!formData.name.trim()) {
      setErrorMsg('Nama indikator KPI wajib diisi.');
      return;
    }
    if (!formData.measurementBase.trim()) {
      setErrorMsg('Dasar ukur indikator KPI wajib diisi.');
      return;
    }

    setIsSubmitting(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      if (isEdit && kpiId) {
        await db.kpiTemplates.update(kpiId, {
          name: formData.name.trim(),
          description: formData.description.trim(),
          minimumScore: Number(formData.minimumScore),
          weight: Number(formData.weight),
          measurementBase: formData.measurementBase.trim(),
          category: 'Umum',
          isGeneral: true,
          updatedAt: today,
        });
      } else {
        const newId = `tpl-gen-${uuidv4().slice(0, 8)}`;
        await db.kpiTemplates.add({
          id: newId,
          name: formData.name.trim(),
          description: formData.description.trim(),
          minimumScore: Number(formData.minimumScore),
          weight: Number(formData.weight),
          measurementBase: formData.measurementBase.trim(),
          category: 'Umum',
          isGeneral: true,
          createdAt: today,
          updatedAt: today,
        });
      }
      navigate('/kpi/katalog-umum');
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menyimpan indikator KPI.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!kpiId) return;
    if (
      !requireCompanyRegistration(undefined, {
        title: 'Daftarkan Perusahaan Terlebih Dahulu',
        message: 'Daftarkan profil perusahaan Anda terlebih dahulu untuk menghapus indikator KPI.',
      })
    ) {
      return;
    }
    await db.kpiTemplates.delete(kpiId);
    navigate('/kpi/katalog-umum');
  };

  if (isEdit && editingTemplate === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Edit KPI Umum"
          subtitle="Master standar evaluasi kinerja"
          onBack={() => navigate('/kpi/katalog-umum')}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat indikator KPI..." />
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <HideBottomNav />

      <PageHeaderTitle
        title={isEdit ? 'Edit KPI Umum' : 'Tambah KPI Umum'}
        subtitle="Master standar evaluasi kinerja"
        onBack={() => navigate('/kpi/katalog-umum')}
        hideHamburger={true}
      />

      {isEdit && editingTemplate && (
        <FormHeaderActions
          onDelete={() => setConfirmDelete(true)}
          confirmingDelete={confirmDelete}
          onConfirmDelete={handleDelete}
          onCancelDelete={() => setConfirmDelete(false)}
          deleteDisabled={isSubmitting}
          deleteTitle="Hapus indikator KPI"
        />
      )}

      <form id="kpi-catalog-form" onSubmit={handleSubmit} className="w-full space-y-5">
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <FormSectionCard title="Detail Indikator KPI Umum">
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="sm:col-span-2">
                <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                  Nama Indikator KPI <span className="text-rose-500">*</span>
                </label>
                <Input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-[#f3f6fa] border-slate-200 rounded-xl text-xs"
                  required
                />
              </div>

              <div>
                <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                  Minimum Skor (0-100) <span className="text-rose-500">*</span>
                </label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={formData.minimumScore}
                  onChange={(e) =>
                    setFormData({ ...formData, minimumScore: Number(e.target.value) })
                  }
                  className="bg-[#f3f6fa] border-slate-200 rounded-xl text-xs"
                  required
                />
              </div>

              <div>
                <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                  Bobot KPI (%) <span className="text-rose-500">*</span>
                </label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: Number(e.target.value) })}
                  className="bg-[#f3f6fa] border-slate-200 rounded-xl text-xs"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                Dasar Ukur <span className="text-rose-500">*</span>
              </label>
              <Input
                type="text"
                value={formData.measurementBase}
                onChange={(e) =>
                  setFormData({ ...formData, measurementBase: e.target.value })
                }
                className="bg-[#f3f6fa] border-slate-200 rounded-xl text-xs"
                required
              />
            </div>

            <div>
              <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                Deskripsi &amp; Tata Cara Penilaian
              </label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="bg-[#f3f6fa] border-slate-200 rounded-xl text-xs min-h-[100px]"
              />
            </div>
          </div>
        </FormSectionCard>
      </form>

      <FormSaveBar
        type="submit"
        form="kpi-catalog-form"
        label={isEdit ? 'Simpan' : 'Simpan Indikator'}
        loading={isSubmitting}
      />
    </div>
  );
}

export default KPICatalogFormPage;

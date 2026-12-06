import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Plus, Trash2, ArrowUp, ArrowDown, FileText, Workflow } from 'lucide-react';
import {
  PageHeaderTitle,
  PageHeaderSubbar,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { FormSectionCard, FormHeaderActions, FormSaveBar } from '../../components/ui';
import { scrollToTop } from '../../components/layout/scroll-to-top';
import { STANDARD_SOP_DATA } from '../../data/catalogs/sop';
import { SopDocument, SopStep, SOP_CATEGORIES_META } from './types';
import { getCustomSops, saveCustomSop, deleteCustomSop } from './sop-storage';

interface EditableStep {
  id: string;
  title: string;
  actor: string;
  sla: string;
  actionDetail: string;
  inputDocsText: string;
  outputArtifact: string;
  decisionRule: string;
}

type SopFormTab = 'info' | 'steps';

const createEmptyEditableStep = (index: number): EditableStep => ({
  id: `step-${Date.now()}-${index}`,
  title: '',
  actor: 'HR Operations',
  sla: '1 Hari Kerja',
  actionDetail: '',
  inputDocsText: '',
  outputArtifact: '',
  decisionRule: '',
});

function resolveSopBasePath(pathname: string): string {
  if (pathname.startsWith('/legal/sop-workflow')) return '/legal/sop-workflow';
  if (pathname.startsWith('/legal/sop')) return '/legal/sop';
  if (pathname.startsWith('/regulasi/sop-workflow')) return '/regulasi/sop-workflow';
  if (pathname.startsWith('/sop-workflow')) return '/sop-workflow';
  if (pathname.startsWith('/workflow')) return '/workflow';
  return '/sop';
}

export const SopFormPage: React.FC = () => {
  const { sopId } = useParams<{ sopId?: string }>();
  const [searchParams] = useSearchParams();
  const duplicateFromId = searchParams.get('duplicate');
  const navigate = useNavigate();
  const location = useLocation();
  const basePath = resolveSopBasePath(location.pathname);

  const isEditMode = Boolean(sopId);

  const initialDoc = useMemo<SopDocument | null>(() => {
    const customList = getCustomSops();
    const all = [...customList, ...STANDARD_SOP_DATA];
    if (sopId) {
      return all.find((s) => s.id === sopId) || null;
    }
    if (duplicateFromId) {
      const src = all.find((s) => s.id === duplicateFromId);
      if (!src) return null;
      return {
        ...JSON.parse(JSON.stringify(src)),
        id: `sop-custom-${Date.now()}`,
        code: `${src.code}-INT`,
        version: 'Rev. 1.0',
        title: `${src.title} (Internal)`,
        isCustom: true,
      };
    }
    return null;
  }, [sopId, duplicateFromId]);

  const isEditingCustom = Boolean(isEditMode && initialDoc?.isCustom);

  const [activeTab, setActiveTab] = useState<SopFormTab>('info');
  const [code, setCode] = useState('SOP-CUSTOM-001');
  const [version, setVersion] = useState('Rev. 1.0');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<SopDocument['category']>('HR_PERSONALIA');
  const [ownerRole, setOwnerRole] = useState('HR Manager');
  const [crossDepartmentsText, setCrossDepartmentsText] = useState('HR Operations, Finance, IT');
  const [frequency, setFrequency] = useState('Sesuai Kebutuhan / Insidental');
  const [slaTotal, setSlaTotal] = useState('3 Hari Kerja');
  const [objective, setObjective] = useState('');
  const [scope, setScope] = useState('');
  const [legalBasisText, setLegalBasisText] = useState(
    'UU No. 27 Tahun 2026 tentang Pelindungan Ketenagakerjaan\nPeraturan Perusahaan Berlaku'
  );
  const [exceptions, setExceptions] = useState(
    'Keadaan mendesak wajib mendapat persetujuan tertulis HR Manager dan Direksi.'
  );
  const [steps, setSteps] = useState<EditableStep[]>([createEmptyEditableStep(1)]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    scrollToTop();
    setErrorMsg(null);
    if (initialDoc) {
      setCode(initialDoc.code);
      setVersion(initialDoc.version);
      setTitle(initialDoc.title);
      setCategory(initialDoc.category);
      setOwnerRole(initialDoc.ownerRole);
      setCrossDepartmentsText((initialDoc.crossDepartments || []).join(', '));
      setFrequency(initialDoc.frequency || 'Sesuai Kebutuhan / Insidental');
      setSlaTotal(initialDoc.slaTotal);
      setObjective(initialDoc.objective);
      setScope(initialDoc.scope);
      setLegalBasisText(initialDoc.legalBasis.join('\n'));
      setExceptions(initialDoc.exceptions);
      setSteps(
        initialDoc.steps.map((s, idx) => ({
          id: s.id || `step-${Date.now()}-${idx}`,
          title: s.title,
          actor: s.actor,
          sla: s.sla,
          actionDetail: s.actionDetail,
          inputDocsText: s.inputDocs.join(', '),
          outputArtifact: s.outputArtifact,
          decisionRule: s.decisionRule || '',
        }))
      );
    } else if (!isEditMode) {
      const randomNum = String(Math.floor(100 + Math.random() * 899));
      setCode(`SOP-INT-${randomNum}`);
      setVersion('Rev. 1.0');
      setTitle('');
      setCategory('HR_PERSONALIA');
      setOwnerRole('HR Manager');
      setCrossDepartmentsText('HR Operations, Finance, IT');
      setFrequency('Sesuai Kebutuhan / Insidental');
      setSlaTotal('3 Hari Kerja');
      setObjective('');
      setScope('Berlaku untuk seluruh unit kerja dan karyawan perusahaan.');
      setLegalBasisText(
        'UU No. 27 Tahun 2026 tentang Pelindungan Ketenagakerjaan\nPeraturan Perusahaan Berlaku'
      );
      setExceptions(
        'Pengecualian operasional mendesak wajib mendapat persetujuan tertulis Pimpinan Unit & HR Manager.'
      );
      setSteps([createEmptyEditableStep(1), createEmptyEditableStep(2)]);
    }
  }, [initialDoc, isEditMode]);

  const handleBack = () => {
    if (isEditMode && sopId) {
      navigate(`${basePath}/${sopId}`);
    } else if (duplicateFromId) {
      navigate(`${basePath}/${duplicateFromId}`);
    } else {
      navigate(basePath);
    }
  };

  const handleStepChange = (index: number, field: keyof EditableStep, value: string) => {
    setSteps((prev) =>
      prev.map((step, idx) => (idx === index ? { ...step, [field]: value } : step))
    );
  };

  const handleMoveStep = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= steps.length) return;
    setSteps((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return copy;
    });
  };

  const handleAddStep = () => {
    setSteps((prev) => [...prev, createEmptyEditableStep(prev.length + 1)]);
  };

  const handleRemoveStep = (index: number) => {
    if (steps.length <= 1) return;
    setSteps((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleDelete = () => {
    if (!sopId || !isEditingCustom) return;
    deleteCustomSop(sopId);
    navigate(basePath, { replace: true });
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!title.trim()) {
      setActiveTab('info');
      setErrorMsg('Judul SOP & Workflow wajib diisi.');
      return;
    }

    const validSteps: SopStep[] = steps
      .filter((s) => s.title.trim() && s.actionDetail.trim())
      .map((s, idx) => ({
        id: s.id,
        stepNumber: idx + 1,
        title: s.title.trim(),
        actor: s.actor.trim() || ownerRole.trim() || 'HR Operations',
        sla: s.sla.trim() || '1 Hari Kerja',
        actionDetail: s.actionDetail.trim(),
        inputDocs: s.inputDocsText
          .split(',')
          .map((d) => d.trim())
          .filter(Boolean),
        outputArtifact: s.outputArtifact.trim() || 'Dokumen / Status Terverifikasi',
        ...(s.decisionRule.trim() ? { decisionRule: s.decisionRule.trim() } : {}),
      }));

    if (validSteps.length === 0) {
      setActiveTab('steps');
      setErrorMsg('Minimal harus terdapat 1 tahap workflow dengan judul dan rincian prosedur.');
      return;
    }

    const catMeta = SOP_CATEGORIES_META.find((c) => c.id === category);
    const todayFormatted = new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

    const targetId =
      isEditMode && initialDoc?.isCustom
        ? initialDoc.id
        : initialDoc?.id && !isEditMode
          ? initialDoc.id
          : `sop-custom-${Date.now()}`;

    const savedDoc: SopDocument = {
      id: targetId,
      code: code.trim() || 'SOP-CUSTOM',
      version: version.trim() || 'Rev. 1.0',
      effectiveDate: initialDoc?.effectiveDate || todayFormatted,
      title: title.trim(),
      category,
      categoryLabel: catMeta?.label || 'SOP Operasional',
      ownerRole: ownerRole.trim() || 'HR Manager',
      crossDepartments: crossDepartmentsText
        .split(',')
        .map((d) => d.trim())
        .filter(Boolean),
      frequency: frequency.trim() || 'Sesuai Kebutuhan',
      slaTotal: slaTotal.trim() || '3 Hari Kerja',
      objective:
        objective.trim() ||
        `Menstandarkan alur kerja ${title.trim()} agar berjalan tertib, akuntabel, dan sesuai regulasi.`,
      scope: scope.trim() || 'Berlaku bagi seluruh unit kerja perusahaan.',
      legalBasis: legalBasisText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      rolesRaci: initialDoc?.rolesRaci?.length
        ? initialDoc.rolesRaci
        : [
            {
              role: ownerRole.trim() || 'HR Manager',
              responsibility: 'A',
              note: 'Menyetujui dan mengawasi kepatuhan pelaksanaan SOP.',
            },
            {
              role: validSteps[0]?.actor || 'PIC Operasional',
              responsibility: 'R',
              note: 'Menjalankan tahapan alur kerja sesuai SLA.',
            },
          ],
      steps: validSteps,
      kpiMetrics: initialDoc?.kpiMetrics?.length
        ? initialDoc.kpiMetrics
        : [`100% pelaksanaan alur selesai dalam SLA ${slaTotal.trim() || '3 Hari Kerja'}.`],
      exceptions:
        exceptions.trim() ||
        'Pengecualian operasional wajib mendapat persetujuan tertulis penanggung jawab SOP.',
      isCustom: true,
      updatedAt: new Date().toISOString(),
    };

    saveCustomSop(savedDoc);
    navigate(`${basePath}/${savedDoc.id}`, { replace: true });
  };

  if (isEditMode && !initialDoc) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle
          title="Edit SOP"
          subtitle="Dokumen tidak ditemukan"
          onBack={() => navigate(basePath)}
          hideHamburger={true}
        />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">Dokumen SOP tidak ditemukan</h2>
          <button
            type="button"
            onClick={() => navigate(basePath)}
            className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-xl cursor-pointer"
          >
            Kembali ke Direktori SOP
          </button>
        </div>
      </div>
    );
  }

  const selectableCategories = SOP_CATEGORIES_META.filter((c) => c.id !== 'ALL');

  return (
    <form onSubmit={handleSubmit} className="w-full flex-1 flex flex-col space-y-5">
      <PageHeaderTitle
        title={isEditMode ? 'Edit SOP' : duplicateFromId ? 'Sesuaikan SOP' : 'Buat SOP Baru'}
        subtitle="Prosedur & alur kerja"
        onBack={handleBack}
        hideHamburger={true}
      />
      <HideBottomNav />
      {isEditingCustom && (
        <FormHeaderActions
          onDelete={() => setConfirmingDelete(true)}
          confirmingDelete={confirmingDelete}
          onConfirmDelete={handleDelete}
          onCancelDelete={() => setConfirmingDelete(false)}
          deleteTitle="Hapus SOP kustom"
        />
      )}

      <PageHeaderSubbar>
        <div className="flex items-center w-full px-3.5 md:px-5 overflow-x-auto no-scrollbar">
          {[
            { id: 'info' as const, label: 'Informasi SOP', icon: FileText },
            { id: 'steps' as const, label: `Alur Workflow (${steps.length})`, icon: Workflow },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold relative transition-all cursor-pointer px-3 whitespace-nowrap shrink-0 ${
                  isActive ? 'text-blue-600 font-bold' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>{tab.label}</span>
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full" />
                )}
              </button>
            );
          })}
        </div>
      </PageHeaderSubbar>

      {errorMsg && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
          {errorMsg}
        </div>
      )}

      {isEditMode && initialDoc && !initialDoc.isCustom && (
        <div className="p-3.5 bg-blue-50 border border-blue-200 text-blue-800 rounded-xl text-xs">
          SOP standar katalog ini akan disimpan sebagai salinan <strong>SOP Kustom Internal</strong>{' '}
          baru saat Anda menekan Simpan SOP.
        </div>
      )}

      {activeTab === 'info' && (
        <FormSectionCard title="Identitas Dokumen SOP">
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Kode SOP
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Kategori Departemen
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SopDocument['category'])}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
                >
                  {selectableCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Revisi
                </label>
                <input
                  type="text"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Judul SOP & Workflow <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Penanggung Jawab SOP
                </label>
                <input
                  type="text"
                  value={ownerRole}
                  onChange={(e) => setOwnerRole(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Estimasi Total SLA
                </label>
                <input
                  type="text"
                  value={slaTotal}
                  onChange={(e) => setSlaTotal(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Koordinasi Lintas Departemen (pisahkan koma)
                </label>
                <input
                  type="text"
                  value={crossDepartmentsText}
                  onChange={(e) => setCrossDepartmentsText(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Frekuensi Pelaksanaan
                </label>
                <input
                  type="text"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Tujuan SOP
                </label>
                <textarea
                  rows={3}
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900 resize-y"
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Ruang Lingkup
                </label>
                <textarea
                  rows={3}
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900 resize-y"
                />
              </div>
            </div>

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Dasar Hukum / Standar (1 baris per poin)
              </label>
              <textarea
                rows={3}
                value={legalBasisText}
                onChange={(e) => setLegalBasisText(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900 resize-y"
              />
            </div>

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Ketentuan Pengecualian & Eskalasi
              </label>
              <textarea
                rows={2}
                value={exceptions}
                onChange={(e) => setExceptions(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900 resize-y"
              />
            </div>
          </div>
        </FormSectionCard>
      )}

      {activeTab === 'steps' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-blue-900">
              Tahapan Alur Workflow ({steps.length} Tahap)
            </h3>
            <button
              type="button"
              onClick={handleAddStep}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Tahap</span>
            </button>
          </div>

          {steps.map((step, idx) => (
            <FormSectionCard
              key={step.id}
              title={`Tahap ${String(idx + 1).padStart(2, '0')}`}
              rightAction={
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMoveStep(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                    title="Geser ke atas"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveStep(idx, 1)}
                    disabled={idx === steps.length - 1}
                    className="p-1.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                    title="Geser ke bawah"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  {steps.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveStep(idx)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                      title="Hapus tahap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              }
            >
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-3">
                    <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                      Judul Tahap <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={step.title}
                      onChange={(e) => handleStepChange(idx, 'title', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                      PIC / Aktor
                    </label>
                    <input
                      type="text"
                      value={step.actor}
                      onChange={(e) => handleStepChange(idx, 'actor', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                      SLA Tahap
                    </label>
                    <input
                      type="text"
                      value={step.sla}
                      onChange={(e) => handleStepChange(idx, 'sla', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                      Output / Deliverable
                    </label>
                    <input
                      type="text"
                      value={step.outputArtifact}
                      onChange={(e) => handleStepChange(idx, 'outputArtifact', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Instruksi Prosedur Kerja <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={step.actionDetail}
                    onChange={(e) => handleStepChange(idx, 'actionDetail', e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900 resize-y"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                      Input Dokumen (pisahkan koma)
                    </label>
                    <input
                      type="text"
                      value={step.inputDocsText}
                      onChange={(e) => handleStepChange(idx, 'inputDocsText', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                      Aturan Eskalasi / Percabangan (Opsional)
                    </label>
                    <input
                      type="text"
                      value={step.decisionRule}
                      onChange={(e) => handleStepChange(idx, 'decisionRule', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
                    />
                  </div>
                </div>
              </div>
            </FormSectionCard>
          ))}
        </div>
      )}

      <FormSaveBar label="Simpan SOP" onClick={() => handleSubmit()} />
    </form>
  );
};

import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { Modal } from '../../components/ui/modal';
import { SopDocument, SopStep, SOP_CATEGORIES_META } from './types';

interface SopEditorModalProps {
  isOpen: boolean;
  initialDoc: SopDocument | null;
  onClose: () => void;
  onSave: (doc: SopDocument) => void;
}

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

export const SopEditorModal: React.FC<SopEditorModalProps> = ({
  isOpen,
  initialDoc,
  onClose,
  onSave,
}) => {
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

  useEffect(() => {
    if (!isOpen) return;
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
    } else {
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
  }, [isOpen, initialDoc]);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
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
      setErrorMsg('Minimal harus terdapat 1 tahap workflow dengan judul dan rincian prosedur.');
      return;
    }

    const catMeta = SOP_CATEGORIES_META.find((c) => c.id === category);
    const todayFormatted = new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

    const savedDoc: SopDocument = {
      id: initialDoc?.id || `sop-custom-${Date.now()}`,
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

    onSave(savedDoc);
  };

  const selectableCategories = SOP_CATEGORIES_META.filter((c) => c.id !== 'ALL');

  return (
    <Modal isOpen={isOpen} onClose={onClose} contentClassName="sm:max-w-2xl" fixedHeight={true}>
      <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
        {/* Header */}
        <div className="flex justify-between items-center p-4 sm:p-5 border-b border-slate-100 shrink-0">
          <div className="min-w-0">
            <h3 className="font-bold text-sm sm:text-base text-slate-900 truncate">
              {initialDoc ? 'Edit SOP & Workflow Kustom' : 'Buat SOP & Workflow Baru'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              Susun prosedur standar dan alur persetujuan internal perusahaan
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
            title="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0 space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl font-medium">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Kode SOP</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="SOP-HR-101"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SopDocument['category'])}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
              >
                {selectableCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Revisi</label>
              <input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="Rev. 1.0"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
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
              placeholder="Contoh: Prosedur Pengajuan Reimbursement Perjalanan Dinas"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Penanggung Jawab SOP</label>
              <input
                type="text"
                value={ownerRole}
                onChange={(e) => setOwnerRole(e.target.value)}
                placeholder="HR & Finance Manager"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Estimasi Total SLA</label>
              <input
                type="text"
                value={slaTotal}
                onChange={(e) => setSlaTotal(e.target.value)}
                placeholder="3 Hari Kerja"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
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
                placeholder="HR, Finance, Operasional, IT"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Frekuensi Pelaksanaan</label>
              <input
                type="text"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                placeholder="Harian / Bulanan / Per Kejadian"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Tujuan & Ruang Lingkup</label>
            <textarea
              rows={2}
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="Jelaskan tujuan utama penerapan prosedur ini..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900 resize-none"
            />
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Dasar Hukum / Standar (1 baris per poin)
            </label>
            <textarea
              rows={2}
              value={legalBasisText}
              onChange={(e) => setLegalBasisText(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900 resize-none"
            />
          </div>

          {/* Workflow Steps Builder */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                Tahapan Alur Workflow ({steps.length} Tahap)
              </span>
              <button
                type="button"
                onClick={handleAddStep}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-[11px] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Tahap</span>
              </button>
            </div>

            <div className="space-y-3">
              {steps.map((step, idx) => (
                <div
                  key={step.id}
                  className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-200/90 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-slate-800 text-[11px] tabular-nums">
                      TAHAP {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMoveStep(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                        title="Geser ke atas"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveStep(idx, 1)}
                        disabled={idx === steps.length - 1}
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                        title="Geser ke bawah"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      {steps.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveStep(idx)}
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Hapus tahap"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        value={step.title}
                        onChange={(e) => handleStepChange(idx, 'title', e.target.value)}
                        placeholder="Judul tahap workflow (misal: Verifikasi Nota oleh Finance)"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        value={step.actor}
                        onChange={(e) => handleStepChange(idx, 'actor', e.target.value)}
                        placeholder="PIC / Aktor"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        value={step.sla}
                        onChange={(e) => handleStepChange(idx, 'sla', e.target.value)}
                        placeholder="SLA (misal: 1 Hari Kerja)"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        value={step.outputArtifact}
                        onChange={(e) => handleStepChange(idx, 'outputArtifact', e.target.value)}
                        placeholder="Output / Hasil tahap"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
                      />
                    </div>
                  </div>

                  <textarea
                    rows={2}
                    value={step.actionDetail}
                    onChange={(e) => handleStepChange(idx, 'actionDetail', e.target.value)}
                    placeholder="Instruksi prosedur kerja yang harus dilakukan pada tahap ini..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900 resize-none"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={step.inputDocsText}
                      onChange={(e) => handleStepChange(idx, 'inputDocsText', e.target.value)}
                      placeholder="Input dokumen (pisahkan dengan koma)"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
                    />
                    <input
                      type="text"
                      value={step.decisionRule}
                      onChange={(e) => handleStepChange(idx, 'decisionRule', e.target.value)}
                      placeholder="Aturan eskalasi / kondisi percabangan (opsional)"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:border-blue-500 text-slate-900"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-100 shrink-0 bg-white flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-2xs cursor-pointer"
          >
            Simpan SOP & Workflow
          </button>
        </div>
      </form>
    </Modal>
  );
};

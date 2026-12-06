import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { v4 as uuidv4 } from 'uuid';
import {
  X,
  Info,
  ShieldCheck,
  Building2,
  Headphones,
  Stethoscope,
  ChevronDown,
  Check,
  AlertCircle,
} from 'lucide-react';
import { ShiftPattern } from '../../types';
import {
  Input,
  FormSectionCard,
  FormHeaderActions,
  FormSaveBar,
} from '../../components/ui';
import {
  PageHeaderTitle,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { useScrollToTop } from '../../components/layout/scroll-to-top';
import { RouteLoadingIndicator } from '../../components/ui/route-loading-indicator';
import {
  getAttendanceConfig,
  saveAttendanceConfig,
  FIVE_DEFAULT_SHIFTS,
} from '../../services/attendance-config-service';
import { getShiftBadgeClasses, getShiftBadgeStyle } from './utils-helper';
import { buildRotationTemplates } from './utils-rotation-templates';
import { RotationTemplate } from './types';

export function JadwalPatternFormPage() {
  useScrollToTop();
  const navigate = useNavigate();
  const location = useLocation();
  const { patternId } = useParams<{ patternId: string }>();
  const isEdit = Boolean(patternId);
  const backTo =
    (location.state as { backTo?: string } | null)?.backTo || '/jadwal?tab=pengaturan';

  const activeConfig = useLiveQuery(() => getAttendanceConfig(), []);
  const hydratedRef = useRef<string | null>(null);

  const [patternFormData, setPatternFormData] = useState<Partial<ShiftPattern>>({
    name: '',
    cycle: [],
  });
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [isPatternGuideOpen, setIsPatternGuideOpen] = useState(false);
  const [isTemplateDropdownOpen, setIsTemplateDropdownOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const availableShifts = useMemo(
    () =>
      activeConfig?.shifts && activeConfig.shifts.length > 0
        ? activeConfig.shifts
        : FIVE_DEFAULT_SHIFTS,
    [activeConfig]
  );

  const nonOffShifts = useMemo(
    () =>
      availableShifts.filter(
        (s) =>
          !s.isOff &&
          s.code?.toUpperCase() !== 'OFF' &&
          s.id !== 'shift-off' &&
          !s.name?.toLowerCase().includes('libur')
      ),
    [availableShifts]
  );

  const pagiShift = useMemo(
    () =>
      nonOffShifts.find(
        (s) =>
          s.code?.toUpperCase() === 'PAGI' ||
          s.code?.toUpperCase() === 'P' ||
          s.name?.toUpperCase().includes('PAGI')
      ),
    [nonOffShifts]
  );

  const siangShift = useMemo(
    () =>
      nonOffShifts.find(
        (s) =>
          s.code?.toUpperCase() === 'SIANG' ||
          s.code?.toUpperCase() === 'S' ||
          s.code?.toUpperCase() === 'SORE' ||
          s.name?.toUpperCase().includes('SIANG') ||
          s.name?.toUpperCase().includes('SORE')
      ),
    [nonOffShifts]
  );

  const malamShift = useMemo(
    () =>
      nonOffShifts.find(
        (s) =>
          s.code?.toUpperCase() === 'MALAM' ||
          s.code?.toUpperCase() === 'M' ||
          s.name?.toUpperCase().includes('MALAM')
      ),
    [nonOffShifts]
  );

  const regularShift = useMemo(
    () =>
      nonOffShifts.find(
        (s) =>
          s.code?.toUpperCase().includes('REG') ||
          s.name?.toUpperCase().includes('REGULER') ||
          s.name?.toUpperCase().includes('REGULAR') ||
          s.name?.toUpperCase().includes('KANTOR')
      ) || nonOffShifts[0],
    [nonOffShifts]
  );

  const hasPagiSiangMalam = Boolean(pagiShift && siangShift && malamShift);

  const rotationTemplates = useMemo(
    () =>
      buildRotationTemplates({
        regularShift,
        nonOffShifts,
        pagiShift,
        siangShift,
        malamShift,
        includeExtendedWeeklyBlocks: true,
      }),
    [pagiShift, siangShift, malamShift, regularShift, nonOffShifts]
  );

  useEffect(() => {
    if (activeConfig === undefined) return;
    const key = patternId || 'new';
    if (hydratedRef.current === key) return;

    if (patternId) {
      const existing = (activeConfig?.shiftPatterns || []).find((p) => p.id === patternId);
      if (existing) {
        setPatternFormData({ ...existing, cycle: [...(existing.cycle || [])] });
      }
    } else {
      setPatternFormData({ name: '', cycle: [] });
    }
    hydratedRef.current = key;
  }, [activeConfig, patternId]);

  const handleApplyTemplate = (tmplId: string) => {
    setSelectedTemplateId(tmplId);
    if (!tmplId) return;
    const tmpl = rotationTemplates.find((t) => t.id === tmplId);
    if (tmpl) {
      setPatternFormData((prev) => ({
        ...prev,
        name:
          prev.name && prev.name !== '' && !rotationTemplates.some((t) => t.name === prev.name)
            ? prev.name
            : tmpl.name,
        cycle: [...tmpl.cycle],
      }));
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setErrorMsg(null);

    if (!patternFormData.name?.trim()) {
      setErrorMsg('Nama pola rotasi wajib diisi.');
      return;
    }

    try {
      setIsSaving(true);
      const currentConfig = activeConfig || (await getAttendanceConfig());
      const currentList = [...(currentConfig.shiftPatterns || [])];
      const payload: ShiftPattern = {
        id: isEdit && patternId ? patternId : uuidv4(),
        name: patternFormData.name.trim(),
        cycle: patternFormData.cycle || [],
      };

      const updated =
        isEdit && patternId
          ? currentList.map((p) => (p.id === patternId ? payload : p))
          : [...currentList, payload];

      await saveAttendanceConfig({ ...currentConfig, shiftPatterns: updated });
      navigate(backTo, { replace: true });
    } catch (err) {
      setErrorMsg('Gagal menyimpan pola rotasi: ' + (err as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!patternId) return;
    try {
      setIsSaving(true);
      const currentConfig = activeConfig || (await getAttendanceConfig());
      const updated = (currentConfig.shiftPatterns || []).filter((p) => p.id !== patternId);
      await saveAttendanceConfig({ ...currentConfig, shiftPatterns: updated });
      navigate(backTo, { replace: true });
    } catch (err) {
      setErrorMsg('Gagal menghapus pola rotasi: ' + (err as Error).message);
      setConfirmDelete(false);
    } finally {
      setIsSaving(false);
    }
  };

  const guideToggleBtn = (
    <button
      type="button"
      onClick={() => setIsPatternGuideOpen((prev) => !prev)}
      className={`h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl border inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer transition-all ${
        isPatternGuideOpen
          ? 'bg-blue-50 border-blue-300 text-blue-600'
          : 'bg-white border-slate-200 text-slate-600 hover:text-blue-600 hover:bg-slate-50'
      }`}
      title="Panduan Pola Rotasi"
    >
      <Info className="w-3.5 h-3.5 shrink-0" />
      <span className="hidden sm:inline">Panduan</span>
    </button>
  );

  if (isEdit && activeConfig === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Edit Pola Rotasi"
          subtitle="Siklus Pergantian Shift Harian"
          onBack={() => navigate(backTo)}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat formulir pola rotasi..." />
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 animate-in fade-in duration-200">
      <HideBottomNav />
      <PageHeaderTitle
        title={isEdit ? 'Edit Pola Rotasi' : 'Buat Pola Rotasi'}
        subtitle="Siklus Pergantian Shift Harian"
        onBack={() => navigate(backTo)}
        hideHamburger={true}
      />
      <FormHeaderActions
        onDelete={isEdit ? () => setConfirmDelete(true) : undefined}
        deleteDisabled={isSaving}
        confirmingDelete={confirmDelete}
        onConfirmDelete={handleDelete}
        onCancelDelete={() => setConfirmDelete(false)}
      >
        {guideToggleBtn}
      </FormHeaderActions>

      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between gap-2 text-xs font-semibold text-rose-800">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="p-0.5 text-rose-500 hover:text-rose-800 rounded cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {isPatternGuideOpen && (
        <FormSectionCard
          title="Panduan Pola Rotasi"
          rightAction={
            <button
              type="button"
              onClick={() => setIsPatternGuideOpen(false)}
              className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
            >
              Tutup Panduan
            </button>
          }
          bodyClassName="space-y-3"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Security / Satpam (24 Jam)</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                • Pola 8-Hari: <strong>2 Pagi → 2 Siang → 2 Malam → 2 OFF</strong>
                <br />• Pola 4-Hari: <strong>1 Pagi → 1 Malam → 2 OFF</strong>
              </p>
            </div>
            <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Building2 className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Produksi / Manufaktur</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                • Pola 12-Hari: <strong>3 Pagi → 3 Siang → 3 Malam → 3 OFF</strong>
                <br />• Pola Mingguan: 6 hari shift sama, 1 hari libur.
              </p>
            </div>
            <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Headphones className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Customer Support / Kasir</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                • Pola 5-Hari: <strong>2 Pagi → 2 Siang → 1 OFF</strong>
                <br />• Bergantian: <strong>Pagi → Siang → Pagi → Siang → OFF</strong>
              </p>
            </div>
            <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Stethoscope className="w-4 h-4 text-purple-600 shrink-0" />
                <span>Klinik / Tenaga Medis</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                • Pola 7-Hari: <strong>2 Pagi → 2 Siang → 1 Malam → 2 OFF</strong>
              </p>
            </div>
          </div>
          <div className="p-3 bg-amber-50/80 border border-amber-200/80 rounded-xl text-[11px] text-amber-900 leading-relaxed">
            Jika kode shift diubah dari standar (PAGI, SIANG, MALAM), opsi template otomatis tidak
            muncul. Susun pola manual dengan mengeklik tombol <strong>+ Kode Shift</strong> di
            bawah.
          </div>
        </FormSectionCard>
      )}

      <form id="jadwal-pattern-form" onSubmit={handleSubmit} className="space-y-5 w-full">
        <FormSectionCard title="Informasi Pola & Template" bodyClassName="space-y-4">
          <div className={`grid grid-cols-1 ${hasPagiSiangMalam ? 'md:grid-cols-2' : ''} gap-4 items-start`}>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Nama Pola <span className="text-rose-500">*</span>
              </label>
              <Input
                required
                value={patternFormData.name || ''}
                onChange={(e) => setPatternFormData({ ...patternFormData, name: e.target.value })}
                className="text-xs sm:text-sm"
              />
            </div>

            {hasPagiSiangMalam && (
              <div className="relative">
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Template Siklus Otomatis
                </label>
                <button
                  type="button"
                  onClick={() => setIsTemplateDropdownOpen(!isTemplateDropdownOpen)}
                  className="w-full h-10 text-xs px-3 rounded-xl border border-slate-200 bg-[#f3f6fa] hover:bg-slate-100 transition-all flex items-center justify-between cursor-pointer select-none text-left"
                >
                  <span className={selectedTemplateId ? 'font-semibold text-slate-900' : 'text-slate-600'}>
                    {selectedTemplateId
                      ? rotationTemplates.find((t) => t.id === selectedTemplateId)?.label
                      : 'Tanpa Template'}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      isTemplateDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

              {isTemplateDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setIsTemplateDropdownOpen(false)}
                  />
                  <div className="absolute left-0 right-0 z-20 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden flex flex-col max-h-72 animate-in fade-in duration-150">
                    <div className="p-1 border-b border-slate-100 bg-slate-50/50">
                      <button
                        type="button"
                        onClick={() => {
                          handleApplyTemplate('');
                          setIsTemplateDropdownOpen(false);
                        }}
                        className="w-full text-left text-[11px] px-2.5 py-1.5 hover:bg-slate-100 rounded-md text-slate-500 hover:text-slate-800 font-medium flex items-center justify-between cursor-pointer"
                      >
                        <span>Tanpa Template (Pilih Manual)</span>
                        {!selectedTemplateId && <Check className="w-3.5 h-3.5 text-blue-600" />}
                      </button>
                    </div>
                    <div className="overflow-y-auto py-1 overscroll-contain max-h-60">
                      {Object.entries(
                        rotationTemplates.reduce((acc: Record<string, RotationTemplate[]>, t) => {
                          if (!acc[t.group]) acc[t.group] = [];
                          acc[t.group].push(t);
                          return acc;
                        }, {})
                      ).map(([groupName, templates]) => (
                        <div key={groupName} className="mb-2 last:mb-0">
                          <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/30">
                            {groupName}
                          </div>
                          <div className="space-y-0.5 px-1 mt-1">
                            {templates.map((tmpl) => {
                              const isSelected = selectedTemplateId === tmpl.id;
                              return (
                                <button
                                  key={tmpl.id}
                                  type="button"
                                  onClick={() => {
                                    handleApplyTemplate(tmpl.id);
                                    setIsTemplateDropdownOpen(false);
                                  }}
                                  className={`w-full text-left px-2.5 py-2 rounded-md transition-all flex flex-col gap-0.5 cursor-pointer ${
                                    isSelected
                                      ? 'bg-blue-50 text-blue-900 border-l-2 border-blue-500 pl-2'
                                      : 'hover:bg-slate-50 text-slate-700'
                                  }`}
                                >
                                  <div className="flex items-center justify-between w-full">
                                    <span className="text-xs font-semibold">{tmpl.label}</span>
                                    {isSelected && (
                                      <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                                    )}
                                  </div>
                                  <span className="text-[10px] text-slate-400">
                                    {tmpl.description}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {selectedTemplateId &&
                (() => {
                  const activeTmpl = rotationTemplates.find((t) => t.id === selectedTemplateId);
                  if (!activeTmpl) return null;
                  const bulletPoints = activeTmpl.description
                    ? activeTmpl.description.split(',').map((item) => item.trim())
                    : [];
                  return (
                    <div className="mt-3 p-4 bg-slate-50/70 border border-slate-200 rounded-xl space-y-2">
                      <div>
                        <h4 className="font-bold text-xs sm:text-sm text-slate-900">
                          {activeTmpl.name}
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          Siklus Rotasi Terjadwal ({activeTmpl.days} Hari)
                        </p>
                      </div>
                      <ul className="space-y-1 border-t border-slate-200/70 pt-2">
                        {bulletPoints.map((point, idx) => (
                          <li key={idx} className="text-[11px] text-slate-600 flex items-start gap-2">
                            <span className="text-blue-600 font-bold">•</span>
                            <span className="first-letter:uppercase">{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })()}
            </div>
          )}
          </div>
        </FormSectionCard>

        <FormSectionCard
          title="Siklus Rotasi Harian"
          rightAction={
            <span className="text-[11px] text-slate-500 font-medium">
              {(patternFormData.cycle || []).length} Hari
            </span>
          }
          bodyClassName="space-y-3"
        >
          <div className="flex gap-1.5 flex-wrap p-3 bg-slate-50 rounded-xl border border-slate-200">
            {nonOffShifts.map((s) => (
              <button
                type="button"
                key={s.id}
                onClick={() => {
                  setPatternFormData({
                    ...patternFormData,
                    cycle: [...(patternFormData.cycle || []), s.id],
                  });
                  setSelectedTemplateId('');
                }}
                style={getShiftBadgeStyle(s.color)}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg border hover:opacity-80 transition-opacity cursor-pointer ${getShiftBadgeClasses(s.color)}`}
              >
                + {s.code}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setPatternFormData({
                  ...patternFormData,
                  cycle: [...(patternFormData.cycle || []), 'OFF'],
                });
                setSelectedTemplateId('');
              }}
              className="px-2.5 py-1 text-xs font-bold rounded-lg border bg-rose-50 text-rose-700 border-rose-200 hover:opacity-80 transition-opacity cursor-pointer"
            >
              + OFF
            </button>
          </div>

          <div className="min-h-[64px] p-3 border border-dashed border-slate-300 rounded-xl flex gap-1.5 flex-wrap items-center">
            {(patternFormData.cycle || []).length === 0 && (
              <span className="text-xs text-slate-400 italic">
                Belum ada siklus. Klik tombol kode shift di atas untuk menambahkan urutan hari.
              </span>
            )}
            {(patternFormData.cycle || []).map((c, i) => {
              const s = availableShifts.find((x) => x.id === c);
              const isOff = c === 'OFF' || s?.isOff || s?.code?.toUpperCase() === 'OFF';
              const color = isOff ? 'rose' : s?.color || 'blue';
              const codeLabel = isOff ? 'OFF' : s?.code || c;
              return (
                <div
                  key={i}
                  style={getShiftBadgeStyle(color)}
                  className={`flex items-center rounded-lg border overflow-hidden text-xs ${getShiftBadgeClasses(color)}`}
                >
                  <span className="px-1.5 py-1 font-bold border-r border-current/20 opacity-75 text-[10px]">
                    {i + 1}
                  </span>
                  <span className="px-2 py-1 font-bold text-xs">{codeLabel}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const newC = [...(patternFormData.cycle || [])];
                      newC.splice(i, 1);
                      setPatternFormData({ ...patternFormData, cycle: newC });
                    }}
                    className="px-1.5 py-1 opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </FormSectionCard>

      </form>

      <FormSaveBar
        type="submit"
        form="jadwal-pattern-form"
        label={isEdit ? 'Simpan' : 'Simpan Pola'}
        loading={isSaving}
      />
    </div>
  );
}

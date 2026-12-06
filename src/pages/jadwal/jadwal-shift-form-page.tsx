import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { v4 as uuidv4 } from 'uuid';
import { Sparkles, AlertCircle, X } from 'lucide-react';
import { WorkShift } from '../../types';
import {
  Input,
  TimePickerInput,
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

const COLOR_PRESETS = [
  { name: 'Biru', hex: '#2563EB' },
  { name: 'Hijau', hex: '#10B981' },
  { name: 'Kuning', hex: '#F59E0B' },
  { name: 'Ungu', hex: '#8B5CF6' },
  { name: 'Merah', hex: '#EF4444' },
  { name: 'Nila', hex: '#6366F1' },
  { name: 'Cyan', hex: '#0EA5E9' },
  { name: 'Pink', hex: '#EC4899' },
  { name: 'Teal', hex: '#14B8A6' },
  { name: 'Orange', hex: '#F97316' },
  { name: 'Slate', hex: '#64748B' },
];

export function JadwalShiftFormPage() {
  useScrollToTop();
  const navigate = useNavigate();
  const location = useLocation();
  const { shiftId } = useParams<{ shiftId: string }>();
  const isEdit = Boolean(shiftId);
  const backTo =
    (location.state as { backTo?: string } | null)?.backTo || '/jadwal?tab=pengaturan';

  const activeConfig = useLiveQuery(() => getAttendanceConfig(), []);
  const hydratedRef = useRef<string | null>(null);

  const [shiftFormData, setShiftFormData] = useState<Partial<WorkShift>>({
    code: '',
    name: '',
    startTime: '08:00',
    endTime: '16:00',
    breakStartTime: '12:00',
    breakEndTime: '13:00',
    color: '#2563EB',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (activeConfig === undefined) return;
    const key = shiftId || 'new';
    if (hydratedRef.current === key) return;

    const baseShifts =
      activeConfig?.shifts && activeConfig.shifts.length > 0
        ? activeConfig.shifts
        : FIVE_DEFAULT_SHIFTS;

    if (shiftId) {
      const existing = baseShifts.find((s) => s.id === shiftId);
      if (existing) {
        setShiftFormData({ ...existing });
      }
    } else {
      setShiftFormData({
        code: `SH-${baseShifts.length + 1}`,
        name: '',
        startTime: '08:00',
        endTime: '16:00',
        breakStartTime: '12:00',
        breakEndTime: '13:00',
        color: '#2563EB',
      });
    }
    hydratedRef.current = key;
  }, [activeConfig, shiftId]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setErrorMsg(null);

    if (!shiftFormData.code?.trim() || !shiftFormData.name?.trim()) {
      setErrorMsg('Kode shift dan nama shift wajib diisi.');
      return;
    }

    try {
      setIsSaving(true);
      const currentConfig = activeConfig || (await getAttendanceConfig());
      const baseShifts =
        currentConfig.shifts && currentConfig.shifts.length > 0
          ? currentConfig.shifts
          : FIVE_DEFAULT_SHIFTS;

      const startTime = shiftFormData.startTime || '00:00';
      const endTime = shiftFormData.endTime || '00:00';
      const autoCrossDay = Boolean(startTime && endTime && endTime < startTime);

      const shiftDataToSave: WorkShift = {
        id: isEdit && shiftId ? shiftId : uuidv4(),
        code: shiftFormData.code.trim().toUpperCase(),
        name: shiftFormData.name.trim(),
        startTime,
        endTime,
        breakStartTime: shiftFormData.breakStartTime || '',
        breakEndTime: shiftFormData.breakEndTime || '',
        crossDay: autoCrossDay,
        color: shiftFormData.color || '#2563EB',
        isOff: false,
      };

      const updatedShifts =
        isEdit && shiftId
          ? baseShifts.map((s) => (s.id === shiftId ? shiftDataToSave : s))
          : [...baseShifts, shiftDataToSave];

      await saveAttendanceConfig({ ...currentConfig, shifts: updatedShifts });
      navigate(backTo, { replace: true });
    } catch (err) {
      setErrorMsg('Gagal menyimpan shift: ' + (err as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!shiftId) return;
    try {
      setIsSaving(true);
      const currentConfig = activeConfig || (await getAttendanceConfig());
      const baseShifts =
        currentConfig.shifts && currentConfig.shifts.length > 0
          ? currentConfig.shifts
          : FIVE_DEFAULT_SHIFTS;
      const updatedShifts = baseShifts.filter((s) => s.id !== shiftId);
      await saveAttendanceConfig({ ...currentConfig, shifts: updatedShifts });
      navigate(backTo, { replace: true });
    } catch (err) {
      setErrorMsg('Gagal menghapus shift: ' + (err as Error).message);
      setConfirmDelete(false);
    } finally {
      setIsSaving(false);
    }
  };

  if (isEdit && activeConfig === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Edit Shift"
          subtitle="Ubah Jam Kerja Shift"
          onBack={() => navigate(backTo)}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat formulir shift..." />
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 animate-in fade-in duration-200">
      <HideBottomNav />
      <PageHeaderTitle
        title={isEdit ? 'Edit Shift' : 'Tambah Shift'}
        subtitle={isEdit ? 'Ubah Jam Kerja Shift' : 'Buat Master Shift Baru'}
        onBack={() => navigate(backTo)}
        hideHamburger={true}
      />
      {isEdit && (
        <FormHeaderActions
          onDelete={() => setConfirmDelete(true)}
          deleteDisabled={isSaving}
          confirmingDelete={confirmDelete}
          onConfirmDelete={handleDelete}
          onCancelDelete={() => setConfirmDelete(false)}
        />
      )}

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

      <form id="jadwal-shift-form" onSubmit={handleSubmit} className="space-y-5 w-full">
        <FormSectionCard title="Identitas Shift" bodyClassName="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="min-w-0">
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Kode Shift <span className="text-rose-500">*</span>
              </label>
              <Input
                required
                value={shiftFormData.code || ''}
                onChange={(e) =>
                  setShiftFormData({ ...shiftFormData, code: e.target.value.toUpperCase() })
                }
                className="w-full text-xs sm:text-sm"
              />
            </div>
            <div className="min-w-0">
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Nama Shift <span className="text-rose-500">*</span>
              </label>
              <Input
                required
                value={shiftFormData.name || ''}
                onChange={(e) => setShiftFormData({ ...shiftFormData, name: e.target.value })}
                className="w-full text-xs sm:text-sm"
              />
            </div>
          </div>
        </FormSectionCard>

        <FormSectionCard title="Jam Kerja & Istirahat" bodyClassName="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="min-w-0">
              <TimePickerInput
                label="Jam Masuk"
                required
                value={shiftFormData.startTime || ''}
                onChange={(val) => setShiftFormData({ ...shiftFormData, startTime: val })}
              />
            </div>
            <div className="min-w-0">
              <TimePickerInput
                label="Jam Pulang"
                required
                value={shiftFormData.endTime || ''}
                onChange={(val) => setShiftFormData({ ...shiftFormData, endTime: val })}
              />
            </div>
            <div className="min-w-0">
              <TimePickerInput
                label="Mulai Istirahat"
                value={shiftFormData.breakStartTime || ''}
                onChange={(val) => setShiftFormData({ ...shiftFormData, breakStartTime: val })}
                placeholder=""
              />
            </div>
            <div className="min-w-0">
              <TimePickerInput
                label="Selesai Istirahat"
                value={shiftFormData.breakEndTime || ''}
                onChange={(val) => setShiftFormData({ ...shiftFormData, breakEndTime: val })}
                placeholder=""
              />
            </div>
          </div>

          {Boolean(
            shiftFormData.startTime &&
              shiftFormData.endTime &&
              shiftFormData.endTime < shiftFormData.startTime
          ) && (
            <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl text-purple-900 text-xs flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="font-bold text-xs">Terdeteksi: Shift Lintas Hari (Cross-Midnight)</p>
                <p className="text-[11px] text-purple-700 leading-relaxed mt-0.5">
                  Jam pulang ({shiftFormData.endTime}) lebih awal dari jam masuk (
                  {shiftFormData.startTime}). Ditandai otomatis melewati tengah malam (+1 hari).
                </p>
              </div>
            </div>
          )}
        </FormSectionCard>

        <FormSectionCard title="Warna Label Shift" bodyClassName="space-y-3">
          <div className="flex items-center gap-2.5">
            <input
              type="color"
              value={shiftFormData.color?.startsWith('#') ? shiftFormData.color : '#2563EB'}
              onChange={(e) => setShiftFormData({ ...shiftFormData, color: e.target.value })}
              className="w-10 h-10 rounded-lg border border-slate-200 cursor-pointer p-0.5 bg-[#f3f6fa] shrink-0"
            />
            <Input
              type="text"
              aria-label="Kode warna shift"
              value={shiftFormData.color || '#2563EB'}
              onChange={(e) => setShiftFormData({ ...shiftFormData, color: e.target.value })}
              className="flex-1 text-xs font-mono uppercase min-w-0"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {COLOR_PRESETS.map((preset) => (
              <button
                type="button"
                key={preset.hex}
                onClick={() => setShiftFormData({ ...shiftFormData, color: preset.hex })}
                title={`${preset.name} (${preset.hex})`}
                className={`w-7 h-7 rounded-full border border-black/10 transition-all cursor-pointer hover:scale-110 shrink-0 ${
                  shiftFormData.color?.toLowerCase() === preset.hex.toLowerCase()
                    ? 'ring-2 ring-offset-2 ring-blue-600 scale-110 shadow-xs'
                    : ''
                }`}
                style={{ backgroundColor: preset.hex }}
              />
            ))}
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
            <span className="text-slate-500">Preview Badge Shift:</span>
            <span
              style={getShiftBadgeStyle(shiftFormData.color || '#2563EB')}
              className={`px-2.5 py-1 rounded-md text-xs font-bold border truncate ${getShiftBadgeClasses(shiftFormData.color || '#2563EB')}`}
            >
              {shiftFormData.code || 'SHIFT'}
            </span>
          </div>
        </FormSectionCard>

      </form>

      <FormSaveBar
        type="submit"
        form="jadwal-shift-form"
        label={isEdit ? 'Simpan' : 'Simpan Shift'}
        loading={isSaving}
      />
    </div>
  );
}

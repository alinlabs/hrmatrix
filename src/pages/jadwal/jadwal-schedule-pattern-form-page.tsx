import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Building2, CalendarDays, Plus, Trash2, X } from 'lucide-react';
import { db } from '../../db/database';
import { DepartmentScheduleAssignment, ShiftGroupAssignment } from '../../types';
import {
  FormSectionCard,
  FormHeaderActions,
  FormSaveBar,
  Select,
  Textarea,
} from '../../components/ui';
import { PageHeaderTitle, HideBottomNav } from '../../context/mobile-nav-context';
import { useScrollToTop } from '../../components/layout/scroll-to-top';
import { RouteLoadingIndicator } from '../../components/ui/route-loading-indicator';
import {
  getAttendanceConfig,
  saveAttendanceConfig,
  FIVE_DEFAULT_SHIFTS,
} from '../../services/attendance-config-service';
import {
  saveOrUpdateSchedulePattern,
  deleteSavedSchedulePattern,
} from '../../services/roster-service';
import { getShiftBadgeClasses, getShiftBadgeStyle } from './utils-helper';

const formatDateDisplay = (dateStr?: string): string => {
  if (!dateStr) return '';
  try {
    const [y, m, d] = dateStr.split('-');
    if (y && m && d) {
      const months = [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'Mei',
        'Jun',
        'Jul',
        'Agu',
        'Sep',
        'Okt',
        'Nov',
        'Des',
      ];
      const mIdx = parseInt(m, 10) - 1;
      if (mIdx >= 0 && mIdx < 12) {
        return `${parseInt(d, 10)} ${months[mIdx]} ${y}`;
      }
    }
    return dateStr;
  } catch {
    return dateStr;
  }
};

const CardDatePicker: React.FC<{
  label?: string;
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
}> = ({ label, value, onChange, disabled }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleContainerClick = () => {
    if (disabled) return;
    if (inputRef.current && typeof inputRef.current.showPicker === 'function') {
      try {
        inputRef.current.showPicker();
      } catch {
        // Fallback automatically
      }
    }
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block mb-1 text-[11px] font-normal text-slate-600/75">{label}</label>
      )}
      <div
        onClick={handleContainerClick}
        className={`relative flex items-center h-9 w-full rounded-xl border border-slate-200/90 bg-[#f3f6fa] px-3 py-1.5 text-xs transition-all hover:border-blue-500 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 cursor-pointer ${
          disabled ? 'bg-slate-50 opacity-60 cursor-not-allowed' : ''
        }`}
      >
        <CalendarDays className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
        <span
          className={`flex-1 text-xs truncate select-none ${
            value ? 'text-slate-900 font-normal' : 'text-slate-400 font-normal'
          }`}
        >
          {value ? formatDateDisplay(value) : ''}
        </span>
        <input
          ref={inputRef}
          type="date"
          value={value || ''}
          onChange={(e) => {
            if (e.target.value) onChange(e.target.value);
          }}
          disabled={disabled}
          className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
        />
      </div>
    </div>
  );
};

interface PendingCard {
  id: string;
  bagianKey: string;
  shiftPatternId: string;
  anchorDate: string;
}

export function JadwalSchedulePatternFormPage() {
  useScrollToTop();
  const navigate = useNavigate();
  const location = useLocation();
  const { patternId } = useParams<{ patternId?: string }>();
  const isEdit = Boolean(patternId);
  const backTo =
    (location.state as { backTo?: string } | null)?.backTo ||
    (isEdit ? `/jadwal/pola-kerja/${patternId}` : '/jadwal?tab=pengaturan');

  const activeConfig = useLiveQuery(() => getAttendanceConfig(), []);
  const departments =
    useLiveQuery(async () => {
      try {
        return await db.departments.toArray();
      } catch {
        return [];
      }
    }, []) || [];

  const availableShifts =
    activeConfig?.shifts && activeConfig.shifts.length > 0
      ? activeConfig.shifts
      : FIVE_DEFAULT_SHIFTS;
  const masterGroups = activeConfig?.shiftGroups || [];
  const masterPatterns = activeConfig?.shiftPatterns || [];
  const todayIso = useMemo(() => new Date().toISOString().split('T')[0], []);
  const defaultPatternId = masterPatterns[0]?.id || '';

  const editingPattern = useMemo(() => {
    if (!isEdit) return null;
    return (activeConfig?.savedSchedulePatterns || []).find((p) => p.id === patternId) || null;
  }, [activeConfig, isEdit, patternId]);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [deptAssignments, setDeptAssignments] = useState<DepartmentScheduleAssignment[]>([]);
  const [groupAssignments, setGroupAssignments] = useState<ShiftGroupAssignment[]>([]);
  const [pendingCards, setPendingCards] = useState<PendingCard[]>([]);
  const [expandedPatterns, setExpandedPatterns] = useState<Record<string, boolean>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (activeConfig === undefined || initialized) return;
    if (isEdit && editingPattern) {
      const availablePatterns = activeConfig.shiftPatterns || [];
      const fallbackId = availablePatterns[0]?.id || '';
      const loadedDepts: DepartmentScheduleAssignment[] = (
        editingPattern.departmentAssignments || []
      ).map((existing) => ({
        departmentId: existing.departmentId,
        mode: 'shift',
        shiftPatternId:
          existing.shiftPatternId &&
          availablePatterns.some((p) => p.id === existing.shiftPatternId)
            ? existing.shiftPatternId
            : fallbackId,
        anchorDate: existing.anchorDate || todayIso,
      }));
      const loadedGroups: ShiftGroupAssignment[] = (editingPattern.groupAssignments || []).map(
        (existing) => {
          const g = (activeConfig.shiftGroups || []).find((x) => x.id === existing.id);
          return {
            id: existing.id,
            name: existing.name || g?.name || 'Group',
            employeeIds: existing.employeeIds || g?.employeeIds || [],
            shiftPatternId:
              existing.shiftPatternId &&
              availablePatterns.some((p) => p.id === existing.shiftPatternId)
                ? existing.shiftPatternId
                : fallbackId,
            anchorDate: existing.anchorDate || todayIso,
            description: existing.description || g?.description || '',
            color: existing.color || g?.color || '#2563EB',
          };
        }
      );
      setName(editingPattern.name);
      setDescription(editingPattern.description || '');
      setDeptAssignments(loadedDepts);
      setGroupAssignments(loadedGroups);
      setPendingCards(
        loadedDepts.length === 0 && loadedGroups.length === 0
          ? [{ id: `pending-${Date.now()}`, bagianKey: '', shiftPatternId: fallbackId, anchorDate: todayIso }]
          : []
      );
      setInitialized(true);
    } else if (!isEdit) {
      setPendingCards([
        {
          id: `pending-${Date.now()}`,
          bagianKey: '',
          shiftPatternId: defaultPatternId,
          anchorDate: todayIso,
        },
      ]);
      setInitialized(true);
    }
  }, [activeConfig, defaultPatternId, editingPattern, initialized, isEdit, todayIso]);

  const addDeptAssignment = (deptId: string, shiftPatternId?: string, anchorDate?: string) => {
    if (!deptId) return;
    setDeptAssignments((prev) => {
      if (prev.some((d) => d.departmentId === deptId)) return prev;
      return [
        ...prev,
        {
          departmentId: deptId,
          mode: 'shift',
          shiftPatternId: shiftPatternId || defaultPatternId,
          anchorDate: anchorDate || todayIso,
        },
      ];
    });
  };

  const removeDeptAssignment = (deptId: string) => {
    setDeptAssignments((prev) => prev.filter((d) => d.departmentId !== deptId));
  };

  const updateDeptAssignment = (
    deptId: string,
    field: 'shiftPatternId' | 'anchorDate',
    val: string
  ) => {
    setDeptAssignments((prev) =>
      prev.map((item) =>
        item.departmentId === deptId ? { ...item, [field]: val, mode: 'shift' } : item
      )
    );
  };

  const addGroupAssignment = (groupId: string, shiftPatternId?: string, anchorDate?: string) => {
    if (!groupId) return;
    const targetGroup = masterGroups.find((g) => g.id === groupId);
    if (!targetGroup) return;
    setGroupAssignments((prev) => {
      if (prev.some((g) => g.id === groupId)) return prev;
      return [
        ...prev,
        {
          id: targetGroup.id,
          name: targetGroup.name,
          employeeIds: [...targetGroup.employeeIds],
          shiftPatternId: shiftPatternId || defaultPatternId,
          anchorDate: anchorDate || todayIso,
          description: targetGroup.description,
          color: targetGroup.color || '#2563EB',
        },
      ];
    });
  };

  const removeGroupAssignment = (groupId: string) => {
    setGroupAssignments((prev) => prev.filter((g) => g.id !== groupId));
  };

  const updateGroupAssignment = (
    groupId: string,
    field: 'shiftPatternId' | 'anchorDate',
    val: string
  ) => {
    setGroupAssignments((prev) =>
      prev.map((g) => (g.id === groupId ? { ...g, [field]: val } : g))
    );
  };

  const handleAddCardGroup = () => {
    setPendingCards((prev) => [
      ...prev,
      {
        id: `pending-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        bagianKey: '',
        shiftPatternId: defaultPatternId,
        anchorDate: todayIso,
      },
    ]);
  };

  const handleRemovePendingCard = (id: string) => {
    setPendingCards((prev) => prev.filter((c) => c.id !== id));
  };

  const handleUpdatePendingCard = (id: string, field: keyof PendingCard, val: string) => {
    setPendingCards((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const updated = { ...c, [field]: val };
        if (field === 'bagianKey' && val) {
          if (val.startsWith('dept:')) {
            addDeptAssignment(
              val.replace('dept:', ''),
              updated.shiftPatternId,
              updated.anchorDate
            );
          } else if (val.startsWith('group:')) {
            addGroupAssignment(
              val.replace('group:', ''),
              updated.shiftPatternId,
              updated.anchorDate
            );
          }
        }
        return updated;
      })
    );
  };

  const activePendingCards = pendingCards.filter((c) => {
    if (!c.bagianKey) return true;
    if (c.bagianKey.startsWith('dept:')) {
      return !deptAssignments.some((d) => d.departmentId === c.bagianKey.replace('dept:', ''));
    }
    if (c.bagianKey.startsWith('group:')) {
      return !groupAssignments.some((g) => g.id === c.bagianKey.replace('group:', ''));
    }
    return true;
  });

  const getBagianOptions = (currentValue?: string) => {
    const opts: { value: string; label: string; category?: string; displayLabel?: string }[] = [
      { value: '', label: '' },
    ];
    departments.forEach((d) => {
      const key = `dept:${d.id}`;
      const isSelectedInOther = deptAssignments.some(
        (m) => m.departmentId === d.id && key !== currentValue
      );
      if (!isSelectedInOther) {
        opts.push({
          value: key,
          category: 'Departemen',
          label: d.name,
          displayLabel: `Departemen: ${d.name}`,
        });
      }
    });
    masterGroups.forEach((g) => {
      const key = `group:${g.id}`;
      const isSelectedInOther = groupAssignments.some(
        (m) => m.id === g.id && key !== currentValue
      );
      if (!isSelectedInOther) {
        opts.push({
          value: key,
          category: `Group (${g.employeeIds?.length || 0} Karyawan)`,
          label: g.name,
          displayLabel: `Group: ${g.name} (${g.employeeIds?.length || 0} Karyawan)`,
        });
      }
    });
    return opts;
  };

  const polaShiftOptions = useMemo(
    () => [
      { value: '', label: '' },
      ...masterPatterns.map((p) => ({
        value: p.id,
        category: `Siklus ${p.cycle?.length || 0} Hari`,
        label: p.name,
        displayLabel: `${p.name} (${p.cycle?.length || 0} Hari)`,
      })),
    ],
    [masterPatterns]
  );

  const renderCyclePreview = (cycle: string[]) => (
    <div className="flex flex-wrap gap-1 bg-slate-50 p-2 rounded-lg border border-slate-100 mt-1.5 animate-in fade-in duration-150">
      {cycle.map((sId, idx) => {
        if (sId === 'OFF') {
          return (
            <span
              key={idx}
              className="text-[10px] font-medium px-1.5 py-0.5 rounded border bg-rose-50 text-rose-700 border-rose-200"
            >
              OFF
            </span>
          );
        }
        const s = availableShifts.find((x) => x.id === sId);
        if (!s) return null;
        const isOffShift = s.isOff || s.code?.toUpperCase() === 'OFF';
        const color = isOffShift ? 'rose' : s.color;
        return (
          <span
            key={idx}
            style={getShiftBadgeStyle(color)}
            className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${getShiftBadgeClasses(
              color
            )}`}
          >
            {s.code}
          </span>
        );
      })}
    </div>
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!name.trim()) {
      setErrorMsg('Nama pola jadwal wajib diisi.');
      return;
    }
    if (deptAssignments.length === 0 && groupAssignments.length === 0) {
      setErrorMsg('Silakan pilih dan tetapkan setidaknya satu Penugasan Bagian terlebih dahulu.');
      return;
    }

    setIsSaving(true);
    try {
      const currentConfig = activeConfig || (await getAttendanceConfig());
      await saveOrUpdateSchedulePattern(currentConfig, {
        id: isEdit ? patternId : undefined,
        name: name.trim(),
        description: description.trim(),
        departmentAssignments: deptAssignments,
        groupAssignments,
        makeActive: true,
      });
      navigate(backTo, { replace: true });
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menyimpan pola jadwal.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!patternId) return;
    setIsSaving(true);
    try {
      const currentConfig = activeConfig || (await getAttendanceConfig());
      await deleteSavedSchedulePattern(currentConfig, patternId);
      navigate('/jadwal?tab=pengaturan', { replace: true });
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menghapus pola jadwal.');
      setConfirmDelete(false);
    } finally {
      setIsSaving(false);
    }
  };

  if (activeConfig === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title={isEdit ? 'Edit Pola Jadwal' : 'Buat Pola Jadwal'}
          subtitle="Tetapkan pola shift per Bagian"
          onBack={() => navigate(backTo)}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat formulir pola jadwal..." />
      </div>
    );
  }

  if (isEdit && !editingPattern) {
    return (
      <div className="w-full flex-1 flex flex-col space-y-4">
        <HideBottomNav />
        <PageHeaderTitle
          title="Edit Pola Jadwal"
          subtitle="Data tidak ditemukan"
          onBack={() => navigate('/jadwal?tab=pengaturan')}
          hideHamburger={true}
        />
        <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center">
          <p className="text-sm font-semibold text-slate-700">
            Pola jadwal tersimpan tidak ditemukan.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 animate-in fade-in duration-200">
      <HideBottomNav />
      <PageHeaderTitle
        title={isEdit ? 'Edit Pola Jadwal' : 'Buat Pola Jadwal'}
        subtitle="Tetapkan pola shift per Bagian"
        onBack={() => navigate(backTo)}
        hideHamburger={true}
      />
      {isEdit && editingPattern && (
        <FormHeaderActions
          onDelete={() => setConfirmDelete(true)}
          deleteDisabled={isSaving}
          confirmingDelete={confirmDelete}
          onConfirmDelete={handleDelete}
          onCancelDelete={() => setConfirmDelete(false)}
        />
      )}

      <form
        id="jadwal-schedule-pattern-form"
        onSubmit={handleSubmit}
        className="w-full space-y-5"
      >

      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center justify-between gap-2">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-rose-500 hover:text-rose-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <FormSectionCard title="Informasi Pokok" bodyClassName="space-y-3.5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Nama Pola Jadwal <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="flex h-10 w-full rounded-xl border border-slate-200/90 bg-[#f3f6fa] px-3.5 py-2 text-xs sm:text-sm font-normal text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Keterangan / Catatan
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[40px]"
            />
          </div>
        </div>
      </FormSectionCard>

      <FormSectionCard
        title="Penugasan Pola Shift"
        description="Atur departemen atau group beserta pola rotasi dan tanggal mulai aktifnya."
        bodyClassName="space-y-2"
      >
        <div className="flex justify-end pb-1">
          <button
            type="button"
            onClick={handleAddCardGroup}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors cursor-pointer inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg hover:bg-blue-50"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Bagian</span>
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {deptAssignments.map((assign) => {
            const dept = departments.find((d) => d.id === assign.departmentId);
            if (!dept) return null;
            const currentKey = `dept:${dept.id}`;
            const selectedPattern = masterPatterns.find((p) => p.id === assign.shiftPatternId);

            return (
              <div key={`dept-${dept.id}`} className="py-3.5 first:pt-1 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-normal text-slate-600/75">
                        Bagian
                      </label>
                      <button
                        type="button"
                        onClick={() => removeDeptAssignment(dept.id)}
                        className="text-xs font-medium text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
                      >
                        <span>Hapus</span>
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <Select
                      value={currentKey}
                      onChange={(e) => {
                        const newKey = e.target.value;
                        if (newKey && newKey !== currentKey) {
                          removeDeptAssignment(dept.id);
                          if (newKey.startsWith('dept:')) {
                            addDeptAssignment(
                              newKey.replace('dept:', ''),
                              assign.shiftPatternId,
                              assign.anchorDate
                            );
                          } else if (newKey.startsWith('group:')) {
                            addGroupAssignment(
                              newKey.replace('group:', ''),
                              assign.shiftPatternId,
                              assign.anchorDate
                            );
                          }
                        }
                      }}
                      options={getBagianOptions(currentKey)}
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-normal text-slate-600/75">
                        Pola Shift
                      </label>
                      {selectedPattern && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedPatterns((prev) => ({
                              ...prev,
                              [`dept-${dept.id}`]: !prev[`dept-${dept.id}`],
                            }))
                          }
                          className="text-[10.5px] font-medium text-blue-600 hover:text-blue-800 cursor-pointer"
                        >
                          {expandedPatterns[`dept-${dept.id}`] ? 'Sembunyikan' : 'Lihat Siklus'}
                        </button>
                      )}
                    </div>
                    <Select
                      value={assign.shiftPatternId || ''}
                      onChange={(e) =>
                        updateDeptAssignment(dept.id, 'shiftPatternId', e.target.value)
                      }
                      options={polaShiftOptions}
                    />
                    {selectedPattern &&
                      expandedPatterns[`dept-${dept.id}`] &&
                      renderCyclePreview(selectedPattern.cycle)}
                  </div>

                  <div>
                    <CardDatePicker
                      label="Tanggal Mulai"
                      value={assign.anchorDate || ''}
                      onChange={(val) => updateDeptAssignment(dept.id, 'anchorDate', val)}
                    />
                  </div>
                </div>
              </div>
            );
          })}

          {groupAssignments.map((group) => {
            const currentKey = `group:${group.id}`;
            const selectedPattern = masterPatterns.find((p) => p.id === group.shiftPatternId);

            return (
              <div key={`group-${group.id}`} className="py-3.5 first:pt-1 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-normal text-slate-600/75">
                        Bagian
                      </label>
                      <button
                        type="button"
                        onClick={() => removeGroupAssignment(group.id)}
                        className="text-xs font-medium text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
                      >
                        <span>Hapus</span>
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <Select
                      value={currentKey}
                      onChange={(e) => {
                        const newKey = e.target.value;
                        if (newKey && newKey !== currentKey) {
                          removeGroupAssignment(group.id);
                          if (newKey.startsWith('dept:')) {
                            addDeptAssignment(
                              newKey.replace('dept:', ''),
                              group.shiftPatternId,
                              group.anchorDate
                            );
                          } else if (newKey.startsWith('group:')) {
                            addGroupAssignment(
                              newKey.replace('group:', ''),
                              group.shiftPatternId,
                              group.anchorDate
                            );
                          }
                        }
                      }}
                      options={getBagianOptions(currentKey)}
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-normal text-slate-600/75">
                        Pola Shift
                      </label>
                      {selectedPattern && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedPatterns((prev) => ({
                              ...prev,
                              [`group-${group.id}`]: !prev[`group-${group.id}`],
                            }))
                          }
                          className="text-[10.5px] font-medium text-indigo-600 hover:text-indigo-800 cursor-pointer"
                        >
                          {expandedPatterns[`group-${group.id}`] ? 'Sembunyikan' : 'Lihat Siklus'}
                        </button>
                      )}
                    </div>
                    <Select
                      value={group.shiftPatternId || ''}
                      onChange={(e) =>
                        updateGroupAssignment(group.id, 'shiftPatternId', e.target.value)
                      }
                      options={polaShiftOptions}
                    />
                    {selectedPattern &&
                      expandedPatterns[`group-${group.id}`] &&
                      renderCyclePreview(selectedPattern.cycle)}
                  </div>

                  <div>
                    <CardDatePicker
                      label="Tanggal Mulai"
                      value={group.anchorDate || ''}
                      onChange={(val) => updateGroupAssignment(group.id, 'anchorDate', val)}
                    />
                  </div>
                </div>
              </div>
            );
          })}

          {activePendingCards.map((pending) => (
            <div key={pending.id} className="py-3.5 first:pt-1 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-normal text-slate-600/75">
                      Bagian
                    </label>
                    <button
                      type="button"
                      onClick={() => handleRemovePendingCard(pending.id)}
                      className="text-xs font-medium text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
                    >
                      <span>Hapus</span>
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <Select
                    value={pending.bagianKey}
                    onChange={(e) =>
                      handleUpdatePendingCard(pending.id, 'bagianKey', e.target.value)
                    }
                    options={getBagianOptions(pending.bagianKey)}
                  />
                </div>

                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Pola Shift
                  </label>
                  <Select
                    value={pending.shiftPatternId}
                    onChange={(e) =>
                      handleUpdatePendingCard(pending.id, 'shiftPatternId', e.target.value)
                    }
                    options={polaShiftOptions}
                  />
                </div>

                <div>
                  <CardDatePicker
                    label="Tanggal Mulai"
                    value={pending.anchorDate}
                    onChange={(val) => handleUpdatePendingCard(pending.id, 'anchorDate', val)}
                  />
                </div>
              </div>
            </div>
          ))}

          {deptAssignments.length === 0 &&
            groupAssignments.length === 0 &&
            activePendingCards.length === 0 && (
              <div className="text-center py-8 px-4 border border-dashed border-slate-200 rounded-xl bg-slate-50/50 space-y-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mx-auto">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-800">
                    Belum Ada Penugasan Pola Shift
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Klik tombol <strong>Tambah Bagian</strong> untuk menambahkan penugasan baru.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddCardGroup}
                  className="h-8 px-3 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Penugasan</span>
                </button>
              </div>
            )}
        </div>
      </FormSectionCard>

      </form>

      <FormSaveBar
        type="submit"
        form="jadwal-schedule-pattern-form"
        label={isEdit ? 'Simpan' : 'Simpan & Aktifkan Pola'}
        loading={isSaving}
      />
    </div>
  );
}

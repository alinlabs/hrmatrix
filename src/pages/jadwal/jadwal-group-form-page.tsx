import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Check, Search, UserX, X } from 'lucide-react';
import { db } from '../../db/database';
import {
  FormSectionCard,
  FormHeaderActions,
  FormSaveBar,
  Input,
} from '../../components/ui';
import { EmployeeAvatar } from '../../components/ui/employee-avatar';
import { PageHeaderTitle, HideBottomNav } from '../../context/mobile-nav-context';
import { useScrollToTop } from '../../components/layout/scroll-to-top';
import { RouteLoadingIndicator } from '../../components/ui/route-loading-indicator';
import {
  getAttendanceConfig,
  saveAttendanceConfig,
} from '../../services/attendance-config-service';
import { getPositionName } from '../../services/position-service';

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

export function JadwalGroupFormPage() {
  useScrollToTop();
  const navigate = useNavigate();
  const location = useLocation();
  const { groupId } = useParams<{ groupId?: string }>();
  const isEdit = Boolean(groupId);
  const backTo =
    (location.state as { backTo?: string } | null)?.backTo ||
    (isEdit ? `/jadwal/grup/${groupId}` : '/jadwal?tab=pengaturan');

  const activeConfig = useLiveQuery(() => getAttendanceConfig(), []);
  const employees =
    useLiveQuery(async () => {
      try {
        return await db.employees.toArray();
      } catch {
        return [];
      }
    }, []) || [];
  const departments =
    useLiveQuery(async () => {
      try {
        return await db.departments.toArray();
      } catch {
        return [];
      }
    }, []) || [];

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#2563EB');
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);

  const existingGroups = activeConfig?.shiftGroups || [];
  const editingGroup = useMemo(() => {
    if (!isEdit) return null;
    return existingGroups.find((g) => g.id === groupId) || null;
  }, [existingGroups, groupId, isEdit]);

  useEffect(() => {
    if (activeConfig === undefined || initialized) return;
    if (isEdit && editingGroup) {
      setName(editingGroup.name);
      setDescription(editingGroup.description || '');
      setColor(editingGroup.color || '#2563EB');
      setSelectedEmployeeIds([...(editingGroup.employeeIds || [])]);
      setInitialized(true);
    } else if (!isEdit) {
      setInitialized(true);
    }
  }, [activeConfig, editingGroup, isEdit, initialized]);

  // Exclude employees already assigned to OTHER shift groups
  const assignedEmpIdsInOtherGroups = useMemo(() => {
    const ids = new Set<string>();
    existingGroups.forEach((g) => {
      if (!isEdit || g.id !== groupId) {
        (g.employeeIds || []).forEach((id) => ids.add(id));
      }
    });
    return ids;
  }, [existingGroups, groupId, isEdit]);

  const availableEmployees = useMemo(() => {
    return employees.filter((emp) => {
      if (emp.status === 'Terminated' || emp.status === 'Inactive') return false;
      if (assignedEmpIdsInOtherGroups.has(emp.id)) return false;
      return true;
    });
  }, [employees, assignedEmpIdsInOtherGroups]);

  const filteredEmployees = useMemo(() => {
    return availableEmployees.filter((emp) => {
      if (deptFilter !== 'ALL' && emp.departmentId !== deptFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const nameMatch = emp.fullName.toLowerCase().includes(q);
        const nipMatch = (emp.employeeId || emp.nik || '').toLowerCase().includes(q);
        const posMatch = (getPositionName(emp.positionId) || emp.positionId || '')
          .toLowerCase()
          .includes(q);
        const dept = departments.find((d) => d.id === emp.departmentId);
        const deptMatch = dept?.name.toLowerCase().includes(q) || false;
        return nameMatch || nipMatch || posMatch || deptMatch;
      }
      return true;
    });
  }, [availableEmployees, deptFilter, searchQuery, departments]);

  const filteredIds = filteredEmployees.map((e) => e.id);
  const allFilteredSelected =
    filteredIds.length > 0 && filteredIds.every((id) => selectedEmployeeIds.includes(id));

  const selectedEmployeesList = useMemo(
    () => employees.filter((e) => selectedEmployeeIds.includes(e.id)),
    [employees, selectedEmployeeIds]
  );

  const handleToggleEmployee = (empId: string) => {
    setSelectedEmployeeIds((prev) =>
      prev.includes(empId) ? prev.filter((id) => id !== empId) : [...prev, empId]
    );
  };

  const handleBulkToggleEmployees = (empIds: string[], selectAll: boolean) => {
    setSelectedEmployeeIds((prev) => {
      let next = [...prev];
      if (selectAll) {
        empIds.forEach((id) => {
          if (!next.includes(id)) next.push(id);
        });
      } else {
        next = next.filter((id) => !empIds.includes(id));
      }
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!name.trim()) {
      setErrorMsg('Nama group wajib diisi.');
      return;
    }
    if (selectedEmployeeIds.length === 0) {
      setErrorMsg('Pilih minimal 1 karyawan untuk dimasukkan ke dalam group.');
      return;
    }

    setIsSaving(true);
    try {
      const currentConfig = activeConfig || (await getAttendanceConfig());
      const newGroups = [...(currentConfig.shiftGroups || [])];
      if (isEdit && groupId) {
        const idx = newGroups.findIndex((g) => g.id === groupId);
        if (idx !== -1) {
          newGroups[idx] = {
            id: groupId,
            name: name.trim(),
            description: description.trim(),
            employeeIds: selectedEmployeeIds,
            color: color || '#2563EB',
          };
        }
      } else {
        newGroups.push({
          id: `grp-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          name: name.trim(),
          description: description.trim(),
          employeeIds: selectedEmployeeIds,
          color: color || '#2563EB',
        });
      }
      await saveAttendanceConfig({ ...currentConfig, shiftGroups: newGroups });
      navigate(backTo, { replace: true });
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menyimpan group shift. Silakan coba lagi.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!groupId) return;
    setIsSaving(true);
    try {
      const currentConfig = activeConfig || (await getAttendanceConfig());
      const updatedGroups = (currentConfig.shiftGroups || []).filter((g) => g.id !== groupId);
      await saveAttendanceConfig({ ...currentConfig, shiftGroups: updatedGroups });
      navigate('/jadwal?tab=pengaturan', { replace: true });
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menghapus group shift.');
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
          title={isEdit ? 'Edit Group Shift' : 'Buat Group Shift'}
          subtitle="Pengelompokan jadwal tim"
          onBack={() => navigate(backTo)}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat formulir group..." />
      </div>
    );
  }

  if (isEdit && !editingGroup) {
    return (
      <div className="w-full flex-1 flex flex-col space-y-4">
        <HideBottomNav />
        <PageHeaderTitle
          title="Edit Group Shift"
          subtitle="Data tidak ditemukan"
          onBack={() => navigate('/jadwal?tab=pengaturan')}
          hideHamburger={true}
        />
        <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center">
          <p className="text-sm font-semibold text-slate-700">Group shift tidak ditemukan.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 animate-in fade-in duration-200">
      <HideBottomNav />
      <PageHeaderTitle
        title={isEdit ? 'Edit Group Shift' : 'Buat Group Shift'}
        subtitle={`${selectedEmployeeIds.length} Karyawan Dipilih`}
        onBack={() => navigate(backTo)}
        hideHamburger={true}
      />
      {isEdit && editingGroup && (
        <FormHeaderActions
          onDelete={() => setConfirmDelete(true)}
          deleteDisabled={isSaving}
          confirmingDelete={confirmDelete}
          onConfirmDelete={handleDelete}
          onCancelDelete={() => setConfirmDelete(false)}
        />
      )}
      <form
        id="jadwal-group-form"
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

      <FormSectionCard title="Identitas Group / Regu" bodyClassName="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1">
            <label className="block text-[11px] font-normal text-slate-600/75">
              Nama Group / Regu <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs sm:text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none shadow-2xs transition-all"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-normal text-slate-600/75">
              Keterangan / Deskripsi
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs sm:text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none shadow-2xs transition-all"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-[11px] font-normal text-slate-600/75">
            Warna Label (Kode Hex)
          </label>
          <div className="flex items-center gap-2 w-full">
            <input
              type="color"
              value={color?.startsWith('#') ? color : '#2563EB'}
              onChange={(e) => setColor(e.target.value)}
              className="w-9 h-9 rounded-lg border border-slate-200 cursor-pointer p-0.5 bg-[#f3f6fa] overflow-hidden shadow-2xs shrink-0"
            />
            <Input
              type="text"
              aria-label="Kode warna group"
              value={color || '#2563EB'}
              onChange={(e) => setColor(e.target.value)}
              className="flex-1 text-xs font-mono uppercase min-w-0"
            />
          </div>
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            {COLOR_PRESETS.map((preset) => (
              <button
                type="button"
                key={preset.hex}
                onClick={() => setColor(preset.hex)}
                title={`${preset.name} (${preset.hex})`}
                className={`w-6 h-6 rounded-full border border-black/10 transition-all cursor-pointer hover:scale-110 shrink-0 ${
                  color?.toLowerCase() === preset.hex.toLowerCase()
                    ? 'ring-2 ring-offset-1 ring-blue-600 scale-110 shadow-xs'
                    : ''
                }`}
                style={{ backgroundColor: preset.hex }}
              />
            ))}
          </div>
        </div>
      </FormSectionCard>

      {selectedEmployeesList.length > 0 && (
        <FormSectionCard
          title={`Anggota Terpilih (${selectedEmployeesList.length})`}
          bodyClassName="space-y-2"
        >
          <div className="flex flex-wrap gap-1.5">
            {selectedEmployeesList.map((emp) => (
              <span
                key={emp.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 text-xs font-medium"
              >
                <span className="truncate max-w-[160px]">{emp.fullName}</span>
                <button
                  type="button"
                  onClick={() => handleToggleEmployee(emp.id)}
                  className="text-blue-500 hover:text-rose-600 cursor-pointer"
                  title="Hapus dari group"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        </FormSectionCard>
      )}

      <FormSectionCard
        title="Pilih Anggota Karyawan"
        description="Setiap karyawan aktif hanya dapat terdaftar pada satu group shift."
        bodyClassName="space-y-3"
      >
        {/* Search bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama karyawan, NIK, jabatan, departemen..."
            className="w-full h-10 pl-9 pr-9 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Dept filters + Select All */}
        <div className="flex items-center justify-between gap-2 border-y border-slate-100 py-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 flex-1">
            <button
              type="button"
              onClick={() => setDeptFilter('ALL')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                deptFilter === 'ALL'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              Semua Dept
            </button>
            {departments.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDeptFilter(d.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                  deptFilter === d.id
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {d.name}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleBulkToggleEmployees(filteredIds, !allFilteredSelected)}
            disabled={filteredIds.length === 0}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 shrink-0 cursor-pointer py-1 px-2 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-40"
          >
            {allFilteredSelected ? 'Hapus Pilihan' : 'Pilih Semua'}
          </button>
        </div>

        {/* Employee Cards */}
        {availableEmployees.length === 0 ? (
          <div className="py-12 text-center text-slate-400 space-y-2 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200 px-4">
            <UserX className="w-9 h-9 mx-auto text-slate-300" />
            <p className="text-xs font-semibold text-slate-700">
              Semua Karyawan Sudah Terdaftar di Group Lain
            </p>
            <p className="text-[11px] text-slate-400">
              Seluruh karyawan aktif sudah dimasukkan ke dalam group shift yang ada.
            </p>
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="py-10 text-center text-slate-400 space-y-1.5 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
            <UserX className="w-8 h-8 mx-auto text-slate-300" />
            <p className="text-xs font-semibold text-slate-600">
              Tidak ada karyawan yang sesuai filter
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[460px] overflow-y-auto pr-0.5">
            {filteredEmployees.map((emp) => {
              const isSelected = selectedEmployeeIds.includes(emp.id);
              const dept = departments.find((d) => d.id === emp.departmentId);
              const deptDisplay = dept?.name || emp.departmentId || 'Umum';
              const positionDisplay = getPositionName(emp.positionId) || 'Staff';

              return (
                <div
                  key={emp.id}
                  onClick={() => handleToggleEmployee(emp.id)}
                  className={`bg-white rounded-2xl border px-3.5 py-3 flex items-center justify-between gap-3 shadow-2xs transition-all cursor-pointer select-none group ${
                    isSelected
                      ? 'bg-blue-50/80 border-blue-400 ring-1 ring-blue-500/30 shadow-xs'
                      : 'border-slate-200/90 hover:border-blue-300 hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <EmployeeAvatar employee={emp} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] text-slate-400 font-medium leading-tight truncate">
                        {deptDisplay}
                      </div>
                      <div
                        className={`font-bold text-xs sm:text-sm leading-snug truncate transition-colors ${
                          isSelected
                            ? 'text-blue-950'
                            : 'text-slate-900 group-hover:text-blue-600'
                        }`}
                      >
                        {emp.fullName}
                      </div>
                      <div className="text-[11px] text-slate-400 font-medium leading-tight truncate">
                        {positionDisplay}
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 pl-1">
                    {isSelected ? (
                      <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xs">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    ) : (
                      <div className="w-6 h-6 rounded-full border-2 border-slate-300 bg-white group-hover:border-blue-400 transition-colors" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </FormSectionCard>

      </form>

      <FormSaveBar
        type="submit"
        form="jadwal-group-form"
        label={isEdit ? 'Simpan' : 'Simpan Group'}
        disabled={!name.trim() || selectedEmployeeIds.length === 0}
        loading={isSaving}
      />
    </div>
  );
}

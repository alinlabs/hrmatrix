import React, { useMemo, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Users, Search, X, Pencil, Trash2 } from 'lucide-react';
import { db } from '../../db/database';
import { Button } from '../../components/ui';
import { EmployeeAvatar } from '../../components/ui/employee-avatar';
import {
  PageHeaderTitle,
  HideBottomNav,
  DesktopHeaderActions,
  MobileHeaderActions,
} from '../../context/mobile-nav-context';
import { useScrollToTop } from '../../components/layout/scroll-to-top';
import { RouteLoadingIndicator } from '../../components/ui/route-loading-indicator';
import {
  getAttendanceConfig,
  saveAttendanceConfig,
} from '../../services/attendance-config-service';
import { getPositionName } from '../../services/position-service';
import { getShiftBadgeClasses, getShiftBadgeStyle } from './utils-helper';

export function JadwalGroupDetailPage() {
  useScrollToTop();
  const navigate = useNavigate();
  const location = useLocation();
  const { groupId } = useParams<{ groupId: string }>();
  const backTo =
    (location.state as { backTo?: string } | null)?.backTo || '/jadwal?tab=pengaturan';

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

  const [viewSearchQuery, setViewSearchQuery] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const group = useMemo(() => {
    return (activeConfig?.shiftGroups || []).find((g) => g.id === groupId) || null;
  }, [activeConfig, groupId]);

  const groupMembers = useMemo(() => {
    if (!group) return [];
    const idSet = new Set(group.employeeIds || []);
    return employees.filter((e) => idSet.has(e.id));
  }, [employees, group]);

  const displayedMembers = useMemo(() => {
    if (!viewSearchQuery.trim()) return groupMembers;
    const q = viewSearchQuery.toLowerCase().trim();
    return groupMembers.filter((emp) => {
      const nameMatch = emp.fullName.toLowerCase().includes(q);
      const nipMatch = (emp.employeeId || emp.nik || '').toLowerCase().includes(q);
      const posMatch = (getPositionName(emp.positionId) || emp.positionId || '')
        .toLowerCase()
        .includes(q);
      return nameMatch || nipMatch || posMatch;
    });
  }, [groupMembers, viewSearchQuery]);

  const memberDeptNames = useMemo(() => {
    const memberDeptIds = Array.from(
      new Set(groupMembers.map((e) => e.departmentId).filter(Boolean))
    );
    return memberDeptIds
      .map((id) => departments.find((d) => d.id === id)?.name)
      .filter((n): n is string => Boolean(n));
  }, [groupMembers, departments]);

  const handleDelete = async () => {
    if (!group) return;
    setErrorMsg(null);
    try {
      const currentConfig = activeConfig || (await getAttendanceConfig());
      const newGroups = (currentConfig.shiftGroups || []).filter((g) => g.id !== group.id);
      await saveAttendanceConfig({ ...currentConfig, shiftGroups: newGroups });
      navigate(backTo, { replace: true });
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menghapus group shift.');
    }
  };

  if (activeConfig === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Detail Group"
          subtitle="Memuat detail group shift..."
          onBack={() => navigate(backTo)}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat detail group shift..." />
      </div>
    );
  }

  if (!group) {
    return (
      <div className="w-full flex-1 flex flex-col space-y-4">
        <HideBottomNav />
        <PageHeaderTitle
          title="Detail Group"
          subtitle="Data tidak ditemukan"
          onBack={() => navigate(backTo)}
          hideHamburger={true}
        />
        <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center space-y-3">
          <p className="text-sm font-semibold text-slate-700">Group shift tidak ditemukan.</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(backTo)}
            className="rounded-xl text-xs font-semibold cursor-pointer"
          >
            Kembali ke Pengaturan
          </Button>
        </div>
      </div>
    );
  }

  const headerActions = (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() =>
          navigate(`/jadwal/grup/${group.id}/edit`, {
            state: { backTo: `/jadwal/grup/${group.id}` },
          })
        }
        className="h-8 sm:h-9 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-all"
      >
        <Pencil className="w-3.5 h-3.5" />
        <span>Edit</span>
      </button>
    </div>
  );

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 pb-8 animate-in fade-in duration-200">
      <HideBottomNav />
      <PageHeaderTitle
        title="Detail Group"
        subtitle={group.name}
        onBack={() => navigate(backTo)}
        hideHamburger={true}
      />
      <DesktopHeaderActions>{headerActions}</DesktopHeaderActions>
      <MobileHeaderActions>{headerActions}</MobileHeaderActions>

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

      <div className="pb-5 border-b border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              style={{ backgroundColor: group.color || '#2563EB' }}
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-base uppercase shrink-0"
            >
              {group.name.substring(0, 2)}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">
                  Group Shift
                </span>
                {group.color && (
                  <span
                    style={getShiftBadgeStyle(group.color)}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold border truncate ${getShiftBadgeClasses(
                      group.color
                    )}`}
                  >
                    {group.color}
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug truncate">
                {group.name}
              </h2>
            </div>
          </div>
          <span className="px-3 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 shrink-0 self-start sm:self-center tabular-nums">
            {groupMembers.length} Karyawan
          </span>
        </div>

        <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 pt-1">
          <div>
            <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Keterangan / Deskripsi
            </dt>
            <dd className="text-slate-800 font-medium mt-1 text-xs sm:text-sm leading-relaxed">
              {group.description || 'Tidak ada keterangan tambahan.'}
            </dd>
          </div>
          {memberDeptNames.length > 0 && (
            <div>
              <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                Departemen Terkait
              </dt>
              <dd className="flex flex-wrap gap-1.5 mt-1.5">
                {memberDeptNames.map((dName, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 border border-blue-200/80 text-blue-700"
                  >
                    {dName}
                  </span>
                ))}
              </dd>
            </div>
          )}
        </dl>
      </div>

      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              <span>Daftar Anggota ({groupMembers.length})</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Anggota aktif yang terdaftar pada regu ini
            </p>
          </div>

          {groupMembers.length > 3 && (
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={viewSearchQuery}
                onChange={(e) => setViewSearchQuery(e.target.value)}
                placeholder="Cari anggota..."
                className="w-full h-9 pl-8 pr-8 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
              {viewSearchQuery && (
                <button
                  type="button"
                  onClick={() => setViewSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {groupMembers.length === 0 ? (
          <div className="py-10 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50">
            <p className="text-xs text-slate-500 font-medium">
              Belum ada karyawan di dalam group ini.
            </p>
          </div>
        ) : displayedMembers.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50">
            <p className="text-xs text-slate-500">
              Tidak ada anggota yang cocok dengan &quot;{viewSearchQuery}&quot;
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {displayedMembers.map((emp) => {
              const dept = departments.find((d) => d.id === emp.departmentId);
              const deptDisplay = dept?.name || emp.departmentId || 'Umum';
              const positionDisplay = getPositionName(emp.positionId) || 'Staff';

              return (
                <div
                  key={emp.id}
                  className="bg-white rounded-xl border border-slate-200 px-3.5 sm:px-4 py-3 flex items-center gap-3 sm:gap-3.5 hover:border-blue-300 transition-colors"
                >
                  <EmployeeAvatar employee={emp} size="md" />
                  <div className="min-w-0 flex-1">
                    <div
                      className="text-[11px] text-slate-400 font-medium leading-tight truncate"
                      title={deptDisplay}
                    >
                      {deptDisplay}
                    </div>
                    <div
                      className="font-bold text-slate-900 text-xs sm:text-sm leading-snug truncate"
                      title={emp.fullName}
                    >
                      {emp.fullName}
                    </div>
                    <div
                      className="text-[11px] text-slate-500 font-medium leading-tight truncate"
                      title={positionDisplay}
                    >
                      {positionDisplay}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
        {confirmDelete ? (
          <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2">
            <span className="text-xs font-semibold text-rose-800">
              Hapus group &quot;{group.name}&quot;?
            </span>
            <button
              type="button"
              onClick={handleDelete}
              className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg cursor-pointer"
            >
              Ya, Hapus
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="px-2.5 py-1 bg-white border border-slate-200 text-slate-600 text-xs font-semibold rounded-lg cursor-pointer"
            >
              Batal
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold cursor-pointer transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Hapus Group</span>
          </button>
        )}

        <div className="flex items-center gap-2.5 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(backTo)}
            className="flex-1 sm:flex-none rounded-xl text-xs sm:text-sm font-semibold cursor-pointer"
          >
            Kembali
          </Button>
          <Button
            type="button"
            onClick={() =>
              navigate(`/jadwal/grup/${group.id}/edit`, {
                state: { backTo: `/jadwal/grup/${group.id}` },
              })
            }
            className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs sm:text-sm font-bold cursor-pointer"
          >
            Edit Group
          </Button>
        </div>
      </div>
    </div>
  );
}

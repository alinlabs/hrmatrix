import React, { useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Building2, ChevronRight } from 'lucide-react';
import { db } from '../../db/database';
import { Employee } from '../../types';
import { getDepartmentName, getPositionName } from '../../services/position-service';
import { PageHeaderTitle, HideBottomNav } from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';

export const EmployeeStructurePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const basePath = location.pathname.startsWith('/employees') ? '/employees' : '/karyawan';

  useEffect(() => {
    scrollToTop();
  }, []);

  const employees = useLiveQuery(() => db.employees.toArray(), []) || [];

  const departmentGroups = useMemo(() => {
    const groups: Record<string, Employee[]> = {};
    employees.forEach((emp) => {
      const dept = getDepartmentName(emp.departmentId, emp.positionId) || 'Umum';
      if (!groups[dept]) groups[dept] = [];
      groups[dept].push(emp);
    });
    return groups;
  }, [employees]);

  const departments = Object.keys(departmentGroups).sort((a, b) => a.localeCompare(b, 'id'));

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 pb-8">
      <PageHeaderTitle
        title="Struktur Tim"
        subtitle="Hierarki departemen & posisi"
        onBack={() => navigate(basePath)}
        hideHamburger={true}
      />
      <HideBottomNav />

      {departments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-xs">
          Belum ada data karyawan atau departemen terdaftar.
        </div>
      ) : (
        <div className="space-y-4">
          {departments.map((dept) => {
            const members = departmentGroups[dept] || [];
            return (
              <section
                key={dept}
                className="border border-slate-200/90 rounded-2xl overflow-hidden bg-white shadow-2xs"
              >
                <div className="px-4 sm:px-5 py-3 bg-slate-50/90 border-b border-slate-200/80 flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <Building2 className="w-4 h-4 text-blue-600 shrink-0" />
                    <h3 className="font-bold text-slate-900 text-xs sm:text-sm truncate">{dept}</h3>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 tabular-nums shrink-0">
                    {members.length} Karyawan
                  </span>
                </div>

                <div className="p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {members.map((emp) => (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() => navigate(`${basePath}/${emp.id}`)}
                      className="bg-slate-50/60 hover:bg-blue-50/40 p-3 rounded-xl border border-slate-200 hover:border-blue-300 transition-all cursor-pointer flex items-center justify-between gap-2 text-left"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xs shrink-0">
                          {emp.fullName ? emp.fullName.charAt(0).toUpperCase() : '?'}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">
                            {emp.fullName}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {getPositionName(emp.positionId) || 'Staff'} · {emp.employeeId}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};

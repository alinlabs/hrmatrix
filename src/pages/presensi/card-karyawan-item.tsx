import React from 'react';
import { EmployeeAttendanceItem } from './types';
import { EmployeeAvatar } from '../../components/ui/employee-avatar';
import { getPositionName, getDepartmentName } from '../../services/position-service';

export interface CardKaryawanItemProps {
  key?: string;
  item: EmployeeAttendanceItem;
  onOpenTimePicker: (item: EmployeeAttendanceItem, mode: 'checkIn' | 'checkOut') => void;
}

export function CardKaryawanItem({ item, onOpenTimePicker }: CardKaryawanItemProps) {
  const { employee, departmentName, positionName, checkIn, checkOut } = item;
  const dept = getDepartmentName(departmentName || employee.departmentId, employee.positionId) || 'Umum';
  const posDisplay = getPositionName(positionName || employee.positionId) || 'Staff';

  return (
    <div
      data-testid={`employee-card-${employee.id}`}
      className="p-3 sm:p-3.5 bg-white border border-slate-200/90 rounded-2xl shadow-2xs hover:border-blue-300 hover:shadow-xs transition-all flex items-center justify-between gap-2.5 group"
    >
      {/* Avatar + Info */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
        {/* Standardized Employee Avatar */}
        <EmployeeAvatar employee={employee} size="md" />

        {/* Department, Name, Position */}
        <div className="min-w-0 flex-1">
          {/* Departemen (Kecil tipis, tidak kapital) */}
          <div className="text-[11px] text-slate-400 font-medium leading-tight truncate" title={dept}>
            {dept}
          </div>
          {/* Nama Karyawan (Tebal) */}
          <div className="font-bold text-slate-900 text-xs sm:text-sm leading-snug truncate group-hover:text-blue-600 transition-colors" title={employee.fullName}>
            {employee.fullName}
          </div>
          {/* Posisi (Kecil) */}
          <div className="text-[11px] text-slate-400 font-medium leading-tight truncate" title={posDisplay}>
            {posDisplay}
          </div>
        </div>
      </div>

      {/* 2 Interactive Time Cards: IN | OUT */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* IN Card */}
        <button
          type="button"
          onClick={() => onOpenTimePicker(item, 'checkIn')}
          aria-label={`Atur jam masuk ${employee.fullName}`}
          title="Klik untuk mengatur jam masuk"
          className="relative bg-[#f3f6fa] border border-slate-200 rounded-xl px-2.5 py-1 text-center min-w-[56px] hover:border-blue-400 hover:shadow-2xs transition-all cursor-pointer group/in focus:outline-none focus:ring-2 focus:ring-blue-500/40"
        >
          <div className="text-[9px] font-normal text-slate-400 uppercase tracking-tight group-hover/in:text-slate-600">IN</div>
          <div className={`text-[11px] font-bold mt-0.5 tabular-nums ${checkIn && checkIn !== '--:--' ? 'text-emerald-600' : 'text-slate-400'}`}>
            {checkIn || '--:--'}
          </div>
        </button>

        {/* OUT Card */}
        <button
          type="button"
          onClick={() => onOpenTimePicker(item, 'checkOut')}
          aria-label={`Atur jam pulang ${employee.fullName}`}
          title="Klik untuk mengatur jam pulang"
          className="relative bg-[#f3f6fa] border border-slate-200 rounded-xl px-2.5 py-1 text-center min-w-[56px] hover:border-blue-400 hover:shadow-2xs transition-all cursor-pointer group/out focus:outline-none focus:ring-2 focus:ring-blue-500/40"
        >
          <div className="text-[9px] font-normal text-slate-400 uppercase tracking-tight group-hover/out:text-slate-600">OUT</div>
          <div className={`text-[11px] font-bold mt-0.5 tabular-nums ${checkOut && checkOut !== '--:--' ? 'text-red-600' : 'text-slate-400'}`}>
            {checkOut || '--:--'}
          </div>
        </button>
      </div>
    </div>
  );
}

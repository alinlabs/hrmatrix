import React from 'react';
import { WorkShift } from '../../types';

export function renderShiftBadge(
  availableShifts: WorkShift[],
  shiftId: string,
  shiftNameStr?: string
): React.ReactNode {
  const found = availableShifts.find(
    (s) =>
      s.id === shiftId ||
      s.code === shiftId ||
      (s.name && s.name.toLowerCase() === shiftId?.toLowerCase())
  );

  let codeText = found?.code;

  if (!codeText) {
    if (!shiftId || shiftId === 'OFF' || shiftId === 'LIBUR' || shiftId === 'shift-off') {
      codeText = 'OFF';
    } else if (
      shiftId === 'NORMAL' ||
      shiftId === 'REGULER' ||
      shiftId === 'shift-reguler' ||
      shiftId === 'NON SHIFT'
    ) {
      codeText = 'NON SHIFT';
    } else if (shiftNameStr) {
      const uppercaseStr = shiftNameStr.toUpperCase();
      if (uppercaseStr.includes('NON SHIFT')) {
        codeText = 'NON SHIFT';
      } else if (uppercaseStr.includes('OFF') || uppercaseStr.includes('LIBUR')) {
        codeText = 'OFF';
      } else if (uppercaseStr.includes('PAGI')) {
        codeText = 'PAGI';
      } else if (uppercaseStr.includes('SIANG')) {
        codeText = 'SIANG';
      } else if (uppercaseStr.includes('MALAM')) {
        codeText = 'MALAM';
      } else if (uppercaseStr.includes('MIDDLE')) {
        codeText = 'MIDDLE';
      } else {
        codeText = shiftNameStr;
      }
    } else {
      codeText = shiftId;
    }
  }

  if (codeText && codeText.includes('(')) {
    codeText = codeText.replace(/\s*\(.*?\)/g, '').trim();
  }

  if (!codeText) codeText = 'NON SHIFT';

  const isOff =
    codeText === 'OFF' || found?.isOff || shiftId === 'OFF' || shiftId === 'shift-off';
  const isNonShift =
    codeText === 'NON SHIFT' || shiftId === 'shift-reguler' || shiftId === 'REGULER';

  const color = found?.color || (isOff ? 'rose' : isNonShift ? 'emerald' : 'blue');

  if (color && color.startsWith('#')) {
    return (
      <span
        style={{
          backgroundColor: `${color}18`,
          color,
          borderColor: `${color}40`,
        }}
        className="px-1.5 py-0.5 rounded text-[10px] font-bold border block text-center truncate"
      >
        {codeText}
      </span>
    );
  }

  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    purple: 'bg-purple-50 text-purple-700 border-purple-200',
    rose: 'bg-rose-50 text-rose-700 border-rose-200',
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
    gray: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  const finalClass =
    colorClasses[color] ||
    (isOff ? colorClasses.rose : isNonShift ? colorClasses.emerald : colorClasses.blue);

  return (
    <span
      className={`px-1.5 py-0.5 rounded text-[10px] font-bold border block text-center truncate ${finalClass}`}
    >
      {codeText}
    </span>
  );
}

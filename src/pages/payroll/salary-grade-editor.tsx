import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import {
  CompanySalaryGrade,
  GradePointReference,
} from '../../services/salary-grade-service';

interface SalaryGradeEditorProps {
  grades: CompanySalaryGrade[];
  activeRegionLevel: 'UMP' | 'UMK' | 'Kustom';
  activeBaseAmount: number;
  onUpdateField: (gradeId: string, patch: Partial<CompanySalaryGrade>) => void;
  onUpdatePoint: (
    gradeId: string,
    point: 'min' | 'mid' | 'max',
    nextValue: number,
    nextRef: GradePointReference
  ) => void;
  onDeleteGrade: (gradeId: string) => void;
}

function formatNumberId(amount: number): string {
  return new Intl.NumberFormat('id-ID').format(Math.max(0, Math.round(amount || 0)));
}

function getUmpComparison(
  value: number,
  activeBaseAmount: number,
  activeRegionLevel: 'UMP' | 'UMK' | 'Kustom'
): { text: string; toneClass: string } {
  const wageLabel = activeRegionLevel === 'UMK' ? 'UMK' : 'UMP';

  if (activeBaseAmount <= 0) {
    return {
      text: `Acuan ${wageLabel} belum diatur`,
      toneClass: 'text-slate-400',
    };
  }

  const cleanValue = Math.round(value || 0);
  const cleanBase = Math.round(activeBaseAmount);
  const diff = cleanValue - cleanBase;

  if (diff === 0) {
    return {
      text: `Sesuai ${wageLabel}`,
      toneClass: 'text-emerald-700 font-medium',
    };
  }

  const absPct = Math.abs((diff / cleanBase) * 100);
  const roundedOneDecimal = Math.round(absPct * 10) / 10;
  const displayPct = roundedOneDecimal === 0 ? 0.1 : roundedOneDecimal;
  const pctText = Number.isInteger(displayPct)
    ? String(displayPct)
    : displayPct.toFixed(1).replace('.', ',');

  if (diff > 0) {
    return {
      text: `+${pctText}% dari ${wageLabel}`,
      toneClass: 'text-slate-600',
    };
  }

  return {
    text: `-${pctText}% dari ${wageLabel}`,
    toneClass: 'text-rose-600 font-medium',
  };
}

interface SalaryPointInputProps {
  label?: string;
  value: number;
  activeRegionLevel: 'UMP' | 'UMK' | 'Kustom';
  activeBaseAmount: number;
  ariaLabel?: string;
  onChange: (nextValue: number) => void;
}

const SalaryPointInput: React.FC<SalaryPointInputProps> = ({
  label,
  value,
  activeRegionLevel,
  activeBaseAmount,
  ariaLabel,
  onChange,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [rawDigits, setRawDigits] = useState(() =>
    value > 0 ? String(Math.round(value)) : ''
  );

  const displayValue = isFocused
    ? rawDigits
    : value > 0
      ? formatNumberId(value)
      : '';

  const comparison = getUmpComparison(value, activeBaseAmount, activeRegionLevel);

  const handleFocus = () => {
    setRawDigits(value > 0 ? String(Math.round(value)) : '');
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '');
    setRawDigits(digitsOnly);
    const parsed = digitsOnly ? parseInt(digitsOnly, 10) : 0;
    onChange(Number.isFinite(parsed) ? parsed : 0);
  };

  return (
    <div>
      {label && (
        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <span className="pointer-events-none absolute left-2.5 text-[11px] font-semibold text-slate-400">
          Rp
        </span>
        <input
          type="text"
          inputMode="numeric"
          value={displayValue}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChange={handleInputChange}
          placeholder="0"
          aria-label={ariaLabel || label}
          className="w-full h-9 pl-8 pr-2.5 rounded-lg border border-slate-200 bg-slate-50/80 text-xs font-bold text-slate-900 tabular-nums focus:bg-white focus:border-blue-500 focus:outline-none transition-colors"
        />
      </div>
      <div className={`mt-1 text-[11px] leading-tight tabular-nums ${comparison.toneClass}`}>
        {comparison.text}
      </div>
    </div>
  );
};

export const SalaryGradeEditor: React.FC<SalaryGradeEditorProps> = ({
  grades,
  activeRegionLevel,
  activeBaseAmount,
  onUpdateField,
  onUpdatePoint,
  onDeleteGrade,
}) => {
  const manualRef: GradePointReference = { mode: 'manual', multiplier: 1 };

  return (
    <>
      {/* Desktop High-Density Grade Table (xl+) */}
      <section className="hidden xl:block bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Struktur Skala Upah Grade 1 – {grades.length}
            </h3>
            <p className="text-xs text-slate-500">
              Isi nominal Minimum, Mid, dan Maksimum secara langsung; selisih persentase terhadap acuan {activeRegionLevel === 'UMK' ? 'UMK' : 'UMP'} tampil otomatis di bawah tiap kolom.
            </p>
          </div>
          <div className="text-xs text-slate-500 tabular-nums">
            {grades.length} Tingkatan · Tersimpan otomatis
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          <div className="grid grid-cols-12 gap-3 px-5 py-2.5 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            <div className="col-span-1">Grade</div>
            <div className="col-span-3">Jabatan / Peran & Masa Kerja</div>
            <div className="col-span-2">Minimum (Rp)</div>
            <div className="col-span-2">Mid (Rp)</div>
            <div className="col-span-2">Maksimum (Rp)</div>
            <div className="col-span-2 text-right">Spread & Kepatuhan</div>
          </div>

          {grades.map((grade) => {
            const spreadPct =
              grade.minSalary > 0
                ? Math.round(((grade.maxSalary - grade.minSalary) / grade.minSalary) * 100)
                : 0;
            const belowUmp = activeBaseAmount > 0 && grade.minSalary < activeBaseAmount;
            const invalidOrder =
              grade.minSalary > grade.midSalary || grade.midSalary > grade.maxSalary;

            return (
              <div
                key={grade.id}
                className="grid grid-cols-12 gap-3 px-5 py-3.5 items-start hover:bg-slate-50/40 transition-colors"
              >
                <div className="col-span-1 pt-1.5">
                  <div className="text-sm font-extrabold text-slate-900 tabular-nums">
                    {grade.code}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                    {grade.levelGroup}
                  </div>
                </div>

                <div className="col-span-3 space-y-1.5">
                  <input
                    type="text"
                    value={grade.title}
                    onChange={(e) => onUpdateField(grade.id, { title: e.target.value })}
                    placeholder="Nama jabatan / level"
                    aria-label={`Jabatan ${grade.code}`}
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={grade.minTenure}
                    onChange={(e) => onUpdateField(grade.id, { minTenure: e.target.value })}
                    placeholder="Masa kerja"
                    aria-label={`Masa kerja ${grade.code}`}
                    className="w-full h-7 px-2.5 rounded-md border border-slate-200/80 bg-white text-[11px] text-slate-600 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="col-span-2">
                  <SalaryPointInput
                    value={grade.minSalary}
                    activeRegionLevel={activeRegionLevel}
                    activeBaseAmount={activeBaseAmount}
                    onChange={(val) => onUpdatePoint(grade.id, 'min', val, manualRef)}
                    ariaLabel={`Minimum ${grade.code}`}
                  />
                </div>

                <div className="col-span-2">
                  <SalaryPointInput
                    value={grade.midSalary}
                    activeRegionLevel={activeRegionLevel}
                    activeBaseAmount={activeBaseAmount}
                    onChange={(val) => onUpdatePoint(grade.id, 'mid', val, manualRef)}
                    ariaLabel={`Mid ${grade.code}`}
                  />
                </div>

                <div className="col-span-2">
                  <SalaryPointInput
                    value={grade.maxSalary}
                    activeRegionLevel={activeRegionLevel}
                    activeBaseAmount={activeBaseAmount}
                    onChange={(val) => onUpdatePoint(grade.id, 'max', val, manualRef)}
                    ariaLabel={`Maksimum ${grade.code}`}
                  />
                </div>

                <div className="col-span-2 flex items-start justify-end gap-2 pt-1">
                  <div className="text-right space-y-1">
                    <div className="text-xs font-bold text-slate-900 tabular-nums">
                      Spread {spreadPct}%
                    </div>
                    {belowUmp ? (
                      <div className="text-[11px] font-semibold text-rose-600">
                        Di bawah {activeRegionLevel} aktif
                      </div>
                    ) : invalidOrder ? (
                      <div className="text-[11px] font-semibold text-amber-700">
                        Urutan Min ≤ Mid ≤ Maks
                      </div>
                    ) : (
                      <div className="text-[11px] text-emerald-700 font-medium">
                        Sesuai {activeRegionLevel}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteGrade(grade.id)}
                    disabled={grades.length <= 1}
                    title={
                      grades.length <= 1
                        ? 'Minimal 1 grade harus tersedia'
                        : `Hapus ${grade.code}`
                    }
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed transition-colors"
                    aria-label={`Hapus ${grade.code}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Mobile & Tablet Grade Cards (< xl) */}
      <section className="xl:hidden space-y-3">
        {grades.map((grade) => {
          const spreadPct =
            grade.minSalary > 0
              ? Math.round(((grade.maxSalary - grade.minSalary) / grade.minSalary) * 100)
              : 0;
          const belowUmp = activeBaseAmount > 0 && grade.minSalary < activeBaseAmount;
          const invalidOrder =
            grade.minSalary > grade.midSalary || grade.midSalary > grade.maxSalary;

          return (
            <div
              key={grade.id}
              className="bg-white border border-slate-200 rounded-xl p-4 space-y-3.5"
            >
              <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-100">
                <div>
                  <div className="text-[11px] font-medium text-slate-500 tabular-nums">
                    {grade.code} · {grade.levelGroup} · Spread {spreadPct}%
                  </div>
                  {belowUmp ? (
                    <div className="text-[11px] font-semibold text-rose-600 mt-0.5">
                      Minimum di bawah {activeRegionLevel} aktif
                    </div>
                  ) : invalidOrder ? (
                    <div className="text-[11px] font-semibold text-amber-700 mt-0.5">
                      Periksa urutan Min ≤ Mid ≤ Maks
                    </div>
                  ) : (
                    <div className="text-[11px] font-medium text-emerald-700 mt-0.5">
                      Sesuai acuan {activeRegionLevel}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteGrade(grade.id)}
                  disabled={grades.length <= 1}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  aria-label={`Hapus ${grade.code}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Jabatan / Peran
                  </label>
                  <input
                    type="text"
                    value={grade.title}
                    onChange={(e) => onUpdateField(grade.id, { title: e.target.value })}
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Masa Kerja Acuan
                  </label>
                  <input
                    type="text"
                    value={grade.minTenure}
                    onChange={(e) => onUpdateField(grade.id, { minTenure: e.target.value })}
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-slate-50/80 text-xs text-slate-700 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <SalaryPointInput
                  label="Minimum (Rp)"
                  value={grade.minSalary}
                  activeRegionLevel={activeRegionLevel}
                  activeBaseAmount={activeBaseAmount}
                  onChange={(val) => onUpdatePoint(grade.id, 'min', val, manualRef)}
                />
                <SalaryPointInput
                  label="Mid (Rp)"
                  value={grade.midSalary}
                  activeRegionLevel={activeRegionLevel}
                  activeBaseAmount={activeBaseAmount}
                  onChange={(val) => onUpdatePoint(grade.id, 'mid', val, manualRef)}
                />
                <SalaryPointInput
                  label="Maksimum (Rp)"
                  value={grade.maxSalary}
                  activeRegionLevel={activeRegionLevel}
                  activeBaseAmount={activeBaseAmount}
                  onChange={(val) => onUpdatePoint(grade.id, 'max', val, manualRef)}
                />
              </div>
            </div>
          );
        })}
      </section>
    </>
  );
};

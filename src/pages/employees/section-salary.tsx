import React from 'react';
import { RotateCcw } from 'lucide-react';
import { CurrencyInput, ComboboxOption, Select } from '../../components/ui';
import { Employee } from '../../types';
import { calculateTunjanganJabatan } from '../../services/tunjangan-jabatan-service';
import {
  PositionDetails,
  getPositionDetails,
  getPositionDetailsAsync,
  getDefaultSalaryForLevel,
} from '../../services/position-service';
import { resolveSalaryGrade } from '../job-desk/compensation-catalog';
import type { SalaryGradeItem } from '../job-desk/types';
import { AllowanceItemRow } from './row-allowance-item';

export interface SalarySectionProps {
  formData: Partial<Employee>;
  setFormData: React.Dispatch<React.SetStateAction<Partial<Employee>>>;
  allowanceOptions: ComboboxOption[];
  availableAllowanceSelectOptions: { value: string; label: string; subLabel?: string }[];
  groupedAllowances: {
    groups: { category: string; items: any[] }[];
    unselected: any[];
  };
  getAllowanceCategoryAndFrequency: (allowanceName: string, ruleData?: any) => { category: string; frequency: string; method?: string };
  isTunjanganJabatanName: (name?: string) => boolean;
  handleAllowanceSelectChange: (allowanceId: string, selectedValue: string) => void;
  handleRemoveAllowance: (id: string) => void;
  handleResetAllowanceToStandard: (id: string, targetAmount: number) => void;
  handleUpdateAllowanceAmount: (id: string, amount: number) => void;
  handleAddAllowanceAturanRow: (allowanceId: string, currentTierList: any[]) => void;
  handleRemoveAllowanceAturanRow: (allowanceId: string, currentTierList: any[], index: number) => void;
  handleUpdateTierField: (allowanceId: string, currentTierList: any[], index: number, field: string, value: any) => void;
  handleAddAllowanceRow: () => void;
}

const FALLBACK_GRADES: SalaryGradeItem[] = [
  { id: 'grade-1', grade: 'Grade 1', label: 'Pemula / Entry', gajiPokok: { minimal: 0, standar: 0, maksimal: 0 } },
  { id: 'grade-2', grade: 'Grade 2', label: 'Junior / Pelaksana', gajiPokok: { minimal: 0, standar: 0, maksimal: 0 } },
  { id: 'grade-3', grade: 'Grade 3', label: 'Menengah / Madya', gajiPokok: { minimal: 0, standar: 0, maksimal: 0 } },
  { id: 'grade-4', grade: 'Grade 4', label: 'Senior / Ahli', gajiPokok: { minimal: 0, standar: 0, maksimal: 0 } },
  { id: 'grade-5', grade: 'Grade 5', label: 'Utama / Lead', gajiPokok: { minimal: 0, standar: 0, maksimal: 0 } },
];

const formatIdrCompact = (val?: number) =>
  `Rp ${new Intl.NumberFormat('id-ID').format(Number(val || 0))}`;

export function SalarySection({
  formData,
  setFormData,
  allowanceOptions,
  availableAllowanceSelectOptions,
  groupedAllowances,
  getAllowanceCategoryAndFrequency,
  isTunjanganJabatanName: checkIsTJ,
  handleAllowanceSelectChange,
  handleRemoveAllowance,
  handleResetAllowanceToStandard,
  handleUpdateAllowanceAmount,
  handleAddAllowanceAturanRow,
  handleRemoveAllowanceAturanRow,
  handleUpdateTierField,
  handleAddAllowanceRow
}: SalarySectionProps) {
  const [posDetails, setPosDetails] = React.useState<PositionDetails | null>(() =>
    formData.positionId ? getPositionDetails(formData.positionId) : null
  );

  React.useEffect(() => {
    let cancelled = false;
    if (!formData.positionId) {
      setPosDetails(null);
      return;
    }
    const immediate = getPositionDetails(formData.positionId);
    setPosDetails(immediate);
    getPositionDetailsAsync(formData.positionId).then((loaded) => {
      if (!cancelled && loaded) {
        setPosDetails(loaded);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [formData.positionId]);

  const positionGrades = posDetails?.grades && posDetails.grades.length > 0 ? posDetails.grades : [];
  const availableGrades = positionGrades.length > 0 ? positionGrades : FALLBACK_GRADES;

  const selectedGradeObj = React.useMemo(() => {
    if (!formData.jobGrade || availableGrades.length === 0) return null;
    return resolveSalaryGrade(availableGrades, formData.jobGrade);
  }, [formData.jobGrade, availableGrades]);

  const effectiveSelectValue = selectedGradeObj ? selectedGradeObj.grade : (formData.jobGrade || '');

  const stdSalary =
    (selectedGradeObj && selectedGradeObj.gajiPokok?.standar > 0
      ? selectedGradeObj.gajiPokok.standar
      : posDetails?.salary || posDetails?.salaryRange?.standar) ||
    getDefaultSalaryForLevel(formData.level || 'Staff');

  const isSalDiff = Boolean(stdSalary && formData.basicSalary && formData.basicSalary !== stdSalary);

  const recalculateAllowancesForSalary = (
    prevAllowances: any[],
    level: string | undefined,
    newSal: number,
    prevBasicSalary?: number,
    onlyIfMatchingPrev?: boolean
  ) => {
    const tjCalc = calculateTunjanganJabatan(level, newSal);
    return prevAllowances.map(a => {
      if (checkIsTJ(a.name) && tjCalc.jenjang?.tipeNilai === 'persentase') {
        return { ...a, amount: tjCalc.nominal };
      }
      const matchedOpt = allowanceOptions.find(o => (a.ruleId && o.value === a.ruleId) || o.label.toLowerCase() === a.name.toLowerCase());
      const rData = matchedOpt?.data;
      const isProrataOrPercent = Boolean(
        rData?.metode_perhitungan === 'prorata' ||
        rData?.calculationModel === 'prorata' ||
        rData?.metode_perhitungan === 'persentase' ||
        rData?.ruleType === 'Percentage' ||
        a.name.toUpperCase().includes('THR') ||
        a.name.toLowerCase().includes('hari raya')
      );
      if (isProrataOrPercent) {
        const pct = rData?.nilai || rData?.employeeShare || 100;
        const newAmt = Math.round((pct / 100) * newSal);
        if (!onlyIfMatchingPrev || !a.amount || a.amount === 0 || (prevBasicSalary && a.amount === prevBasicSalary)) {
          return { ...a, amount: newAmt };
        }
      }
      return a;
    });
  };

  const handleGradeChange = (gradeValue: string) => {
    const matchedGrade = resolveSalaryGrade(availableGrades, gradeValue);
    setFormData(prev => {
      const nextSal =
        matchedGrade && matchedGrade.gajiPokok?.standar > 0
          ? matchedGrade.gajiPokok.standar
          : (prev.basicSalary || 0);

      const updatedAllowances =
        nextSal > 0 && nextSal !== prev.basicSalary
          ? recalculateAllowancesForSalary(prev.allowances || [], prev.level, nextSal)
          : [...(prev.allowances || [])];

      return {
        ...prev,
        jobGrade: matchedGrade ? matchedGrade.grade : gradeValue,
        basicSalary: nextSal,
        allowances: updatedAllowances,
      };
    });
  };

  const handleResetSalary = () => {
    if (!stdSalary) return;
    const newSal = stdSalary;
    setFormData(prev => ({
      ...prev,
      basicSalary: newSal,
      allowances: recalculateAllowancesForSalary(prev.allowances || [], prev.level, newSal),
    }));
  };

  const gradeSelectOptions = React.useMemo(() => {
    const mapped = availableGrades.map(g => {
      const hasRange = g.gajiPokok && (g.gajiPokok.minimal > 0 || g.gajiPokok.maksimal > 0 || g.gajiPokok.standar > 0);
      const rangeText = hasRange
        ? `${formatIdrCompact(g.gajiPokok.minimal)} - ${formatIdrCompact(g.gajiPokok.maksimal)}`
        : undefined;
      return {
        value: g.grade,
        label: g.label ? `${g.grade} — ${g.label}` : g.grade,
        displayLabel: g.label ? `${g.grade} (${g.label})` : g.grade,
        subLabel: [rangeText, g.minMasaKerja].filter(Boolean).join(' • ') || undefined,
      };
    });

    if (
      effectiveSelectValue &&
      !mapped.some(opt => opt.value.toLowerCase() === effectiveSelectValue.toLowerCase())
    ) {
      mapped.unshift({
        value: effectiveSelectValue,
        label: effectiveSelectValue,
        displayLabel: effectiveSelectValue,
        subLabel: 'Grade saat ini',
      });
    }

    return mapped;
  }, [availableGrades, effectiveSelectValue]);

  const hasSelectedGradeRange = Boolean(
    selectedGradeObj &&
    (selectedGradeObj.gajiPokok.minimal > 0 ||
      selectedGradeObj.gajiPokok.standar > 0 ||
      selectedGradeObj.gajiPokok.maksimal > 0)
  );

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Select
          innerLabel="Grade / Golongan Gaji"
          value={effectiveSelectValue}
          onChange={e => handleGradeChange(e.target.value)}
          options={gradeSelectOptions}
        />

        {hasSelectedGradeRange && selectedGradeObj && (
          <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-slate-700">
                Acuan Gaji {selectedGradeObj.grade}
                {selectedGradeObj.label ? ` (${selectedGradeObj.label})` : ''}
              </span>
              {selectedGradeObj.minMasaKerja && (
                <span className="text-slate-500">{selectedGradeObj.minMasaKerja}</span>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11px]">
              <div>
                <span className="block text-[10px] text-slate-400">Minimal</span>
                <span className="font-semibold text-slate-700">
                  {formatIdrCompact(selectedGradeObj.gajiPokok.minimal)}
                </span>
              </div>
              <div>
                <span className="block text-[10px] text-blue-600">Standar Grade</span>
                <span className="font-bold text-blue-700">
                  {formatIdrCompact(selectedGradeObj.gajiPokok.standar)}
                </span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-400">Maksimal</span>
                <span className="font-semibold text-slate-700">
                  {formatIdrCompact(selectedGradeObj.gajiPokok.maksimal)}
                </span>
              </div>
            </div>
            {selectedGradeObj.keterangan && (
              <p className="text-[11px] text-slate-500 pt-0.5">{selectedGradeObj.keterangan}</p>
            )}
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <CurrencyInput 
          innerLabel="Gaji Pokok (Berdasarkan Grade)"
          headerRight={
            isSalDiff ? (
              <button
                type="button"
                onClick={handleResetSalary}
                className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 transition-colors shrink-0 text-right group cursor-pointer"
                title={selectedGradeObj ? `Gunakan Standar ${selectedGradeObj.grade}` : 'Gunakan Standar Gaji Pokok'}
              >
                <span className="flex flex-col text-right leading-none text-[9.5px] sm:text-[10.5px] font-normal text-blue-600 group-hover:underline">
                  <span>Sesuaikan</span>
                  <span className="mt-0.5">Ulang</span>
                </span>
                <RotateCcw className="w-5 h-5 text-blue-600 shrink-0 group-hover:-rotate-45 transition-transform" />
              </button>
            ) : null
          }
          value={formData.basicSalary || ''} 
          onChange={e => {
            const newSal = Number(e.target.value);
            setFormData(prev => ({
              ...prev,
              basicSalary: newSal,
              allowances: recalculateAllowancesForSalary(prev.allowances || [], prev.level, newSal, prev.basicSalary, true),
            }));
          }} 
          placeholder=""
        />
        <p className="text-[11px] text-slate-400">
          Gaji pokok mengikuti Grade yang dipilih. Komponen tunjangan diatur terpisah di bawah.
        </p>
      </div>
      <div>
        {!formData.allowances || formData.allowances.length === 0 ? (
          <button
            type="button"
            onClick={handleAddAllowanceRow}
            className="w-full py-4 px-4 rounded-xl border border-dashed border-slate-300 hover:border-blue-400 hover:bg-blue-50/40 text-center transition-all duration-150 cursor-pointer group block"
          >
            <p className="font-semibold text-xs text-slate-700 group-hover:text-blue-600 transition-colors">Belum ada tunjangan.</p>
            <p className="text-slate-400 group-hover:text-blue-500 text-[11px] mt-0.5 transition-colors">Klik untuk menambahkan tunjangan.</p>
          </button>
        ) : (
          <div className="space-y-4">
            {/* Tombol Card Tambah Tunjangan selalu berada di paling atas (tepat di bawah kolom Gaji Pokok) */}
            <div>
              <button
                type="button"
                onClick={handleAddAllowanceRow}
                className="w-full py-3 px-4 rounded-xl bg-white border border-dashed border-slate-300 hover:border-blue-400 hover:bg-blue-50/40 text-blue-600 hover:text-blue-700 font-semibold text-xs transition-all duration-150 cursor-pointer text-center block"
              >
                Tambah Tunjangan
              </button>
            </div>

            {/* Unselected / Newly Added Allowances (Selalu muncul di bawah tombol Tambah sebelum dipilih dan terklasifikasikan ke grup) */}
            {groupedAllowances.unselected.length > 0 && (
              <div className="space-y-3 pt-1">
                {groupedAllowances.unselected.map((allowance) => (
                  <AllowanceItemRow
                    key={allowance.id}
                    allowance={allowance}
                    formData={formData}
                    allowanceOptions={allowanceOptions}
                    availableAllowanceSelectOptions={availableAllowanceSelectOptions}
                    getAllowanceCategoryAndFrequency={getAllowanceCategoryAndFrequency}
                    isTunjanganJabatanName={checkIsTJ}
                    handleAllowanceSelectChange={handleAllowanceSelectChange}
                    handleRemoveAllowance={handleRemoveAllowance}
                    handleResetAllowanceToStandard={handleResetAllowanceToStandard}
                    handleUpdateAllowanceAmount={handleUpdateAllowanceAmount}
                    handleAddAllowanceAturanRow={handleAddAllowanceAturanRow}
                    handleRemoveAllowanceAturanRow={handleRemoveAllowanceAturanRow}
                    handleUpdateTierField={handleUpdateTierField}
                  />
                ))}
              </div>
            )}

            {/* Render Category Groups (Only shown when allowances of that category exist) */}
            {groupedAllowances.groups.map((group) => (
              <div key={group.category} className="space-y-3">
                <div className="pt-2 pb-0.5 flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800 tracking-wide">
                    {group.category}
                  </span>
                  <div className="h-px bg-slate-200/80 flex-1" />
                </div>
                <div className="space-y-3">
                  {group.items.map((allowance) => (
                    <AllowanceItemRow
                      key={allowance.id}
                      allowance={allowance}
                      formData={formData}
                      allowanceOptions={allowanceOptions}
                      availableAllowanceSelectOptions={availableAllowanceSelectOptions}
                      getAllowanceCategoryAndFrequency={getAllowanceCategoryAndFrequency}
                      isTunjanganJabatanName={checkIsTJ}
                      handleAllowanceSelectChange={handleAllowanceSelectChange}
                      handleRemoveAllowance={handleRemoveAllowance}
                      handleResetAllowanceToStandard={handleResetAllowanceToStandard}
                      handleUpdateAllowanceAmount={handleUpdateAllowanceAmount}
                      handleAddAllowanceAturanRow={handleAddAllowanceAturanRow}
                      handleRemoveAllowanceAturanRow={handleRemoveAllowanceAturanRow}
                      handleUpdateTierField={handleUpdateTierField}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

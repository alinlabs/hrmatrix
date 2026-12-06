import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Plus, Trash2 } from 'lucide-react';
import { JobTemplate } from './types';
import { ComboboxInput, ComboboxOption, Select, FormSectionCard } from '../../components/ui';
import {
  isTunjanganSelected,
  isBpjsSelected,
  normalizePajakId,
  TunjanganItem,
  BpjsItem,
} from '../../data/catalogs/job-desk/compensation-catalog';
import {
  SALARY_GRADING_EVENT,
  SalaryGradingConfig,
  findCompanyGradeByIdOrCode,
  getSalaryGradingConfigSync,
  loadSalaryGradingConfig,
  toSalaryGradeItem,
} from '../../services/salary-grade-service';

export const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (checked: boolean) => void;
  activeColor?: string;
}> = ({ checked, onChange, activeColor = 'bg-blue-600' }) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
        checked ? activeColor : 'bg-slate-300'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  );
};

const CompensationToggleCard: React.FC<{
  title: string;
  subtitle: string;
  checked: boolean;
  onToggle: () => void;
}> = ({ title, subtitle, checked, onToggle }) => (
  <div
    onClick={onToggle}
    className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-3 ${
      checked
        ? 'bg-blue-50/50 border-blue-400 ring-1 ring-blue-300 shadow-2xs'
        : 'bg-slate-50/60 border-slate-200/90 hover:border-slate-300 opacity-85'
    }`}
  >
    <div className="min-w-0 flex-1 space-y-0.5">
      <span className="block text-sm font-semibold text-slate-900 truncate">{title}</span>
      <span className="block text-[11px] font-normal text-slate-500 truncate">{subtitle}</span>
    </div>
    <div className="shrink-0 flex items-center">
      <ToggleSwitch checked={checked} onChange={onToggle} activeColor="bg-blue-600" />
    </div>
  </div>
);

const CollapsibleGroupHeader: React.FC<{
  title: string;
  count: number;
  unitLabel: string;
  isExpanded: boolean;
  onToggle: () => void;
}> = ({ title, count, unitLabel, isExpanded, onToggle }) => (
  <div
    onClick={onToggle}
    className="flex items-center justify-between cursor-pointer select-none group py-1"
  >
    <label className="block text-xs font-semibold text-slate-800 cursor-pointer group-hover:text-blue-600 transition-colors">
      {title}
    </label>
    <div className="flex items-center gap-2">
      {!isExpanded && count > 0 && (
        <span className="text-[11px] font-normal text-slate-400">
          {count} {unitLabel}
        </span>
      )}
      <ChevronDown
        className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
          isExpanded ? 'rotate-180' : ''
        }`}
      />
    </div>
  </div>
);

interface SectionCompensationProps {
  formData: JobTemplate;
  setFormData: React.Dispatch<React.SetStateAction<JobTemplate>>;
  availableTunjanganList: TunjanganItem[];
  availableBpjsList: BpjsItem[];
  tunjanganTetapList: TunjanganItem[];
  tunjanganTidakTetapList: TunjanganItem[];
  bonusInsentifList: TunjanganItem[];
  bpjsKesehatanList: BpjsItem[];
  bpjsKetenagakerjaanList: BpjsItem[];
  facilityComboboxOptions: ComboboxOption[];
  expandedSections: Record<string, boolean>;
  toggleSection: (section: string) => void;
  handleToggleTunjangan: (id: string) => void;
  handleToggleBpjs: (id: string) => void;
  handleUpdateItem: (path: string, index: number, value: string) => void;
  handleRemoveItem: (path: string, index: number) => void;
  handleAddRow: (path: string) => void;
}

function formatRupiah(amount: number): string {
  return `Rp ${new Intl.NumberFormat('id-ID').format(Math.max(0, Math.round(amount || 0)))}`;
}

export const SectionCompensation: React.FC<SectionCompensationProps> = ({
  formData,
  setFormData,
  availableTunjanganList,
  availableBpjsList,
  tunjanganTetapList,
  tunjanganTidakTetapList,
  bonusInsentifList,
  bpjsKesehatanList,
  bpjsKetenagakerjaanList,
  facilityComboboxOptions,
  expandedSections,
  toggleSection,
  handleToggleTunjangan,
  handleToggleBpjs,
  handleUpdateItem,
  handleRemoveItem,
  handleAddRow,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [gradingConfig, setGradingConfig] = useState<SalaryGradingConfig>(() =>
    getSalaryGradingConfigSync()
  );

  useEffect(() => {
    let cancelled = false;
    loadSalaryGradingConfig().then((loaded) => {
      if (!cancelled) {
        setGradingConfig(loaded);
      }
    });

    const onUpdated = (e: Event) => {
      const detail = (e as CustomEvent<SalaryGradingConfig>).detail;
      setGradingConfig(detail || getSalaryGradingConfigSync());
    };

    window.addEventListener(SALARY_GRADING_EVENT, onUpdated);
    return () => {
      cancelled = true;
      window.removeEventListener(SALARY_GRADING_EVENT, onUpdated);
    };
  }, []);

  const selectedGrade = useMemo(() => {
    const key = formData.kompensasi.gradeId || formData.kompensasi.gradeCode;
    return findCompanyGradeByIdOrCode(gradingConfig.grades, key);
  }, [gradingConfig.grades, formData.kompensasi.gradeId, formData.kompensasi.gradeCode]);

  const gradeOptions = useMemo(
    () =>
      gradingConfig.grades.map((g) => ({
        value: g.id,
        label: `${g.code} — ${g.title}`,
        displayLabel: `${g.code} — ${g.title}`,
        subLabel: `${formatRupiah(g.minSalary)} s/d ${formatRupiah(g.maxSalary)} · ${g.minTenure}`,
      })),
    [gradingConfig.grades]
  );

  const handleSelectGrade = (nextGradeId: string) => {
    const chosen = findCompanyGradeByIdOrCode(gradingConfig.grades, nextGradeId);
    if (!chosen) {
      setFormData((prev) => ({
        ...prev,
        kompensasi: {
          ...prev.kompensasi,
          gradeId: undefined,
          gradeCode: undefined,
        },
      }));
      return;
    }

    const gradeItem = toSalaryGradeItem(chosen);
    setFormData((prev) => ({
      ...prev,
      kompensasi: {
        ...prev.kompensasi,
        gradeId: chosen.id,
        gradeCode: chosen.code,
        gajiPokok: { ...gradeItem.gajiPokok },
        grades: [gradeItem],
      },
    }));
  };

  const countTunjangan = (list: TunjanganItem[]) =>
    list.filter((item) =>
      isTunjanganSelected(formData.kompensasi.tunjangan, item.id, availableTunjanganList)
    ).length;

  const countBpjs = (list: BpjsItem[]) =>
    list.filter((item) =>
      isBpjsSelected(formData.kompensasi.bpjs, item.id, availableBpjsList)
    ).length;

  const pajakSelectedCount =
    formData.kompensasi.pajakRuleId || formData.kompensasi.pajak?.length ? 1 : 0;

  return (
    <div className="space-y-5 w-full animate-in fade-in duration-150">
      {/* Pilih Grade (Otomatis dari Payroll > Gaji & Read-only 3 Kolom Nominal) */}
      <FormSectionCard
        title="Grade & Gaji Pokok"
        rightAction={
          <button
            type="button"
            onClick={() =>
              navigate('/payroll/gaji', { state: { backTo: location.pathname } })
            }
            className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-colors cursor-pointer"
          >
            Atur Nominal di Payroll &rarr; Gaji
          </button>
        }
        bodyClassName="space-y-3"
      >
        <Select
          label="Pilih Grade"
          placeholder=""
          value={selectedGrade?.id || ''}
          onChange={(e) => handleSelectGrade(e.target.value)}
          options={gradeOptions}
        />

        {selectedGrade ? (
          <div className="space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5">
                <span className="block text-[11px] font-medium text-slate-500">
                  Minimum
                </span>
                <span className="mt-0.5 block text-sm font-bold text-slate-900 tabular-nums">
                  {formatRupiah(selectedGrade.minSalary)}
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5">
                <span className="block text-[11px] font-medium text-slate-500">
                  Mid
                </span>
                <span className="mt-0.5 block text-sm font-bold text-slate-900 tabular-nums">
                  {formatRupiah(selectedGrade.midSalary)}
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5">
                <span className="block text-[11px] font-medium text-slate-500">
                  Maksimum
                </span>
                <span className="mt-0.5 block text-sm font-bold text-slate-900 tabular-nums">
                  {formatRupiah(selectedGrade.maxSalary)}
                </span>
              </div>
            </div>
            <p className="text-[11px] text-slate-500">
              Nominal gaji untuk {selectedGrade.code} ({selectedGrade.title}) mengikuti pengaturan di halaman Payroll &rarr; Gaji dan tidak dapat diubah di sini.
            </p>
          </div>
        ) : (
          <p className="text-[11px] text-slate-500">
            Pilih Grade terlebih dahulu untuk menampilkan 3 kolom nominal gaji (Minimum, Mid, Maksimum) dari data Payroll &rarr; Gaji.
          </p>
        )}
      </FormSectionCard>

      {/* TUNJANGAN GROUPS */}
      <FormSectionCard title="Tunjangan & Bonus" bodyClassName="space-y-4">
        {[
          { key: 'tunjanganTetap', title: 'Tunjangan Tetap', list: tunjanganTetapList },
          { key: 'tunjanganTidakTetap', title: 'Tunjangan Tidak Tetap', list: tunjanganTidakTetapList },
          { key: 'bonusInsentif', title: 'Bonus & Insentif', list: bonusInsentifList },
        ].map((group) => (
          <div key={group.key} className="space-y-2">
            <CollapsibleGroupHeader
              title={group.title}
              count={countTunjangan(group.list)}
              unitLabel="Tunjangan"
              isExpanded={Boolean(expandedSections[group.key])}
              onToggle={() => toggleSection(group.key)}
            />
            {expandedSections[group.key] && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {group.list.map((item) => (
                  <CompensationToggleCard
                    key={item.id}
                    title={item.nama}
                    subtitle={item.nominalFormula || item.deskripsi || `ID: ${item.id}`}
                    checked={isTunjanganSelected(
                      formData.kompensasi.tunjangan,
                      item.id,
                      availableTunjanganList
                    )}
                    onToggle={() => handleToggleTunjangan(item.id)}
                  />
                ))}
              </div>
            )}
          </div>
        ))}
      </FormSectionCard>

      {/* BPJS & PAJAK GROUPS */}
      <FormSectionCard title="BPJS & Regulasi Pajak (PPh 21)" bodyClassName="space-y-4">
        {[
          { key: 'bpjsKesehatan', title: 'BPJS Kesehatan', list: bpjsKesehatanList },
          { key: 'bpjsKetenagakerjaan', title: 'BPJS Ketenagakerjaan', list: bpjsKetenagakerjaanList },
        ].map((group) => (
          <div key={group.key} className="space-y-2">
            <CollapsibleGroupHeader
              title={group.title}
              count={countBpjs(group.list)}
              unitLabel="BPJS"
              isExpanded={Boolean(expandedSections[group.key])}
              onToggle={() => toggleSection(group.key)}
            />
            {expandedSections[group.key] && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                {group.list.map((prog) => (
                  <CompensationToggleCard
                    key={prog.id}
                    title={prog.nama}
                    subtitle={prog.nominalFormula || prog.deskripsi || `ID: ${prog.id}`}
                    checked={isBpjsSelected(formData.kompensasi.bpjs, prog.id, availableBpjsList)}
                    onToggle={() => handleToggleBpjs(prog.id)}
                  />
                ))}
              </div>
            )}
          </div>
        ))}

        {/* REGULASI PAJAK (PPH 21) */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <CollapsibleGroupHeader
            title="Regulasi Pajak (PPh 21)"
            count={pajakSelectedCount}
            unitLabel="Pajak"
            isExpanded={Boolean(expandedSections.pajak)}
            onToggle={() => toggleSection('pajak')}
          />
          {expandedSections.pajak && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              {[
                {
                  id: 'pajak-pph21-ter',
                  name: 'PPh 21 Tarif Efektif Rata Rata',
                  desc: 'Tarif Efektif Rata-rata Kategori A, B, C untuk pegawai tetap / bulanan',
                },
                {
                  id: 'pajak-pph21-pasal17',
                  name: 'PPh 21 Tarif Progresif',
                  desc: 'Lapis Tarif Progresif UU HPP (5% s/d 35%) berbasis PKP setelah PTKP',
                },
                {
                  id: 'pajak-pph21-harian',
                  name: 'PPh 21 Pegawai Harian / Lepas',
                  desc: 'Perhitungan khusus upah harian / tidak tetap sesuai PMK 168 Pasal 5',
                },
              ].map((taxOpt) => {
                const currentRuleId = normalizePajakId(
                  formData.kompensasi.pajakRuleId || formData.kompensasi.pajak?.[0] || ''
                );
                return (
                  <CompensationToggleCard
                    key={taxOpt.id}
                    title={taxOpt.name}
                    subtitle={taxOpt.desc}
                    checked={currentRuleId === taxOpt.id}
                    onToggle={() => {
                      setFormData((prev) => ({
                        ...prev,
                        kompensasi: {
                          ...prev.kompensasi,
                          pajakRuleId: taxOpt.id,
                          pajak: [taxOpt.id],
                        },
                      }));
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>
      </FormSectionCard>

      {/* FASILITAS KERJA */}
      <FormSectionCard
        title="Fasilitas Kerja (Inventaris & Fasilitas Tambahan)"
        rightAction={
          <button
            type="button"
            onClick={() => handleAddRow('kompensasi.fasilitas')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 active:text-blue-800 transition-colors cursor-pointer shrink-0"
            title="Tambah Baris Input"
          >
            + Tambah
          </button>
        }
        bodyClassName="space-y-2"
      >
        {formData.kompensasi.fasilitas.length === 0 ? (
          <div
            onClick={() => handleAddRow('kompensasi.fasilitas')}
            className="p-3 border border-dashed border-slate-200/90 rounded-xl bg-slate-50/50 hover:bg-blue-50/20 hover:border-blue-300 text-center text-xs text-slate-400 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5 text-blue-500" />
            <span>Klik Tambah untuk menambah fasilitas</span>
          </div>
        ) : (
          <div className="space-y-2">
            {formData.kompensasi.fasilitas.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <div className="flex-1 flex items-center gap-2">
                  <span className="text-[11px] font-normal text-slate-400 select-none shrink-0 w-4 text-right">
                    {idx + 1}.
                  </span>
                  <div className="flex-1">
                    <ComboboxInput
                      value={item}
                      onChange={(val) => handleUpdateItem('kompensasi.fasilitas', idx, val)}
                      options={facilityComboboxOptions}
                      placeholder=""
                      customPromptText="sebagai fasilitas baru"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveItem('kompensasi.fasilitas', idx)}
                  className="w-6 h-6 flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
                  title="Hapus Baris"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </FormSectionCard>
    </div>
  );
};

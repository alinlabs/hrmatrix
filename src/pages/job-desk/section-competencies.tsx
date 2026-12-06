import React from 'react';
import { 
  Plus, 
  Trash2, 
  X 
} from 'lucide-react';
import { 
  JobTemplate, 
  EducationDegreeLevel, 
  StructuredExperienceItem, 
  StructuredCertificationItem, 
  StructuredSkillItem,
  CertificationTypeCategory 
} from './types';
import { 
  DEGREE_LEVEL_OPTIONS, 
  STANDARD_MAJORS_COMBOBOX, 
  EXPERIENCE_DURATION_OPTIONS, 
  INDUSTRY_SECTOR_OPTIONS, 
  CERTIFICATION_CATEGORY_OPTIONS, 
  SKILL_PROFICIENCY_LEVELS 
} from '../../data/catalogs/job-desk/qualification-options';
import { ComboboxInput, ComboboxOption, FormSectionCard } from '../../components/ui';

interface SectionCompetenciesProps {
  formData: JobTemplate;
  eduLevel: EducationDegreeLevel;
  setEduLevel: React.Dispatch<React.SetStateAction<EducationDegreeLevel>>;
  selectedMajors: string[];
  setSelectedMajors: React.Dispatch<React.SetStateAction<string[]>>;
  eduDesc: string;
  setEduDesc: React.Dispatch<React.SetStateAction<string>>;
  expItems: StructuredExperienceItem[];
  setExpItems: React.Dispatch<React.SetStateAction<StructuredExperienceItem[]>>;
  certItems: StructuredCertificationItem[];
  setCertItems: React.Dispatch<React.SetStateAction<StructuredCertificationItem[]>>;
  hardSkillsDetailed: StructuredSkillItem[];
  setHardSkillsDetailed: React.Dispatch<React.SetStateAction<StructuredSkillItem[]>>;
  softSkillsDetailed: StructuredSkillItem[];
  setSoftSkillsDetailed: React.Dispatch<React.SetStateAction<StructuredSkillItem[]>>;
  hardSkillComboboxOptions: ComboboxOption[];
  softSkillComboboxOptions: ComboboxOption[];
  documentComboboxOptions: ComboboxOption[];
  handleUpdateItem: (path: string, index: number, value: string) => void;
  handleRemoveItem: (path: string, index: number) => void;
  handleAddRow: (path: string) => void;
}

export const SectionCompetencies: React.FC<SectionCompetenciesProps> = ({
  formData,
  eduLevel,
  setEduLevel,
  selectedMajors,
  setSelectedMajors,
  eduDesc,
  setEduDesc,
  expItems,
  setExpItems,
  certItems,
  setCertItems,
  hardSkillsDetailed,
  setHardSkillsDetailed,
  softSkillsDetailed,
  setSoftSkillsDetailed,
  hardSkillComboboxOptions,
  softSkillComboboxOptions,
  documentComboboxOptions,
  handleUpdateItem,
  handleRemoveItem,
  handleAddRow,
}) => {
  const renderListEditor = (
    label: string,
    items: string[],
    path: string,
    placeholder?: string,
    comboboxOptions?: ComboboxOption[]
  ) => {
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label className="block text-[11px] font-normal text-slate-600">
            {label}
          </label>
          <button
            type="button"
            onClick={() => handleAddRow(path)}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 active:text-blue-800 transition-colors cursor-pointer shrink-0"
            title="Tambah Baris Input"
            aria-label={`Tambah ${label}`}
          >
            Tambah
          </button>
        </div>

        {items.length === 0 ? (
          <div 
            onClick={() => handleAddRow(path)}
            className="p-3 border border-dashed border-slate-200/90 rounded-xl bg-slate-50/50 hover:bg-blue-50/20 hover:border-blue-300 text-center text-xs text-slate-400 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5 text-blue-500" />
            <span>Klik Tambah untuk menambah list</span>
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                {comboboxOptions ? (
                  <div className="flex-1 flex items-center gap-2">
                    <span className="text-[11px] font-normal text-slate-400 select-none shrink-0 w-4 text-right">
                      {idx + 1}.
                    </span>
                    <div className="flex-1">
                      <ComboboxInput
                        value={item}
                        onChange={(val) => handleUpdateItem(path, idx, val)}
                        options={comboboxOptions}
                        placeholder={placeholder || ''}
                        customPromptText="sebagai opsi kustom"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex items-center bg-[#f3f6fa] border border-slate-200/90 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 rounded-xl px-3 py-1.5 min-h-[36px] transition-all">
                    <span className="text-[11px] font-normal text-slate-400 mr-2 select-none">{idx + 1}.</span>
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => handleUpdateItem(path, idx, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddRow(path);
                        }
                      }}
                      placeholder={placeholder}
                      className="w-full text-xs font-normal text-slate-900 bg-transparent focus:outline-none placeholder:text-slate-400"
                    />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => handleRemoveItem(path, idx)}
                  className="w-6 h-6 flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
                  title="Hapus Baris"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5 w-full animate-in fade-in duration-150">
      {/* 1. PENDIDIKAN MINIMAL & JURUSAN / BIDANG STUDI */}
      <FormSectionCard
        title="1. Kualifikasi Pendidikan & Jurusan Relevan"
        bodyClassName="space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Tingkat Pendidikan Dropdown */}
          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Tingkat Pendidikan Minimal <span className="text-rose-500">*</span>
            </label>
            <select
              value={eduLevel}
              onChange={(e) => setEduLevel(e.target.value as EducationDegreeLevel)}
              className="w-full h-10 px-3 bg-[#f3f6fa] border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {DEGREE_LEVEL_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* Jurusan / Bidang Studi Combobox Multi */}
          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Jurusan / Bidang Studi Terkait (Combobox)
            </label>
            <ComboboxInput
              placeholder=""
              value=""
              onChange={(val) => {
                if (val.trim() && !selectedMajors.includes(val.trim())) {
                  setSelectedMajors(prev => [...prev, val.trim()]);
                }
              }}
              options={STANDARD_MAJORS_COMBOBOX}
            />
            {selectedMajors.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {selectedMajors.map((m, idx) => (
                  <span key={idx} className="px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                    <span>{m}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedMajors(prev => prev.filter((_, i) => i !== idx))}
                      className="text-blue-400 hover:text-rose-600 cursor-pointer"
                      title="Hapus Jurusan"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
            Catatan Tambahan Kualifikasi Pendidikan (Opsional)
          </label>
          <input
            type="text"
            value={eduDesc}
            onChange={(e) => setEduDesc(e.target.value)}
            placeholder=""
            className="w-full h-9 px-3 bg-[#f3f6fa] border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </FormSectionCard>

      {/* 2. PENGALAMAN KERJA RELEVAN */}
      <FormSectionCard
        title="2. Persyaratan Pengalaman Kerja"
        rightAction={
          <button
            type="button"
            onClick={() => setExpItems(prev => [...prev, { id: `exp-${Date.now()}`, lamaPengalaman: '1 - 2 Tahun', posisi: '', bidangIndustri: '' }])}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Pengalaman</span>
          </button>
        }
        bodyClassName="space-y-3"
      >
        {expItems.length === 0 ? (
          <div
            onClick={() => setExpItems(prev => [...prev, { id: `exp-${Date.now()}`, lamaPengalaman: '1 - 2 Tahun', posisi: '', bidangIndustri: '' }])}
            className="p-3 border border-dashed border-slate-200/90 rounded-xl bg-slate-50/50 hover:bg-blue-50/20 hover:border-blue-300 text-center text-xs text-slate-400 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5 text-blue-500" />
            <span>Klik Tambah Pengalaman untuk menambah syarat pengalaman kerja</span>
          </div>
        ) : (
          expItems.map((exp, idx) => (
            <div key={exp.id} className="p-3.5 bg-slate-50/70 border border-slate-200/80 rounded-xl grid grid-cols-1 sm:grid-cols-3 gap-3 relative">
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Lama Pengalaman</label>
                <select
                  value={exp.lamaPengalaman}
                  onChange={(e) => {
                    const val = e.target.value;
                    setExpItems(prev => prev.map((item, i) => i === idx ? { ...item, lamaPengalaman: val } : item));
                  }}
                  className="w-full h-9 px-3 bg-[#f3f6fa] border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  {EXPERIENCE_DURATION_OPTIONS.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Posisi / Jabatan Relevan</label>
                <input
                  type="text"
                  value={exp.posisi}
                  onChange={(e) => {
                    const val = e.target.value;
                    setExpItems(prev => prev.map((item, i) => i === idx ? { ...item, posisi: val } : item));
                  }}
                  placeholder=""
                  className="w-full h-9 px-3 bg-[#f3f6fa] border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Bidang Industri Relevan</label>
                  <ComboboxInput
                    value={exp.bidangIndustri}
                    onChange={(val) => {
                      setExpItems(prev => prev.map((item, i) => i === idx ? { ...item, bidangIndustri: val } : item));
                    }}
                    options={INDUSTRY_SECTOR_OPTIONS}
                    placeholder=""
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setExpItems(prev => prev.filter((_, i) => i !== idx))}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg self-end mb-1 cursor-pointer shrink-0"
                  title="Hapus Pengalaman"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </FormSectionCard>

      {/* 3. SERTIFIKASI PROFESI & LISENSI */}
      <FormSectionCard
        title="3. Persyaratan Sertifikasi & Lisensi"
        rightAction={
          <button
            type="button"
            onClick={() => setCertItems(prev => [...prev, { id: `cert-${Date.now()}`, jenisSertifikasi: 'BNSP', namaSertifikasi: '', bidangSertifikasi: '' }])}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Sertifikasi</span>
          </button>
        }
        bodyClassName="space-y-3"
      >
        {certItems.length === 0 ? (
          <div
            onClick={() => setCertItems(prev => [...prev, { id: `cert-${Date.now()}`, jenisSertifikasi: 'BNSP', namaSertifikasi: '', bidangSertifikasi: '' }])}
            className="p-3 border border-dashed border-slate-200/90 rounded-xl bg-slate-50/50 hover:bg-blue-50/20 hover:border-blue-300 text-center text-xs text-slate-400 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5 text-blue-500" />
            <span>Klik Tambah Sertifikasi untuk menambah syarat sertifikasi</span>
          </div>
        ) : (
          certItems.map((cert, idx) => (
            <div key={cert.id} className="p-3.5 bg-slate-50/70 border border-slate-200/80 rounded-xl grid grid-cols-1 sm:grid-cols-3 gap-3 relative">
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Jenis Sertifikasi</label>
                <select
                  value={cert.jenisSertifikasi}
                  onChange={(e) => {
                    const val = e.target.value as CertificationTypeCategory;
                    setCertItems(prev => prev.map((item, i) => i === idx ? { ...item, jenisSertifikasi: val } : item));
                  }}
                  className="w-full h-9 px-3 bg-[#f3f6fa] border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  {CERTIFICATION_CATEGORY_OPTIONS.map(c => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Nama Sertifikasi</label>
                <input
                  type="text"
                  value={cert.namaSertifikasi}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCertItems(prev => prev.map((item, i) => i === idx ? { ...item, namaSertifikasi: val } : item));
                  }}
                  placeholder=""
                  className="w-full h-9 px-3 bg-[#f3f6fa] border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Bidang Keahlian Sertifikasi</label>
                  <input
                    type="text"
                    value={cert.bidangSertifikasi}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCertItems(prev => prev.map((item, i) => i === idx ? { ...item, bidangSertifikasi: val } : item));
                    }}
                    placeholder=""
                    className="w-full h-9 px-3 bg-[#f3f6fa] border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setCertItems(prev => prev.filter((_, i) => i !== idx))}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg self-end mb-1 cursor-pointer shrink-0"
                  title="Hapus Sertifikasi"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </FormSectionCard>

      {/* 4. HARD SKILLS & SOFT SKILLS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* HARD SKILLS */}
        <FormSectionCard
          title="Hard Skills & Level"
          rightAction={
            <button
              type="button"
              onClick={() => setHardSkillsDetailed(prev => [...prev, { id: `tech-${Date.now()}`, namaSkill: '', tingkatKemahiran: 'Mahir', kategori: 'Teknis' }])}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Skill</span>
            </button>
          }
          bodyClassName="space-y-3"
        >
          {hardSkillsDetailed.length === 0 ? (
            <div
              onClick={() => setHardSkillsDetailed(prev => [...prev, { id: `tech-${Date.now()}`, namaSkill: '', tingkatKemahiran: 'Mahir', kategori: 'Teknis' }])}
              className="p-3 border border-dashed border-slate-200/90 rounded-xl bg-slate-50/50 hover:bg-blue-50/20 hover:border-blue-300 text-center text-xs text-slate-400 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5 text-blue-500" />
              <span>Klik Tambah Skill untuk menambah hard skill</span>
            </div>
          ) : (
            hardSkillsDetailed.map((skill, idx) => (
              <div key={skill.id} className="p-3 bg-slate-50/70 border border-slate-200/80 rounded-xl space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex-1">
                    <ComboboxInput
                      value={skill.namaSkill}
                      onChange={(val) => {
                        setHardSkillsDetailed(prev => prev.map((s, i) => i === idx ? { ...s, namaSkill: val } : s));
                      }}
                      options={hardSkillComboboxOptions}
                      placeholder=""
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setHardSkillsDetailed(prev => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer shrink-0"
                    title="Hapus Skill"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
                  <span className="text-[10px] font-bold text-slate-500 shrink-0">Level Kemahiran:</span>
                  {SKILL_PROFICIENCY_LEVELS.map(lvl => {
                    const isSelected = skill.tingkatKemahiran === lvl.value;
                    return (
                      <button
                        key={lvl.value}
                        type="button"
                        onClick={() => setHardSkillsDetailed(prev => prev.map((s, i) => i === idx ? { ...s, tingkatKemahiran: lvl.value } : s))}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition-all cursor-pointer shrink-0 ${
                          isSelected ? lvl.badgeBg + ' shadow-2xs ring-1' : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {lvl.value}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </FormSectionCard>

        {/* SOFT SKILLS */}
        <FormSectionCard
          title="Soft Skills & Level"
          rightAction={
            <button
              type="button"
              onClick={() => setSoftSkillsDetailed(prev => [...prev, { id: `soft-${Date.now()}`, namaSkill: '', tingkatKemahiran: 'Mahir', kategori: 'Non-Teknis' }])}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Skill</span>
            </button>
          }
          bodyClassName="space-y-3"
        >
          {softSkillsDetailed.length === 0 ? (
            <div
              onClick={() => setSoftSkillsDetailed(prev => [...prev, { id: `soft-${Date.now()}`, namaSkill: '', tingkatKemahiran: 'Mahir', kategori: 'Non-Teknis' }])}
              className="p-3 border border-dashed border-slate-200/90 rounded-xl bg-slate-50/50 hover:bg-blue-50/20 hover:border-blue-300 text-center text-xs text-slate-400 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5 text-blue-500" />
              <span>Klik Tambah Skill untuk menambah soft skill</span>
            </div>
          ) : (
            softSkillsDetailed.map((skill, idx) => (
              <div key={skill.id} className="p-3 bg-slate-50/70 border border-slate-200/80 rounded-xl space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex-1">
                    <ComboboxInput
                      value={skill.namaSkill}
                      onChange={(val) => {
                        setSoftSkillsDetailed(prev => prev.map((s, i) => i === idx ? { ...s, namaSkill: val } : s));
                      }}
                      options={softSkillComboboxOptions}
                      placeholder=""
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setSoftSkillsDetailed(prev => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer shrink-0"
                    title="Hapus Skill"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
                  <span className="text-[10px] font-bold text-slate-500 shrink-0">Level Kemahiran:</span>
                  {SKILL_PROFICIENCY_LEVELS.map(lvl => {
                    const isSelected = skill.tingkatKemahiran === lvl.value;
                    return (
                      <button
                        key={lvl.value}
                        type="button"
                        onClick={() => setSoftSkillsDetailed(prev => prev.map((s, i) => i === idx ? { ...s, tingkatKemahiran: lvl.value } : s))}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition-all cursor-pointer shrink-0 ${
                          isSelected ? lvl.badgeBg + ' shadow-2xs ring-1' : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {lvl.value}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </FormSectionCard>
      </div>

      {/* 5. SYARAT KHUSUS & DOKUMEN ADMINISTRASI WAJIB */}
      <FormSectionCard
        title="4. Syarat Khusus & Dokumen Administrasi Wajib"
        bodyClassName="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        {renderListEditor(
          "Syarat Khusus Tambahan",
          formData.kualifikasi.syaratKhusus,
          "kualifikasi.syaratKhusus",
          ""
        )}

        {renderListEditor(
          "Dokumen Administrasi Wajib",
          formData.dokumenAdministrasi.wajib,
          "dokumenAdministrasi.wajib",
          "",
          documentComboboxOptions
        )}
      </FormSectionCard>
    </div>
  );
};

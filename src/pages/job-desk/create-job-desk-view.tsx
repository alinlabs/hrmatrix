import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { ChevronDown } from 'lucide-react';
import { 
  JobTemplate, 
  IndexJobTemplate, 
  KPIItem, 
  EducationDegreeLevel,
  SkillProficiencyLevel,
  StructuredEducationConfig,
  StructuredExperienceItem,
  StructuredCertificationItem,
  StructuredSkillItem
} from './types';
import { 
  resolveJobWorkSchedule,
  getAvailableShiftPatterns,
  getShiftBadgeInfo,
} from './utils-helper';
import { WorkShift } from '../../types';
import {
  getAttendanceConfig,
  FIVE_DEFAULT_SHIFTS,
} from '../../services/attendance-config-service';
import { v4 as uuidv4 } from 'uuid';
import { 
  formatEducationSummary,
  formatExperienceSummary,
  formatCertificationSummaryList,
  formatSkillSummaryList
} from '../../data/catalogs/job-desk/qualification-options';
import { 
  JOB_LEVELS, 
  STANDARD_DOCUMENTS, 
  STANDARD_FACILITIES,
  STANDARD_HARD_SKILLS,
  STANDARD_SOFT_SKILLS,
  STANDARD_DASAR_UKUR,
  JOB_CATEGORIES, 
  DEPARTMENTS, 
} from '../../data/master';
import { 
  MASTER_TUNJANGAN_LIST, 
  MASTER_BPJS_LIST, 
  TunjanganItem,
  BpjsItem,
  mapPayrollRuleToTunjanganItem,
  mapPayrollRuleToBpjsItem,
  isTunjanganSelected,
  isBpjsSelected,
  normalizeTunjanganId,
  normalizeBpjsId,
  normalizeCompensationStructure,
  syncSalaryRangeFromGrades
} from '../../data/catalogs/job-desk/compensation-catalog';
import {
  getSalaryGradingConfigSync,
  findCompanyGradeByIdOrCode,
  toSalaryGradeItem,
} from '../../services/salary-grade-service';
import { SectionJobDetails } from './section-job-details';
import { SectionCompetencies } from './section-competencies';
import { SectionCompensation } from './section-compensation';
import { SectionWorkSchedule } from './section-work-schedule';
import { 
  PageHeaderTitle, 
  PageHeaderSubbar,
} from '../../context/mobile-nav-context';
import { ComboboxOption, FormHeaderActions, FormSaveBar } from '../../components/ui';
import { Modal } from '../../components/ui/modal';

/**
 * Auto-formats 4-digit numeric time input into HH:mm format.
 * Automatically appends ":" after 2 digits, restricts max hours to 23 and max minutes to 59.
 */
export const format4DigitTime = (currentVal: string, newVal: string): string => {
  // If user is backspacing over colon (e.g. "07:" -> "07")
  if (currentVal.endsWith(':') && !newVal.endsWith(':') && newVal.length < currentVal.length) {
    const raw = newVal.replace(/\D/g, '');
    if (raw.length >= 2) {
      return raw.slice(0, 1);
    }
  }

  let digits = newVal.replace(/\D/g, '');
  if (digits.length > 4) {
    digits = digits.slice(0, 4);
  }

  if (digits.length === 0) return '';

  if (digits.length >= 2) {
    let hh = parseInt(digits.slice(0, 2), 10);
    if (isNaN(hh)) hh = 0;
    if (hh > 23) hh = 23;
    const hhStr = hh.toString().padStart(2, '0');

    if (digits.length === 2) {
      return `${hhStr}:`;
    }

    let mmStr = digits.slice(2);
    if (mmStr.length === 2) {
      let mm = parseInt(mmStr, 10);
      if (isNaN(mm)) mm = 0;
      if (mm > 59) mm = 59;
      mmStr = mm.toString().padStart(2, '0');
    } else if (mmStr.length === 1) {
      let m1 = parseInt(mmStr, 10);
      if (m1 > 5) m1 = 5;
      mmStr = m1.toString();
    }

    return `${hhStr}:${mmStr}`;
  }

  let h1 = parseInt(digits, 10);
  if (h1 > 2) h1 = 2;
  return h1.toString();
};

interface CreateJobDeskViewProps {
  onBack: () => void;
  onSave: (template: JobTemplate) => void;
  onDelete?: (id: string) => void;
  indexTemplates: IndexJobTemplate[];
  initialData?: JobTemplate | null;
}

type StepType = 'posisi' | 'tugas' | 'kpi' | 'kualifikasi' | 'kompensasi' | 'waktu_kerja';

const EMPTY_FORM_DATA: JobTemplate = {
  id: '',
  nama: '',
  kategori: '',
  departemen: '',
  level: '',
  atasanLangsung: '',
  tujuanJabatan: '',
  fungsiUtama: [],
  tanggungJawab: [],
  tugasHarian: [],
  wewenang: [],
  outputDiharapkan: [],
  hubunganKerja: {
    internal: [],
    eksternal: []
  },
  kualifikasi: {
    pendidikan: '',
    pengalaman: '',
    sertifikasi: [],
    syaratKhusus: []
  },
  kompetensi: {
    teknis: [],
    nonTeknis: []
  },
  kpi: [],
  kompensasi: {
    gajiPokok: {
      minimal: 0,
      standar: 0,
      maksimal: 0,
    },
    grades: [],
    tunjangan: [],
    bpjs: [],
    pajakRuleId: 'pajak-pph21-ter',
    fasilitas: []
  },
  dokumenAdministrasi: {
    wajib: [],
    pendukung: [],
    khusus: []
  },
  waktuKerja: {
    polaKerja: 'Non Shift',
    hariKerja: '5 Hari',
    waktuIstirahatMenit: 60,
    totalJamKerja: 40,
    scheduleType: '5_HARI',
    workDays: 'Senin s/d Jumat (5 Hari Kerja per Minggu)',
    workingHours: '08:30 - 17:30 WIB (8 Jam Kerja Efektif)',
    restHours: '12:00 - 13:00 WIB (60 Menit - Tidak Dihitung Jam Kerja)',
    totalHoursPerWeek: 40,
    overtimeEligible: true,
    overtimeClause: 'Dapat diperintahkan lembur resmi bila mendesak dengan kompensasi sesuai UU No. 27/2026 & PP No. 35/2021',
    shiftDescription: 'Non-Shift (Reguler Office Hours)'
  }
};

export const STANDARD_ATASAN_ROLES = [
  { value: 'Board of Directors', label: 'Board of Directors', subLabel: 'Dewan Direksi / Komisaris' },
  { value: 'Director', label: 'Director', subLabel: 'Direktur' },
  { value: 'General Manager', label: 'General Manager', subLabel: 'Pimpinan Eksekutif / GM' },
  { value: 'Manager', label: 'Manager', subLabel: 'Manajer Departemen' },
  { value: 'Head of Department', label: 'Head of Department', subLabel: 'Kepala Bagian / Departemen' },
  { value: 'Supervisor', label: 'Supervisor', subLabel: 'Pengawas / Koordinator' },
  { value: 'Team Lead', label: 'Team Lead', subLabel: 'Ketua Tim' },
];

const initializeFormData = (initialData?: JobTemplate | null): JobTemplate => {
  if (!initialData) {
    return JSON.parse(JSON.stringify(EMPTY_FORM_DATA));
  }
  const cloned = JSON.parse(JSON.stringify(initialData));

  // Robust sync for category, department, and atasan
  const rawDepartemen = (cloned.departemen || '').trim();
  let rawKategori = (cloned.kategori || '').trim();
  if (!rawKategori && rawDepartemen) {
    rawKategori = rawDepartemen.replace(/\s+department$/i, '').trim();
  }
  let departemenVal = rawDepartemen;
  if (!departemenVal && rawKategori) {
    departemenVal = `${rawKategori} Department`;
  }

  return {
    ...EMPTY_FORM_DATA,
    ...cloned,
    nama: cloned.nama || '',
    kategori: rawKategori,
    departemen: departemenVal,
    level: cloned.level || '',
    atasanLangsung: cloned.atasanLangsung || '',
    tujuanJabatan: cloned.tujuanJabatan || '',
    fungsiUtama: Array.isArray(cloned.fungsiUtama) ? cloned.fungsiUtama : [],
    tanggungJawab: Array.isArray(cloned.tanggungJawab) ? cloned.tanggungJawab : [],
    tugasHarian: Array.isArray(cloned.tugasHarian) ? cloned.tugasHarian : [],
    wewenang: Array.isArray(cloned.wewenang) ? cloned.wewenang : [],
    outputDiharapkan: Array.isArray(cloned.outputDiharapkan) ? cloned.outputDiharapkan : [],
    hubunganKerja: {
      internal: Array.isArray(cloned.hubunganKerja?.internal) ? cloned.hubunganKerja.internal : [],
      eksternal: Array.isArray(cloned.hubunganKerja?.eksternal) ? cloned.hubunganKerja.eksternal : [],
    },
    kualifikasi: {
      ...cloned.kualifikasi,
      pendidikan: cloned.kualifikasi?.pendidikan || '',
      pengalaman: cloned.kualifikasi?.pengalaman || '',
      sertifikasi: Array.isArray(cloned.kualifikasi?.sertifikasi) ? cloned.kualifikasi.sertifikasi : [],
      syaratKhusus: Array.isArray(cloned.kualifikasi?.syaratKhusus) ? cloned.kualifikasi.syaratKhusus : [],
    },
    kompetensi: {
      ...cloned.kompetensi,
      teknis: Array.isArray(cloned.kompetensi?.teknis) ? cloned.kompetensi.teknis : [],
      nonTeknis: Array.isArray(cloned.kompetensi?.nonTeknis) ? cloned.kompetensi.nonTeknis : [],
    },
    kpi: Array.isArray(cloned.kpi) ? cloned.kpi : [],
    kompensasi: normalizeCompensationStructure(cloned.kompensasi),
    dokumenAdministrasi: {
      wajib: Array.isArray(cloned.dokumenAdministrasi?.wajib) ? cloned.dokumenAdministrasi.wajib : [],
      pendukung: Array.isArray(cloned.dokumenAdministrasi?.pendukung) ? cloned.dokumenAdministrasi.pendukung : [],
      khusus: Array.isArray(cloned.dokumenAdministrasi?.khusus) ? cloned.dokumenAdministrasi.khusus : [],
    },
    waktuKerja: cloned.waktuKerja ? cloned.waktuKerja : resolveJobWorkSchedule(cloned)
  };
};

export const CreateJobDeskView: React.FC<CreateJobDeskViewProps> = ({
  onBack,
  onSave,
  onDelete,
  indexTemplates,
  initialData,
}) => {
  const isEditMode = Boolean(initialData && initialData.id);
  const isTemplateMode = Boolean(initialData && !initialData.id);

  const [activeStep, setActiveStep] = useState<StepType>('posisi');
  const [showTabs, setShowTabs] = useState<boolean>(true);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState<boolean>(false);
  const [formData, setFormData] = useState<JobTemplate>(() => initializeFormData(initialData));
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Intensive Structured Qualification States
  const [eduLevel, setEduLevel] = useState<EducationDegreeLevel>(() => {
    return formData.kualifikasi?.detailPendidikan?.tingkatPendidikan || 'S1 / D4';
  });
  const [selectedMajors, setSelectedMajors] = useState<string[]>(() => {
    return formData.kualifikasi?.detailPendidikan?.jurusan || ['Semua Jurusan (Terbuka Semua Jurusan Relevan)'];
  });
  const [eduDesc, setEduDesc] = useState<string>(() => {
    return formData.kualifikasi?.detailPendidikan?.deskripsiPendidikan || '';
  });

  const [expItems, setExpItems] = useState<StructuredExperienceItem[]>(() => {
    if (formData.kualifikasi?.detailPengalaman && formData.kualifikasi.detailPengalaman.length > 0) {
      return formData.kualifikasi.detailPengalaman;
    }
    return [{
      id: `exp-1`,
      lamaPengalaman: '1 - 2 Tahun',
      posisi: formData.nama || 'Posisi Relevan',
      bidangIndustri: formData.kategori || 'Industri Relevan'
    }];
  });

  const [certItems, setCertItems] = useState<StructuredCertificationItem[]>(() => {
    if (formData.kualifikasi?.detailSertifikasi && formData.kualifikasi.detailSertifikasi.length > 0) {
      return formData.kualifikasi.detailSertifikasi;
    }
    if (formData.kualifikasi?.sertifikasi && formData.kualifikasi.sertifikasi.length > 0) {
      return formData.kualifikasi.sertifikasi.map((s, idx) => ({
        id: `cert-${idx}`,
        jenisSertifikasi: s.toLowerCase().includes('bnsp') ? 'BNSP' : s.toLowerCase().includes('iso') ? 'ISO' : 'Profesional Umum',
        namaSertifikasi: s.replace(/^\[.*?\]\s*/, ''),
        bidangSertifikasi: 'Umum / Relevan'
      }));
    }
    return [];
  });

  const [hardSkillsDetailed, setHardSkillsDetailed] = useState<StructuredSkillItem[]>(() => {
    if (formData.kompetensi?.detailTeknis && formData.kompetensi.detailTeknis.length > 0) {
      return formData.kompetensi.detailTeknis;
    }
    if (formData.kompetensi?.teknis && formData.kompetensi.teknis.length > 0) {
      return formData.kompetensi.teknis.map((skill, idx) => {
        const match = skill.match(/^(.*?)(?:\s*\[Level:\s*(.*?)\])?$/);
        const name = match ? match[1].trim() : skill;
        const level = (match && match[2] ? match[2].trim() : 'Mahir') as SkillProficiencyLevel;
        return {
          id: `tech-${idx}`,
          namaSkill: name || skill,
          tingkatKemahiran: level,
          kategori: 'Teknis'
        };
      });
    }
    return [];
  });

  const [softSkillsDetailed, setSoftSkillsDetailed] = useState<StructuredSkillItem[]>(() => {
    if (formData.kompetensi?.detailNonTeknis && formData.kompetensi.detailNonTeknis.length > 0) {
      return formData.kompetensi.detailNonTeknis;
    }
    if (formData.kompetensi?.nonTeknis && formData.kompetensi.nonTeknis.length > 0) {
      return formData.kompetensi.nonTeknis.map((skill, idx) => {
        const match = skill.match(/^(.*?)(?:\s*\[Level:\s*(.*?)\])?$/);
        const name = match ? match[1].trim() : skill;
        const level = (match && match[2] ? match[2].trim() : 'Mahir') as SkillProficiencyLevel;
        return {
          id: `soft-${idx}`,
          namaSkill: name || skill,
          tingkatKemahiran: level,
          kategori: 'Non-Teknis'
        };
      });
    }
    return [];
  });

  // Query attendance config from IndexedDB for Shift Patterns sync
  const attendanceConfig = useLiveQuery(async () => {
    return await getAttendanceConfig();
  }, []);

  const availableShiftPatterns = useMemo(() => {
    return getAvailableShiftPatterns(attendanceConfig);
  }, [attendanceConfig]);

  const navigate = useNavigate();
  const routeLocation = useLocation();

  const availableShifts = useMemo(() => {
    return attendanceConfig?.shifts || FIVE_DEFAULT_SHIFTS;
  }, [attendanceConfig]);

  const nonOffShifts = useMemo(() => {
    return availableShifts.filter(s => !s.isOff && s.code?.toUpperCase() !== 'OFF' && s.id !== 'shift-off' && !s.name?.toLowerCase().includes('libur'));
  }, [availableShifts]);

  const openShiftModal = (shift?: WorkShift) => {
    if (shift?.id) {
      navigate(`/jadwal/shift/${shift.id}/edit`, { state: { backTo: routeLocation.pathname } });
    } else {
      navigate('/jadwal/shift/baru', { state: { backTo: routeLocation.pathname } });
    }
  };

  useEffect(() => {
    const init = initializeFormData(initialData);
    setFormData(init);

    if (init.kualifikasi?.detailPendidikan) {
      setEduLevel(init.kualifikasi.detailPendidikan.tingkatPendidikan || 'S1 / D4');
      setSelectedMajors(init.kualifikasi.detailPendidikan.jurusan || ['Semua Jurusan (Terbuka Semua Jurusan Relevan)']);
      setEduDesc(init.kualifikasi.detailPendidikan.deskripsiPendidikan || '');
    }
    if (init.kualifikasi?.detailPengalaman && init.kualifikasi.detailPengalaman.length > 0) {
      setExpItems(init.kualifikasi.detailPengalaman);
    }
    if (init.kualifikasi?.detailSertifikasi && init.kualifikasi.detailSertifikasi.length > 0) {
      setCertItems(init.kualifikasi.detailSertifikasi);
    }
    if (init.kompetensi?.detailTeknis && init.kompetensi.detailTeknis.length > 0) {
      setHardSkillsDetailed(init.kompetensi.detailTeknis);
    }
    if (init.kompetensi?.detailNonTeknis && init.kompetensi.detailNonTeknis.length > 0) {
      setSoftSkillsDetailed(init.kompetensi.detailNonTeknis);
    }
  }, [initialData]);

  // Fetch dynamic payroll rules from IndexedDB (synced with Halaman Kompensasi)
  const dbRules = useLiveQuery(() => db.payrollRules.toArray(), []) || [];

  // Available Tunjangan list (Dynamic from db.payrollRules if available, fallback to MASTER_TUNJANGAN_LIST)
  const availableTunjanganList: TunjanganItem[] = useMemo(() => {
    const allowanceRules = dbRules.filter(
      r => r.category === 'Allowance' ||
           (r as any).kategori === 'Tunjangan Tetap' ||
           (r as any).kategori === 'Tunjangan Tidak Tetap' ||
           r.allowanceGroup === 'tunjangan' ||
           r.allowanceGroup === 'insentif'
    );
    if (allowanceRules.length > 0) {
      return allowanceRules.map(r => mapPayrollRuleToTunjanganItem(r));
    }
    return MASTER_TUNJANGAN_LIST;
  }, [dbRules]);

  // Available BPJS list (Dynamic from db.payrollRules if available, fallback to MASTER_BPJS_LIST)
  const availableBpjsList: BpjsItem[] = useMemo(() => {
    const bpjsRules = dbRules.filter(r => r.category === 'BPJS Health' || r.category === 'BPJS Employment');
    if (bpjsRules.length > 0) {
      return bpjsRules.map(r => mapPayrollRuleToBpjsItem(r));
    }
    return MASTER_BPJS_LIST;
  }, [dbRules]);

  // Filtered Tunjangan Groups
  const tunjanganTidakTetapList = useMemo(() => {
    return availableTunjanganList.filter(item => item.kategori === 'Tunjangan Tidak Tetap');
  }, [availableTunjanganList]);

  const bonusInsentifList = useMemo(() => {
    return availableTunjanganList.filter(item => item.kategori === 'Bonus & Insentif');
  }, [availableTunjanganList]);

  const tunjanganTetapList = useMemo(() => {
    return availableTunjanganList.filter(item => {
      return item.kategori !== 'Tunjangan Tidak Tetap' && item.kategori !== 'Bonus & Insentif';
    });
  }, [availableTunjanganList]);

  // Filtered BPJS Groups
  const bpjsKesehatanList = useMemo(() => {
    return availableBpjsList.filter(item => item.program === 'BPJS Kesehatan');
  }, [availableBpjsList]);

  const bpjsKetenagakerjaanList = useMemo(() => {
    return availableBpjsList.filter(item => item.program !== 'BPJS Kesehatan');
  }, [availableBpjsList]);

  // Synchronized Dynamic Master Options for Position Info ("Seputar" tab)
  const categoryOptions = useMemo(() => {
    const set = new Set<string>();
    JOB_CATEGORIES.forEach(c => set.add(c));
    indexTemplates.forEach(t => {
      if (t.kategori?.trim()) set.add(t.kategori.trim());
    });
    if (formData.kategori?.trim()) set.add(formData.kategori.trim());
    return Array.from(set).sort().map(cat => ({ value: cat, label: cat }));
  }, [indexTemplates, formData.kategori]);

  const levelOptions = useMemo(() => {
    const set = new Set<string>();
    JOB_LEVELS.forEach(l => set.add(l));
    indexTemplates.forEach(t => {
      if (t.level?.trim()) set.add(t.level.trim());
    });
    if (formData.level?.trim()) set.add(formData.level.trim());
    return Array.from(set).map(lvl => ({ value: lvl, label: lvl }));
  }, [indexTemplates, formData.level]);

  const departmentOptions = useMemo(() => {
    const set = new Set<string>();
    DEPARTMENTS.forEach(d => set.add(d));
    indexTemplates.forEach(t => {
      if (t.departemen?.trim()) set.add(t.departemen.trim());
    });
    if (formData.departemen?.trim()) set.add(formData.departemen.trim());
    return Array.from(set).sort().map(dept => ({ value: dept, label: dept }));
  }, [indexTemplates, formData.departemen]);

  const atasanOptions = useMemo(() => {
    const options: { value: string; label: string; subLabel?: string }[] = [
      { value: '', label: '-- Pilih Atasan Langsung --' },
      ...STANDARD_ATASAN_ROLES
    ];

    const existingValues = new Set(options.map(o => o.value.toLowerCase()));

    // Add positions from indexTemplates
    indexTemplates.forEach(tpl => {
      if (tpl.nama && !existingValues.has(tpl.nama.toLowerCase())) {
        existingValues.add(tpl.nama.toLowerCase());
        options.push({
          value: tpl.nama,
          label: tpl.nama,
          subLabel: `${tpl.level} • ${tpl.departemen}`
        });
      }
      if (formData.atasanLangsung === tpl.id && !existingValues.has(tpl.id.toLowerCase())) {
        existingValues.add(tpl.id.toLowerCase());
        options.push({
          value: tpl.id,
          label: tpl.nama,
          subLabel: `${tpl.level} • ${tpl.departemen} (${tpl.id})`
        });
      }
    });

    // Ensure currently assigned atasan is present
    if (formData.atasanLangsung && !existingValues.has(formData.atasanLangsung.toLowerCase())) {
      options.push({
        value: formData.atasanLangsung,
        label: formData.atasanLangsung,
        subLabel: 'Jabatan Atasan Saat Ini'
      });
    }

    return options;
  }, [indexTemplates, formData.atasanLangsung]);

  // Combobox Options for Facilities (synced with STANDARD_FACILITIES from daftar-fasilitas.ts)
  const facilityComboboxOptions = useMemo<ComboboxOption[]>(() => {
    const list: string[] = [...STANDARD_FACILITIES];
    // Include existing facilities from formData if they are custom
    formData.kompensasi.fasilitas.forEach(f => {
      if (f && f.trim() !== '' && !list.includes(f)) {
        list.push(f);
      }
    });
    return list.map(fac => ({
      value: fac,
      label: fac,
      sublabel: 'Fasilitas & Inventaris Standar'
    }));
  }, [formData.kompensasi.fasilitas]);

  // Combobox Options for Documents (synced with STANDARD_DOCUMENTS from daftar-dokumen.ts)
  const documentComboboxOptions = useMemo<ComboboxOption[]>(() => {
    const list: string[] = [...STANDARD_DOCUMENTS];
    // Include existing documents from formData if they are custom
    formData.dokumenAdministrasi.wajib.forEach(doc => {
      if (doc && doc.trim() !== '' && !list.includes(doc)) {
        list.push(doc);
      }
    });
    return list.map(doc => ({
      value: doc,
      label: doc,
      sublabel: 'Dokumen Persyaratan Standar'
    }));
  }, [formData.dokumenAdministrasi.wajib]);

  // Combobox Options for Hard Skills (synced with STANDARD_HARD_SKILLS from daftar-kompetensi.ts)
  const hardSkillComboboxOptions = useMemo<ComboboxOption[]>(() => {
    const list: string[] = [...STANDARD_HARD_SKILLS];
    // Include existing hard skills from formData if they are custom
    formData.kompetensi.teknis.forEach(skill => {
      if (skill && skill.trim() !== '' && !list.includes(skill)) {
        list.push(skill);
      }
    });
    return list.map(skill => ({
      value: skill,
      label: skill,
      sublabel: 'Kompetensi Teknis (Hard Skill)'
    }));
  }, [formData.kompetensi.teknis]);

  // Combobox Options for Soft Skills (synced with STANDARD_SOFT_SKILLS from daftar-kompetensi.ts)
  const softSkillComboboxOptions = useMemo<ComboboxOption[]>(() => {
    const list: string[] = [...STANDARD_SOFT_SKILLS];
    // Include existing soft skills from formData if they are custom
    formData.kompetensi.nonTeknis.forEach(skill => {
      if (skill && skill.trim() !== '' && !list.includes(skill)) {
        list.push(skill);
      }
    });
    return list.map(skill => ({
      value: skill,
      label: skill,
      sublabel: 'Kompetensi Non-Teknis (Soft Skill)'
    }));
  }, [formData.kompetensi.nonTeknis]);

  // Combobox Options for Dasar Ukur KPI (synced with STANDARD_DASAR_UKUR from daftar-dasar-ukur.ts)
  const dasarUkurComboboxOptions = useMemo<ComboboxOption[]>(() => {
    const list: string[] = [...STANDARD_DASAR_UKUR];
    // Include existing dasarUkur values from formData.kpi if custom
    formData.kpi.forEach(k => {
      if (k.dasarUkur && k.dasarUkur.trim() !== '' && !list.includes(k.dasarUkur)) {
        list.push(k.dasarUkur);
      }
    });
    return list.map(item => ({
      value: item,
      label: item,
      sublabel: 'Dasar Ukur Standar'
    }));
  }, [formData.kpi]);

  // Section Accordion Collapsed States
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    skemaGrade: true,
    tunjanganTetap: false,
    tunjanganTidakTetap: false,
    bonusInsentif: false,
    bpjsKesehatan: false,
    bpjsKetenagakerjaan: false,
    pajak: false,
  });

  const toggleSection = (key: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleToggleTunjangan = (id: string) => {
    const canonicalId = normalizeTunjanganId(id, availableTunjanganList);
    setFormData(prev => {
      const currentList = prev.kompensasi.tunjangan || [];
      const isAlreadySelected = isTunjanganSelected(currentList, id, availableTunjanganList);
      const nextTunjangan = isAlreadySelected
        ? currentList.filter(item => {
            const itemNorm = normalizeTunjanganId(item, availableTunjanganList);
            return itemNorm !== canonicalId && item !== id;
          })
        : [...currentList.map(item => normalizeTunjanganId(item, availableTunjanganList)), canonicalId];
      return {
        ...prev,
        kompensasi: {
          ...prev.kompensasi,
          tunjangan: Array.from(new Set(nextTunjangan.filter(Boolean)))
        }
      };
    });
  };

  const handleToggleBpjs = (bpjsId: string) => {
    const canonicalId = normalizeBpjsId(bpjsId, availableBpjsList);
    setFormData(prev => {
      const current = prev.kompensasi.bpjs || [];
      const exists = isBpjsSelected(current, bpjsId, availableBpjsList);
      const nextBpjs = exists
        ? current.filter(id => normalizeBpjsId(id, availableBpjsList) !== canonicalId && id !== bpjsId)
        : [...current.map(id => normalizeBpjsId(id, availableBpjsList)), canonicalId];
      return {
        ...prev,
        kompensasi: {
          ...prev.kompensasi,
          bpjs: Array.from(new Set(nextBpjs.filter(Boolean)))
        }
      };
    });
  };

  // Helper for adding empty dynamic list item
  const handleAddEmptyItem = (path: string) => {
    const keys = path.split('.');
    
    setFormData(prev => {
      const next = { ...prev };
      let curr: any = next;
      for (let i = 0; i < keys.length - 1; i++) {
        curr[keys[i]] = { ...curr[keys[i]] };
        curr = curr[keys[i]];
      }
      const lastKey = keys[keys.length - 1];
      curr[lastKey] = [...(curr[lastKey] || []), ''];
      return next;
    });
  };

  // Helper for updating dynamic list item
  const handleUpdateItem = (path: string, index: number, value: string) => {
    const keys = path.split('.');
    setFormData(prev => {
      const next = { ...prev };
      let curr: any = next;
      for (let i = 0; i < keys.length - 1; i++) {
        curr[keys[i]] = { ...curr[keys[i]] };
        curr = curr[keys[i]];
      }
      const lastKey = keys[keys.length - 1];
      const newArray = [...(curr[lastKey] || [])];
      newArray[index] = value;
      curr[lastKey] = newArray;
      return next;
    });
  };

  // Helper for removing dynamic list item
  const handleRemoveItem = (path: string, index: number) => {
    const keys = path.split('.');
    setFormData(prev => {
      const next = { ...prev };
      let curr: any = next;
      for (let i = 0; i < keys.length - 1; i++) {
        curr[keys[i]] = { ...curr[keys[i]] };
        curr = curr[keys[i]];
      }
      const lastKey = keys[keys.length - 1];
      curr[lastKey] = curr[lastKey].filter((_: any, i: number) => i !== index);
      return next;
    });
  };

  // Add KPI Card directly
  const handleAddKpiCard = () => {
    const newItem: KPIItem = {
      id: `KPI-CUST-${Date.now()}`,
      nama: '',
      deskripsi: '',
      minimumSkor: 75,
      bobot: 25,
      dasarUkur: ''
    };
    setFormData(prev => ({
      ...prev,
      kpi: [...prev.kpi, newItem]
    }));
  };

  // Update specific field in KPI item
  const handleUpdateKpiField = (index: number, field: keyof KPIItem, value: any) => {
    setFormData(prev => {
      const updated = [...prev.kpi];
      updated[index] = {
        ...updated[index],
        [field]: value
      };
      return { ...prev, kpi: updated };
    });
  };

  // Remove KPI item at index
  const handleRemoveKpiIndex = (index: number) => {
    setFormData(prev => ({
      ...prev,
      kpi: prev.kpi.filter((_, i) => i !== index)
    }));
  };

  // Validate form
  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!formData.nama.trim()) {
      errs.nama = 'Nama posisi wajib diisi';
    }
    if (!formData.departemen.trim()) {
      errs.departemen = 'Departemen wajib diisi';
    }
    if (!formData.tujuanJabatan.trim()) {
      errs.tujuanJabatan = 'Tujuan jabatan wajib diisi';
    }
    if (formData.tanggungJawab.filter(s => s.trim()).length === 0) {
      errs.tanggungJawab = 'Minimal isi 1 tanggung jawab';
    }
    setErrors(errs);

    if (Object.keys(errs).length > 0) {
      if (errs.nama || errs.departemen || errs.tujuanJabatan) {
        setActiveStep('posisi');
      } else if (errs.tanggungJawab) {
        setActiveStep('tugas');
      }
      return false;
    }
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const cleanArray = (arr: string[]) => (arr || []).map(s => s.trim()).filter(Boolean);
    const existingId = initialData?.id || formData.id;
    const generatedId = `TPL-CUSTOM-${Date.now().toString(36).toUpperCase()}`;
    const structuredEduConfig: StructuredEducationConfig = {
      tingkatPendidikan: eduLevel,
      jurusan: selectedMajors,
      deskripsiPendidikan: eduDesc.trim() || undefined
    };

    const formattedEduString = formatEducationSummary(structuredEduConfig);
    const formattedExpString = formatExperienceSummary(expItems);
    const formattedCertList = formatCertificationSummaryList(certItems);
    const formattedTechSkillList = formatSkillSummaryList(hardSkillsDetailed);
    const formattedSoftSkillList = formatSkillSummaryList(softSkillsDetailed);

    const payload: JobTemplate = {
      ...formData,
      id: existingId || generatedId,
      kategori: formData.kategori || formData.departemen,
      fungsiUtama: cleanArray(formData.fungsiUtama),
      tanggungJawab: cleanArray(formData.tanggungJawab),
      wewenang: cleanArray(formData.wewenang),
      outputDiharapkan: cleanArray(formData.outputDiharapkan),
      hubunganKerja: {
        internal: cleanArray(formData.hubunganKerja.internal),
        eksternal: cleanArray(formData.hubunganKerja.eksternal),
      },
      kualifikasi: {
        ...formData.kualifikasi,
        pendidikan: formattedEduString || formData.kualifikasi.pendidikan,
        pengalaman: formattedExpString || formData.kualifikasi.pengalaman,
        sertifikasi: formattedCertList.length > 0 ? formattedCertList : cleanArray(formData.kualifikasi.sertifikasi),
        syaratKhusus: cleanArray(formData.kualifikasi.syaratKhusus),
        detailPendidikan: structuredEduConfig,
        detailPengalaman: expItems,
        detailSertifikasi: certItems
      },
      kompetensi: {
        teknis: formattedTechSkillList.length > 0 ? formattedTechSkillList : cleanArray(formData.kompetensi.teknis),
        nonTeknis: formattedSoftSkillList.length > 0 ? formattedSoftSkillList : cleanArray(formData.kompetensi.nonTeknis),
        detailTeknis: hardSkillsDetailed,
        detailNonTeknis: softSkillsDetailed
      },
      kompensasi: (() => {
        const companyGrades = getSalaryGradingConfigSync().grades;
        const rawGradeKey = formData.kompensasi.gradeId || formData.kompensasi.gradeCode;
        const matchedGrade = rawGradeKey
          ? findCompanyGradeByIdOrCode(companyGrades, rawGradeKey)
          : null;

        if (matchedGrade) {
          const gradeItem = toSalaryGradeItem(matchedGrade);
          return {
            ...formData.kompensasi,
            gradeId: matchedGrade.id,
            gradeCode: matchedGrade.code,
            gajiPokok: { ...gradeItem.gajiPokok },
            grades: [gradeItem],
            tunjangan: Array.from(new Set(formData.kompensasi.tunjangan || [])),
            bpjs: Array.from(new Set(formData.kompensasi.bpjs || [])),
            fasilitas: cleanArray(formData.kompensasi.fasilitas),
          };
        }

        const normalizedGrades = (formData.kompensasi.grades || []).map((g, idx) => ({
          id: g.id || `grade-${idx + 1}`,
          grade: (g.grade || `Grade ${idx + 1}`).trim(),
          label: (g.label || '').trim(),
          minMasaKerja: (g.minMasaKerja || '').trim(),
          gajiPokok: {
            minimal: Number(g.gajiPokok?.minimal || 0),
            standar: Number(g.gajiPokok?.standar || 0),
            maksimal: Number(g.gajiPokok?.maksimal || 0),
          },
          keterangan: (g.keterangan || '').trim(),
        }));
        return {
          ...formData.kompensasi,
          gajiPokok: normalizedGrades.length > 0
            ? syncSalaryRangeFromGrades(normalizedGrades)
            : formData.kompensasi.gajiPokok || { minimal: 0, standar: 0, maksimal: 0 },
          grades: normalizedGrades,
          tunjangan: Array.from(new Set(formData.kompensasi.tunjangan || [])),
          bpjs: Array.from(new Set(formData.kompensasi.bpjs || [])),
          fasilitas: cleanArray(formData.kompensasi.fasilitas),
        };
      })(),
      dokumenAdministrasi: {
        ...formData.dokumenAdministrasi,
        wajib: cleanArray(formData.dokumenAdministrasi.wajib),
      }
    };

    onSave(payload);
  };

  const pageTitle = isEditMode
    ? "Edit Jobdesk"
    : isTemplateMode
    ? "Buat Jobdesk dari Template"
    : "Buat Jobdesk Baru";

  const pageSubtitle = isEditMode
    ? `Formulir perbaikan & edit jobdesk ${formData.nama ? `posisi ${formData.nama}` : ''}`
    : isTemplateMode
    ? `Formulir pembuatan jobdesk berbasis template ${formData.nama}`
    : "Formulir pembuatan jobdesk baru dari awal";

  return (
    <div className="w-full flex-1 flex flex-col">
      <FormSaveBar
        label={isEditMode ? 'Simpan Perubahan' : 'Simpan Posisi'}
        onClick={(e) => handleSubmit(e)}
      />

      {/* Dynamic Header */}
      <PageHeaderTitle 
        title={pageTitle} 
        subtitle={pageSubtitle} 
        onBack={onBack} 
        hideHamburger={true} 
      />
      
      {/* Header Action Portal (Tab Toggle to the left of red Hapus on Edit Mode) */}
      <FormHeaderActions
        onDelete={isEditMode && onDelete ? () => setIsConfirmDeleteOpen(true) : undefined}
        deleteTitle="Hapus Job Desk"
      >
        <button
          type="button"
          onClick={() => setShowTabs(!showTabs)}
          className="h-8 sm:h-9 w-8 sm:w-9 text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors cursor-pointer flex items-center justify-center shrink-0"
          title={showTabs ? "Sembunyikan Tab Navigasi" : "Tampilkan Tab Navigasi"}
          aria-label="Toggle Tab Navigasi"
        >
          <ChevronDown className={`w-4 h-4 text-slate-700 transition-transform duration-200 ${!showTabs ? 'rotate-180' : ''}`} />
        </button>
      </FormHeaderActions>

      {/* Full-width Compact Tabs Bar - Content Proportional & Rendered in Header when showTabs is true */}
      {showTabs && (
        <PageHeaderSubbar>
          <div className="flex items-center justify-between w-full px-3.5 md:px-5 overflow-x-auto no-scrollbar">
            {([
              { id: 'posisi' as StepType, label: 'seputar' },
              { id: 'tugas' as StepType, label: 'tugas & daily' },
              { id: 'kpi' as StepType, label: 'KPI' },
              { id: 'kualifikasi' as StepType, label: 'kualifikasi' },
              { id: 'kompensasi' as StepType, label: 'kompensasi' },
              { id: 'waktu_kerja' as StepType, label: 'waktu kerja & shift' },
            ]).map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveStep(tab.id)}
                className={`py-2 text-xs capitalize transition-all relative cursor-pointer px-1.5 sm:px-3 text-center shrink-0 ${
                  activeStep === tab.id
                    ? 'text-blue-600 font-bold'
                    : 'text-slate-500 font-medium hover:text-slate-800'
                }`}
              >
                <span>{tab.label}</span>
                {activeStep === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full shadow-2xs" />
                )}
              </button>
            ))}
          </div>
        </PageHeaderSubbar>
      )}

      {/* Main Direct Page Layout with balanced tight top padding to clear fixed tab header */}
      <div className={`w-full flex-1 flex flex-col transition-all duration-200 ${showTabs ? 'pt-1 sm:pt-2' : 'pt-0'}`}>
        <form onSubmit={handleSubmit} className="space-y-5 w-full">
          {/* STEP 1: SEPUTAR POSISI */}
          {activeStep === 'posisi' && (
            <SectionJobDetails
              formData={formData}
              setFormData={setFormData}
              errors={errors}
              activeStep="posisi"
              categoryOptions={categoryOptions}
              departmentOptions={departmentOptions}
              levelOptions={levelOptions}
              atasanOptions={atasanOptions}
              dasarUkurComboboxOptions={dasarUkurComboboxOptions}
              handleUpdateItem={handleUpdateItem}
              handleRemoveItem={handleRemoveItem}
              handleAddRow={handleAddEmptyItem}
              handleAddKpiCard={handleAddKpiCard}
              handleUpdateKpiField={handleUpdateKpiField}
              handleRemoveKpiIndex={handleRemoveKpiIndex}
            />
          )}

          {activeStep === 'tugas' && (
            <SectionJobDetails
              formData={formData}
              setFormData={setFormData}
              errors={errors}
              activeStep="tugas"
              categoryOptions={categoryOptions}
              departmentOptions={departmentOptions}
              levelOptions={levelOptions}
              atasanOptions={atasanOptions}
              dasarUkurComboboxOptions={dasarUkurComboboxOptions}
              handleUpdateItem={handleUpdateItem}
              handleRemoveItem={handleRemoveItem}
              handleAddRow={handleAddEmptyItem}
              handleAddKpiCard={handleAddKpiCard}
              handleUpdateKpiField={handleUpdateKpiField}
              handleRemoveKpiIndex={handleRemoveKpiIndex}
            />
          )}

          {activeStep === 'kpi' && (
            <SectionJobDetails
              formData={formData}
              setFormData={setFormData}
              errors={errors}
              activeStep="kpi"
              categoryOptions={categoryOptions}
              departmentOptions={departmentOptions}
              levelOptions={levelOptions}
              atasanOptions={atasanOptions}
              dasarUkurComboboxOptions={dasarUkurComboboxOptions}
              handleUpdateItem={handleUpdateItem}
              handleRemoveItem={handleRemoveItem}
              handleAddRow={handleAddEmptyItem}
              handleAddKpiCard={handleAddKpiCard}
              handleUpdateKpiField={handleUpdateKpiField}
              handleRemoveKpiIndex={handleRemoveKpiIndex}
            />
          )}

          {activeStep === 'kualifikasi' && (
            <SectionCompetencies
              formData={formData}
              eduLevel={eduLevel}
              setEduLevel={setEduLevel}
              selectedMajors={selectedMajors}
              setSelectedMajors={setSelectedMajors}
              eduDesc={eduDesc}
              setEduDesc={setEduDesc}
              expItems={expItems}
              setExpItems={setExpItems}
              certItems={certItems}
              setCertItems={setCertItems}
              hardSkillsDetailed={hardSkillsDetailed}
              setHardSkillsDetailed={setHardSkillsDetailed}
              softSkillsDetailed={softSkillsDetailed}
              setSoftSkillsDetailed={setSoftSkillsDetailed}
              hardSkillComboboxOptions={hardSkillComboboxOptions}
              softSkillComboboxOptions={softSkillComboboxOptions}
              documentComboboxOptions={documentComboboxOptions}
              handleUpdateItem={handleUpdateItem}
              handleRemoveItem={handleRemoveItem}
              handleAddRow={handleAddEmptyItem}
            />
          )}

          {activeStep === 'kompensasi' && (
            <SectionCompensation
              formData={formData}
              setFormData={setFormData}
              availableTunjanganList={availableTunjanganList}
              availableBpjsList={availableBpjsList}
              tunjanganTetapList={tunjanganTetapList}
              tunjanganTidakTetapList={tunjanganTidakTetapList}
              bonusInsentifList={bonusInsentifList}
              bpjsKesehatanList={bpjsKesehatanList}
              bpjsKetenagakerjaanList={bpjsKetenagakerjaanList}
              facilityComboboxOptions={facilityComboboxOptions}
              expandedSections={expandedSections}
              toggleSection={toggleSection}
              handleToggleTunjangan={handleToggleTunjangan}
              handleToggleBpjs={handleToggleBpjs}
              handleUpdateItem={handleUpdateItem}
              handleRemoveItem={handleRemoveItem}
              handleAddRow={handleAddEmptyItem}
            />
          )}

          {activeStep === 'waktu_kerja' && (
            <SectionWorkSchedule
              formData={formData}
              setFormData={setFormData}
              availableShiftPatterns={availableShiftPatterns}
              nonOffShifts={nonOffShifts}
              openShiftModal={openShiftModal}
              openPatternModal={() => {
                navigate('/jadwal/pola-rotasi/baru', { state: { backTo: routeLocation.pathname } });
              }}
              isPatternModalOpen={false}
            />
          )}
        </form>
      </div>

      {/* Modal Konfirmasi Hapus Job Desk */}
      <Modal
        isOpen={isConfirmDeleteOpen}
        onClose={() => setIsConfirmDeleteOpen(false)}
        contentClassName="sm:max-w-md p-0 overflow-hidden"
      >
        <div className="p-5 sm:p-6 space-y-4">
          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-slate-900">Hapus Job Desk</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Yakin ingin menghapus job desk <span className="font-semibold text-slate-900">{formData.nama || 'ini'}</span> dari katalog?
            </p>
          </div>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsConfirmDeleteOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Tidak
            </button>
            <button
              type="button"
              onClick={() => {
                setIsConfirmDeleteOpen(false);
                if (onDelete && (initialData?.id || formData.id)) {
                  onDelete(initialData?.id || formData.id);
                }
              }}
              className="px-4 py-2 text-xs font-bold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors shadow-2xs cursor-pointer"
            >
              Ya, Hapus
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

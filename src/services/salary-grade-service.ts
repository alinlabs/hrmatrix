import { db } from '../db/database';
import {
  UMP_UMK_2026_LIST,
  DEFAULT_UMP_REGION_ID,
  RegionalWageReference,
  findRegionalWageById,
} from '../data/master/ump-umk-2026';

export interface GradePointReference {
  mode: 'manual' | 'active_location' | 'specific_region';
  regionId?: string;
  multiplier: number;
}

export interface CompanySalaryGrade {
  id: string;
  gradeNumber: number;
  code: string;
  title: string;
  levelGroup: string;
  minTenure: string;
  minSalary: number;
  midSalary: number;
  maxSalary: number;
  minRef: GradePointReference;
  midRef: GradePointReference;
  maxRef: GradePointReference;
  notes?: string;
}

export interface SalaryGradingConfig {
  activeRegionId: string;
  customRegionName?: string;
  customRegionAmount?: number;
  grades: CompanySalaryGrade[];
  updatedAt: string;
}

export const SALARY_GRADING_STORAGE_KEY = 'hrmatrix_salary_grading_config_v1';
const SETTINGS_ID = 'salaryGradingConfig';
export const SALARY_GRADING_EVENT = 'hrmatrix_salary_grading_updated';

interface GradeBlueprint {
  gradeNumber: number;
  title: string;
  levelGroup: string;
  minTenure: string;
  minMult: number;
  midMult: number;
  maxMult: number;
  notes: string;
}

const STANDARD_GRADE_BLUEPRINTS: GradeBlueprint[] = [
  {
    gradeNumber: 1,
    title: 'Pelaksana / Support Dasar',
    levelGroup: 'Pelaksana',
    minTenure: '0 - 1 Tahun',
    minMult: 1.0,
    midMult: 1.15,
    maxMult: 1.3,
    notes: 'Batas bawah struktur skala upah wajib >= 100% UMP/UMK lokasi aktif (PP 51/2023 & UU 27/2026).',
  },
  {
    gradeNumber: 2,
    title: 'Staff Junior / Administrasi',
    levelGroup: 'Staff',
    minTenure: '1 - 2 Tahun',
    minMult: 1.15,
    midMult: 1.35,
    maxMult: 1.55,
    notes: 'Posisi operasional & administrasi terstruktur sesuai SOP unit kerja.',
  },
  {
    gradeNumber: 3,
    title: 'Staff / Officer Madya',
    levelGroup: 'Staff',
    minTenure: '2 - 4 Tahun',
    minMult: 1.4,
    midMult: 1.65,
    maxMult: 1.95,
    notes: 'Eksekusi mandiri target KPI fungsional dan koordinasi lintas unit.',
  },
  {
    gradeNumber: 4,
    title: 'Senior Staff / Specialist',
    levelGroup: 'Specialist',
    minTenure: '3 - 5 Tahun',
    minMult: 1.75,
    midMult: 2.1,
    maxMult: 2.5,
    notes: 'Keahlian teknis mendalam, penyelesaian masalah kompleks, dan pendamping staf.',
  },
  {
    gradeNumber: 5,
    title: 'Team Lead / Supervisor',
    levelGroup: 'Supervisory',
    minTenure: '4 - 6 Tahun',
    minMult: 2.2,
    midMult: 2.65,
    maxMult: 3.15,
    notes: 'Pengawasan langsung tim operasional serta penjaminan mutu & SLA unit.',
  },
  {
    gradeNumber: 6,
    title: 'Assistant Manager',
    levelGroup: 'Management',
    minTenure: '5 - 8 Tahun',
    minMult: 2.85,
    midMult: 3.45,
    maxMult: 4.1,
    notes: 'Pengelolaan program kerja sub-departemen, KPI tim, dan pengendalian anggaran.',
  },
  {
    gradeNumber: 7,
    title: 'Manager',
    levelGroup: 'Management',
    minTenure: '6 - 10 Tahun',
    minMult: 3.7,
    midMult: 4.5,
    maxMult: 5.4,
    notes: 'Penanggung jawab penuh strategi departemen, target bisnis, dan evaluasi kinerja.',
  },
  {
    gradeNumber: 8,
    title: 'Senior Manager / General Manager',
    levelGroup: 'Executive',
    minTenure: '> 8 Tahun',
    minMult: 5.0,
    midMult: 6.2,
    maxMult: 7.5,
    notes: 'Kepemimpinan lintas fungsi strategis dan arah pertumbuhan departemen/perusahaan.',
  },
];

export function roundSalaryAmount(value: number, exactIfUnit = false): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (exactIfUnit) return Math.round(value);
  const step = value >= 5000000 ? 50000 : 10000;
  return Math.round(value / step) * step;
}

export function resolveActiveRegionMeta(config: Pick<SalaryGradingConfig, 'activeRegionId' | 'customRegionName' | 'customRegionAmount'>): {
  id: string;
  regionName: string;
  province: string;
  level: 'UMP' | 'UMK' | 'Kustom';
  amount: number;
  legalBasis: string;
} {
  if (config.activeRegionId === 'custom' && (config.customRegionAmount || 0) > 0) {
    return {
      id: 'custom',
      regionName: config.customRegionName?.trim() || 'Lokasi Kustom Perusahaan',
      province: 'Kustom',
      level: 'Kustom',
      amount: Math.max(0, Math.round(Number(config.customRegionAmount || 0))),
      legalBasis: 'Penetapan Internal / UMK Daerah Setempat',
    };
  }

  const found =
    findRegionalWageById(config.activeRegionId) ||
    findRegionalWageById(DEFAULT_UMP_REGION_ID) ||
    UMP_UMK_2026_LIST[0];

  return {
    id: found.id,
    regionName: found.regionName,
    province: found.province,
    level: found.level,
    amount: found.amount,
    legalBasis: found.legalBasis,
  };
}

export function resolveSalaryFromReference(
  ref: GradePointReference | undefined,
  currentSalary: number,
  activeBaseAmount: number
): number {
  if (!ref || ref.mode === 'manual') return currentSalary;
  if (ref.mode === 'active_location') {
    if (ref.multiplier === 1) return Math.round(activeBaseAmount);
    return roundSalaryAmount(activeBaseAmount * ref.multiplier);
  }
  const region = findRegionalWageById(ref.regionId);
  const base = region ? region.amount : activeBaseAmount;
  if (ref.multiplier === 1) return Math.round(base);
  return roundSalaryAmount(base * ref.multiplier);
}

export function formatReferenceCaption(
  ref: GradePointReference | undefined,
  activeRegionName: string
): string {
  if (!ref || ref.mode === 'manual') return 'Manual';
  const multLabel =
    ref.multiplier === 1
      ? ''
      : `${Number.isInteger(ref.multiplier) ? ref.multiplier : ref.multiplier.toFixed(2).replace('.', ',')}× `;
  if (ref.mode === 'active_location') {
    return `${multLabel}Lokasi aktif (${activeRegionName})`;
  }
  const region = findRegionalWageById(ref.regionId);
  return region ? `${multLabel}${region.level} ${region.regionName}` : 'Referensi UMP';
}

export function buildDefaultGradesForAmount(baseAmount: number): CompanySalaryGrade[] {
  const safeBase = Math.max(1000000, Math.round(baseAmount || 5729876));
  return STANDARD_GRADE_BLUEPRINTS.map((bp) => {
    const minSalary =
      bp.minMult === 1 ? safeBase : roundSalaryAmount(safeBase * bp.minMult);
    const midSalary = roundSalaryAmount(safeBase * bp.midMult);
    const maxSalary = roundSalaryAmount(safeBase * bp.maxMult);
    return {
      id: `grade-${bp.gradeNumber}`,
      gradeNumber: bp.gradeNumber,
      code: `Grade ${bp.gradeNumber}`,
      title: bp.title,
      levelGroup: bp.levelGroup,
      minTenure: bp.minTenure,
      minSalary,
      midSalary,
      maxSalary,
      minRef: { mode: 'active_location', multiplier: bp.minMult },
      midRef: { mode: 'active_location', multiplier: bp.midMult },
      maxRef: { mode: 'active_location', multiplier: bp.maxMult },
      notes: bp.notes,
    };
  });
}

export function createNextGrade(
  existingGrades: CompanySalaryGrade[],
  activeBaseAmount: number
): CompanySalaryGrade {
  const maxNum = existingGrades.reduce((max, g) => Math.max(max, g.gradeNumber), 0);
  const nextNum = maxNum + 1;
  const lastGrade = [...existingGrades].sort((a, b) => a.gradeNumber - b.gradeNumber).pop();

  const minSalary = lastGrade
    ? roundSalaryAmount(Math.max(activeBaseAmount, lastGrade.midSalary * 1.15))
    : Math.round(activeBaseAmount);
  const midSalary = roundSalaryAmount(minSalary * 1.25);
  const maxSalary = roundSalaryAmount(minSalary * 1.5);

  return {
    id: `grade-${nextNum}`,
    gradeNumber: nextNum,
    code: `Grade ${nextNum}`,
    title: nextNum === 9 ? 'VP / Head of Department' : nextNum === 10 ? 'Director / C-Level' : `Tingkat Lanjutan ${nextNum}`,
    levelGroup: nextNum >= 9 ? 'Executive' : 'Management',
    minTenure: `> ${Math.max(8, nextNum)} Tahun`,
    minSalary,
    midSalary,
    maxSalary,
    minRef: { mode: 'manual', multiplier: 1 },
    midRef: { mode: 'manual', multiplier: 1 },
    maxRef: { mode: 'manual', multiplier: 1 },
    notes: `Struktur skala upah untuk Grade ${nextNum}.`,
  };
}

export function getDefaultSalaryGradingConfig(
  regionId: string = DEFAULT_UMP_REGION_ID
): SalaryGradingConfig {
  const region = findRegionalWageById(regionId) || UMP_UMK_2026_LIST[0];
  return {
    activeRegionId: region.id,
    grades: buildDefaultGradesForAmount(region.amount),
    updatedAt: new Date().toISOString(),
  };
}

function normalizeGrade(raw: any, idx: number): CompanySalaryGrade {
  const gradeNumber = Number(raw?.gradeNumber) || idx + 1;
  return {
    id: raw?.id || `grade-${gradeNumber}`,
    gradeNumber,
    code: `Grade ${gradeNumber}`,
    title: String(raw?.title || `Tingkat ${gradeNumber}`),
    levelGroup: String(raw?.levelGroup || 'Staff'),
    minTenure: String(raw?.minTenure || '-'),
    minSalary: Math.max(0, Math.round(Number(raw?.minSalary || 0))),
    midSalary: Math.max(0, Math.round(Number(raw?.midSalary || 0))),
    maxSalary: Math.max(0, Math.round(Number(raw?.maxSalary || 0))),
    minRef: raw?.minRef?.mode ? raw.minRef : { mode: 'manual', multiplier: 1 },
    midRef: raw?.midRef?.mode ? raw.midRef : { mode: 'manual', multiplier: 1 },
    maxRef: raw?.maxRef?.mode ? raw.maxRef : { mode: 'manual', multiplier: 1 },
    notes: raw?.notes ? String(raw.notes) : '',
  };
}

function normalizeConfig(raw: any): SalaryGradingConfig {
  if (!raw || !Array.isArray(raw.grades) || raw.grades.length === 0) {
    return getDefaultSalaryGradingConfig();
  }
  const activeRegionId =
    raw.activeRegionId === 'custom'
      ? 'custom'
      : findRegionalWageById(raw.activeRegionId)?.id || DEFAULT_UMP_REGION_ID;

  const sortedGrades = raw.grades
    .map((g: any, idx: number) => normalizeGrade(g, idx))
    .sort((a: CompanySalaryGrade, b: CompanySalaryGrade) => a.gradeNumber - b.gradeNumber)
    .map((g: CompanySalaryGrade, idx: number) => ({
      ...g,
      gradeNumber: idx + 1,
      code: `Grade ${idx + 1}`,
      id: `grade-${idx + 1}`,
    }));

  return {
    activeRegionId,
    customRegionName: raw.customRegionName ? String(raw.customRegionName) : undefined,
    customRegionAmount:
      raw.customRegionAmount !== undefined ? Math.max(0, Number(raw.customRegionAmount)) : undefined,
    grades: sortedGrades,
    updatedAt: raw.updatedAt || new Date().toISOString(),
  };
}

export function getSalaryGradingConfigSync(): SalaryGradingConfig {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(SALARY_GRADING_STORAGE_KEY);
      if (saved) {
        return normalizeConfig(JSON.parse(saved));
      }
    }
  } catch {
    // ignore storage errors
  }
  return getDefaultSalaryGradingConfig();
}

export async function loadSalaryGradingConfig(): Promise<SalaryGradingConfig> {
  try {
    const row = await db.settings.get(SETTINGS_ID);
    if (row && row.data) {
      const normalized = normalizeConfig(row.data);
      try {
        localStorage.setItem(SALARY_GRADING_STORAGE_KEY, JSON.stringify(normalized));
      } catch {
        // ignore storage errors
      }
      return normalized;
    }
  } catch {
    // fallback to localStorage
  }
  return getSalaryGradingConfigSync();
}

export async function saveSalaryGradingConfig(
  nextConfig: SalaryGradingConfig
): Promise<SalaryGradingConfig> {
  const normalized = normalizeConfig({
    ...nextConfig,
    updatedAt: new Date().toISOString(),
  });
  try {
    localStorage.setItem(SALARY_GRADING_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // ignore storage errors
  }
  try {
    await db.settings.put({
      id: SETTINGS_ID,
      data: normalized,
    });
  } catch {
    // ignore IDB errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SALARY_GRADING_EVENT, { detail: normalized }));
  }
  return normalized;
}

export function applyActiveRegionToGrades(
  grades: CompanySalaryGrade[],
  activeBaseAmount: number,
  forceAllProportional = false
): CompanySalaryGrade[] {
  return grades.map((grade) => {
    if (forceAllProportional) {
      const bp = STANDARD_GRADE_BLUEPRINTS.find((b) => b.gradeNumber === grade.gradeNumber);
      if (bp) {
        const minSalary =
          bp.minMult === 1 ? Math.round(activeBaseAmount) : roundSalaryAmount(activeBaseAmount * bp.minMult);
        const midSalary = roundSalaryAmount(activeBaseAmount * bp.midMult);
        const maxSalary = roundSalaryAmount(activeBaseAmount * bp.maxMult);
        return {
          ...grade,
          minSalary,
          midSalary,
          maxSalary,
          minRef: { mode: 'active_location', multiplier: bp.minMult },
          midRef: { mode: 'active_location', multiplier: bp.midMult },
          maxRef: { mode: 'active_location', multiplier: bp.maxMult },
        };
      }
    }

    const nextMin =
      grade.minRef.mode === 'active_location'
        ? resolveSalaryFromReference(grade.minRef, grade.minSalary, activeBaseAmount)
        : grade.minSalary;
    const nextMid =
      grade.midRef.mode === 'active_location'
        ? resolveSalaryFromReference(grade.midRef, grade.midSalary, activeBaseAmount)
        : grade.midSalary;
    const nextMax =
      grade.maxRef.mode === 'active_location'
        ? resolveSalaryFromReference(grade.maxRef, grade.maxSalary, activeBaseAmount)
        : grade.maxSalary;

    return {
      ...grade,
      minSalary: nextMin,
      midSalary: nextMid,
      maxSalary: nextMax,
    };
  });
}

export function getRegionalWageSummaryOptionLabel(item: RegionalWageReference): string {
  return `${item.level} ${item.regionName} (${item.shortCode})`;
}

export function findCompanyGradeByIdOrCode(
  grades: CompanySalaryGrade[],
  idOrCode?: string
): CompanySalaryGrade | null {
  if (!Array.isArray(grades) || grades.length === 0 || !idOrCode) return null;
  const clean = String(idOrCode).trim().toLowerCase();
  if (!clean) return null;

  const exact = grades.find(
    (g) => g.id.toLowerCase() === clean || g.code.toLowerCase() === clean
  );
  if (exact) return exact;

  const numMatch = clean.match(/\b(\d+)\b/);
  if (numMatch) {
    const num = parseInt(numMatch[1], 10);
    return grades.find((g) => g.gradeNumber === num) || null;
  }

  return null;
}

export function toSalaryGradeItem(grade: CompanySalaryGrade): {
  id: string;
  grade: string;
  label: string;
  minMasaKerja: string;
  gajiPokok: { minimal: number; standar: number; maksimal: number };
  keterangan?: string;
} {
  return {
    id: grade.id,
    grade: grade.code,
    label: grade.title,
    minMasaKerja: grade.minTenure,
    gajiPokok: {
      minimal: grade.minSalary,
      standar: grade.midSalary,
      maksimal: grade.maxSalary,
    },
    keterangan: grade.notes || undefined,
  };
}

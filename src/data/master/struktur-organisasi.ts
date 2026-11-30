/**
 * Standar Master Data & Template Opsi Struktur Organisasi
 * Terdiri dari: Jenis Kategori Pekerjaan dan Departemen.
 * Sumber acuan baku untuk dropdown, filter, dan pembuatan Jobdesk/Posisi Baru.
 */

export interface MasterOption {
  value: string;
  label: string;
  description?: string;
  category?: string;
}

/**
 * 1. TEMPLATE OPSI JENIS KATEGORI (Job Categories)
 */
export const TEMPLATE_CATEGORIES = [
  'Alat Kesehatan',
  'Arsitektur',
  'Asuransi',
  'E Commerce',
  'Elektronik',
  'Energi',
  'Farmasi',
  'Fesyen',
  'Fnb',
  'Hiburan',
  'Hukum',
  'Investasi',
  'Jasa Profesional',
  'Keamanan',
  'Kecantikan',
  'Kehutanan',
  'Kesehatan',
  'Konstruksi',
  'Konsultasi',
  'Konsumsi',
  'Kreatif',
  'Logistik',
  'Manufaktur',
  'Maritim Pelayaran',
  'Media',
  'Nirlaba',
  'Otomotif',
  'Pangan',
  'Pemerintahan',
  'Pendidikan',
  'Penerbangan',
  'Pengembangan',
  'Penjualan',
  'Perbankan',
  'Perhotelan',
  'Perikanan',
  'Perkantoran',
  'Perkebunan',
  'Pertambangan',
  'Pertanian',
  'Peternakan',
  'Properti',
  'Rantai Pasok',
  'Riset',
  'Ritel',
  'Sdm',
  'Teknologi',
  'Telekomunikasi',
  'Transportasi',
  'Utilitas'
] as const;

export const STANDARD_JOB_CATEGORIES = [
  'Office',
  'Operational',
  'Field (Lapangan / Site)',
  'Technology & IT',
  'Sales & Commercial',
  'Creative & Marketing',
  'Finance & Accounting',
  'Factory & Manufacturing',
  'Customer Support & Service',
  'Logistics & Supply Chain',
  'Medical & Healthcare',
  'Legal & Compliance',
  'Research & Development',
  'Executive & Management'
] as const;

export const JOB_CATEGORIES = Array.from(
  new Set([...TEMPLATE_CATEGORIES, ...STANDARD_JOB_CATEGORIES])
).sort();

export type JobCategory = string;

export const JOB_CATEGORY_OPTIONS: MasterOption[] = JOB_CATEGORIES.map((cat) => ({
  value: cat,
  label: cat
}));

/**
 * 2. TEMPLATE OPSI DEPARTEMEN (Departments)
 */
export const TEMPLATE_DEPARTMENTS = [
  'Alat Department',
  'Arsitektur Department',
  'Asuransi Department',
  'E Department',
  'Elektronik Department',
  'Energi Department',
  'Farmasi Department',
  'Fesyen Department',
  'Fnb Department',
  'Hiburan Department',
  'Hukum Department',
  'Investasi Department',
  'Jasa Department',
  'Keamanan Department',
  'Kecantikan Department',
  'Kehutanan Department',
  'Kesehatan Department',
  'Konstruksi Department',
  'Konsultasi Department',
  'Konsumsi Department',
  'Kreatif Department',
  'Logistik Department',
  'Manufaktur Department',
  'Maritim Department',
  'Media Department',
  'Nirlaba Department',
  'Otomotif Department',
  'Pangan Department',
  'Pemerintahan Department',
  'Pendidikan Department',
  'Penerbangan Department',
  'Pengembangan Department',
  'Penjualan Department',
  'Perbankan Department',
  'Perhotelan Department',
  'Perikanan Department',
  'Perkantoran Department',
  'Perkebunan Department',
  'Pertambangan Department',
  'Pertanian Department',
  'Peternakan Department',
  'Properti Department',
  'Rantai Department',
  'Riset Department',
  'Ritel Department',
  'Sdm Department',
  'Teknologi Department',
  'Telekomunikasi Department',
  'Transportasi Department',
  'Utilitas Department'
] as const;

export const STANDARD_DEPARTMENTS = [
  'General Affairs',
  'Human Resources',
  'Information Technology',
  'Finance & Accounting',
  'Marketing & Communications',
  'Sales & Business Development',
  'Operations',
  'Supply Chain & Logistics',
  'Production & Manufacturing',
  'Quality Assurance & Control',
  'Legal & Compliance',
  'Research & Development',
  'Customer Support & Service',
  'Secretarial & Executive',
  'Health, Safety & Environment (HSE)'
] as const;

export const DEPARTMENTS = Array.from(
  new Set([...STANDARD_DEPARTMENTS, ...TEMPLATE_DEPARTMENTS])
).sort();

export type DepartmentName = string;

export const DEPARTMENT_OPTIONS: MasterOption[] = DEPARTMENTS.map((dept) => ({
  value: dept,
  label: dept
}));

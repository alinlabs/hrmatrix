export type SopCategory =
  | 'ALL'
  | 'HR_PERSONALIA'
  | 'FINANCE_ACCOUNTING'
  | 'GENERAL_AFFAIRS_K3'
  | 'LEGAL_COMPLIANCE'
  | 'IT_KEAMANAN'
  | 'OPERASIONAL_PRODUKSI'
  | 'LOGISTIK_SUPPLY_CHAIN'
  | 'SALES_MARKETING'
  | 'CUSTOMER_SERVICE'
  | 'RND_PRODUCT'
  | 'AUDIT_GOVERNANCE';

export interface SopRaciRole {
  role: string;
  responsibility: 'R' | 'A' | 'C' | 'I';
  note: string;
}

export interface SopStep {
  id: string;
  stepNumber: number;
  title: string;
  actor: string;
  sla: string;
  actionDetail: string;
  inputDocs: string[];
  outputArtifact: string;
  decisionRule?: string;
  linkedRoute?: {
    label: string;
    href: string;
  };
}

export interface SopDocument {
  id: string;
  code: string;
  version: string;
  effectiveDate: string;
  title: string;
  category: Exclude<SopCategory, 'ALL'>;
  categoryLabel: string;
  ownerRole: string;
  crossDepartments?: string[];
  frequency?: string;
  slaTotal: string;
  objective: string;
  scope: string;
  legalBasis: string[];
  rolesRaci: SopRaciRole[];
  steps: SopStep[];
  kpiMetrics: string[];
  exceptions: string;
  isCustom?: boolean;
  updatedAt?: string;
}

export const SOP_CATEGORIES_META: {
  id: SopCategory;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: 'ALL',
    label: 'Semua Departemen',
    shortLabel: 'Semua',
    description: 'Seluruh SOP & workflow lintas departemen perusahaan',
  },
  {
    id: 'HR_PERSONALIA',
    label: 'HR & Personalia',
    shortLabel: 'HR & SDM',
    description: 'Rekrutmen, kontrak PKWT/PKWTT, presensi, cuti, KPI, SP & PHK',
  },
  {
    id: 'FINANCE_ACCOUNTING',
    label: 'Finance, Accounting & Payroll',
    shortLabel: 'Finance & Tax',
    description: 'Payroll PPh 21 TER, reimbursement, AP/vendor, kas kecil & tutup buku',
  },
  {
    id: 'GENERAL_AFFAIRS_K3',
    label: 'General Affairs & K3 (HSE)',
    shortLabel: 'GA & K3',
    description: 'Pengadaan PR/ATK, aset kantor, perawatan gedung & tanggap darurat K3',
  },
  {
    id: 'LEGAL_COMPLIANCE',
    label: 'Legal & Kepatuhan',
    shortLabel: 'Legal',
    description: 'Review kontrak bisnis, NDA, perizinan OSS RBA & pelindungan data PDP',
  },
  {
    id: 'IT_KEAMANAN',
    label: 'IT & Keamanan Informasi',
    shortLabel: 'IT & Cyber',
    description: 'Provisioning akses, insiden siber, backup sistem & helpdesk/SDLC',
  },
  {
    id: 'OPERASIONAL_PRODUKSI',
    label: 'Operasional & Produksi',
    shortLabel: 'Operasional',
    description: 'Jadwal produksi, kontrol mutu QC/QA & pemeliharaan mesin kerja',
  },
  {
    id: 'LOGISTIK_SUPPLY_CHAIN',
    label: 'Procurement, Gudang & Logistik',
    shortLabel: 'Logistik & SCM',
    description: 'Seleksi vendor, penerimaan barang FIFO/FEFO, stock opname & pengiriman',
  },
  {
    id: 'SALES_MARKETING',
    label: 'Sales & Marketing',
    shortLabel: 'Sales & Mktg',
    description: 'Pipeline B2B, kontrol diskon & piutang AR serta kampanye pemasaran',
  },
  {
    id: 'CUSTOMER_SERVICE',
    label: 'Customer Service & After-Sales',
    shortLabel: 'Customer Care',
    description: 'Penanganan keluhan SLA tiket, retur produk, garansi & survei CSAT',
  },
  {
    id: 'RND_PRODUCT',
    label: 'R&D, Product & Inovasi',
    shortLabel: 'R&D / Product',
    description: 'Pengembangan produk baru, uji coba prototipe & perubahan spesifikasi',
  },
  {
    id: 'AUDIT_GOVERNANCE',
    label: 'Internal Audit, Risk & GCG',
    shortLabel: 'Audit & GCG',
    description: 'Audit kepatuhan lintas unit, manajemen risiko & sistem whistleblowing',
  },
];

export const RACI_LABELS: Record<'R' | 'A' | 'C' | 'I', string> = {
  R: 'Responsible (Pelaksana)',
  A: 'Accountable (Penyetuju Akhir)',
  C: 'Consulted (Dimintai Masukan)',
  I: 'Informed (Diberi Informasi)',
};

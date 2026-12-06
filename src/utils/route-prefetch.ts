export const routeLoaders = {
  dashboard: () => import('../pages/dashboard').then((m) => ({ default: m.Dashboard })),
  login: () => import('../pages/daftar/form-daftar'),
  daftar: () => import('../pages/daftar/form-daftar'),
  employees: () => import('../pages/employees/container').then((m) => ({ default: m.EmployeesContainer })),
  employeeDetail: () => import('../pages/employees/employee-detail-page').then((m) => ({ default: m.EmployeeDetailPage })),
  employeeStructure: () => import('../pages/employees/employee-structure-page').then((m) => ({ default: m.EmployeeStructurePage })),
  payroll: () => import('../pages/payroll'),
  payrollDetail: () => import('../pages/payroll/payroll-detail').then((m) => ({ default: m.PayrollDetail })),
  payrollEmployees: () => import('../pages/payroll/payroll-employee-list').then((m) => ({ default: m.PayrollEmployeeList })),
  payrollGaji: () => import('../pages/payroll/payroll-gaji-page').then((m) => ({ default: m.PayrollGajiPage })),
  payrollPeriodForm: () => import('../pages/payroll/payroll-period-form-page').then((m) => ({ default: m.PayrollPeriodFormPage })),
  payrollSetting: () => import('../pages/payroll/payroll-setting-page').then((m) => ({ default: m.PayrollSettingPage })),
  payrollEmployeeDetail: () => import('../pages/payroll/payroll-employee-detail-page').then((m) => ({ default: m.PayrollEmployeeDetailPage })),
  kompensasiTunjangan: () => import('../pages/kompensasi').then((m) => ({ default: m.PayrollTunjanganPage })),
  kompensasiBpjs: () => import('../pages/kompensasi').then((m) => ({ default: m.PayrollBPJSPage })),
  kompensasiPajak: () => import('../pages/kompensasi').then((m) => ({ default: m.PayrollPajakPage })),
  kompensasiForm: () => import('../pages/kompensasi/page-form-kompensasi').then((m) => ({ default: m.PageFormKompensasi })),
  kompensasiAdd: () => import('../pages/kompensasi/kompensasi-add-page').then((m) => ({ default: m.KompensasiAddPage })),
  kompensasiRuleDetail: () => import('../pages/kompensasi/rule-detail-page').then((m) => ({ default: m.RuleDetailPage })),
  presensi: () => import('../pages/presensi'),
  presensiScan: () => import('../pages/presensi/presensi-scan-page').then((m) => ({ default: m.PresensiScanPage })),
  presensiRekapDetail: () => import('../pages/presensi/rekap-detail-page').then((m) => ({ default: m.RekapDetailPage })),
  presensiManual: () => import('../pages/presensi/presensi-manual-page').then((m) => ({ default: m.PresensiManualPage })),
  presensiSettings: () => import('../pages/presensi/presensi-settings-page').then((m) => ({ default: m.PresensiSettingsPage })),
  jadwal: () => import('../pages/jadwal').then((m) => ({ default: m.JadwalContainer })),
  jadwalShiftDetail: () => import('../pages/jadwal/jadwal-shift-detail-page').then((m) => ({ default: m.JadwalShiftDetailPage })),
  jadwalShiftForm: () => import('../pages/jadwal/jadwal-shift-form-page').then((m) => ({ default: m.JadwalShiftFormPage })),
  jadwalPatternDetail: () => import('../pages/jadwal/jadwal-pattern-detail-page').then((m) => ({ default: m.JadwalPatternDetailPage })),
  jadwalPatternForm: () => import('../pages/jadwal/jadwal-pattern-form-page').then((m) => ({ default: m.JadwalPatternFormPage })),
  jadwalGroupDetail: () => import('../pages/jadwal/jadwal-group-detail-page').then((m) => ({ default: m.JadwalGroupDetailPage })),
  jadwalGroupForm: () => import('../pages/jadwal/jadwal-group-form-page').then((m) => ({ default: m.JadwalGroupFormPage })),
  jadwalSchedulePatternDetail: () => import('../pages/jadwal/jadwal-schedule-pattern-detail-page').then((m) => ({ default: m.JadwalSchedulePatternDetailPage })),
  jadwalSchedulePatternForm: () => import('../pages/jadwal/jadwal-schedule-pattern-form-page').then((m) => ({ default: m.JadwalSchedulePatternFormPage })),
  jadwalPertukaranForm: () => import('../pages/jadwal/jadwal-pertukaran-form-page').then((m) => ({ default: m.JadwalPertukaranFormPage })),
  jadwalTambahanDetail: () => import('../pages/jadwal/jadwal-tambahan-detail-page').then((m) => ({ default: m.JadwalTambahanDetailPage })),
  jadwalTambahanForm: () => import('../pages/jadwal/jadwal-tambahan-form-page').then((m) => ({ default: m.JadwalTambahanFormPage })),
  jadwalOvertimeConfig: () => import('../pages/jadwal/jadwal-overtime-config-page').then((m) => ({ default: m.JadwalOvertimeConfigPage })),
  jadwalImport: () => import('../pages/jadwal/jadwal-import-page').then((m) => ({ default: m.JadwalImportPage })),
  cuti: () => import('../pages/cuti').then((m) => ({ default: m.PengajuanCuti })),
  cutiForm: () => import('../pages/cuti/cuti-form-page').then((m) => ({ default: m.CutiFormPage })),
  cutiDetail: () => import('../pages/cuti/cuti-detail-page').then((m) => ({ default: m.CutiDetailPage })),
  cutiBalance: () => import('../pages/cuti/cuti-balance-page').then((m) => ({ default: m.CutiBalancePage })),
  cutiPolicyDetail: () => import('../pages/cuti/cuti-policy-detail-page').then((m) => ({ default: m.CutiPolicyDetailPage })),
  cutiPolicyForm: () => import('../pages/cuti/cuti-policy-form-page').then((m) => ({ default: m.CutiPolicyFormPage })),
  cutiSettings: () => import('../pages/cuti/cuti-settings-page').then((m) => ({ default: m.CutiSettingsPage })),
  kpi: () => import('../pages/kpi/kpi-list').then((m) => ({ default: m.KPIList })),
  kpiCatalog: () => import('../pages/kpi/kpi-general-catalog-page').then((m) => ({ default: m.KPIGeneralCatalogPage })),
  kpiPeriodForm: () => import('../pages/kpi/kpi-period-form-page').then((m) => ({ default: m.KPIPeriodFormPage })),
  kpiCatalogForm: () => import('../pages/kpi/kpi-catalog-form-page').then((m) => ({ default: m.KPICatalogFormPage })),
  kpiResultDetail: () => import('../pages/kpi/kpi-result-detail-page').then((m) => ({ default: m.KPIResultDetailPage })),
  kpiInput: () => import('../pages/kpi/kpi-input-page').then((m) => ({ default: m.KPIInputPage })),
  jobDesk: () => import('../pages/job-desk'),
  jobDeskDetail: () => import('../pages/job-desk/job-desk-detail-page').then((m) => ({ default: m.JobDeskDetailPage })),
  lowongan: () => import('../pages/lowongan'),
  lowonganDetail: () => import('../pages/lowongan/detail').then((m) => ({ default: m.VacancyDetailPage })),
  vacancyForm: () => import('../pages/lowongan/vacancy-form-page').then((m) => ({ default: m.VacancyFormPage })),
  applicantDetail: () => import('../pages/lowongan/applicant-detail-page').then((m) => ({ default: m.ApplicantDetailPage })),
  assessment: () => import('../pages/assessment').then((m) => ({ default: m.AssessmentPage })),
  assessmentQuestionForm: () => import('../pages/assessment/question-form-page').then((m) => ({ default: m.QuestionFormPage })),
  assessmentPackageDetail: () => import('../pages/assessment/package-detail-page').then((m) => ({ default: m.PackageDetailPage })),
  evaluation: () => import('../pages/evaluation'),
  candidateDetail: () => import('../pages/evaluation/candidate-detail-page'),
  kontrak: () => import('../pages/kontrak').then((m) => ({ default: m.DokumenKontrakPage })),
  surat: () => import('../pages/surat').then((m) => ({ default: m.SuratResmiPage })),
  regulasi: () => import('../pages/regulasi').then((m) => ({ default: m.RegulasiHukumPage })),
  regulasiPerusahaan: () => import('../pages/regulasi').then((m) => ({ default: m.PeraturanPerusahaanPage })),
  regulasiPerusahaanDetail: () =>
    import('../pages/regulasi/peraturan-perusahaan-detail').then((m) => ({
      default: m.PeraturanPerusahaanDetailPage,
    })),
  regulasiPpForm: () => import('../pages/regulasi/pp-form-page').then((m) => ({ default: m.PpFormPage })),
  regulasiUndangUndang: () => import('../pages/regulasi').then((m) => ({ default: m.UndangUndangPage })),
  regulasiUndangUndangDetail: () =>
    import('../pages/regulasi/undang-undang-detail').then((m) => ({
      default: m.UndangUndangDetailPage,
    })),
  regulasiUuForm: () => import('../pages/regulasi/uu-form-page').then((m) => ({ default: m.UuFormPage })),
  regulasiIso: () => import('../pages/regulasi').then((m) => ({ default: m.StandarIsoPage })),
  regulasiIsoDetail: () =>
    import('../pages/regulasi/standar-iso-detail').then((m) => ({
      default: m.StandarIsoDetailPage,
    })),
  regulasiIsoForm: () => import('../pages/regulasi/iso-form-page').then((m) => ({ default: m.IsoFormPage })),
  sopWorkflow: () => import('../pages/sop').then((m) => ({ default: m.SopWorkflowPage })),
  sopDetail: () =>
    import('../pages/sop/sop-detail-page').then((m) => ({ default: m.SopDetailPage })),
  sopForm: () => import('../pages/sop/sop-form-page').then((m) => ({ default: m.SopFormPage })),
  gaDashboard: () => import('../pages/ga').then((m) => ({ default: m.GeneralAffairsDashboard })),
  gaAset: () => import('../pages/ga/asset-management-page').then((m) => ({ default: m.AssetManagementPage })),
  gaAssetForm: () => import('../pages/ga/asset-form-page').then((m) => ({ default: m.AssetFormPage })),
  gaSupplies: () => import('../pages/ga/office-supplies-page').then((m) => ({ default: m.OfficeSuppliesPage })),
  gaSupplyForm: () => import('../pages/ga/supply-form-page').then((m) => ({ default: m.SupplyFormPage })),
  gaPrForm: () => import('../pages/ga/pr-form-page').then((m) => ({ default: m.PrFormPage })),
  gaFacility: () => import('../pages/ga/facility-maintenance-page').then((m) => ({ default: m.FacilityMaintenancePage })),
  gaBookingForm: () => import('../pages/ga/booking-form-page').then((m) => ({ default: m.BookingFormPage })),
  gaServiceDetail: () => import('../pages/ga/service-detail-page').then((m) => ({ default: m.ServiceDetailPage })),
  gaServiceForm: () => import('../pages/ga/service-form-page').then((m) => ({ default: m.ServiceFormPage })),
  gaTicketDetail: () => import('../pages/ga/ticket-detail-page').then((m) => ({ default: m.TicketDetailPage })),
  gaTicketForm: () => import('../pages/ga/ticket-form-page').then((m) => ({ default: m.TicketFormPage })),
  gaComplaints: () => import('../pages/ga/complaints-page').then((m) => ({ default: m.ComplaintsPage })),
  gaVendors: () => import('../pages/ga/vendors-page').then((m) => ({ default: m.VendorsPage })),
  gaVendorForm: () => import('../pages/ga/vendor-form-page').then((m) => ({ default: m.VendorFormPage })),
  gaPermits: () => import('../pages/ga/permits-page').then((m) => ({ default: m.PermitsPage })),
  gaPermitDetail: () => import('../pages/ga/permit-detail-page').then((m) => ({ default: m.PermitDetailPage })),
  gaPermitForm: () => import('../pages/ga/permit-form-page').then((m) => ({ default: m.PermitFormPage })),
  gaGuestbook: () => import('../pages/ga/guestbook-mail-page').then((m) => ({ default: m.GuestbookMailPage })),
  gaVisitorForm: () => import('../pages/ga/visitor-form-page').then((m) => ({ default: m.VisitorFormPage })),
  gaMailForm: () => import('../pages/ga/mail-form-page').then((m) => ({ default: m.MailFormPage })),
  reports: () => import('../pages/reports/reports'),
  settings: () => import('../pages/settings/settings').then((m) => ({ default: m.SettingsPage })),
  ebook: () => import('../pages/ebook/ebook-page').then((m) => ({ default: m.EbookPage })),
  tentang: () => import('../pages/tentang').then((m) => ({ default: m.TentangPage })),
  faq: () => import('../pages/faq').then((m) => ({ default: m.FaqPage })),
  navigasiCepat: () => import('../pages/navigasi-cepat').then((m) => ({ default: m.NavigasiCepatPage })),
  myPresensi: () => import('../pages/employees/my-presensi'),
  prompt: () => import('../pages/prompt'),
  promo: () => import('../pages/promo'),
  notFound: () => import('../pages/error/not-found-page').then((m) => ({ default: m.NotFoundPage })),
};

const PATH_TO_LOADER: Array<[string, () => Promise<unknown>]> = [
  ['/karyawan/struktur', routeLoaders.employeeStructure],
  ['/karyawan/baru', routeLoaders.employees],
  ['/karyawan/', routeLoaders.employeeDetail],
  ['/karyawan', routeLoaders.employees],
  ['/employees/struktur', routeLoaders.employeeStructure],
  ['/employees/baru', routeLoaders.employees],
  ['/employees/', routeLoaders.employeeDetail],
  ['/employees', routeLoaders.employees],
  ['/presensi/scan', routeLoaders.presensiScan],
  ['/presensi/manual', routeLoaders.presensiManual],
  ['/presensi/pengaturan', routeLoaders.presensiSettings],
  ['/presensi/rekap/', routeLoaders.presensiRekapDetail],
  ['/presensi', routeLoaders.presensi],
  ['/jadwal/shift/baru', routeLoaders.jadwalShiftForm],
  ['/jadwal/shift/', routeLoaders.jadwalShiftDetail],
  ['/jadwal/pola-rotasi/baru', routeLoaders.jadwalPatternForm],
  ['/jadwal/pola-rotasi/', routeLoaders.jadwalPatternDetail],
  ['/jadwal/grup/baru', routeLoaders.jadwalGroupForm],
  ['/jadwal/grup/', routeLoaders.jadwalGroupDetail],
  ['/jadwal/pola-kerja/baru', routeLoaders.jadwalSchedulePatternForm],
  ['/jadwal/pola-kerja/', routeLoaders.jadwalSchedulePatternDetail],
  ['/jadwal/pertukaran/', routeLoaders.jadwalPertukaranForm],
  ['/jadwal/tambahan/baru', routeLoaders.jadwalTambahanForm],
  ['/jadwal/tambahan/', routeLoaders.jadwalTambahanDetail],
  ['/jadwal/konfigurasi-lembur', routeLoaders.jadwalOvertimeConfig],
  ['/jadwal/import', routeLoaders.jadwalImport],
  ['/jadwal', routeLoaders.jadwal],
  ['/cuti/pengajuan/baru', routeLoaders.cutiForm],
  ['/cuti/pengajuan/', routeLoaders.cutiDetail],
  ['/cuti/kuota/', routeLoaders.cutiBalance],
  ['/cuti/kebijakan/baru', routeLoaders.cutiPolicyForm],
  ['/cuti/kebijakan/', routeLoaders.cutiPolicyDetail],
  ['/cuti/pengaturan', routeLoaders.cutiSettings],
  ['/cuti', routeLoaders.cuti],
  ['/payroll/periode/baru', routeLoaders.payrollPeriodForm],
  ['/payroll/kompensasi/tambah', routeLoaders.kompensasiAdd],
  ['/payroll/kompensasi/detail/', routeLoaders.kompensasiRuleDetail],
  ['/payroll/gaji', routeLoaders.payrollGaji],
  ['/payroll/tunjangan', routeLoaders.kompensasiTunjangan],
  ['/payroll/bpjs', routeLoaders.kompensasiBpjs],
  ['/payroll/pajak', routeLoaders.kompensasiPajak],
  ['/payroll', routeLoaders.payroll],
  ['/kompensasi/tambah', routeLoaders.kompensasiAdd],
  ['/kompensasi/detail/', routeLoaders.kompensasiRuleDetail],
  ['/kompensasi', routeLoaders.kompensasiTunjangan],
  ['/kpi/periode/baru', routeLoaders.kpiPeriodForm],
  ['/kpi/katalog/baru', routeLoaders.kpiCatalogForm],
  ['/kpi/katalog-umum', routeLoaders.kpiCatalog],
  ['/kpi', routeLoaders.kpi],
  ['/job-desk/detail/', routeLoaders.jobDeskDetail],
  ['/job-desk', routeLoaders.jobDesk],
  ['/lowongan/baru', routeLoaders.vacancyForm],
  ['/lowongan', routeLoaders.lowongan],
  ['/screening/baru', routeLoaders.vacancyForm],
  ['/screening', routeLoaders.lowongan],
  ['/assessment/soal/', routeLoaders.assessmentQuestionForm],
  ['/assessment/paket/', routeLoaders.assessmentPackageDetail],
  ['/assessment', routeLoaders.assessment],
  ['/evaluation', routeLoaders.evaluation],
  ['/candidate', routeLoaders.evaluation],
  ['/kontrak', routeLoaders.kontrak],
  ['/surat', routeLoaders.surat],
  ['/legal/peraturan-perusahaan/baru', routeLoaders.regulasiPpForm],
  ['/legal/peraturan-perusahaan/', routeLoaders.regulasiPerusahaanDetail],
  ['/legal/peraturan-perusahaan', routeLoaders.regulasiPerusahaan],
  ['/legal/undang-undang/baru', routeLoaders.regulasiUuForm],
  ['/legal/undang-undang/', routeLoaders.regulasiUndangUndangDetail],
  ['/legal/undang-undang', routeLoaders.regulasiUndangUndang],
  ['/legal/standar-iso/baru', routeLoaders.regulasiIsoForm],
  ['/legal/standar-iso/', routeLoaders.regulasiIsoDetail],
  ['/legal/standar-iso', routeLoaders.regulasiIso],
  ['/legal/iso/baru', routeLoaders.regulasiIsoForm],
  ['/legal/iso/', routeLoaders.regulasiIsoDetail],
  ['/legal/iso', routeLoaders.regulasiIso],
  ['/legal/sop-workflow/baru', routeLoaders.sopForm],
  ['/legal/sop-workflow/', routeLoaders.sopDetail],
  ['/legal/sop-workflow', routeLoaders.sopWorkflow],
  ['/legal/sop/baru', routeLoaders.sopForm],
  ['/legal/sop/', routeLoaders.sopDetail],
  ['/legal/sop', routeLoaders.sopWorkflow],
  ['/legal', routeLoaders.regulasi],
  ['/regulasi/peraturan-perusahaan/baru', routeLoaders.regulasiPpForm],
  ['/regulasi/peraturan-perusahaan/', routeLoaders.regulasiPerusahaanDetail],
  ['/regulasi/peraturan-perusahaan', routeLoaders.regulasiPerusahaan],
  ['/regulasi/undang-undang/baru', routeLoaders.regulasiUuForm],
  ['/regulasi/undang-undang/', routeLoaders.regulasiUndangUndangDetail],
  ['/regulasi/undang-undang', routeLoaders.regulasiUndangUndang],
  ['/regulasi/standar-iso/baru', routeLoaders.regulasiIsoForm],
  ['/regulasi/standar-iso/', routeLoaders.regulasiIsoDetail],
  ['/regulasi/standar-iso', routeLoaders.regulasiIso],
  ['/regulasi/sop-workflow/baru', routeLoaders.sopForm],
  ['/regulasi/sop-workflow/', routeLoaders.sopDetail],
  ['/regulasi/sop-workflow', routeLoaders.sopWorkflow],
  ['/regulasi', routeLoaders.regulasi],
  ['/sop-workflow/baru', routeLoaders.sopForm],
  ['/sop-workflow/', routeLoaders.sopDetail],
  ['/sop-workflow', routeLoaders.sopWorkflow],
  ['/sop/baru', routeLoaders.sopForm],
  ['/sop/', routeLoaders.sopDetail],
  ['/sop', routeLoaders.sopWorkflow],
  ['/workflow/baru', routeLoaders.sopForm],
  ['/workflow/', routeLoaders.sopDetail],
  ['/workflow', routeLoaders.sopWorkflow],
  ['/ga/aset/baru', routeLoaders.gaAssetForm],
  ['/ga/aset/', routeLoaders.gaAssetForm],
  ['/ga/aset', routeLoaders.gaAset],
  ['/ga/atk/stok/', routeLoaders.gaSupplyForm],
  ['/ga/atk/pr/', routeLoaders.gaPrForm],
  ['/ga/atk', routeLoaders.gaSupplies],
  ['/ga/fasilitas/booking/', routeLoaders.gaBookingForm],
  ['/ga/fasilitas/servis/baru', routeLoaders.gaServiceForm],
  ['/ga/fasilitas/servis/', routeLoaders.gaServiceDetail],
  ['/ga/maintenance/servis/baru', routeLoaders.gaServiceForm],
  ['/ga/maintenance/servis/', routeLoaders.gaServiceDetail],
  ['/ga/keluhan/baru', routeLoaders.gaTicketForm],
  ['/ga/keluhan/', routeLoaders.gaTicketDetail],
  ['/ga/keluhan', routeLoaders.gaComplaints],
  ['/ga/tiket', routeLoaders.gaComplaints],
  ['/ga/complaints', routeLoaders.gaComplaints],
  ['/ga/fasilitas/tiket/baru', routeLoaders.gaTicketForm],
  ['/ga/fasilitas/tiket/', routeLoaders.gaTicketDetail],
  ['/ga/fasilitas', routeLoaders.gaFacility],
  ['/ga/maintenance', routeLoaders.gaFacility],
  ['/ga/booking', routeLoaders.gaFacility],
  ['/ga/vendor/izin/baru', routeLoaders.gaPermitForm],
  ['/ga/vendor/izin/', routeLoaders.gaPermitDetail],
  ['/ga/vendor/baru', routeLoaders.gaVendorForm],
  ['/ga/izin/baru', routeLoaders.gaPermitForm],
  ['/ga/izin/', routeLoaders.gaPermitDetail],
  ['/ga/izin', routeLoaders.gaPermits],
  ['/ga/perizinan/baru', routeLoaders.gaPermitForm],
  ['/ga/perizinan/', routeLoaders.gaPermitDetail],
  ['/ga/perizinan', routeLoaders.gaPermits],
  ['/ga/legalitas', routeLoaders.gaPermits],
  ['/ga/vendor', routeLoaders.gaVendors],
  ['/ga/buku-tamu/tamu/', routeLoaders.gaVisitorForm],
  ['/ga/buku-tamu/surat/', routeLoaders.gaMailForm],
  ['/ga/buku-tamu', routeLoaders.gaGuestbook],
  ['/ga', routeLoaders.gaDashboard],
  ['/reports', routeLoaders.reports],
  ['/database', routeLoaders.settings],
  ['/settings', routeLoaders.settings],
  ['/pengaturan', routeLoaders.settings],
  ['/ebook', routeLoaders.ebook],
  ['/navigasi-cepat', routeLoaders.navigasiCepat],
  ['/faq', routeLoaders.faq],
  ['/tentang', routeLoaders.tentang],
  ['/login', routeLoaders.login],
  ['/daftar', routeLoaders.daftar],
  ['/my-presensi', routeLoaders.myPresensi],
  ['/prompt', routeLoaders.prompt],
  ['/promo', routeLoaders.promo],
  ['/', routeLoaders.dashboard],
];

const prefetchedPaths = new Set<string>();

export function prefetchRoute(href: string): void {
  if (!href || typeof window === 'undefined') return;
  const cleanPath = href.split('?')[0].split('#')[0] || '/';
  if (prefetchedPaths.has(cleanPath)) return;

  if (cleanPath.endsWith('/edit')) {
    if (
      cleanPath.startsWith('/ga/vendor/izin/') ||
      cleanPath.startsWith('/ga/izin/') ||
      cleanPath.startsWith('/ga/perizinan/')
    ) {
      prefetchedPaths.add(cleanPath);
      routeLoaders.gaPermitForm().catch(() => prefetchedPaths.delete(cleanPath));
      return;
    }
    if (
      cleanPath.startsWith('/ga/fasilitas/servis/') ||
      cleanPath.startsWith('/ga/maintenance/servis/')
    ) {
      prefetchedPaths.add(cleanPath);
      routeLoaders.gaServiceForm().catch(() => prefetchedPaths.delete(cleanPath));
      return;
    }
    if (
      cleanPath.startsWith('/ga/fasilitas/tiket/') ||
      cleanPath.startsWith('/ga/keluhan/')
    ) {
      prefetchedPaths.add(cleanPath);
      routeLoaders.gaTicketForm().catch(() => prefetchedPaths.delete(cleanPath));
      return;
    }
  }

  for (const [prefix, loader] of PATH_TO_LOADER) {
    if (prefix === '/' ? cleanPath === '/' : cleanPath.startsWith(prefix)) {
      prefetchedPaths.add(cleanPath);
      loader().catch(() => {
        prefetchedPaths.delete(cleanPath);
      });
      return;
    }
  }
}

export function scheduleIdlePrefetch(paths: string[]): () => void {
  if (typeof window === 'undefined' || paths.length === 0) {
    return () => {};
  }

  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) {
    return () => {};
  }

  let cancelled = false;
  let timerId: number | undefined;
  let idleId: number | undefined;

  const runPrefetch = () => {
    if (cancelled) return;
    paths.forEach((p, idx) => {
      window.setTimeout(() => {
        if (!cancelled) {
          prefetchRoute(p);
        }
      }, idx * 120);
    });
  };

  const win = window as Window & typeof globalThis;

  if (typeof win.requestIdleCallback === 'function') {
    idleId = win.requestIdleCallback(runPrefetch, { timeout: 2500 });
  } else {
    timerId = win.setTimeout(runPrefetch, 1200);
  }

  return () => {
    cancelled = true;
    if (idleId !== undefined && typeof win.cancelIdleCallback === 'function') {
      win.cancelIdleCallback(idleId);
    }
    if (timerId !== undefined) {
      win.clearTimeout(timerId);
    }
  };
}

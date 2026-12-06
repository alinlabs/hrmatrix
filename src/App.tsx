/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { CompanyProvider, useCompany } from './context/company-context';
import { MobileNavProvider } from './context/mobile-nav-context';
import { AppLayout } from './components/layout/app-layout';
import { ScrollToTop } from './components/layout/scroll-to-top';
import { RouteSEO } from './components/seo/route-seo';
import { PWAManifestManager } from './components/pwa/pwa-manifest-manager';
import { ErrorBoundary } from './components/ui/error-boundary';
import { lazyWithRetry } from './utils/lazy-with-retry';
import { routeLoaders, scheduleIdlePrefetch } from './utils/route-prefetch';
import { RouteLoadingIndicator } from './components/ui/route-loading-indicator';
import { SplashScreen } from './pages/splash/splash-screen';
import { OfflineIndicator } from './components/pwa/offline-indicator';
import { DesktopNoticeOverlay } from './components/layout/desktop-notice-overlay';
import { CompanyBottomSheet } from './pages/daftar/modal-daftar';
import { SitemapViewer, RobotsViewer } from './components/seo/sitemap-viewer';
import { isSearchCrawlerUserAgent } from './data/seo-routes';
import {
  clearOnboardingState,
  hasAuthOrOnboardingCache,
  markOnboardingCompleted,
  shouldBypassInitialWizard,
} from './utils/onboarding-state';

const Wizard = lazyWithRetry(() => import('./pages/daftar/wizard'));

// Code-split heavy routes with lazyWithRetry backed by shared routeLoaders for instant hover/idle prefetching
const Dashboard = lazyWithRetry(routeLoaders.dashboard);
const FormDaftar = lazyWithRetry(routeLoaders.daftar);
const Employees = lazyWithRetry(routeLoaders.employees);
const EmployeeDetailPage = lazyWithRetry(routeLoaders.employeeDetail);
const EmployeeStructurePage = lazyWithRetry(routeLoaders.employeeStructure);
const PayrollList = lazyWithRetry(routeLoaders.payroll);
const PayrollDetail = lazyWithRetry(routeLoaders.payrollDetail);
const PayrollEmployeeList = lazyWithRetry(routeLoaders.payrollEmployees);
const PayrollGajiPage = lazyWithRetry(routeLoaders.payrollGaji);
const PayrollPeriodFormPage = lazyWithRetry(routeLoaders.payrollPeriodForm);
const PayrollSettingPage = lazyWithRetry(routeLoaders.payrollSetting);
const PayrollEmployeeDetailPage = lazyWithRetry(routeLoaders.payrollEmployeeDetail);
const PayrollTunjanganPage = lazyWithRetry(routeLoaders.kompensasiTunjangan);
const PayrollBPJSPage = lazyWithRetry(routeLoaders.kompensasiBpjs);
const PayrollPajakPage = lazyWithRetry(routeLoaders.kompensasiPajak);
const PageFormKompensasi = lazyWithRetry(routeLoaders.kompensasiForm);
const KompensasiAddPage = lazyWithRetry(routeLoaders.kompensasiAdd);
const KompensasiRuleDetailPage = lazyWithRetry(routeLoaders.kompensasiRuleDetail);
const PresensiPage = lazyWithRetry(routeLoaders.presensi);
const PresensiScanPage = lazyWithRetry(routeLoaders.presensiScan);
const RekapDetailPage = lazyWithRetry(routeLoaders.presensiRekapDetail);
const PresensiManualPage = lazyWithRetry(routeLoaders.presensiManual);
const PresensiSettingsPage = lazyWithRetry(routeLoaders.presensiSettings);
const JadwalPage = lazyWithRetry(routeLoaders.jadwal);
const JadwalShiftDetailPage = lazyWithRetry(routeLoaders.jadwalShiftDetail);
const JadwalShiftFormPage = lazyWithRetry(routeLoaders.jadwalShiftForm);
const JadwalPatternDetailPage = lazyWithRetry(routeLoaders.jadwalPatternDetail);
const JadwalPatternFormPage = lazyWithRetry(routeLoaders.jadwalPatternForm);
const JadwalGroupDetailPage = lazyWithRetry(routeLoaders.jadwalGroupDetail);
const JadwalGroupFormPage = lazyWithRetry(routeLoaders.jadwalGroupForm);
const JadwalSchedulePatternDetailPage = lazyWithRetry(routeLoaders.jadwalSchedulePatternDetail);
const JadwalSchedulePatternFormPage = lazyWithRetry(routeLoaders.jadwalSchedulePatternForm);
const JadwalPertukaranFormPage = lazyWithRetry(routeLoaders.jadwalPertukaranForm);
const JadwalTambahanDetailPage = lazyWithRetry(routeLoaders.jadwalTambahanDetail);
const JadwalTambahanFormPage = lazyWithRetry(routeLoaders.jadwalTambahanForm);
const JadwalOvertimeConfigPage = lazyWithRetry(routeLoaders.jadwalOvertimeConfig);
const JadwalImportPage = lazyWithRetry(routeLoaders.jadwalImport);
const CutiPage = lazyWithRetry(routeLoaders.cuti);
const CutiFormPage = lazyWithRetry(routeLoaders.cutiForm);
const CutiDetailPage = lazyWithRetry(routeLoaders.cutiDetail);
const CutiBalancePage = lazyWithRetry(routeLoaders.cutiBalance);
const CutiPolicyDetailPage = lazyWithRetry(routeLoaders.cutiPolicyDetail);
const CutiPolicyFormPage = lazyWithRetry(routeLoaders.cutiPolicyForm);
const CutiSettingsPage = lazyWithRetry(routeLoaders.cutiSettings);
const KPIList = lazyWithRetry(routeLoaders.kpi);
const KPIGeneralCatalogPage = lazyWithRetry(routeLoaders.kpiCatalog);
const KPIPeriodFormPage = lazyWithRetry(routeLoaders.kpiPeriodForm);
const KPICatalogFormPage = lazyWithRetry(routeLoaders.kpiCatalogForm);
const KPIResultDetailPage = lazyWithRetry(routeLoaders.kpiResultDetail);
const KPIInputPage = lazyWithRetry(routeLoaders.kpiInput);
const JobDesk = lazyWithRetry(routeLoaders.jobDesk);
const JobDeskDetailPage = lazyWithRetry(routeLoaders.jobDeskDetail);
const BuatLowonganATS = lazyWithRetry(routeLoaders.lowongan);
const LowonganDetailATS = lazyWithRetry(routeLoaders.lowonganDetail);
const VacancyFormPage = lazyWithRetry(routeLoaders.vacancyForm);
const ApplicantDetailPage = lazyWithRetry(routeLoaders.applicantDetail);
const Assessment = lazyWithRetry(routeLoaders.assessment);
const AssessmentQuestionFormPage = lazyWithRetry(routeLoaders.assessmentQuestionForm);
const AssessmentPackageDetailPage = lazyWithRetry(routeLoaders.assessmentPackageDetail);
const EvaluationPage = lazyWithRetry(routeLoaders.evaluation);
const CandidateDetailPage = lazyWithRetry(routeLoaders.candidateDetail);
const DokumenKontrak = lazyWithRetry(routeLoaders.kontrak);
const SuratResmi = lazyWithRetry(routeLoaders.surat);

// Legal Affairs
const RegulasiHukum = lazyWithRetry(routeLoaders.regulasi);
const PeraturanPerusahaanPage = lazyWithRetry(routeLoaders.regulasiPerusahaan);
const PeraturanPerusahaanDetailPage = lazyWithRetry(routeLoaders.regulasiPerusahaanDetail);
const PpFormPage = lazyWithRetry(routeLoaders.regulasiPpForm);
const UndangUndangPage = lazyWithRetry(routeLoaders.regulasiUndangUndang);
const UndangUndangDetailPage = lazyWithRetry(routeLoaders.regulasiUndangUndangDetail);
const UuFormPage = lazyWithRetry(routeLoaders.regulasiUuForm);
const StandarIsoPage = lazyWithRetry(routeLoaders.regulasiIso);
const StandarIsoDetailPage = lazyWithRetry(routeLoaders.regulasiIsoDetail);
const IsoFormPage = lazyWithRetry(routeLoaders.regulasiIsoForm);
const SopWorkflowPage = lazyWithRetry(routeLoaders.sopWorkflow);
const SopDetailPage = lazyWithRetry(routeLoaders.sopDetail);
const SopFormPage = lazyWithRetry(routeLoaders.sopForm);

// General Affairs (GA)
const GADashboardPage = lazyWithRetry(routeLoaders.gaDashboard);
const AssetManagementPage = lazyWithRetry(routeLoaders.gaAset);
const AssetFormPage = lazyWithRetry(routeLoaders.gaAssetForm);
const OfficeSuppliesPage = lazyWithRetry(routeLoaders.gaSupplies);
const SupplyFormPage = lazyWithRetry(routeLoaders.gaSupplyForm);
const PrFormPage = lazyWithRetry(routeLoaders.gaPrForm);
const FacilityMaintenancePage = lazyWithRetry(routeLoaders.gaFacility);
const BookingFormPage = lazyWithRetry(routeLoaders.gaBookingForm);
const ServiceDetailPage = lazyWithRetry(routeLoaders.gaServiceDetail);
const ServiceFormPage = lazyWithRetry(routeLoaders.gaServiceForm);
const TicketDetailPage = lazyWithRetry(routeLoaders.gaTicketDetail);
const TicketFormPage = lazyWithRetry(routeLoaders.gaTicketForm);
const ComplaintsPage = lazyWithRetry(routeLoaders.gaComplaints);
const VendorsPage = lazyWithRetry(routeLoaders.gaVendors);
const VendorFormPage = lazyWithRetry(routeLoaders.gaVendorForm);
const PermitsPage = lazyWithRetry(routeLoaders.gaPermits);
const PermitDetailPage = lazyWithRetry(routeLoaders.gaPermitDetail);
const PermitFormPage = lazyWithRetry(routeLoaders.gaPermitForm);
const GuestbookMailPage = lazyWithRetry(routeLoaders.gaGuestbook);
const VisitorFormPage = lazyWithRetry(routeLoaders.gaVisitorForm);
const MailFormPage = lazyWithRetry(routeLoaders.gaMailForm);

const Reports = lazyWithRetry(routeLoaders.reports);
const SettingsPage = lazyWithRetry(routeLoaders.settings);
const EbookPage = lazyWithRetry(routeLoaders.ebook);
const TentangPage = lazyWithRetry(routeLoaders.tentang);
const FaqPage = lazyWithRetry(routeLoaders.faq);
const NavigasiCepatPage = lazyWithRetry(routeLoaders.navigasiCepat);
const MyPresensiPage = lazyWithRetry(routeLoaders.myPresensi);
const PromptPage = lazyWithRetry(routeLoaders.prompt);
const PromoPricingPage = lazyWithRetry(routeLoaders.promo);
const NotFoundPage = lazyWithRetry(routeLoaders.notFound);

function AttendanceRedirect() {
  const [searchParams] = useSearchParams();
  const tab = searchParams.get('tab');
  if (tab === 'schedule' || tab === 'jadwal') {
    return <Navigate to="/jadwal" replace />;
  }
  if (tab === 'leave' || tab === 'cuti') {
    return <Navigate to="/cuti" replace />;
  }
  if (tab === 'summary' || tab === 'rekap') {
    return <Navigate to="/presensi?tab=rekap" replace />;
  }
  return <Navigate to="/presensi" replace />;
}

function KompensasiRedirect() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const tab = searchParams.get('tab');
  if (tab === 'jaminan' || tab === 'bpjs') {
    return <Navigate to="/payroll/bpjs" state={location.state} replace />;
  }
  if (tab === 'pajak' || tab === 'tax') {
    return <Navigate to="/payroll/pajak" state={location.state} replace />;
  }
  return <Navigate to="/payroll/tunjangan" state={location.state} replace />;
}

function EmployeesRedirect() {
  const location = useLocation();
  return <Navigate to={`/karyawan${location.search}${location.hash}`} replace />;
}

function SPARedirectHandler() {
  const navigate = useNavigate();
  useEffect(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const redirectTarget = searchParams.get('redirect') || sessionStorage.getItem('hrmatrix_spa_redirect');
      if (redirectTarget) {
        sessionStorage.removeItem('hrmatrix_spa_redirect');
        const cleanTarget = decodeURIComponent(redirectTarget);
        if (cleanTarget && cleanTarget !== '/' && !cleanTarget.startsWith('/?redirect')) {
          navigate(cleanTarget, { replace: true });
        }
      }
    } catch {}
  }, [navigate]);
  return null;
}

function DemoRedirectHandler() {
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    const loadDemoAndRedirect = async () => {
      try {
        try {
          sessionStorage.setItem('hrmatrix_reg_modal_dismissed', 'true');
          sessionStorage.setItem('hrmatrix_promo_modal_dismissed', 'true');
        } catch {
          // ignore storage errors
        }
        const { populateSampleCompanyAndEmployees } = await import('./utils/sample-data-generator');
        await populateSampleCompanyAndEmployees();
        markOnboardingCompleted('demo');
      } catch (error) {
        console.error('Failed to load demo data via /demo:', error);
      } finally {
        if (!cancelled) {
          navigate('/', { replace: true });
        }
      }
    };

    loadDemoAndRedirect();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  return <RouteLoadingIndicator fullScreen label="Memuat data demo..." showDelayMs={0} />;
}

export default function App() {
  // Splash screen hanya muncul saat awal masuk web (sesi awal), tidak muncul setiap kali refresh
  // Dan TIDAK PERNAH muncul untuk sitemap.xml, robots.txt, file XML/TXT, atau endpoint API
  const [showSplash, setShowSplash] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        if (isSearchCrawlerUserAgent(navigator.userAgent)) {
          return false;
        }
        const path = (window.location.pathname || '').toLowerCase();
        if (
          path.includes('sitemap') ||
          path.includes('robots') ||
          path.endsWith('.xml') ||
          path.endsWith('.txt') ||
          path.startsWith('/api')
        ) {
          return false;
        }
      }
      return !sessionStorage.getItem('hrmatrix_splash_shown');
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (showSplash) {
      try {
        sessionStorage.setItem('hrmatrix_splash_shown', 'true');
      } catch {
        // ignore storage errors
      }
    }
  }, [showSplash]);

  useEffect(() => {
    const handleUrlParams = async () => {
      if (typeof window === 'undefined') return;
      
      const searchParams = new URLSearchParams(window.location.search);
      const currentUrl = new URL(window.location.href);

      // Tangani SPA redirect dari 404.html (contoh: ?redirect=/employees)
      const redirectTarget = searchParams.get('redirect') || sessionStorage.getItem('hrmatrix_spa_redirect');
      if (redirectTarget) {
        try {
          sessionStorage.removeItem('hrmatrix_spa_redirect');
        } catch {}
        const cleanTarget = decodeURIComponent(redirectTarget);
        if (cleanTarget && cleanTarget !== '/' && !cleanTarget.startsWith('/?redirect')) {
          window.history.replaceState(null, '', cleanTarget);
        }
      }

      // ?data=clear (Hapus semua data)
      if (searchParams.get('data') === 'clear') {
        try {
          const { db } = await import('./db/database');
          await db.clearAllTables();
          localStorage.clear();
          sessionStorage.clear();
          clearOnboardingState();
          currentUrl.searchParams.delete('data');
          window.location.replace(currentUrl.toString());
          return; // Stop execution to allow reload
        } catch (error) {
          console.error('Failed to clear database via URL:', error);
        }
      }

      // ?user=new atau ?login?user=new (Arahkan ke halaman login mode daftar: /login?user=new)
      const isNewUserParam =
        searchParams.get('user') === 'new' ||
        window.location.search.toLowerCase().includes('login?user=new');
      if (isNewUserParam && currentUrl.pathname !== '/login') {
        const cleanUrl = new URL('/login', currentUrl.origin);
        cleanUrl.searchParams.set('user', 'new');
        window.location.replace(cleanUrl.toString());
        return;
      }

      // ?code=... atau ?qr=... (Arahkan langsung ke /my-presensi?code=... untuk presensi mandiri)
      const codeOrQrParam = searchParams.get('code') || searchParams.get('qr');
      if (codeOrQrParam && (currentUrl.pathname === '/' || currentUrl.pathname === '/employees' || currentUrl.pathname === '/karyawan')) {
        currentUrl.pathname = '/my-presensi';
        if (!searchParams.has('code') && searchParams.has('qr')) {
          currentUrl.searchParams.set('code', searchParams.get('qr')!);
          currentUrl.searchParams.delete('qr');
        }
        window.location.replace(currentUrl.toString());
        return;
      }
    };

    handleUrlParams();
  }, []);

  useEffect(() => {
    import('./data/master/aturan-penggajian').then(({ ensureDefaultPayrollRules }) => {
      ensureDefaultPayrollRules();
    });
  }, []);

  useEffect(() => {
    const handleReplay = () => setShowSplash(true);
    window.addEventListener('hrmatrix_replay_splash', handleReplay);
    return () => window.removeEventListener('hrmatrix_replay_splash', handleReplay);
  }, []);

  useEffect(() => {
    if (!hasAuthOrOnboardingCache({ hasRegisteredCompany: false })) {
      import('./pages/daftar/wizard').catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (showSplash) return;
    return scheduleIdlePrefetch(['/karyawan']);
  }, [showSplash]);

  return (
    <ErrorBoundary>
      <DesktopNoticeOverlay isSplashActive={showSplash} />
      <OfflineIndicator />
      {showSplash && (
        <SplashScreen
          onComplete={() => {
            setShowSplash(false);
          }}
        />
      )}
      <CompanyProvider>
        <BrowserRouter>
          <SPARedirectHandler />
          <ScrollToTop />
          <RouteSEO />
          <PWAManifestManager />
          <MobileNavProvider>
            <AppContent showSplash={showSplash} />
          </MobileNavProvider>
        </BrowserRouter>
      </CompanyProvider>
    </ErrorBoundary>
  );
}

function AppContent({ showSplash }: { showSplash: boolean }) {
  const { isRegistered, isLoading } = useCompany();
  const location = useLocation();
  const navigate = useNavigate();
  const [wizardDone, setWizardDone] = useState(false);

  const isOnboardingCached = hasAuthOrOnboardingCache({
    hasRegisteredCompany: isRegistered,
  });
  const bypassWizard = shouldBypassInitialWizard(location.pathname, location.search);
  const shouldShowInitialWizard =
    !isLoading && !wizardDone && !isOnboardingCached && !bypassWizard;

  const handleWizardRegister = () => {
    setWizardDone(true);
    navigate('/login?user=new');
  };

  const handleWizardStartDemo = async () => {
    const { populateSampleCompanyAndEmployees } = await import('./utils/sample-data-generator');
    await populateSampleCompanyAndEmployees();
    markOnboardingCompleted('demo');
    setWizardDone(true);
    if (location.pathname !== '/') {
      navigate('/', { replace: true });
    }
  };

  return (
    <>
      <CompanyBottomSheet isSplashActive={showSplash || shouldShowInitialWizard} />
      <Suspense fallback={<RouteLoadingIndicator fullScreen />}>
        {shouldShowInitialWizard ? (
          <Wizard
            onRegister={handleWizardRegister}
            onStartDemo={handleWizardStartDemo}
          />
        ) : (
          <Routes>
            <Route path="/demo" element={<DemoRedirectHandler />} />
            <Route path="/demo/*" element={<DemoRedirectHandler />} />
            <Route path="/login" element={<FormDaftar />} />
            <Route path="/daftar" element={<Navigate to="/login?user=new" replace />} />
            <Route path="/setup" element={<Navigate to="/login?user=new" replace />} />
            <Route path="/my-presensi" element={<MyPresensiPage />} />
            
            <Route path="/" element={<AppLayout />}>
                  <Route index element={<Dashboard />} />
                  <Route path="karyawan" element={<Employees />} />
                  <Route path="karyawan/baru" element={<Employees />} />
                  <Route path="karyawan/struktur" element={<EmployeeStructurePage />} />
                  <Route path="karyawan/:employeeId/edit" element={<Employees />} />
                  <Route path="karyawan/:employeeId" element={<EmployeeDetailPage />} />
                  <Route path="employees" element={<EmployeesRedirect />} />
                  <Route path="employees/baru" element={<Employees />} />
                  <Route path="employees/struktur" element={<EmployeeStructurePage />} />
                  <Route path="employees/:employeeId/edit" element={<Employees />} />
                  <Route path="employees/:employeeId" element={<EmployeeDetailPage />} />

                  <Route path="presensi" element={<PresensiPage />} />
                  <Route path="presensi/scan" element={<PresensiScanPage />} />
                  <Route path="presensi/manual" element={<PresensiManualPage />} />
                  <Route path="presensi/pengaturan" element={<PresensiSettingsPage />} />
                  <Route path="presensi/rekap/:employeeId" element={<RekapDetailPage />} />

                  <Route path="jadwal" element={<JadwalPage />} />
                  <Route path="jadwal/shift/baru" element={<JadwalShiftFormPage />} />
                  <Route path="jadwal/shift/:shiftId/edit" element={<JadwalShiftFormPage />} />
                  <Route path="jadwal/shift/:shiftId" element={<JadwalShiftDetailPage />} />
                  <Route path="jadwal/pola-rotasi/baru" element={<JadwalPatternFormPage />} />
                  <Route path="jadwal/pola-rotasi/:patternId/edit" element={<JadwalPatternFormPage />} />
                  <Route path="jadwal/pola-rotasi/:patternId" element={<JadwalPatternDetailPage />} />
                  <Route path="jadwal/grup/baru" element={<JadwalGroupFormPage />} />
                  <Route path="jadwal/grup/:groupId/edit" element={<JadwalGroupFormPage />} />
                  <Route path="jadwal/grup/:groupId" element={<JadwalGroupDetailPage />} />
                  <Route path="jadwal/pola-kerja/baru" element={<JadwalSchedulePatternFormPage />} />
                  <Route path="jadwal/pola-kerja/:patternId/edit" element={<JadwalSchedulePatternFormPage />} />
                  <Route path="jadwal/pola-kerja/:patternId" element={<JadwalSchedulePatternDetailPage />} />
                  <Route path="jadwal/pertukaran/baru" element={<JadwalPertukaranFormPage />} />
                  <Route path="jadwal/pertukaran/:swapId/edit" element={<JadwalPertukaranFormPage />} />
                  <Route path="jadwal/pertukaran/:swapId" element={<JadwalPertukaranFormPage />} />
                  <Route path="jadwal/tambahan/baru" element={<JadwalTambahanFormPage />} />
                  <Route path="jadwal/tambahan/:id/edit" element={<JadwalTambahanFormPage />} />
                  <Route path="jadwal/tambahan/:id" element={<JadwalTambahanDetailPage />} />
                  <Route path="jadwal/konfigurasi-lembur" element={<JadwalOvertimeConfigPage />} />
                  <Route path="jadwal/import" element={<JadwalImportPage />} />

                  <Route path="cuti" element={<CutiPage />} />
                  <Route path="cuti/pengajuan/baru" element={<CutiFormPage />} />
                  <Route path="cuti/pengajuan/:id/edit" element={<CutiFormPage />} />
                  <Route path="cuti/pengajuan/:id" element={<CutiDetailPage />} />
                  <Route path="cuti/kuota/:employeeId" element={<CutiBalancePage />} />
                  <Route path="cuti/kebijakan/baru" element={<CutiPolicyFormPage />} />
                  <Route path="cuti/kebijakan/:id/edit" element={<CutiPolicyFormPage />} />
                  <Route path="cuti/kebijakan/:id" element={<CutiPolicyDetailPage />} />
                  <Route path="cuti/pengaturan" element={<CutiSettingsPage />} />

                  <Route path="attendance/scan" element={<Navigate to="/presensi/scan" replace />} />
                  <Route path="attendance" element={<AttendanceRedirect />} />

                  <Route path="payroll" element={<PayrollList />} />
                  <Route path="payroll/periode/baru" element={<PayrollPeriodFormPage />} />
                  <Route path="payroll/periode/:periodId/edit" element={<PayrollPeriodFormPage />} />
                  <Route path="payroll/kompensasi/tambah" element={<KompensasiAddPage />} />
                  <Route path="payroll/kompensasi/detail/:ruleId" element={<KompensasiRuleDetailPage />} />
                  <Route path="payroll/gaji" element={<PayrollGajiPage />} />
                  <Route path="payroll/tunjangan" element={<PayrollTunjanganPage />} />
                  <Route path="payroll/bpjs" element={<PayrollBPJSPage />} />
                  <Route path="payroll/pajak" element={<PayrollPajakPage />} />
                  <Route path="payroll/:periodId/pengaturan" element={<PayrollSettingPage />} />
                  <Route path="payroll/:periodId/karyawan/:recordId" element={<PayrollEmployeeDetailPage />} />
                  <Route path="payroll/:id/employees" element={<PayrollEmployeeList />} />
                  <Route path="payroll/:id" element={<PayrollDetail />} />

                  <Route path="kompensasi" element={<KompensasiRedirect />} />
                  <Route path="kompensasi/tambah" element={<KompensasiAddPage />} />
                  <Route path="kompensasi/detail/:ruleId" element={<KompensasiRuleDetailPage />} />
                  <Route path="kompensasi/add" element={<PageFormKompensasi />} />
                  <Route path="kompensasi/add/:type" element={<PageFormKompensasi />} />
                  <Route path="kompensasi/edit/:id" element={<PageFormKompensasi />} />
                  <Route path="regulation" element={<KompensasiRedirect />} />
                  <Route path="regulation/tambah" element={<KompensasiAddPage />} />
                  <Route path="regulation/detail/:ruleId" element={<KompensasiRuleDetailPage />} />
                  <Route path="regulation/add" element={<PageFormKompensasi />} />
                  <Route path="regulation/add/:type" element={<PageFormKompensasi />} />
                  <Route path="regulation/edit/:id" element={<PageFormKompensasi />} />

                  <Route path="kpi" element={<KPIList />} />
                  <Route path="kpi/periode/baru" element={<KPIPeriodFormPage />} />
                  <Route path="kpi/periode/:periodId/edit" element={<KPIPeriodFormPage />} />
                  <Route path="kpi/katalog/baru" element={<KPICatalogFormPage />} />
                  <Route path="kpi/katalog/:kpiId/edit" element={<KPICatalogFormPage />} />
                  <Route path="kpi/katalog-umum" element={<KPIGeneralCatalogPage />} />
                  <Route path="kpi/:periodId/hasil/:resultId" element={<KPIResultDetailPage />} />
                  <Route path="kpi/:periodId/input/:employeeId" element={<KPIInputPage />} />
                  <Route path="settings/kpi-umum" element={<KPIGeneralCatalogPage />} />

                  <Route path="job-desk" element={<JobDesk />} />
                  <Route path="job-desk/detail/:templateId" element={<JobDeskDetailPage />} />

                  <Route path="screening" element={<BuatLowonganATS />} />
                  <Route path="screening/baru" element={<VacancyFormPage />} />
                  <Route path="screening/:vacancyId/edit" element={<VacancyFormPage />} />
                  <Route path="screening/:vacancyId/pelamar/:applicantId" element={<ApplicantDetailPage />} />
                  <Route path="screening/:id" element={<LowonganDetailATS />} />
                  <Route path="lowongan" element={<BuatLowonganATS />} />
                  <Route path="lowongan/baru" element={<VacancyFormPage />} />
                  <Route path="lowongan/:vacancyId/edit" element={<VacancyFormPage />} />
                  <Route path="lowongan/:vacancyId/pelamar/:applicantId" element={<ApplicantDetailPage />} />
                  <Route path="lowongan/:id" element={<LowonganDetailATS />} />
                  <Route path="ats" element={<BuatLowonganATS />} />

                  <Route path="assessment" element={<Assessment />} />
                  <Route path="assessment/soal/baru" element={<AssessmentQuestionFormPage />} />
                  <Route path="assessment/soal/:questionId/edit" element={<AssessmentQuestionFormPage />} />
                  <Route path="assessment/paket/:packageId" element={<AssessmentPackageDetailPage />} />
                  <Route path="assessment/*" element={<Assessment />} />
                  <Route path="interview" element={<Navigate to="/candidate" replace />} />
                  <Route path="interview/*" element={<Navigate to="/candidate" replace />} />
                  <Route path="candidate" element={<EvaluationPage />} />
                  <Route path="candidate/:candidateId" element={<CandidateDetailPage />} />
                  <Route path="kandidat" element={<EvaluationPage />} />
                  <Route path="kandidat/:candidateId" element={<CandidateDetailPage />} />
                  <Route path="evaluation" element={<EvaluationPage />} />
                  <Route path="evaluation/:candidateId" element={<CandidateDetailPage />} />
                  <Route path="evaluasi" element={<EvaluationPage />} />
                  <Route path="evaluasi/:candidateId" element={<CandidateDetailPage />} />

                  <Route path="kontrak" element={<DokumenKontrak />} />
                  <Route path="kontrak/:id" element={<DokumenKontrak />} />
                  <Route path="surat" element={<SuratResmi />} />
                  <Route path="surat/:id" element={<SuratResmi />} />
                  <Route path="sk" element={<SuratResmi />} />
                  
                  {/* Legal Affairs Routes */}
                  <Route path="legal" element={<RegulasiHukum />} />
                  <Route path="legal/kontrak" element={<DokumenKontrak />} />
                  <Route path="legal/surat" element={<SuratResmi />} />
                  <Route path="legal/peraturan-perusahaan" element={<PeraturanPerusahaanPage />} />
                  <Route path="legal/peraturan-perusahaan/baru" element={<PpFormPage />} />
                  <Route path="legal/peraturan-perusahaan/:chapterId/edit" element={<PpFormPage />} />
                  <Route path="legal/peraturan-perusahaan/:chapterId" element={<PeraturanPerusahaanDetailPage />} />
                  <Route path="legal/undang-undang" element={<UndangUndangPage />} />
                  <Route path="legal/undang-undang/baru" element={<UuFormPage />} />
                  <Route path="legal/undang-undang/:regulationId/edit" element={<UuFormPage />} />
                  <Route path="legal/undang-undang/:regulationId" element={<UndangUndangDetailPage />} />
                  <Route path="legal/standar-iso" element={<StandarIsoPage />} />
                  <Route path="legal/standar-iso/baru" element={<IsoFormPage />} />
                  <Route path="legal/standar-iso/:isoId/edit" element={<IsoFormPage />} />
                  <Route path="legal/standar-iso/:isoId" element={<StandarIsoDetailPage />} />
                  <Route path="legal/iso" element={<StandarIsoPage />} />
                  <Route path="legal/iso/baru" element={<IsoFormPage />} />
                  <Route path="legal/iso/:isoId/edit" element={<IsoFormPage />} />
                  <Route path="legal/iso/:isoId" element={<StandarIsoDetailPage />} />
                  <Route path="legal/sop-workflow" element={<SopWorkflowPage />} />
                  <Route path="legal/sop-workflow/baru" element={<SopFormPage />} />
                  <Route path="legal/sop-workflow/:sopId/edit" element={<SopFormPage />} />
                  <Route path="legal/sop-workflow/:sopId" element={<SopDetailPage />} />
                  <Route path="legal/sop" element={<SopWorkflowPage />} />
                  <Route path="legal/sop/baru" element={<SopFormPage />} />
                  <Route path="legal/sop/:sopId/edit" element={<SopFormPage />} />
                  <Route path="legal/sop/:sopId" element={<SopDetailPage />} />
                  <Route path="regulasi" element={<RegulasiHukum />} />
                  <Route path="regulasi/peraturan-perusahaan" element={<PeraturanPerusahaanPage />} />
                  <Route path="regulasi/peraturan-perusahaan/baru" element={<PpFormPage />} />
                  <Route path="regulasi/peraturan-perusahaan/:chapterId/edit" element={<PpFormPage />} />
                  <Route path="regulasi/peraturan-perusahaan/:chapterId" element={<PeraturanPerusahaanDetailPage />} />
                  <Route path="regulasi/undang-undang" element={<UndangUndangPage />} />
                  <Route path="regulasi/undang-undang/baru" element={<UuFormPage />} />
                  <Route path="regulasi/undang-undang/:regulationId/edit" element={<UuFormPage />} />
                  <Route path="regulasi/undang-undang/:regulationId" element={<UndangUndangDetailPage />} />
                  <Route path="regulasi/standar-iso" element={<StandarIsoPage />} />
                  <Route path="regulasi/standar-iso/baru" element={<IsoFormPage />} />
                  <Route path="regulasi/standar-iso/:isoId/edit" element={<IsoFormPage />} />
                  <Route path="regulasi/standar-iso/:isoId" element={<StandarIsoDetailPage />} />
                  <Route path="regulasi/iso" element={<StandarIsoPage />} />
                  <Route path="regulasi/iso/baru" element={<IsoFormPage />} />
                  <Route path="regulasi/iso/:isoId/edit" element={<IsoFormPage />} />
                  <Route path="regulasi/iso/:isoId" element={<StandarIsoDetailPage />} />
                  <Route path="regulasi/sop-workflow" element={<SopWorkflowPage />} />
                  <Route path="regulasi/sop-workflow/baru" element={<SopFormPage />} />
                  <Route path="regulasi/sop-workflow/:sopId/edit" element={<SopFormPage />} />
                  <Route path="regulasi/sop-workflow/:sopId" element={<SopDetailPage />} />
                  <Route path="regulasi-hukum" element={<RegulasiHukum />} />
                  <Route path="hukum" element={<RegulasiHukum />} />
                  <Route path="sop-workflow" element={<SopWorkflowPage />} />
                  <Route path="sop-workflow/baru" element={<SopFormPage />} />
                  <Route path="sop-workflow/:sopId/edit" element={<SopFormPage />} />
                  <Route path="sop-workflow/:sopId" element={<SopDetailPage />} />
                  <Route path="sop" element={<SopWorkflowPage />} />
                  <Route path="sop/baru" element={<SopFormPage />} />
                  <Route path="sop/:sopId/edit" element={<SopFormPage />} />
                  <Route path="sop/:sopId" element={<SopDetailPage />} />
                  <Route path="workflow" element={<SopWorkflowPage />} />
                  <Route path="workflow/baru" element={<SopFormPage />} />
                  <Route path="workflow/:sopId/edit" element={<SopFormPage />} />
                  <Route path="workflow/:sopId" element={<SopDetailPage />} />

                  {/* General Affairs (GA) Routes */}
                  <Route path="ga" element={<GADashboardPage />} />
                  <Route path="ga/dashboard" element={<GADashboardPage />} />
                  <Route path="ga/aset" element={<AssetManagementPage />} />
                  <Route path="ga/aset/baru" element={<AssetFormPage />} />
                  <Route path="ga/aset/:assetId/edit" element={<AssetFormPage />} />
                  <Route path="ga/asset" element={<AssetManagementPage />} />
                  <Route path="ga/inventaris" element={<AssetManagementPage />} />
                  <Route path="ga/atk" element={<OfficeSuppliesPage />} />
                  <Route path="ga/atk/stok/baru" element={<SupplyFormPage />} />
                  <Route path="ga/atk/stok/:supplyId/edit" element={<SupplyFormPage />} />
                  <Route path="ga/atk/pr/baru" element={<PrFormPage />} />
                  <Route path="ga/atk/pr/:prId/edit" element={<PrFormPage />} />
                  <Route path="ga/supplies" element={<OfficeSuppliesPage />} />
                  <Route path="ga/pengadaan" element={<OfficeSuppliesPage />} />
                  <Route path="ga/pr" element={<OfficeSuppliesPage />} />
                  <Route path="ga/fasilitas" element={<FacilityMaintenancePage />} />
                  <Route path="ga/fasilitas/booking/baru" element={<BookingFormPage />} />
                  <Route path="ga/fasilitas/booking/:bookingId/edit" element={<BookingFormPage />} />
                  <Route path="ga/fasilitas/servis/baru" element={<ServiceFormPage />} />
                  <Route path="ga/fasilitas/servis/:serviceId/edit" element={<ServiceFormPage />} />
                  <Route path="ga/fasilitas/servis/:serviceId" element={<ServiceDetailPage />} />
                  <Route path="ga/fasilitas/tiket/baru" element={<TicketFormPage />} />
                  <Route path="ga/fasilitas/tiket/:ticketId/edit" element={<TicketFormPage />} />
                  <Route path="ga/fasilitas/tiket/:ticketId" element={<TicketDetailPage />} />
                  <Route path="ga/keluhan" element={<ComplaintsPage />} />
                  <Route path="ga/keluhan/baru" element={<TicketFormPage />} />
                  <Route path="ga/keluhan/:ticketId/edit" element={<TicketFormPage />} />
                  <Route path="ga/keluhan/:ticketId" element={<TicketDetailPage />} />
                  <Route path="ga/tiket" element={<ComplaintsPage />} />
                  <Route path="ga/complaints" element={<ComplaintsPage />} />
                  <Route path="ga/maintenance" element={<FacilityMaintenancePage />} />
                  <Route path="ga/maintenance/booking/baru" element={<BookingFormPage />} />
                  <Route path="ga/maintenance/booking/:bookingId/edit" element={<BookingFormPage />} />
                  <Route path="ga/maintenance/servis/baru" element={<ServiceFormPage />} />
                  <Route path="ga/maintenance/servis/:serviceId/edit" element={<ServiceFormPage />} />
                  <Route path="ga/maintenance/servis/:serviceId" element={<ServiceDetailPage />} />
                  <Route path="ga/booking" element={<FacilityMaintenancePage />} />
                  <Route path="ga/vendor" element={<VendorsPage />} />
                  <Route path="ga/vendor/baru" element={<VendorFormPage />} />
                  <Route path="ga/vendor/izin/baru" element={<PermitFormPage />} />
                  <Route path="ga/vendor/izin/:permitId/edit" element={<PermitFormPage />} />
                  <Route path="ga/vendor/izin/:permitId" element={<PermitDetailPage />} />
                  <Route path="ga/vendor/:vendorId/edit" element={<VendorFormPage />} />
                  <Route path="ga/vendors" element={<VendorsPage />} />
                  <Route path="ga/perizinan" element={<PermitsPage />} />
                  <Route path="ga/perizinan/baru" element={<PermitFormPage />} />
                  <Route path="ga/perizinan/:permitId/edit" element={<PermitFormPage />} />
                  <Route path="ga/perizinan/:permitId" element={<PermitDetailPage />} />
                  <Route path="ga/izin" element={<PermitsPage />} />
                  <Route path="ga/izin/baru" element={<PermitFormPage />} />
                  <Route path="ga/izin/:permitId/edit" element={<PermitFormPage />} />
                  <Route path="ga/izin/:permitId" element={<PermitDetailPage />} />
                  <Route path="ga/legalitas" element={<PermitsPage />} />
                  <Route path="ga/buku-tamu" element={<GuestbookMailPage />} />
                  <Route path="ga/buku-tamu/tamu/baru" element={<VisitorFormPage />} />
                  <Route path="ga/buku-tamu/tamu/:guestId/edit" element={<VisitorFormPage />} />
                  <Route path="ga/buku-tamu/surat/baru" element={<MailFormPage />} />
                  <Route path="ga/buku-tamu/surat/:mailId/edit" element={<MailFormPage />} />
                  <Route path="ga/guestbook" element={<GuestbookMailPage />} />
                  <Route path="ga/surat" element={<GuestbookMailPage />} />
                  <Route path="ga/tamu" element={<GuestbookMailPage />} />

                  <Route path="reports" element={<Reports />} />

                  <Route path="database" element={<Navigate to="/settings?tab=database" replace />} />
                  <Route path="settings" element={<SettingsPage />} />
                  <Route path="settings/database" element={<Navigate to="/settings?tab=database" replace />} />
                  <Route path="pengaturan" element={<Navigate to="/settings" replace />} />
                  <Route path="ebook" element={<EbookPage />} />
                  <Route path="navigasi-cepat" element={<NavigasiCepatPage />} />
                  <Route path="navigasi" element={<NavigasiCepatPage />} />
                  <Route path="faq" element={<FaqPage />} />
                  <Route path="bantuan" element={<FaqPage />} />
                  <Route path="tentang" element={<TentangPage />} />
                  <Route path="about" element={<TentangPage />} />
                  <Route path="prompt" element={<PromptPage />} />
                  <Route path="prompts" element={<PromptPage />} />
                  <Route path="poster" element={<PromptPage />} />
                  <Route path="posters" element={<PromptPage />} />
                  <Route path="prompt-poster" element={<PromptPage />} />
                  <Route path="prompts-poster" element={<PromptPage />} />
                  <Route path="promo" element={<PromoPricingPage />} />
                  <Route path="promosi" element={<PromoPricingPage />} />
                  <Route path="pricing" element={<PromoPricingPage />} />
                </Route>

                {/* Sitemap & Robots Routes for Direct Navigation / Crawler handling */}
                <Route path="/sitemap.xml" element={<SitemapViewer />} />
                <Route path="/sitemap" element={<SitemapViewer />} />
                <Route path="/robots.txt" element={<RobotsViewer />} />

            {/* Independent Full Screen Error Pages */}
            <Route path="/403" element={<NotFoundPage code={403} />} />
            <Route path="/500" element={<NotFoundPage code={500} />} />
            <Route path="/404" element={<NotFoundPage code={404} />} />
            <Route path="*" element={<NotFoundPage code={404} />} />
          </Routes>
        )}
      </Suspense>
    </>
  );
}

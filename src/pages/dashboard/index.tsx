import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { ExternalLink, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { DesktopHeaderActions, MobileHeaderActions } from '../../context/mobile-nav-context';
import { useAppModulesConfig } from '../../services/module-config-service';
import { useMediaQuery } from '../../hooks/use-media-query';
import { InitialEmptyCard } from '../../components/ui/initial-empty-card';
import { RouteLoadingIndicator } from '../../components/ui/route-loading-indicator';
import emptyDashboardAnimation from '../../assets/animations/empty-dashboard.json';
import { GAStorage } from '../ga/ga-storage';
import { getStoredVacancies, getStoredCandidates } from '../lowongan/storage-helper';
import { LOCAL_STORAGE_KEYS, readStorageArrayRaw } from '../../data/storage-keys';
import type { ContractDocument } from '../kontrak/types';
import type { OfficialLetterDocument } from '../surat/types';

import { computeDashboardMetrics } from './dashboard-data-helper';
import { StatsSummary } from './stats-summary';
import { AttendanceLineTrendCard, PayrollLineTrendCard } from './dashboard-trend-charts';
import { PentagonRadarCard } from './dashboard-pentagon-chart';
import {
  CircleDistributionSection,
  GaInventoryDonutCard,
  PayrollCompositionDonutCard,
  WorkforceCompositionDonutCard,
} from './dashboard-circle-charts';
import {
  DepartmentAnalysisBarCard,
  OperationsCommandSection,
} from './dashboard-operations-section';
import {
  DashboardMobileChartCarousel,
  type DashboardChartSlideItem,
} from './dashboard-mobile-chart-carousel';
import { RecentEmployees } from './recent-employees';
import { QuickActions } from './quick-actions';
import type { DashboardScope } from './types';

function readSafeContracts(): ContractDocument[] {
  return readStorageArrayRaw<ContractDocument>(LOCAL_STORAGE_KEYS.CONTRACTS);
}

function readSafeLetters(): OfficialLetterDocument[] {
  return readStorageArrayRaw<OfficialLetterDocument>(LOCAL_STORAGE_KEYS.OFFICIAL_LETTERS);
}

function readExternalSnapshot() {
  const assets = GAStorage.getAssets();
  const supplies = GAStorage.getSupplies();
  const purchaseRequests = GAStorage.getPurchaseRequests();
  const maintenanceSchedules = GAStorage.getMaintenanceSchedules();
  const roomBookings = GAStorage.getRoomBookings();
  const tickets = GAStorage.getMaintenanceTickets();
  const vendors = GAStorage.getVendors();
  const permits = GAStorage.getPermits();
  const guests = GAStorage.getGuests();
  const mails = GAStorage.getMails();

  const vacancies = getStoredVacancies();
  let totalCandidates = 0;
  let hiredCandidates = 0;
  vacancies.forEach((v) => {
    const candidates = getStoredCandidates(v.id);
    totalCandidates += candidates.length;
    hiredCandidates += candidates.filter((c) => c.status === 'Scored').length;
  });

  const contracts = readSafeContracts();
  const letters = readSafeLetters();

  return {
    assets,
    supplies,
    purchaseRequests,
    maintenanceSchedules,
    roomBookings,
    tickets,
    vendors,
    permits,
    guests,
    mails,
    vacancies,
    totalCandidates,
    hiredCandidates,
    contracts,
    letters,
  };
}

export function Dashboard() {
  const navigate = useNavigate();
  const { config: modulesConfig } = useAppModulesConfig();
  const isMobile = useMediaQuery('(max-width: 767px)');
  const enableGeneralAffairs = modulesConfig.enableGeneralAffairs;
  const enableRecruitment = modulesConfig.enableRecruitment;

  const [externalData, setExternalData] = useState(() => readExternalSnapshot());

  const refreshExternal = useCallback(() => {
    setExternalData(readExternalSnapshot());
  }, []);

  useEffect(() => {
    window.addEventListener('hrmatrix_ga_update', refreshExternal);
    window.addEventListener('storage', refreshExternal);
    window.addEventListener('focus', refreshExternal);
    return () => {
      window.removeEventListener('hrmatrix_ga_update', refreshExternal);
      window.removeEventListener('storage', refreshExternal);
      window.removeEventListener('focus', refreshExternal);
    };
  }, [refreshExternal]);

  const dexieData = useLiveQuery(async () => {
    const [
      employees,
      departments,
      attendance,
      payrollPeriods,
      payrollRecords,
      leaves,
      kpiPeriods,
      kpiResults,
      extraShifts,
      shiftSwaps,
    ] = await Promise.all([
      db.employees.toArray(),
      db.departments.toArray(),
      db.attendance.toArray(),
      db.payrollPeriods.toArray(),
      db.payrollRecords.toArray(),
      db.leaves.toArray(),
      db.kpiPeriods.toArray(),
      db.kpiResults.toArray(),
      db.extraShifts.toArray(),
      db.shiftSwaps.toArray(),
    ]);

    return {
      employees,
      departments,
      attendance,
      payrollPeriods,
      payrollRecords,
      leaves,
      kpiPeriods,
      kpiResults,
      extraShifts,
      shiftSwaps,
    };
  }, []);

  const recentEmployeesList = useMemo(() => {
    if (!dexieData) return [];
    return [...dexieData.employees].reverse().slice(0, 5);
  }, [dexieData]);

  const metrics = useMemo(() => {
    if (!dexieData) return null;
    return computeDashboardMetrics({
      ...dexieData,
      ...externalData,
    });
  }, [dexieData, externalData]);

  if (!dexieData || !metrics) {
    return <RouteLoadingIndicator showDelayMs={0} />;
  }

  const hasAnyGaData =
    metrics.totalAssetsCount > 0 ||
    metrics.suppliesCount > 0 ||
    metrics.openTicketsCount > 0 ||
    metrics.activeVendorsCount > 0 ||
    metrics.permitsCount > 0;

  const isCompletelyEmpty = metrics.employeesCount === 0 && !hasAnyGaData;
  const effectiveScope: DashboardScope = enableGeneralAffairs ? 'all' : 'hr';

  return (
    <div className="w-full flex-1 flex flex-col space-y-4 sm:space-y-5">
      {enableGeneralAffairs && (
        <>
          <DesktopHeaderActions>
            <Link
              to="/ga"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-blue-600 transition-colors"
            >
              <span>Overview GA</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </DesktopHeaderActions>
          <MobileHeaderActions>
            <Link
              to="/ga"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-blue-600 transition-colors"
            >
              <span>Overview GA</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </MobileHeaderActions>
        </>
      )}

      {isCompletelyEmpty ? (
        <InitialEmptyCard
          title="Ayo, Mulai Bangun Team Hebat!"
          description="Tambahkan karyawan pertama Anda atau kelola inventaris General Affairs untuk membuka seluruh grafik analitik HR & GA."
          buttonText="Tambah Karyawan Pertama"
          ButtonIcon={Plus}
          onAction={() => navigate('/karyawan')}
          animationData={emptyDashboardAnimation}
        />
      ) : (
        <>
          {/* 1. Primary Executive KPI Cards */}
          <StatsSummary
            metrics={metrics}
            scope={effectiveScope}
            enableGeneralAffairs={enableGeneralAffairs}
          />

          {/* 2–4. Chart Cards: Mobile single-card horizontal slide carousel vs Desktop grid */}
          {isMobile ? (
            <DashboardMobileChartCarousel
              slides={
                [
                  {
                    id: 'attendance-trend',
                    label: 'Tren Kehadiran Harian',
                    node: (
                      <AttendanceLineTrendCard
                        trend14={metrics.attendanceTrend14}
                        trend30={metrics.attendanceTrend30}
                        attendance30dRate={metrics.attendance30dRate}
                        todayAttendanceCount={metrics.todayAttendanceCount}
                        activeEmployees={metrics.activeEmployees}
                      />
                    ),
                  },
                  {
                    id: 'pentagon-radar',
                    label: 'Kesehatan Organisasi',
                    node: (
                      <PentagonRadarCard
                        key={effectiveScope}
                        orgPentagon={metrics.orgPentagon}
                        gaPentagon={metrics.gaPentagon}
                        enableGeneralAffairs={enableGeneralAffairs}
                        defaultMode="org"
                      />
                    ),
                  },
                  {
                    id: 'payroll-trend',
                    label: 'Tren Penggajian Bulanan',
                    node: (
                      <PayrollLineTrendCard
                        payrollTrend={metrics.payrollTrend}
                        latestPayrollTotalNet={metrics.latestPayrollTotalNet}
                        latestPayrollTotalGross={metrics.latestPayrollTotalGross}
                        latestPayrollLabel={metrics.latestPayrollLabel}
                      />
                    ),
                  },
                  {
                    id: 'department-bar',
                    label: 'Perbandingan Antar Departemen',
                    node: <DepartmentAnalysisBarCard departmentBars={metrics.departmentBars} />,
                  },
                  ...(effectiveScope === 'all' || effectiveScope === 'hr'
                    ? [
                        {
                          id: 'workforce-donut',
                          label: 'Komposisi SDM',
                          node: (
                            <WorkforceCompositionDonutCard
                              employeesCount={metrics.employeesCount}
                              deptCircles={metrics.deptCircles}
                              contractCircles={metrics.contractCircles}
                              statusCircles={metrics.statusCircles}
                            />
                          ),
                        },
                        {
                          id: 'payroll-donut',
                          label: 'Struktur Komponen Payroll',
                          node: (
                            <PayrollCompositionDonutCard
                              payrollCompositionCircles={metrics.payrollCompositionCircles}
                              latestPayrollTotalGross={metrics.latestPayrollTotalGross}
                              latestPayrollLabel={metrics.latestPayrollLabel}
                            />
                          ),
                        },
                      ]
                    : []),
                  ...(enableGeneralAffairs
                    ? [
                        {
                          id: 'ga-inventory-donut',
                          label: 'Aset & Inventaris GA',
                          node: (
                            <GaInventoryDonutCard
                              assetCategoryCircles={metrics.assetCategoryCircles}
                              assetConditionCircles={metrics.assetConditionCircles}
                              supplyHealthCircles={metrics.supplyHealthCircles}
                              totalAssetsCount={metrics.totalAssetsCount}
                              totalAssetValue={metrics.totalAssetValue}
                              suppliesCount={metrics.suppliesCount}
                            />
                          ),
                        },
                      ]
                    : []),
                ] satisfies DashboardChartSlideItem[]
              }
            />
          ) : (
            <>
              {/* 2. Row 1: Line/Area Attendance Trend + 5-Axis Pentagon Radar Chart */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                <div className="lg:col-span-7 flex flex-col">
                  <AttendanceLineTrendCard
                    trend14={metrics.attendanceTrend14}
                    trend30={metrics.attendanceTrend30}
                    attendance30dRate={metrics.attendance30dRate}
                    todayAttendanceCount={metrics.todayAttendanceCount}
                    activeEmployees={metrics.activeEmployees}
                  />
                </div>
                <div className="lg:col-span-5 flex flex-col">
                  <PentagonRadarCard
                    key={effectiveScope}
                    orgPentagon={metrics.orgPentagon}
                    gaPentagon={metrics.gaPentagon}
                    enableGeneralAffairs={enableGeneralAffairs}
                    defaultMode="org"
                  />
                </div>
              </div>

              {/* 3. Row 2: Monthly Payroll Multi-Line Chart + Department Bar Comparison */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
                <PayrollLineTrendCard
                  payrollTrend={metrics.payrollTrend}
                  latestPayrollTotalNet={metrics.latestPayrollTotalNet}
                  latestPayrollTotalGross={metrics.latestPayrollTotalGross}
                  latestPayrollLabel={metrics.latestPayrollLabel}
                />
                <DepartmentAnalysisBarCard departmentBars={metrics.departmentBars} />
              </div>

              {/* 4. Row 3: Circle / Donut Distribution Charts */}
              <CircleDistributionSection
                scope={effectiveScope}
                enableGeneralAffairs={enableGeneralAffairs}
                employeesCount={metrics.employeesCount}
                deptCircles={metrics.deptCircles}
                contractCircles={metrics.contractCircles}
                statusCircles={metrics.statusCircles}
                payrollCompositionCircles={metrics.payrollCompositionCircles}
                latestPayrollTotalGross={metrics.latestPayrollTotalGross}
                latestPayrollLabel={metrics.latestPayrollLabel}
                assetCategoryCircles={metrics.assetCategoryCircles}
                assetConditionCircles={metrics.assetConditionCircles}
                supplyHealthCircles={metrics.supplyHealthCircles}
                totalAssetsCount={metrics.totalAssetsCount}
                totalAssetValue={metrics.totalAssetValue}
                suppliesCount={metrics.suppliesCount}
              />
            </>
          )}

          {/* 5. Row 4: HR & General Affairs Operational Command Feeds */}
          <OperationsCommandSection
            metrics={metrics}
            scope={effectiveScope}
            enableGeneralAffairs={enableGeneralAffairs}
            enableRecruitment={enableRecruitment}
          />

          {/* 6. Row 5: Recent Employees & Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <RecentEmployees employees={recentEmployeesList} />
            <QuickActions
              enableGeneralAffairs={enableGeneralAffairs}
              enableRecruitment={enableRecruitment}
            />
          </div>
        </>
      )}
    </div>
  );
}

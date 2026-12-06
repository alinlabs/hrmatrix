import React from 'react';
import {
  Users,
  Clock,
  Wallet,
  Award,
  Building2,
  Package,
  Wrench,
  ShieldCheck,
} from 'lucide-react';
import { StatCard } from '../../components/ui/stat-card';
import { formatCompactRupiah } from './dashboard-data-helper';
import type { DashboardMetricsSummary, DashboardScope } from './types';

interface StatsSummaryProps {
  metrics: DashboardMetricsSummary;
  scope: DashboardScope;
  enableGeneralAffairs: boolean;
}

export function StatsSummary({
  metrics,
  scope,
  enableGeneralAffairs,
}: StatsSummaryProps) {
  const showHr = scope === 'all' || scope === 'hr';
  const showGa = enableGeneralAffairs && (scope === 'all' || scope === 'ga');

  return (
    <div className="space-y-3 sm:space-y-4">
      {showHr && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard
            title="Total Karyawan"
            mobileTitle="Karyawan"
            icon={<Users className="w-4 h-4 text-blue-600" />}
            value={`${metrics.employeesCount} Orang`}
            mobileValue={metrics.employeesCount}
          />

          <StatCard
            title="Kehadiran 30 Hari"
            mobileTitle="Kehadiran 30H"
            icon={<Clock className="w-4 h-4 text-emerald-600" />}
            value={metrics.attendance30dRate > 0 ? `${metrics.attendance30dRate}%` : '-'}
          />

          <StatCard
            title={`Total Payroll (${metrics.latestPayrollLabel})`}
            mobileTitle="Total Payroll"
            icon={<Wallet className="w-4 h-4 text-teal-600" />}
            value={metrics.latestPayrollTotalNet > 0 ? formatCompactRupiah(metrics.latestPayrollTotalNet) : '-'}
            valueClassName="font-mono"
          />

          <StatCard
            title="Rata-rata Skor KPI"
            mobileTitle="Rata-rata KPI"
            icon={<Award className="w-4 h-4 text-indigo-600" />}
            value={metrics.kpiEvaluatedCount > 0 ? `${metrics.avgKpiScore}/100` : '-'}
            mobileValue={metrics.kpiEvaluatedCount > 0 ? metrics.avgKpiScore : '-'}
          />
        </div>
      )}

      {showGa && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard
            title="Total Nilai Aset GA"
            mobileTitle="Nilai Aset GA"
            icon={<Building2 className="w-4 h-4 text-blue-600" />}
            value={metrics.totalAssetsCount > 0 ? formatCompactRupiah(metrics.totalAssetValue) : '-'}
            valueClassName="font-mono"
          />

          <StatCard
            title="Total Jenis Stok ATK"
            mobileTitle="Stok ATK"
            icon={<Package className="w-4 h-4 text-amber-600" />}
            value={`${metrics.suppliesCount} Item`}
            mobileValue={metrics.suppliesCount}
          />

          <StatCard
            title="Tiket Fasilitas Terbuka"
            mobileTitle="Tiket Terbuka"
            icon={<Wrench className="w-4 h-4 text-rose-600" />}
            value={`${metrics.openTicketsCount} Tiket`}
            mobileValue={metrics.openTicketsCount}
          />

          <StatCard
            title="Vendor Aktif GA"
            mobileTitle="Vendor GA"
            icon={<ShieldCheck className="w-4 h-4 text-teal-600" />}
            value={`${metrics.activeVendorsCount} Vendor`}
            mobileValue={metrics.activeVendorsCount}
          />
        </div>
      )}
    </div>
  );
}

import React from 'react';
import {
  Users,
  CheckCircle2,
  Clock,
  CalendarOff,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { StatCard } from '../../components/ui/stat-card';
import { AttendanceStats } from './types';

interface StatsSummaryProps {
  show: boolean;
  totalActiveEmployees: number;
  stats: AttendanceStats;
}

export function StatsSummary({ show, totalActiveEmployees, stats }: StatsSummaryProps) {
  if (!show) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      <StatCard
        title="Total Karyawan"
        mobileTitle="Karyawan"
        titleAttr="Total Karyawan"
        icon={<Users className="w-4 h-4 text-blue-600" />}
        value={`${totalActiveEmployees} Orang`}
        mobileValue={totalActiveEmployees}
      />

      <StatCard
        title="Hadir Tepat Waktu"
        mobileTitle="Tepat Waktu"
        titleAttr="Tepat Waktu"
        icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
        value={`${stats.present} Orang`}
        mobileValue={stats.present}
      />

      <StatCard
        title="Hadir Terlambat"
        mobileTitle="Terlambat"
        titleAttr="Terlambat"
        icon={<Clock className="w-4 h-4 text-amber-600" />}
        value={`${stats.late} Orang`}
        mobileValue={stats.late}
      />

      <StatCard
        title="Cuti / Izin / WFH"
        mobileTitle="Cuti / Izin"
        titleAttr="Cuti / Sakit / WFH"
        icon={<CalendarOff className="w-4 h-4 text-blue-600" />}
        value={`${stats.leave + stats.wfh} Orang`}
        mobileValue={stats.leave + stats.wfh}
      />

      <StatCard
        title="Tidak Hadir (Alpa)"
        mobileTitle="Alpa"
        titleAttr="Alpa"
        icon={<XCircle className="w-4 h-4 text-rose-600" />}
        value={`${stats.absent} Orang`}
        mobileValue={stats.absent}
      />

      <StatCard
        title="Belum Presensi"
        mobileTitle="Belum Absen"
        titleAttr="Belum Presensi"
        icon={<AlertCircle className={`w-4 h-4 ${stats.notSet > 0 ? 'text-amber-600' : 'text-slate-400'}`} />}
        value={`${stats.notSet} Orang`}
        mobileValue={stats.notSet}
      />
    </div>
  );
}

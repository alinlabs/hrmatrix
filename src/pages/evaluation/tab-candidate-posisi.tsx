import React from 'react';
import { Calendar, CheckCircle2, Briefcase } from 'lucide-react';
import { VacancyItem } from '../lowongan/types';

export function getDeadlineStatusText(deadlineStr?: string, status?: string) {
  if (status === 'Ditutup') {
    return { isExpired: true, text: 'Sudah Melewati Batas Tanggal Dibuka' };
  }
  if (!deadlineStr) {
    return { isExpired: false, text: 'Dibuka Hingga Posisi Terisi' };
  }
  const parts = deadlineStr.split('-');
  let deadlineDate: Date | null = null;
  if (parts.length === 3 && !isNaN(Number(parts[0])) && !isNaN(Number(parts[1])) && !isNaN(Number(parts[2]))) {
    deadlineDate = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 23, 59, 59);
  } else {
    const parsed = new Date(deadlineStr);
    if (!isNaN(parsed.getTime())) {
      deadlineDate = parsed;
      deadlineDate.setHours(23, 59, 59, 999);
    }
  }
  const now = new Date();
  if (deadlineDate && now > deadlineDate) {
    return { isExpired: true, text: 'Sudah Melewati Batas Tanggal Dibuka' };
  }
  let formattedDate = deadlineStr;
  if (deadlineDate) {
    try {
      formattedDate = deadlineDate.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      // keep raw string
    }
  }
  return { isExpired: false, text: `Dibuka Hingga ${formattedDate}` };
}

interface TabCandidatePosisiProps {
  activeVacancy: VacancyItem | null;
  vacancyId: string;
  vacancyTitle: string;
  vacancies: VacancyItem[];
  deadlineInfo: { isExpired: boolean; text: string };
  displayLocation: string;
  displayDomicile: string;
  displayWorkType: string;
  displayWorkModel: string;
  displayLevel: string;
  displayDept: string;
  displaySalary: string;
  displayRoleSummary: string;
  onChangeVacancy: (selectedId: string) => void;
}

export const TabCandidatePosisi: React.FC<TabCandidatePosisiProps> = ({
  activeVacancy,
  vacancyId,
  vacancyTitle,
  vacancies,
  deadlineInfo,
  displayLocation,
  displayDomicile,
  displayWorkType,
  displayWorkModel,
  displayLevel,
  displayDept,
  displaySalary,
  displayRoleSummary,
  onChangeVacancy,
}) => {
  return (
    <div className="w-full space-y-6">
      <div className="pb-5 border-b border-slate-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className={`text-xs sm:text-sm font-semibold flex items-center gap-2 ${
            deadlineInfo.isExpired ? 'text-rose-600' : 'text-slate-600'
          }`}>
            <Calendar className="w-4 h-4 text-blue-600" />
            <span>{deadlineInfo.text}</span>
          </div>

          <span className="px-3 py-1 rounded-md text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>Lowongan {activeVacancy?.status || 'Aktif'}</span>
          </span>
        </div>

        <div>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
            {vacancyTitle || activeVacancy?.jobTitle}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            {displayDept} • <strong className="text-slate-700">{displayLevel}</strong>
          </p>
        </div>

        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-4 pt-3 border-t border-slate-200">
          <div className="min-w-0">
            <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Penempatan
            </dt>
            <dd className="text-xs sm:text-sm font-bold text-slate-900 truncate mt-1" title={displayLocation}>
              {displayLocation}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Domisili Kandidat
            </dt>
            <dd className="text-xs sm:text-sm font-bold text-slate-900 truncate mt-1" title={displayDomicile}>
              {displayDomicile}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Jenis Waktu
            </dt>
            <dd className="text-xs sm:text-sm font-bold text-slate-900 truncate mt-1" title={displayWorkType}>
              {displayWorkType}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Model Kerja
            </dt>
            <dd className="text-xs sm:text-sm font-bold text-slate-900 truncate mt-1" title={displayWorkModel}>
              {displayWorkModel}
            </dd>
          </div>
        </dl>

        <div className="py-3.5 px-4 bg-emerald-50/70 border border-emerald-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="text-xs font-semibold text-emerald-800">
            Rentang Gaji / Kompensasi Standar Posisi
          </span>
          <span className="text-base sm:text-lg font-black text-emerald-800 tabular-nums">
            {displaySalary}
          </span>
        </div>

        <div className="space-y-1.5 pt-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
            <Briefcase className="w-4 h-4 text-blue-600" />
            <span>Tujuan &amp; Ringkasan Tanggung Jawab Posisi</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {displayRoleSummary}
          </p>
        </div>
      </div>

      {/* Ganti Lowongan Posisi Quick Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs sm:text-sm text-slate-700 font-medium">
          Ingin memindahkan kandidat ke posisi lowongan lain?
        </div>
        <select
          value={vacancyId}
          onChange={(e) => onChangeVacancy(e.target.value)}
          className="h-10 px-3.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          <option value={vacancyId}>{vacancyTitle || 'Pilih Lowongan'}</option>
          {vacancies.filter(v => v.id !== vacancyId).map(v => (
            <option key={v.id} value={v.id}>{v.jobTitle} ({v.department})</option>
          ))}
        </select>
      </div>
    </div>
  );
};

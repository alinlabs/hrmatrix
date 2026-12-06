import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Wrench,
  Calendar,
  Check,
  Trash2,
  ClipboardList,
  Edit3,
  History,
} from 'lucide-react';
import {
  FacilityMaintenanceSchedule,
  RoomBooking,
  FacilityType,
} from './types';
import { GAStorage } from './ga-storage';
import { prefetchRoute } from '../../utils/route-prefetch';
import { InitialEmptyCard } from '../../components/ui/initial-empty-card';
import emptyGaFacilityAnimation from '../../assets/animations/empty-ga-facility.json';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
  PageHeaderSubbar,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';

const FACILITY_TYPE_LABELS: Record<FacilityType, string> = {
  AC_HVAC: 'AC & HVAC',
  LISTRIK_GENSET: 'Kelistrikan & Genset',
  PLUMBING_TOILET: 'Plumbing & Sanitasi',
  KEAMANAN_CCTV: 'Keamanan & APAR',
  RUANG_MEETING: 'Ruang Meeting',
  KENDARAAN_KANTOR: 'Kendaraan Kantor',
};

const FREQUENCY_LABELS: Record<FacilityMaintenanceSchedule['frequency'], string> = {
  MINGGUAN: 'Mingguan',
  BULANAN: 'Bulanan',
  TRIWULAN: 'Triwulan',
  SEMESTERAN: 'Semesteran',
  TAHUNAN: 'Tahunan',
};

const SCHEDULE_STATUS_META: Record<
  FacilityMaintenanceSchedule['status'],
  { label: string; colorClass: string }
> = {
  TERJADWAL: { label: 'Terjadwal', colorClass: 'text-blue-600' },
  DALAM_PROSES: { label: 'Dalam Proses', colorClass: 'text-amber-600' },
  SELESAI: { label: 'Selesai', colorClass: 'text-emerald-600' },
  TERTUNDA: { label: 'Tertunda', colorClass: 'text-rose-600' },
};

export const FacilityMaintenancePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTabParam = searchParams.get('tab');

  // Legacy query compatibility (?tab=kerusakan|ticket|keluhan -> /ga/keluhan)
  useEffect(() => {
    if (
      currentTabParam === 'kerusakan' ||
      currentTabParam === 'ticket' ||
      currentTabParam === 'keluhan'
    ) {
      navigate('/ga/keluhan', { replace: true });
    }
  }, [currentTabParam, navigate]);

  const activeTab: 'booking' | 'maintenance' = useMemo(() => {
    if (
      currentTabParam === 'servis' ||
      currentTabParam === 'service' ||
      currentTabParam === 'maintenance'
    ) {
      return 'maintenance';
    }
    return 'booking';
  }, [currentTabParam]);

  const handleTabChange = (tab: 'booking' | 'maintenance') => {
    const tabMap = {
      booking: 'ruangan',
      maintenance: 'servis',
    };
    setSearchParams({ tab: tabMap[tab] }, { replace: true });
    scrollToTop();
  };

  const [schedules, setSchedules] = useState<FacilityMaintenanceSchedule[]>([]);
  const [bookings, setBookings] = useState<RoomBooking[]>([]);

  const loadData = () => {
    setSchedules(GAStorage.getMaintenanceSchedules());
    setBookings(GAStorage.getRoomBookings());
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('hrmatrix_ga_update', handleUpdate);
    return () => window.removeEventListener('hrmatrix_ga_update', handleUpdate);
  }, []);

  const handleMarkScheduleDone = (id: string) => {
    GAStorage.updateMaintenanceScheduleStatus(id, 'SELESAI');
    loadData();
  };

  const handleDeleteBooking = (id: string, roomName: string) => {
    if (window.confirm(`Batalkan & hapus reservasi "${roomName}"?`)) {
      GAStorage.deleteRoomBooking(id);
      loadData();
    }
  };

  const handleDeleteSchedule = (id: string, title: string) => {
    if (window.confirm(`Hapus jadwal servis "${title}"?`)) {
      GAStorage.deleteMaintenanceSchedule(id);
      loadData();
    }
  };

  const headerActionsContent = (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={() => navigate('/ga/fasilitas/booking/baru')}
        onMouseEnter={() => prefetchRoute('/ga/fasilitas/booking/baru')}
        className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-blue-600 flex items-center gap-1.5 shadow-2xs shrink-0 transition-all cursor-pointer text-xs font-semibold"
        title="Booking Ruang Meeting"
      >
        <Calendar className="w-3.5 h-3.5 text-blue-600" />
        <span className="hidden sm:inline">Booking Ruang</span>
      </button>

      <button
        type="button"
        onClick={() => navigate('/ga/fasilitas/servis/baru')}
        onMouseEnter={() => prefetchRoute('/ga/fasilitas/servis/baru')}
        className="h-8 sm:h-9 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 active:scale-95 text-white flex items-center gap-1.5 shadow-xs shrink-0 transition-all cursor-pointer text-xs font-semibold"
        title="Buat Jadwal Servis (Full Page)"
      >
        <ClipboardList className="w-3.5 h-3.5" />
        <span>Jadwal Servis</span>
      </button>
    </div>
  );

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <PageHeaderTitle
        title={activeTab === 'booking' ? 'Jadwal Ruangan' : 'Jadwal Service'}
        subtitle={
          activeTab === 'booking'
            ? 'Reservasi ruang & fasilitas'
            : 'Pemeliharaan berkala sarana'
        }
        onBack={() => navigate('/ga')}
      />

      <DesktopHeaderActions>{headerActionsContent}</DesktopHeaderActions>
      <MobileHeaderActions>{headerActionsContent}</MobileHeaderActions>

      {/* Subbar Navigation: Jadwal Ruangan & Jadwal Service */}
      <PageHeaderSubbar>
        <div className="flex items-center justify-between w-full px-3.5 md:px-5 overflow-x-auto no-scrollbar">
          {([
            { id: 'booking' as const, label: `Jadwal Ruangan (${bookings.length})`, icon: Calendar },
            { id: 'maintenance' as const, label: `Jadwal Service (${schedules.length})`, icon: Wrench },
          ]).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold transition-all relative cursor-pointer px-2 text-center shrink-0 whitespace-nowrap ${
                  isActive
                    ? 'text-blue-600 font-bold'
                    : 'text-slate-500 hover:text-slate-800 font-medium'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
                    isActive ? 'text-blue-600 stroke-[2.2]' : 'text-slate-400 stroke-[1.8]'
                  }`}
                />
                <span>{tab.label}</span>
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full shadow-2xs" />
                )}
              </button>
            );
          })}
        </div>
      </PageHeaderSubbar>

      {activeTab === 'maintenance' &&
        (schedules.length === 0 ? (
          <div className="mt-1 w-full flex-1 flex flex-col">
            <InitialEmptyCard
              id="ga-facility-schedule-empty-card"
              title="Jadwalkan Servis Fasilitas Rutin!"
              description="Catat pemeliharaan berkala AC, genset, dan APAR agar kantor selalu prima."
              buttonText="Buat Jadwal Servis Pertama"
              ButtonIcon={Wrench}
              onAction={() => navigate('/ga/fasilitas/servis/baru')}
              animationData={emptyGaFacilityAnimation}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {schedules.map((sch) => {
              const statusMeta = SCHEDULE_STATUS_META[sch.status] || {
                label: sch.status,
                colorClass: 'text-slate-600',
              };
              return (
                <div
                  key={sch.id}
                  className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-blue-600">
                        {FREQUENCY_LABELS[sch.frequency] || sch.frequency} ·{' '}
                        {FACILITY_TYPE_LABELS[sch.facilityType] || sch.facilityType}
                      </div>
                      <h4
                        onClick={() => navigate(`/ga/fasilitas/servis/${sch.id}`)}
                        onMouseEnter={() => prefetchRoute(`/ga/fasilitas/servis/${sch.id}`)}
                        className="font-bold text-sm sm:text-base text-slate-900 hover:text-blue-600 transition-colors mt-0.5 leading-snug cursor-pointer"
                      >
                        {sch.title}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">{sch.location}</p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/ga/fasilitas/servis/${sch.id}/edit`)}
                        onMouseEnter={() => prefetchRoute(`/ga/fasilitas/servis/${sch.id}/edit`)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        title="Edit Data & Jadwal (Full Page)"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSchedule(sch.id, sch.title)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Hapus Jadwal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-200/70 text-xs grid grid-cols-2 gap-2.5">
                    <div>
                      <span className="text-slate-400 block text-[11px]">Vendor Pelaksana</span>
                      <span className="font-semibold text-slate-800">{sch.technicianVendor}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Estimasi Biaya</span>
                      <span className="font-mono font-bold text-slate-900 tabular-nums">
                        Rp {sch.estimatedCost.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Jatuh Tempo</span>
                      <span className="font-semibold text-blue-600 tabular-nums">
                        {sch.nextDueDate}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Terakhir Dikerjakan</span>
                      <span className="text-slate-600 tabular-nums">{sch.lastDoneDate || '-'}</span>
                    </div>
                  </div>

                  {sch.notes && (
                    <div className="text-xs text-slate-600 bg-slate-50/70 p-2.5 rounded-xl border border-slate-200/70">
                      {sch.notes}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className={`font-semibold ${statusMeta.colorClass}`}>
                        {statusMeta.label}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-500 tabular-nums">
                        {sch.records?.length || 0} record
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => navigate(`/ga/fasilitas/servis/${sch.id}`)}
                        onMouseEnter={() => prefetchRoute(`/ga/fasilitas/servis/${sch.id}`)}
                        className="px-2.5 py-1.5 bg-blue-50/80 hover:bg-blue-100 border border-blue-200 text-blue-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <History className="w-3.5 h-3.5" />
                        <span>Detail & Record</span>
                      </button>
                      {sch.status !== 'SELESAI' && (
                        <button
                          type="button"
                          onClick={() => handleMarkScheduleDone(sch.id)}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Tandai Selesai</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}

      {activeTab === 'booking' &&
        (bookings.length === 0 ? (
          <div className="mt-1 w-full flex-1 flex flex-col">
            <InitialEmptyCard
              id="ga-facility-booking-empty-card"
              title="Atur Reservasi Ruang Rapat!"
              description="Jadwalkan pemakaian ruang meeting dan perlengkapan presentasi tanpa bentrok."
              buttonText="Booking Ruang Pertama"
              ButtonIcon={Calendar}
              onAction={() => navigate('/ga/fasilitas/booking/baru')}
              animationData={emptyGaFacilityAnimation}
            />
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((bm) => {
              const amenities: string[] = [`${bm.attendeesCount} Orang`];
              if (bm.needsPantry) amenities.push('Pantry Kopi');
              if (bm.needsProjector) amenities.push('Proyektor');

              return (
                <div
                  key={bm.id}
                  onClick={() => navigate(`/ga/fasilitas/booking/${bm.id}/edit`)}
                  className="bg-white rounded-2xl border border-slate-200/90 hover:border-blue-300 p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="text-[11px] font-medium text-slate-500 tabular-nums">
                      <span className="font-semibold text-blue-600">
                        {bm.date} · {bm.startTime} - {bm.endTime} WIB
                      </span>
                      {' · '}
                      <span className="font-semibold text-emerald-600">
                        {bm.status === 'CONFIRMED' ? 'Terkonfirmasi' : bm.status}
                      </span>
                    </div>
                    <h4 className="font-bold text-sm sm:text-base text-slate-900">
                      {bm.roomName}
                    </h4>
                    <div className="text-xs text-slate-600">
                      Agenda: <strong className="text-slate-800">{bm.purpose}</strong> · Pemesan:{' '}
                      {bm.bookedByEmployeeName} ({bm.department})
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="text-xs font-medium text-slate-600 bg-slate-50/80 px-3 py-2 rounded-xl border border-slate-200/70 tabular-nums">
                      {amenities.join(' · ')}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteBooking(bm.id, bm.roomName);
                      }}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                      title="Hapus Reservasi"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ))}

    </div>
  );
};

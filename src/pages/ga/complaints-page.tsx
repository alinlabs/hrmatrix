import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Check, Trash2, Edit3, History, Wrench, Plus } from 'lucide-react';
import { MaintenanceTicket } from './types';
import { GAStorage } from './ga-storage';
import { prefetchRoute } from '../../utils/route-prefetch';
import { InitialEmptyCard } from '../../components/ui/initial-empty-card';
import emptyGaFacilityAnimation from '../../assets/animations/empty-ga-facility.json';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
} from '../../context/mobile-nav-context';

const PRIORITY_META: Record<MaintenanceTicket['priority'], { label: string; colorClass: string }> = {
  LOW: { label: 'Prioritas Rendah', colorClass: 'text-slate-500' },
  MEDIUM: { label: 'Prioritas Sedang', colorClass: 'text-amber-600' },
  HIGH: { label: 'Prioritas Tinggi', colorClass: 'text-rose-600' },
  EMERGENCY: { label: 'Darurat', colorClass: 'text-rose-700' },
};

type TicketStatusFilter = 'all' | 'open' | 'resolved';

export const ComplaintsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const statusParam = searchParams.get('status');

  const activeStatusFilter: TicketStatusFilter =
    statusParam === 'open' || statusParam === 'terbuka'
      ? 'open'
      : statusParam === 'resolved' || statusParam === 'selesai'
        ? 'resolved'
        : 'all';

  const handleStatusFilterChange = (next: TicketStatusFilter) => {
    const nextParams: Record<string, string> = {};
    if (next === 'open') nextParams.status = 'open';
    if (next === 'resolved') nextParams.status = 'resolved';
    setSearchParams(nextParams, { replace: true });
  };

  const [tickets, setTickets] = useState<MaintenanceTicket[]>([]);

  const loadData = () => {
    setTickets(GAStorage.getMaintenanceTickets());
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('hrmatrix_ga_update', handleUpdate);
    return () => window.removeEventListener('hrmatrix_ga_update', handleUpdate);
  }, []);

  const openTickets = useMemo(
    () => tickets.filter((t) => t.status === 'OPEN' || t.status === 'IN_PROGRESS'),
    [tickets]
  );

  const resolvedTickets = useMemo(
    () => tickets.filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED'),
    [tickets]
  );

  const visibleTickets = useMemo(() => {
    if (activeStatusFilter === 'open') return openTickets;
    if (activeStatusFilter === 'resolved') return resolvedTickets;
    return tickets;
  }, [tickets, openTickets, resolvedTickets, activeStatusFilter]);

  const handleUpdateTicketStatus = (id: string, status: MaintenanceTicket['status']) => {
    GAStorage.updateTicketStatus(id, status);
    loadData();
  };

  const handleDeleteTicket = (id: string, ticketNumber: string) => {
    if (window.confirm(`Hapus tiket keluhan "${ticketNumber}"?`)) {
      GAStorage.deleteMaintenanceTicket(id);
      loadData();
    }
  };

  const headerActionsContent = (
    <button
      type="button"
      onClick={() => navigate('/ga/keluhan/baru')}
      onMouseEnter={() => prefetchRoute('/ga/keluhan/baru')}
      className="h-8 sm:h-9 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 active:scale-95 text-white flex items-center gap-1.5 shadow-xs shrink-0 transition-all cursor-pointer text-xs font-semibold"
    >
      <Plus className="w-3.5 h-3.5" />
      <span>Lapor Kerusakan</span>
    </button>
  );

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <PageHeaderTitle
        title="Keluhan Kerusakan"
        subtitle="Laporan & work order perbaikan"
        onBack={() => navigate('/ga')}
      />

      <DesktopHeaderActions>{headerActionsContent}</DesktopHeaderActions>
      <MobileHeaderActions>{headerActionsContent}</MobileHeaderActions>

      {tickets.length === 0 ? (
        <div className="mt-1 w-full flex-1 flex flex-col">
          <InitialEmptyCard
            id="ga-facility-ticket-empty-card"
            title="Laporkan Perbaikan Fasilitas Kantor!"
            description="Catat keluhan kerusakan sarana gedung agar tim teknisi segera menindaklanjuti."
            buttonText="Buat Tiket Perbaikan Pertama"
            ButtonIcon={Wrench}
            onAction={() => navigate('/ga/keluhan/baru')}
            animationData={emptyGaFacilityAnimation}
          />
        </div>
      ) : (
        <div className="space-y-4">
          {/* Lightweight Filter Bar directly on background */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              {[
                { id: 'all' as const, label: `Semua (${tickets.length})` },
                { id: 'open' as const, label: `Terbuka / Proses (${openTickets.length})` },
                { id: 'resolved' as const, label: `Selesai (${resolvedTickets.length})` },
              ].map((item) => {
                const isActive = activeStatusFilter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleStatusFilterChange(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 whitespace-nowrap border ${
                      isActive
                        ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {openTickets.length > 0 && (
              <span className="text-xs font-semibold text-amber-600 tabular-nums">
                {openTickets.length} keluhan menunggu / dalam penanganan
              </span>
            )}
          </div>

          {visibleTickets.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/90 p-6 text-center space-y-2.5">
              <p className="text-sm font-bold text-slate-800">
                Tidak ada tiket pada filter ini
              </p>
              <button
                type="button"
                onClick={() => handleStatusFilterChange('all')}
                className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                Tampilkan Semua Keluhan
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleTickets.map((tkt) => {
                const priorityMeta = PRIORITY_META[tkt.priority] || {
                  label: `Prioritas ${tkt.priority}`,
                  colorClass: 'text-slate-500',
                };
                return (
                  <div
                    key={tkt.id}
                    className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs space-y-2.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="text-[11px] font-medium text-slate-500 tabular-nums">
                        <span className="font-mono font-semibold text-blue-600">
                          {tkt.ticketNumber}
                        </span>
                        {' · '}
                        {tkt.createdAt}
                        {' · '}
                        <span className={`font-semibold ${priorityMeta.colorClass}`}>
                          {priorityMeta.label}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => navigate(`/ga/keluhan/${tkt.id}`)}
                          onMouseEnter={() => prefetchRoute(`/ga/keluhan/${tkt.id}`)}
                          className="px-2.5 py-1.5 bg-blue-50/80 hover:bg-blue-100 border border-blue-200 text-blue-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                        >
                          <History className="w-3.5 h-3.5" />
                          <span>Detail ({tkt.records?.length || 0})</span>
                        </button>
                        {tkt.status !== 'RESOLVED' ? (
                          <button
                            type="button"
                            onClick={() => handleUpdateTicketStatus(tkt.id, 'RESOLVED')}
                            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Tandai Selesai</span>
                          </button>
                        ) : (
                          <span className="text-xs font-semibold text-emerald-600 px-1">
                            Selesai Diperbaiki
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => navigate(`/ga/keluhan/${tkt.id}/edit`)}
                          onMouseEnter={() => prefetchRoute(`/ga/keluhan/${tkt.id}/edit`)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit Laporan & Work Order (Full Page)"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTicket(tkt.id, tkt.ticketNumber)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Tiket"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <h4
                      onClick={() => navigate(`/ga/keluhan/${tkt.id}`)}
                      onMouseEnter={() => prefetchRoute(`/ga/keluhan/${tkt.id}`)}
                      className="font-bold text-sm sm:text-base text-slate-900 hover:text-blue-600 transition-colors cursor-pointer"
                    >
                      {tkt.title}
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{tkt.description}</p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 pt-2 border-t border-slate-100">
                      <span>
                        Lokasi: <strong className="text-slate-800">{tkt.location}</strong>
                      </span>
                      <span>·</span>
                      <span>
                        Pelapor: <strong className="text-slate-800">{tkt.reporterName}</strong> (
                        {tkt.department})
                      </span>
                      {tkt.assignedStaff && (
                        <>
                          <span>·</span>
                          <span>
                            Teknisi PIC: <strong className="text-slate-800">{tkt.assignedStaff}</strong>
                          </span>
                        </>
                      )}
                      {tkt.cost && (
                        <>
                          <span>·</span>
                          <span className="font-mono font-bold text-slate-900 tabular-nums">
                            Biaya: Rp {tkt.cost.toLocaleString('id-ID')}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { AttendanceConfig, LeaveTypePolicy } from '../../types';
import {
  UserCheck,
  Clock,
  AlertTriangle,
  FileText,
  Search,
  X,
  BarChart3,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useScrollLock } from '../../hooks/use-scroll-lock';
import { ModalFilterRekap, MONTHS } from './modal-rekap-filter';
import {
  EmployeeSummaryData,
  getMonthDaysList,
  isEmployeeRelevantForMonth,
  computeEmployeeSummary,
} from './rekap-helper';
import { RekapitulasiTable, ExpandedColsState } from './rekapitulasi-table';
import { getLeavePolicies } from '../../services/leave-service';
import {
  PageHeaderTitle,
  PageHeaderSearch,
  PageHeaderTools,
  DesktopHeaderActions,
  MobileHeaderActions,
} from '../../context/mobile-nav-context';
import { TableCardTools } from '../../components/ui/table-card-tools';
import { InitialEmptyCard } from '../../components/ui/initial-empty-card';
import { StatCard } from '../../components/ui/stat-card';
import emptyRecapAnimation from '../../assets/animations/empty-recap.json';

interface RekapitulasiProps {
  config: AttendanceConfig | null;
}

export function Rekapitulasi({ config }: RekapitulasiProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const currentMonthStr = (new Date().getMonth() + 1).toString().padStart(2, '0');
  const currentYearStr = new Date().getFullYear().toString();

  const [selectedMonth, setSelectedMonth] = useState(
    () => searchParams.get('month') || currentMonthStr
  );
  const [selectedYear, setSelectedYear] = useState(
    () => searchParams.get('year') || currentYearStr
  );
  const [departmentFilter, setDepartmentFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [showStats, setShowStats] = useState(false);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [expandedCols, setExpandedCols] = useState<ExpandedColsState>({
    hadir: false,
    terlambat: false,
    cuti: false,
    ketidakhadiran: false,
  });
  const [zoomOffset, setZoomOffset] = useState<number>(0);

  const toggleCol = (col: keyof ExpandedColsState) => {
    setExpandedCols(prev => ({ ...prev, [col]: !prev[col] }));
  };

  const handleCollapseAll = () => {
    setExpandedCols({
      hadir: false,
      terlambat: false,
      cuti: false,
      ketidakhadiran: false,
    });
  };

  const handleExpandAll = () => {
    setExpandedCols({
      hadir: true,
      terlambat: true,
      cuti: true,
      ketidakhadiran: true,
    });
  };

  const handleZoomIn = () => setZoomOffset(prev => Math.min(prev + 1, 4));
  const handleZoomOut = () => setZoomOffset(prev => Math.max(prev - 1, -4));
  const handleResetZoom = () => setZoomOffset(0);

  const [leavePolicies, setLeavePolicies] = useState<LeaveTypePolicy[]>([]);
  useEffect(() => {
    getLeavePolicies().then(setLeavePolicies);
  }, []);

  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isSearchOpen]);

  useScrollLock(isFilterModalOpen);

  const employees = useLiveQuery(() => db.employees.toArray()) || [];
  const attendances = useLiveQuery(() => db.attendance.toArray()) || [];
  const departments = useLiveQuery(() => db.departments.toArray()) || [];
  const positions = useLiveQuery(() => db.positions.toArray()) || [];
  const leaves = useLiveQuery(() => db.leaves.toArray()) || [];

  const deptMap = useMemo(() => new Map(departments.map(d => [d.id, d.name])), [departments]);
  const posMap = useMemo(() => new Map(positions.map(p => [p.id, p.name])), [positions]);

  const hasActiveFilters =
    departmentFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    selectedMonth !== currentMonthStr ||
    selectedYear !== currentYearStr;

  const handleResetFilters = () => {
    setSelectedMonth(currentMonthStr);
    setSelectedYear(currentYearStr);
    setDepartmentFilter('ALL');
    setStatusFilter('ALL');
  };

  const selectedMonthLabel = useMemo(() => {
    const found = MONTHS.find(m => m.value === selectedMonth);
    return found ? found.label : selectedMonth;
  }, [selectedMonth]);

  const absenceReasonsList = useMemo(() => {
    if (!config?.absenceReasons) return [];
    return config.absenceReasons.map(r => (typeof r === 'string' ? r : r.name));
  }, [config]);

  const targetPrefix = `${selectedYear}-${selectedMonth}`;
  const filteredAttendances = useMemo(
    () => attendances.filter(att => att.date.startsWith(targetPrefix)),
    [attendances, targetPrefix]
  );
  const filteredLeaves = useMemo(
    () =>
      leaves.filter(
        l => (l.startDate.startsWith(targetPrefix) || l.endDate.startsWith(targetPrefix)) && l.status === 'Approved'
      ),
    [leaves, targetPrefix]
  );

  const employeeSummaries = useMemo(() => {
    const daysInMonth = getMonthDaysList(selectedYear, selectedMonth);
    const relevantEmployees = employees.filter(emp =>
      isEmployeeRelevantForMonth(emp, selectedYear, selectedMonth)
    );

    return relevantEmployees
      .map((emp): EmployeeSummaryData => {
        const records = filteredAttendances.filter(a => a.employeeId === emp.id);
        const empLeaves = filteredLeaves.filter(l => l.employeeId === emp.id);
        const deptName = deptMap.get(emp.departmentId) || emp.departmentId || '-';
        const posName = posMap.get(emp.positionId) || emp.positionId || '-';
        return computeEmployeeSummary({
          employee: emp,
          deptName,
          posName,
          daysInMonth,
          records,
          empLeaves,
          absenceReasonsList,
          leavePolicies,
          config,
        });
      })
      .filter(item => {
        if (search) {
          const q = search.toLowerCase();
          const matchName = item.employee.fullName.toLowerCase().includes(q);
          const matchNik = item.employee.employeeId ? item.employee.employeeId.toLowerCase().includes(q) : false;
          const matchDept = item.deptName.toLowerCase().includes(q);
          const matchPos = item.posName.toLowerCase().includes(q);
          if (!matchName && !matchNik && !matchDept && !matchPos) {
            return false;
          }
        }

        if (departmentFilter !== 'ALL' && item.employee.departmentId !== departmentFilter) {
          return false;
        }

        if (statusFilter === 'HADIR_PENUH' && item.presentCount <= 0) return false;
        if (statusFilter === 'TERLAMBAT' && item.lateCount <= 0) return false;
        if (statusFilter === 'CUTI' && item.leaveCount <= 0) return false;
        if (statusFilter === 'ALPA' && item.absentCount <= 0) return false;

        return true;
      });
  }, [
    employees,
    filteredAttendances,
    filteredLeaves,
    search,
    departmentFilter,
    statusFilter,
    deptMap,
    posMap,
    leavePolicies,
    absenceReasonsList,
    config,
    selectedMonth,
    selectedYear,
  ]);

  const totalPresentAll = employeeSummaries.reduce((sum, item) => sum + item.presentCount, 0);
  const totalLateAll = employeeSummaries.reduce((sum, item) => sum + item.lateCount, 0);
  const totalLeaveAll = employeeSummaries.reduce((sum, item) => sum + item.leaveCount, 0);
  const totalAbsentAll = employeeSummaries.reduce((sum, item) => sum + item.absentCount, 0);

  const actionButtons = (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={() => setIsSearchOpen(true)}
        className={`relative h-8 w-8 sm:h-9 sm:w-9 rounded-lg bg-white border hover:bg-slate-50 active:bg-slate-100 flex items-center justify-center shrink-0 shadow-2xs cursor-pointer transition-all ${
          search || hasActiveFilters
            ? 'border-blue-300 text-blue-600 bg-blue-50/50'
            : 'border-slate-200 text-slate-700 hover:text-blue-600'
        }`}
        title="Cari & Filter Rekapitulasi"
      >
        <Search className="w-4 h-4 stroke-[1.8]" />
        {(search || hasActiveFilters) && (
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-white" />
        )}
      </button>

      <button
        type="button"
        onClick={() => setShowStats(!showStats)}
        className={`h-8 w-8 sm:h-9 sm:w-9 border rounded-lg shadow-2xs transition-all cursor-pointer flex items-center justify-center ${
          showStats
            ? 'bg-blue-50 border-blue-400 text-blue-600 ring-1 ring-blue-500/20'
            : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50'
        }`}
        title={showStats ? 'Sembunyikan Ringkasan Statistik' : 'Tampilkan Ringkasan Statistik'}
      >
        <BarChart3 className="w-4 h-4 stroke-[1.8]" />
      </button>
    </div>
  );

  return (
    <div className="w-full flex-1 flex flex-col space-y-2 sm:space-y-2.5">
      <PageHeaderTitle
        title="Rekapitulasi"
        subtitle={`Periode ${selectedMonthLabel} ${selectedYear}`}
      />

      {!isSearchOpen && (
        <>
          <DesktopHeaderActions>{actionButtons}</DesktopHeaderActions>
          <MobileHeaderActions>{actionButtons}</MobileHeaderActions>
        </>
      )}

      {isSearchOpen && (
        <PageHeaderSearch
          searchQuery={search}
          onSearchChange={setSearch}
          onClose={() => setIsSearchOpen(false)}
          placeholder="Cari nama karyawan, NIK, departemen..."
          onFilterClick={() => setIsFilterModalOpen(true)}
          isFilterActive={hasActiveFilters}
        />
      )}

      {attendances.length > 0 && (
        <PageHeaderTools>
          <TableCardTools
            periodLabel={`Periode ${selectedMonthLabel} ${selectedYear}`}
            onPeriodClick={() => setIsFilterModalOpen(true)}
            periodTitle="Ganti Periode & Filter Rekapitulasi"
            onCollapseAll={handleCollapseAll}
            onExpandAll={handleExpandAll}
            zoomOffset={zoomOffset}
            onZoomOut={handleZoomOut}
            onZoomIn={handleZoomIn}
            onResetZoom={handleResetZoom}
          />
        </PageHeaderTools>
      )}

      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-[11px] text-slate-500 font-medium mr-1">Filter Aktif:</span>
          {(selectedMonth !== currentMonthStr || selectedYear !== currentYearStr) && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-medium">
              Periode: {selectedMonthLabel} {selectedYear}
              <button
                type="button"
                onClick={() => {
                  setSelectedMonth(currentMonthStr);
                  setSelectedYear(currentYearStr);
                }}
                className="hover:text-blue-900 cursor-pointer"
                title="Kembalikan ke bulan sekarang"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {departmentFilter !== 'ALL' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-medium">
              Dept: {deptMap.get(departmentFilter) || departmentFilter}
              <button
                type="button"
                onClick={() => setDepartmentFilter('ALL')}
                className="hover:text-blue-900 cursor-pointer"
                title="Hapus filter departemen"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {statusFilter !== 'ALL' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-medium">
              Kriteria:{' '}
              {statusFilter === 'HADIR_PENUH'
                ? 'Hadir Terbanyak'
                : statusFilter === 'TERLAMBAT'
                  ? 'Ada Terlambat'
                  : statusFilter === 'CUTI'
                    ? 'Ada Cuti'
                    : 'Ada Ketidakhadiran'}
              <button
                type="button"
                onClick={() => setStatusFilter('ALL')}
                className="hover:text-indigo-900 cursor-pointer"
                title="Hapus kriteria kehadiran"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          <button
            type="button"
            onClick={handleResetFilters}
            className="text-[11px] text-slate-500 hover:text-rose-600 underline ml-1 cursor-pointer font-medium"
          >
            Reset Semua
          </button>
        </div>
      )}

      <AnimatePresence>
        {showStats && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-1 pb-1">
              <StatCard
                title="Total Hadir (Bulan Ini)"
                mobileTitle="Hadir"
                icon={<UserCheck className="w-4 h-4 text-emerald-600" />}
                value={`${totalPresentAll} Hari`}
                mobileValue={totalPresentAll}
              />

              <StatCard
                title="Terlambat (Bulan Ini)"
                mobileTitle="Terlambat"
                icon={<Clock className="w-4 h-4 text-amber-600" />}
                value={`${totalLateAll} Kali`}
                mobileValue={totalLateAll}
              />

              <StatCard
                title="Total Cuti (Bulan Ini)"
                mobileTitle="Cuti"
                icon={<FileText className="w-4 h-4 text-blue-600" />}
                value={`${totalLeaveAll} Hari`}
                mobileValue={totalLeaveAll}
              />

              <StatCard
                title="Ketidakhadiran (Bulan Ini)"
                mobileTitle="Absen"
                icon={<AlertTriangle className="w-4 h-4 text-red-600" />}
                value={`${totalAbsentAll} Hari`}
                mobileValue={totalAbsentAll}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {attendances.length === 0 ? (
        <div className="mt-2 w-full flex-1 flex flex-col">
          <InitialEmptyCard
            title="Laporan & Rekapitulasi Kosong!"
            description="Belum ada data kehadiran untuk dianalisis. Data rekap akan otomatis muncul setelah karyawan mulai melakukan absensi."
            buttonText="Ke Halaman Presensi"
            ButtonIcon={UserCheck}
            onAction={() => navigate('/presensi')}
            animationData={emptyRecapAnimation}
          />
        </div>
      ) : (
        <RekapitulasiTable
          employeeSummaries={employeeSummaries}
          expandedCols={expandedCols}
          toggleCol={toggleCol}
          zoomOffset={zoomOffset}
          leavePolicies={leavePolicies}
          absenceReasonsList={absenceReasonsList}
          onSelectEmployee={(summary) =>
            navigate(
              `/presensi/rekap/${summary.employee.id}?month=${selectedMonth}&year=${selectedYear}`
            )
          }
        />
      )}

      <ModalFilterRekap
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        selectedMonth={selectedMonth}
        setSelectedMonth={setSelectedMonth}
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        departmentFilter={departmentFilter}
        setDepartmentFilter={setDepartmentFilter}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        departments={departments}
        hasActiveFilters={hasActiveFilters}
        onReset={handleResetFilters}
      />
    </div>
  );
}

export const RekapitulasiPage = Rekapitulasi;
export default Rekapitulasi;

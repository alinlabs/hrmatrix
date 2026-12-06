import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { CalendarClock, CalendarRange, ShieldCheck } from 'lucide-react';
import { db } from '../../db/database';
import { useScrollLock } from '../../hooks/use-scroll-lock';
import { PageHeaderSubbar } from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';

import { EmployeeLeaveQuota, LeaveTypePolicy } from '../../types';
import { 
  deleteLeave, 
  DEFAULT_LEAVE_POLICIES, 
  getLeavePolicies,
  deleteLeavePolicy,
  calculateAllEmployeesLeaveSummary, 
  getSavedLeaveQuotas, 
  cleanupLegacySickLeaves,
  EmployeeLeaveSummary
} from '../../services/leave-service';

import { ViewPengajuan } from './view-pengajuan';
import { ViewKuota } from './view-kuota';
import { ViewKebijakan } from './view-kebijakan';

// Lightweight Filter Modals Only
import { ModalFilterLeave } from './modal-filter-leave';
import { ModalFilterQuota } from './modal-filter-quota';

export function PengajuanCuti() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');

  const parseTab = (param: string | null): 'pengajuan' | 'kuota' | 'kebijakan' => {
    if (param === 'saldo' || param === 'kuota') return 'kuota';
    if (param === 'kebijakan') return 'kebijakan';
    return 'pengajuan';
  };

  const [activeSubTab, setActiveSubTab] = useState<'pengajuan' | 'kuota' | 'kebijakan'>(() => parseTab(tabParam));

  useEffect(() => {
    const valid = parseTab(tabParam);
    if (valid !== activeSubTab) {
      setActiveSubTab(valid);
    }
  }, [tabParam, activeSubTab]);

  const handleSubTabChange = (newTab: 'pengajuan' | 'kuota' | 'kebijakan') => {
    setActiveSubTab(newTab);
    const paramVal = newTab === 'kuota' ? 'saldo' : newTab;
    setSearchParams({ tab: paramVal }, { replace: true });
    scrollToTop();
  };

  const leaves = useLiveQuery(async () => {
    const allLeaves = await db.leaves.toArray();
    return allLeaves.sort((a, b) => b.startDate.localeCompare(a.startDate));
  }) || [];
  const employees = useLiveQuery(() => db.employees.toArray()) || [];
  const departments = useLiveQuery(() => db.departments.toArray()) || [];
  const positions = useLiveQuery(() => db.positions.toArray()) || [];

  const [savedQuotas, setSavedQuotas] = useState<Record<string, EmployeeLeaveQuota>>({});
  const [leavePolicies, setLeavePolicies] = useState<LeaveTypePolicy[]>(DEFAULT_LEAVE_POLICIES);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());

  const [expandedPolicyIds, setExpandedPolicyIds] = useState<string[]>([]);
  const [zoomOffset, setZoomOffset] = useState<number>(0);

  const toggleExpandPolicy = (policyId: string) => {
    setExpandedPolicyIds(prev =>
      prev.includes(policyId) ? prev.filter(id => id !== policyId) : [...prev, policyId]
    );
  };
  const handleCollapseAll = () => setExpandedPolicyIds([]);
  const handleExpandAll = () => setExpandedPolicyIds(leavePolicies.map(p => p.id));
  const handleZoomIn = () => setZoomOffset(prev => Math.min(prev + 1, 4));
  const handleZoomOut = () => setZoomOffset(prev => Math.max(prev - 1, -4));
  const handleResetZoom = () => setZoomOffset(0);

  const loadSavedQuotas = async () => {
    const q = await getSavedLeaveQuotas();
    setSavedQuotas(q);
  };

  const loadLeavePolicies = async () => {
    const p = await getLeavePolicies();
    setLeavePolicies(p);
  };

  useEffect(() => {
    cleanupLegacySickLeaves();
    loadSavedQuotas();
    loadLeavePolicies();
  }, [activeSubTab]);

  const handleDeletePolicy = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus jenis kebijakan cuti ini?')) {
      await deleteLeavePolicy(id);
      await loadLeavePolicies();
    }
  };

  const handleDeleteLeave = async (id: string) => {
    if (confirm('Hapus pengajuan cuti/izin ini?')) {
      await deleteLeave(id);
    }
  };

  const employeeMap = useMemo(() => new Map(employees.map(e => [e.id, e])), [employees]);
  const departmentMap = useMemo(() => new Map(departments.map(d => [d.id, d.name])), [departments]);
  const positionMap = useMemo(() => new Map(positions.map(p => [p.id, p.name])), [positions]);

  const employeeLeaveSummaries = useMemo(() => {
    return calculateAllEmployeesLeaveSummary(employees, leaves, savedQuotas, selectedYear, leavePolicies);
  }, [employees, leaves, savedQuotas, selectedYear, leavePolicies]);

  // Tab 1: Pengajuan filters
  const [searchLeave, setSearchLeave] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterDept, setFilterDept] = useState<string>('all');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const hasActiveFilters = filterType !== 'all' || filterStatus !== 'all' || filterDept !== 'all';
  const handleResetFilters = () => {
    setFilterType('all');
    setFilterStatus('all');
    setFilterDept('all');
  };

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [isSearchOpen]);

  // Tab 2: Kuota filters
  const [searchQuota, setSearchQuota] = useState('');
  const [filterDeptQuota, setFilterDeptQuota] = useState<string>('all');
  const [filterStatusQuota, setFilterStatusQuota] = useState<'all' | 'remaining' | 'exhausted'>('all');
  const [isSearchQuotaOpen, setIsSearchQuotaOpen] = useState(false);
  const [isFilterQuotaModalOpen, setIsFilterQuotaModalOpen] = useState(false);
  const searchQuotaInputRef = useRef<HTMLInputElement>(null);
  const currentYear = new Date().getFullYear();
  const hasActiveFiltersQuota = filterDeptQuota !== 'all' || filterStatusQuota !== 'all' || selectedYear !== currentYear;

  const handleResetFiltersQuota = () => {
    setFilterDeptQuota('all');
    setFilterStatusQuota('all');
    setSelectedYear(currentYear);
  };

  useEffect(() => {
    if (isSearchQuotaOpen) {
      setTimeout(() => searchQuotaInputRef.current?.focus(), 50);
    }
  }, [isSearchQuotaOpen]);

  useScrollLock(isFilterModalOpen || isFilterQuotaModalOpen);

  const handleOpenEditQuota = (summary: EmployeeLeaveSummary) => {
    navigate(`/cuti/kuota/${summary.employeeId}?year=${selectedYear}&tab=edit`);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Approved': 
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">Disetujui</span>;
      case 'Rejected': 
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-rose-50 text-rose-700 border border-rose-200">Ditolak</span>;
      default: 
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-50 text-amber-700 border border-amber-200">Menunggu</span>;
    }
  };

  return (
    <div className="w-full flex-1 flex flex-col space-y-3 sm:space-y-4">
      <PageHeaderSubbar>
        <div className="flex items-center justify-between w-full px-3.5 md:px-5 overflow-x-auto no-scrollbar">
          {([
            { id: 'kuota' as const, label: 'Saldo Cuti', icon: CalendarClock },
            { id: 'pengajuan' as const, label: 'Pengajuan Cuti', icon: CalendarRange },
            { id: 'kebijakan' as const, label: 'Kebijakan Cuti', icon: ShieldCheck },
          ]).map(tab => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSubTabChange(tab.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold transition-all relative cursor-pointer px-2 text-center shrink-0 ${
                  isActive
                    ? 'text-blue-600 font-bold'
                    : 'text-slate-500 hover:text-slate-800 font-medium'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isActive ? 'text-blue-600 stroke-[2.2]' : 'text-slate-400 stroke-[1.8]'}`} />
                <span>{tab.label}</span>
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full shadow-2xs" />
                )}
              </button>
            );
          })}
        </div>
      </PageHeaderSubbar>

      {activeSubTab === 'pengajuan' && (
        <ViewPengajuan
          leaves={leaves}
          employees={employees}
          employeeMap={employeeMap}
          positionMap={positionMap}
          departmentMap={departmentMap}
          onSelectSubTab={handleSubTabChange}
          isSearchOpen={isSearchOpen}
          setIsSearchOpen={setIsSearchOpen}
          searchLeave={searchLeave}
          setSearchLeave={setSearchLeave}
          searchInputRef={searchInputRef}
          filterType={filterType}
          setFilterType={setFilterType}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
          filterDept={filterDept}
          setFilterDept={setFilterDept}
          setIsFilterModalOpen={setIsFilterModalOpen}
          hasActiveFilters={hasActiveFilters}
          handleResetFilters={handleResetFilters}
          setIsModalOpen={() => navigate('/cuti/pengajuan/baru')}
          setSelectedLeaveDetail={(leave) => {
            if (leave) navigate(`/cuti/pengajuan/${leave.id}`);
          }}
          handleDeleteLeave={handleDeleteLeave}
          getStatusBadge={getStatusBadge}
        />
      )}

      {activeSubTab === 'kuota' && (
        <ViewKuota
          employees={employees}
          employeeLeaveSummaries={employeeLeaveSummaries}
          leavePolicies={leavePolicies}
          departmentMap={departmentMap}
          positionMap={positionMap}
          onSelectSubTab={handleSubTabChange}
          isSearchQuotaOpen={isSearchQuotaOpen}
          setIsSearchQuotaOpen={setIsSearchQuotaOpen}
          searchQuota={searchQuota}
          setSearchQuota={setSearchQuota}
          searchQuotaInputRef={searchQuotaInputRef}
          filterDeptQuota={filterDeptQuota}
          setFilterDeptQuota={setFilterDeptQuota}
          filterStatusQuota={filterStatusQuota}
          setFilterStatusQuota={setFilterStatusQuota}
          selectedYear={selectedYear}
          setSelectedYear={setSelectedYear}
          currentYear={currentYear}
          setIsFilterQuotaModalOpen={setIsFilterQuotaModalOpen}
          hasActiveFiltersQuota={hasActiveFiltersQuota}
          handleResetFiltersQuota={handleResetFiltersQuota}
          setIsSettingsModalOpen={() => navigate('/cuti/pengaturan')}
          handleOpenEditQuota={handleOpenEditQuota}
          setSelectedEmployeeBalance={(summary) => {
            if (summary) navigate(`/cuti/kuota/${summary.employeeId}?year=${selectedYear}`);
          }}
          expandedPolicyIds={expandedPolicyIds}
          setExpandedPolicyIds={setExpandedPolicyIds}
          zoomOffset={zoomOffset}
          setZoomOffset={setZoomOffset}
          handleCollapseAll={handleCollapseAll}
          handleExpandAll={handleExpandAll}
          handleZoomIn={handleZoomIn}
          handleZoomOut={handleZoomOut}
          handleResetZoom={handleResetZoom}
          toggleExpandPolicy={toggleExpandPolicy}
        />
      )}

      {activeSubTab === 'kebijakan' && (
        <ViewKebijakan
          leavePolicies={leavePolicies}
          onSelectSubTab={handleSubTabChange}
          setIsPolicyModalOpen={(open) => {
            if (open) navigate('/cuti/kebijakan/baru');
          }}
          setEditingPolicy={(policy) => {
            if (policy) navigate(`/cuti/kebijakan/${policy.id}/edit`);
          }}
          setSelectedPolicyDetail={(policy) => {
            if (policy) navigate(`/cuti/kebijakan/${policy.id}`);
          }}
          handleDeletePolicy={handleDeletePolicy}
        />
      )}

      <ModalFilterLeave
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        filterType={filterType}
        setFilterType={setFilterType}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        filterDept={filterDept}
        setFilterDept={setFilterDept}
        departments={departments}
        hasActiveFilters={hasActiveFilters}
        onReset={handleResetFilters}
      />

      <ModalFilterQuota
        isOpen={isFilterQuotaModalOpen}
        onClose={() => setIsFilterQuotaModalOpen(false)}
        filterDept={filterDeptQuota}
        setFilterDept={setFilterDeptQuota}
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        filterStatus={filterStatusQuota}
        setFilterStatus={setFilterStatusQuota}
        departments={departments}
        hasActiveFilters={hasActiveFiltersQuota}
        onReset={handleResetFiltersQuota}
      />
    </div>
  );
}

export { PengajuanCuti as default, PengajuanCuti as CutiPage };

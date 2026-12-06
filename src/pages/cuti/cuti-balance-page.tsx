import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { CalendarRange, Briefcase, Hash, CheckCircle2 } from 'lucide-react';
import { db } from '../../db/database';
import { EmployeeLeaveQuota, LeaveTypePolicy } from '../../types';
import {
  DEFAULT_LEAVE_POLICIES,
  getLeavePolicies,
  getSavedLeaveQuotas,
  saveEmployeeLeaveQuotaRecord,
  calculateAllEmployeesLeaveSummary,
} from '../../services/leave-service';
import { Input, Textarea, FormSaveBar, RouteLoadingIndicator } from '../../components/ui';
import { FormSectionCard } from '../../components/ui/form-section-card';
import {
  PageHeaderTitle,
  PageHeaderSubbar,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';

export function CutiBalancePage() {
  const navigate = useNavigate();
  const { employeeId } = useParams<{ employeeId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const yearParam = parseInt(searchParams.get('year') || '', 10);
  const selectedYear = !isNaN(yearParam) ? yearParam : new Date().getFullYear();
  const initialTab = searchParams.get('tab') === 'edit' ? 'edit' : 'ringkasan';

  const [activeTab, setActiveTab] = useState<'ringkasan' | 'edit'>(initialTab);
  const [leavePolicies, setLeavePolicies] = useState<LeaveTypePolicy[]>(DEFAULT_LEAVE_POLICIES);
  const [savedQuotas, setSavedQuotas] = useState<Record<string, EmployeeLeaveQuota>>({});
  const [initialized, setInitialized] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [quotaFormData, setQuotaFormData] = useState({
    annualQuota: 12,
    carryForward: 0,
    adjustedQuota: 0,
    notes: '',
  });

  useEffect(() => {
    scrollToTop(false);
  }, [activeTab]);

  useEffect(() => {
    getLeavePolicies().then(setLeavePolicies).catch(console.error);
    getSavedLeaveQuotas().then(setSavedQuotas).catch(console.error);
  }, []);

  const employees = useLiveQuery(() => db.employees.toArray(), []) || [];
  const leaves = useLiveQuery(() => db.leaves.toArray(), []) || [];
  const departments = useLiveQuery(() => db.departments.toArray(), []) || [];
  const positions = useLiveQuery(() => db.positions.toArray(), []) || [];

  const deptMap = useMemo(() => new Map(departments.map((d) => [d.id, d.name])), [departments]);
  const posMap = useMemo(() => new Map(positions.map((p) => [p.id, p.name])), [positions]);

  const summaries = useMemo(
    () =>
      calculateAllEmployeesLeaveSummary(
        employees,
        leaves,
        savedQuotas,
        selectedYear,
        leavePolicies
      ),
    [employees, leaves, savedQuotas, selectedYear, leavePolicies]
  );

  const employeeSummary = useMemo(
    () => summaries.find((s) => s.employeeId === employeeId) || null,
    [summaries, employeeId]
  );

  useEffect(() => {
    if (employeeSummary && !initialized) {
      setQuotaFormData({
        annualQuota: employeeSummary.annualQuota,
        carryForward: employeeSummary.carryForward,
        adjustedQuota: employeeSummary.adjustedQuota,
        notes: employeeSummary.notes || '',
      });
      setInitialized(true);
    }
  }, [employeeSummary, initialized]);

  const handleTabChange = (tab: 'ringkasan' | 'edit') => {
    setActiveTab(tab);
    setSuccessMsg(null);
    const params: Record<string, string> = { year: String(selectedYear) };
    if (tab === 'edit') params.tab = 'edit';
    setSearchParams(params, { replace: true });
  };

  const handleSaveQuota = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!employeeSummary) return;
    setIsSaving(true);
    setSuccessMsg(null);
    try {
      await saveEmployeeLeaveQuotaRecord({
        id: `${employeeSummary.employeeId}_${selectedYear}`,
        employeeId: employeeSummary.employeeId,
        year: selectedYear,
        annualQuota: Number(quotaFormData.annualQuota) || 0,
        carryForward: Number(quotaFormData.carryForward) || 0,
        adjustedQuota: Number(quotaFormData.adjustedQuota) || 0,
        notes: quotaFormData.notes.trim(),
      });
      const updated = await getSavedLeaveQuotas();
      setSavedQuotas(updated);
      setSuccessMsg(`Kuota cuti tahun ${selectedYear} berhasil diperbarui.`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleBack = () => navigate('/cuti?tab=saldo');

  if (employees.length === 0 && !employeeSummary) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Saldo Cuti"
          subtitle={`Rekapitulasi kuota • ${selectedYear}`}
          onBack={handleBack}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat saldo cuti karyawan..." />
      </div>
    );
  }

  if (!employeeSummary) {
    return (
      <div className="w-full flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
        <HideBottomNav />
        <PageHeaderTitle
          title="Saldo Cuti"
          subtitle="Data tidak ditemukan"
          onBack={handleBack}
          hideHamburger={true}
        />
        <p className="text-xs text-slate-500">Data saldo cuti karyawan tidak ditemukan.</p>
      </div>
    );
  }

  const totalNewQuota =
    (Number(quotaFormData.annualQuota) || 0) +
    (Number(quotaFormData.carryForward) || 0) +
    (Number(quotaFormData.adjustedQuota) || 0);

  const deptLabel = deptMap.get(employeeSummary.departmentId || '') || employeeSummary.departmentId || '-';
  const posLabel = posMap.get(employeeSummary.positionId || '') || employeeSummary.positionId || '-';

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <HideBottomNav />

      <PageHeaderTitle
        title="Saldo Cuti"
        subtitle={`${employeeSummary.employeeName.slice(0, 22)} • ${selectedYear}`}
        onBack={handleBack}
        hideHamburger={true}
      />

      <PageHeaderSubbar>
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
          {[
            { id: 'ringkasan' as const, label: 'Ringkasan Saldo' },
            { id: 'edit' as const, label: 'Penyesuaian Kuota' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`relative py-2.5 text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive ? 'text-blue-600' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full" />
                )}
              </button>
            );
          })}
        </div>
      </PageHeaderSubbar>

      <div className="w-full space-y-6 text-xs">
        <div className="pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="text-base sm:text-xl font-bold text-slate-900">
              {employeeSummary.employeeName}
            </h2>
            <div className="text-xs text-slate-500 flex items-center gap-1.5 font-mono">
              <Hash className="w-3.5 h-3.5" /> {employeeSummary.employeeId}
            </div>
          </div>
          <div className="sm:text-right space-y-0.5">
            <div className="text-xs sm:text-sm font-semibold text-slate-800 flex items-center sm:justify-end gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-slate-400" />
              {deptLabel}
            </div>
            <div className="text-xs text-slate-500">{posLabel}</div>
          </div>
        </div>

        {activeTab === 'ringkasan' ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Matriks Kuota &amp; Saldo ({selectedYear})
              </h3>
              <CalendarRange className="w-4 h-4 text-blue-600" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {leavePolicies.map((policy) => {
                const isConditional = policy.periodType === 'conditional';
                const hasCarryOver = policy.unusedBalanceAction === 'carry_forward';
                const usedCount = employeeSummary.policyUsageMap
                  ? employeeSummary.policyUsageMap[policy.id] ||
                    employeeSummary.policyUsageMap[policy.name] ||
                    0
                  : 0;

                return (
                  <div
                    key={policy.id}
                    className="border border-slate-200 rounded-xl overflow-hidden flex flex-col bg-white"
                  >
                    <div className="bg-slate-50 border-b border-slate-100 px-3.5 py-2.5 flex items-center justify-between">
                      <span className="font-semibold text-xs text-slate-900">{policy.name}</span>
                      <span className="text-[10px] text-slate-500 bg-white border border-slate-200 px-1.5 py-0.5 rounded-md font-mono font-semibold">
                        {policy.code}
                      </span>
                    </div>
                    <div className="p-3.5 flex-1 flex flex-col justify-center space-y-1.5 text-xs tabular-nums">
                      {hasCarryOver ? (
                        <>
                          <div className="flex justify-between items-center">
                            <span className="text-slate-500">Carry Over</span>
                            <span className="font-semibold text-blue-700">
                              {employeeSummary.carryForward || 0} Hari
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-slate-500">Periode Ini</span>
                            <span className="font-semibold text-emerald-700">
                              {employeeSummary.annualQuota} Hari
                            </span>
                          </div>
                          {employeeSummary.adjustedQuota !== 0 && (
                            <div className="flex justify-between items-center">
                              <span className="text-slate-500">Penyesuaian</span>
                              <span className="font-semibold text-slate-800">
                                {employeeSummary.adjustedQuota > 0
                                  ? `+${employeeSummary.adjustedQuota}`
                                  : employeeSummary.adjustedQuota}{' '}
                                Hari
                              </span>
                            </div>
                          )}
                          <div className="flex justify-between items-center pt-1.5 border-t border-slate-100">
                            <span className="text-slate-500">Terpakai</span>
                            <span className="font-bold text-rose-600">{usedCount} Hari</span>
                          </div>
                          <div className="flex justify-between items-center font-bold pt-0.5">
                            <span className="text-slate-700">Sisa / Total</span>
                            <span className="text-slate-900">
                              {Math.max(0, employeeSummary.totalEntitlement - usedCount)} /{' '}
                              {employeeSummary.totalEntitlement} Hari
                            </span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex justify-between items-center">
                            <span className="text-slate-500">Plafon Kuota</span>
                            <span className="font-semibold text-slate-800">
                              {isConditional
                                ? 'Kondisional (-)'
                                : policy.defaultQuota > 0
                                ? `${policy.defaultQuota} Hari`
                                : 'Fleksibel'}
                            </span>
                          </div>
                          <div className="flex justify-between items-center pt-1.5 border-t border-slate-100">
                            <span className="text-slate-500">Terpakai</span>
                            <span className="font-bold text-rose-600">{usedCount} Hari</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ) : (
          <form id="cuti-balance-form" onSubmit={handleSaveQuota} className="w-full space-y-5">
            {successMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <FormSectionCard title={`Penyesuaian Kuota Tahun ${selectedYear}`}>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Input
                    label="Hak Cuti Tahunan (Hari)"
                    type="number"
                    required
                    min={0}
                    value={quotaFormData.annualQuota}
                    onChange={(e) =>
                      setQuotaFormData({
                        ...quotaFormData,
                        annualQuota: parseInt(e.target.value, 10) || 0,
                      })
                    }
                  />
                  <Input
                    label="Sisa Cuti Bawaan Tahun Lalu (Carry Forward)"
                    type="number"
                    min={0}
                    value={quotaFormData.carryForward}
                    onChange={(e) =>
                      setQuotaFormData({
                        ...quotaFormData,
                        carryForward: parseInt(e.target.value, 10) || 0,
                      })
                    }
                  />
                  <Input
                    label="Penyesuaian Kuota Tambahan / Bonus (+ / -)"
                    type="number"
                    value={quotaFormData.adjustedQuota}
                    onChange={(e) =>
                      setQuotaFormData({
                        ...quotaFormData,
                        adjustedQuota: parseInt(e.target.value, 10) || 0,
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                    Catatan / Alasan Penyesuaian
                  </label>
                  <Textarea
                    value={quotaFormData.notes}
                    onChange={(e) =>
                      setQuotaFormData({ ...quotaFormData, notes: e.target.value })
                    }
                    className="bg-[#f3f6fa] border-slate-200 rounded-xl text-xs min-h-[90px]"
                  />
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1.5 text-slate-700">
                  <div className="flex justify-between font-semibold text-xs">
                    <span>Total Hak Kuota Baru:</span>
                    <span className="text-blue-700">{totalNewQuota} Hari</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Cuti Tahunan Terpakai:</span>
                    <span className="text-rose-600">{employeeSummary.usedAnnual} Hari</span>
                  </div>
                  <div className="flex justify-between text-[11px] font-bold text-emerald-700 pt-1.5 border-t border-slate-200">
                    <span>Proyeksi Sisa Saldo:</span>
                    <span>{Math.max(0, totalNewQuota - employeeSummary.usedAnnual)} Hari</span>
                  </div>
                </div>
              </div>
            </FormSectionCard>
          </form>
        )}
      </div>

      {activeTab === 'edit' && (
        <FormSaveBar
          type="submit"
          form="cuti-balance-form"
          label="Simpan Kuota"
          loading={isSaving}
        />
      )}
    </div>
  );
}

export default CutiBalancePage;

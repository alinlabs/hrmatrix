import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Download, AlertCircle } from 'lucide-react';
import { db } from '../../db/database';
import { PayrollRuleSeekbarCards } from './payroll-rule-seekbar-cards';
import { recalculatePayrollPeriod } from './payroll-recalc';
import { exportPayrollRecordsToCSV } from './utils-helper';
import {
  PageHeaderTitle,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { FormSectionCard, FormHeaderActions, FormSaveBar } from '../../components/ui';
import { scrollToTop } from '../../components/layout/scroll-to-top';
import { RouteLoadingIndicator } from '../../components/ui/route-loading-indicator';

export function PayrollSettingPage() {
  const navigate = useNavigate();
  const { periodId } = useParams<{ periodId: string }>();

  const period = useLiveQuery(
    () => (periodId ? db.payrollPeriods.get(periodId) : undefined),
    [periodId]
  );
  const records = useLiveQuery(
    () => (periodId ? db.payrollRecords.where('payrollPeriodId').equals(periodId).toArray() : []),
    [periodId]
  );

  const [editPeriodName, setEditPeriodName] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    scrollToTop(false);
  }, []);

  useEffect(() => {
    if (period && !initialized) {
      setEditPeriodName(period.name || `Payroll ${period.month} ${period.year}`);
      setEditStartDate(period.startDate || '');
      setEditEndDate(period.endDate || '');
      setInitialized(true);
    }
  }, [period, initialized]);

  const handleToggleRule = async (ruleId: string, isNowDisabled: boolean) => {
    if (!periodId || !period) return;
    const currentDisabled = period.disabledRuleIds || [];
    const nextDisabled = isNowDisabled
      ? Array.from(new Set([...currentDisabled, ruleId]))
      : currentDisabled.filter((rId) => rId !== ruleId);
    await db.payrollPeriods.update(periodId, { disabledRuleIds: nextDisabled });
    await recalculatePayrollPeriod(periodId, period.startDate, period.endDate, nextDisabled);
  };

  const handleToggleAllRules = async (ruleIds: string[], isNowDisabled: boolean) => {
    if (!periodId || !period) return;
    const currentDisabled = new Set(period.disabledRuleIds || []);
    if (isNowDisabled) {
      ruleIds.forEach((rId) => currentDisabled.add(rId));
    } else {
      ruleIds.forEach((rId) => currentDisabled.delete(rId));
    }
    const nextDisabled = Array.from(currentDisabled);
    await db.payrollPeriods.update(periodId, { disabledRuleIds: nextDisabled });
    await recalculatePayrollPeriod(periodId, period.startDate, period.endDate, nextDisabled);
  };

  const handleExportCSV = async () => {
    if (!records || records.length === 0 || !period) return;
    const employees = await db.employees.toArray();
    exportPayrollRecordsToCSV(records, period, employees);
  };

  const handleDeletePeriod = async () => {
    if (!periodId) return;
    await db.transaction('rw', db.payrollPeriods, db.payrollRecords, async () => {
      await db.payrollRecords.where('payrollPeriodId').equals(periodId).delete();
      await db.payrollPeriods.delete(periodId);
    });
    navigate('/payroll');
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);
    if (!periodId || !period) return;

    if (!editStartDate || !editEndDate) {
      setErrorMsg('Rentang tanggal mulai dan selesai harus diisi.');
      return;
    }
    if (editStartDate > editEndDate) {
      setErrorMsg('Tanggal mulai tidak boleh melebihi tanggal selesai.');
      return;
    }

    setIsSaving(true);
    try {
      await db.payrollPeriods.update(periodId, {
        startDate: editStartDate,
        endDate: editEndDate,
        ...(editPeriodName.trim() ? { name: editPeriodName.trim() } : {}),
      });
      await recalculatePayrollPeriod(periodId, editStartDate, editEndDate);
      navigate(`/payroll/${periodId}`);
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menyimpan perubahan pengaturan payroll.');
    } finally {
      setIsSaving(false);
    }
  };

  if (period === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Pengaturan Payroll"
          subtitle="Konfigurasi periode penggajian"
          onBack={() => navigate(periodId ? `/payroll/${periodId}` : '/payroll')}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat pengaturan payroll..." />
      </div>
    );
  }

  if (!period) {
    return (
      <div className="p-8 text-center text-xs text-rose-500">
        <HideBottomNav />
        Periode payroll tidak ditemukan.
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <HideBottomNav />

      <PageHeaderTitle
        title="Pengaturan Payroll"
        subtitle={(editPeriodName || period.name || `${period.month} ${period.year}`).slice(0, 30)}
        onBack={() => navigate(`/payroll/${periodId}`)}
        hideHamburger={true}
      />

      <FormHeaderActions
        onDelete={() => setConfirmDelete(true)}
        confirmingDelete={confirmDelete}
        onConfirmDelete={handleDeletePeriod}
        onCancelDelete={() => setConfirmDelete(false)}
        deleteDisabled={isSaving}
        deleteTitle="Hapus periode payroll"
      >
        <button
          type="button"
          onClick={handleExportCSV}
          disabled={!records || records.length === 0}
          className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-blue-600 inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40"
          title="Ekspor CSV"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Ekspor CSV</span>
        </button>
      </FormHeaderActions>

      <form id="payroll-setting-form" onSubmit={handleSave} className="w-full space-y-5">
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <FormSectionCard title="Periode & Rentang Cut Off">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                Nama Periode Penggajian <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={editPeriodName}
                onChange={(e) => setEditPeriodName(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-[#f3f6fa]"
                required
              />
            </div>

            <div>
              <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                Tanggal Mulai <span className="text-rose-500">*</span>
              </label>
              <div className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f3f6fa] flex items-center">
                <input
                  type="date"
                  value={editStartDate}
                  onChange={(e) => setEditStartDate(e.target.value)}
                  className="w-full text-xs font-bold text-slate-900 bg-transparent border-none p-0 focus:outline-none focus:ring-0 cursor-pointer"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                Tanggal Selesai <span className="text-rose-500">*</span>
              </label>
              <div className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f3f6fa] flex items-center">
                <input
                  type="date"
                  value={editEndDate}
                  onChange={(e) => setEditEndDate(e.target.value)}
                  className="w-full text-xs font-bold text-slate-900 bg-transparent border-none p-0 focus:outline-none focus:ring-0 cursor-pointer"
                  required
                />
              </div>
            </div>
          </div>
        </FormSectionCard>

        <FormSectionCard title="Komponen Kompensasi">
          <PayrollRuleSeekbarCards
            disabledRuleIds={period.disabledRuleIds || []}
            onToggleRule={handleToggleRule}
            onToggleAllRules={handleToggleAllRules}
          />
        </FormSectionCard>
      </form>

      <FormSaveBar
        type="submit"
        form="payroll-setting-form"
        label="Simpan"
        loading={isSaving}
        loadingLabel="Menyimpan & Menyinkronkan..."
      />
    </div>
  );
}

export default PayrollSettingPage;

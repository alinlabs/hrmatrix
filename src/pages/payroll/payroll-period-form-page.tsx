import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Calendar, AlertCircle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../../db/database';
import { processPayrollRecord } from '../../services/payroll-calculator';
import { INDO_MONTHS_FULL, formatDateIndo, formatYMD } from './utils-helper';
import {
  PageHeaderTitle,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { FormSectionCard, FormHeaderActions, FormSaveBar } from '../../components/ui';
import { scrollToTop } from '../../components/layout/scroll-to-top';
import { RouteLoadingIndicator } from '../../components/ui/route-loading-indicator';

export function PayrollPeriodFormPage() {
  const navigate = useNavigate();
  const { periodId } = useParams<{ periodId?: string }>();
  const isEdit = Boolean(periodId);

  const existingPeriod = useLiveQuery(
    () => (periodId ? db.payrollPeriods.get(periodId) : undefined),
    [periodId]
  );

  const [periodName, setPeriodName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    scrollToTop(false);
  }, []);

  useEffect(() => {
    if (isEdit) {
      if (existingPeriod && !initialized) {
        setPeriodName(existingPeriod.name || '');
        setStartDate(existingPeriod.startDate || '');
        setEndDate(existingPeriod.endDate || '');
        setInitialized(true);
      }
    } else if (!initialized) {
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth();
      const monthName = INDO_MONTHS_FULL[currentMonth];
      setPeriodName(`Payroll ${monthName} ${currentYear}`);
      setStartDate(formatYMD(new Date(currentYear, currentMonth, 1)));
      setEndDate(formatYMD(new Date(currentYear, currentMonth + 1, 0)));
      setInitialized(true);
    }
  }, [isEdit, existingPeriod, initialized]);

  const handleBack = () => {
    if (isEdit && periodId) {
      navigate(`/payroll/${periodId}`);
    } else {
      navigate('/payroll');
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);

    if (!periodName.trim()) {
      setErrorMsg('Nama periode penggajian harus diisi.');
      return;
    }
    if (!startDate || !endDate) {
      setErrorMsg('Tanggal awal dan akhir harus diisi.');
      return;
    }
    if (startDate > endDate) {
      setErrorMsg('Tanggal awal tidak boleh melebihi tanggal akhir.');
      return;
    }

    setIsSubmitting(true);
    try {
      const startParts = startDate.split('-');
      const year = parseInt(startParts[0], 10) || new Date().getFullYear();
      const monthIndex = parseInt(startParts[1], 10) - 1;
      const monthName = INDO_MONTHS_FULL[monthIndex] || 'Januari';

      if (isEdit && periodId) {
        await db.payrollPeriods.update(periodId, {
          name: periodName.trim(),
          month: monthName,
          year,
          startDate,
          endDate,
        });
        navigate(`/payroll/${periodId}`);
      } else {
        const newId = uuidv4();
        await db.payrollPeriods.add({
          id: newId,
          name: periodName.trim(),
          month: monthName,
          year,
          startDate,
          endDate,
          status: 'Draft',
        });

        const activeEmployees = await db.employees
          .where('status')
          .equals('Active')
          .toArray();
        const initialRecords = await Promise.all(
          activeEmployees.map(async (emp) => {
            const record = await processPayrollRecord(emp, {}, startDate);
            return {
              ...record,
              id: uuidv4(),
              payrollPeriodId: newId,
            } as any;
          })
        );

        if (initialRecords.length > 0) {
          await db.payrollRecords.bulkAdd(initialRecords);
        }

        navigate(`/payroll/${newId}`);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menyimpan periode penggajian.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!periodId) return;
    setIsSubmitting(true);
    try {
      await db.transaction('rw', db.payrollPeriods, db.payrollRecords, async () => {
        await db.payrollRecords.where('payrollPeriodId').equals(periodId).delete();
        await db.payrollPeriods.delete(periodId);
      });
      navigate('/payroll');
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menghapus periode penggajian.');
      setIsSubmitting(false);
      setConfirmDelete(false);
    }
  };

  if (isEdit && existingPeriod === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Edit Payroll"
          subtitle="Buat periode penggajian bulanan"
          onBack={handleBack}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat periode penggajian..." />
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <HideBottomNav />

      <PageHeaderTitle
        title={isEdit ? 'Edit Payroll' : 'Periode Payroll Baru'}
        subtitle="Buat periode penggajian bulanan"
        onBack={handleBack}
        hideHamburger={true}
      />

      {isEdit && existingPeriod && (
        <FormHeaderActions
          onDelete={() => setConfirmDelete(true)}
          confirmingDelete={confirmDelete}
          onConfirmDelete={handleDelete}
          onCancelDelete={() => setConfirmDelete(false)}
          deleteDisabled={isSubmitting}
          deleteTitle="Hapus periode payroll"
        />
      )}

      <form id="payroll-period-form" onSubmit={handleSubmit} className="w-full space-y-5">
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <FormSectionCard title="Informasi Periode Penggajian">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                Nama Periode Penggajian <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={periodName}
                onChange={(e) => setPeriodName(e.target.value)}
                className="w-full h-11 px-3.5 text-xs sm:text-sm font-semibold text-slate-900 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-[#f3f6fa] transition-all"
              />
            </div>

            <div>
              <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                Tanggal Mulai <span className="text-rose-500">*</span>
              </label>
              <div className="relative border border-slate-200 rounded-xl bg-[#f3f6fa] px-3.5 h-11 flex items-center justify-between hover:border-blue-400 focus-within:ring-2 focus-within:ring-blue-500 transition-all cursor-pointer">
                <span className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                  {startDate ? formatDateIndo(startDate) : ''}
                </span>
                <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
              </div>
            </div>

            <div>
              <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                Tanggal Selesai <span className="text-rose-500">*</span>
              </label>
              <div className="relative border border-slate-200 rounded-xl bg-[#f3f6fa] px-3.5 h-11 flex items-center justify-between hover:border-blue-400 focus-within:ring-2 focus-within:ring-blue-500 transition-all cursor-pointer">
                <span className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                  {endDate ? formatDateIndo(endDate) : ''}
                </span>
                <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
              </div>
            </div>
          </div>
        </FormSectionCard>
      </form>

      <FormSaveBar
        type="submit"
        form="payroll-period-form"
        label={isEdit ? 'Simpan' : 'Buat Periode Penggajian'}
        loading={isSubmitting}
        loadingLabel="Memproses..."
      />
    </div>
  );
}

export default PayrollPeriodFormPage;

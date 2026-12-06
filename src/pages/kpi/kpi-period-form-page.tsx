import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Calendar, AlertCircle } from 'lucide-react';
import { db } from '../../db/database';
import { createKPIPeriod } from '../../services/kpi-service';
import { useCompany } from '../../context/company-context';
import {
  PageHeaderTitle,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { FormSectionCard, FormHeaderActions, FormSaveBar, RouteLoadingIndicator } from '../../components/ui';
import { INDO_MONTHS_FULL, formatDateIndo, formatYMD } from './utils-helper';
import { scrollToTop } from '../../components/layout/scroll-to-top';

export function KPIPeriodFormPage() {
  const navigate = useNavigate();
  const { periodId } = useParams<{ periodId?: string }>();
  const isEdit = Boolean(periodId);
  const { requireCompanyRegistration } = useCompany();

  const existingPeriod = useLiveQuery(
    () => (periodId ? db.kpiPeriods.get(periodId) : undefined),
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
      setPeriodName(`KPI ${monthName} ${currentYear}`);
      setStartDate(formatYMD(new Date(currentYear, currentMonth, 1)));
      setEndDate(formatYMD(new Date(currentYear, currentMonth + 1, 0)));
      setInitialized(true);
    }
  }, [isEdit, existingPeriod, initialized]);

  const handleBack = () => {
    if (isEdit && periodId) {
      navigate(`/kpi?periodId=${periodId}`);
    } else {
      navigate('/kpi');
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);

    if (
      !requireCompanyRegistration(undefined, {
        title: 'Daftarkan Perusahaan Terlebih Dahulu',
        message: 'Daftarkan profil perusahaan Anda untuk mengelola periode evaluasi KPI.',
      })
    ) {
      return;
    }

    if (!periodName.trim()) {
      setErrorMsg('Nama periode KPI harus diisi.');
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
      if (isEdit && periodId) {
        const parts = startDate.split('-');
        const year = parseInt(parts[0], 10) || new Date().getFullYear();
        const monthIdx = (parseInt(parts[1], 10) || 1) - 1;
        const month = INDO_MONTHS_FULL[monthIdx] || 'Januari';
        await db.kpiPeriods.update(periodId, {
          name: periodName.trim(),
          startDate,
          endDate,
          month,
          year,
        });
        navigate(`/kpi?periodId=${periodId}`);
      } else {
        const created = await createKPIPeriod(periodName.trim(), startDate, endDate);
        navigate(`/kpi?periodId=${created.id}`);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menyimpan periode KPI. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!periodId) return;
    if (
      !requireCompanyRegistration(undefined, {
        title: 'Daftarkan Perusahaan Terlebih Dahulu',
        message: 'Daftarkan profil perusahaan Anda untuk menghapus periode evaluasi KPI.',
      })
    ) {
      return;
    }
    setIsSubmitting(true);
    try {
      await db.transaction('rw', db.kpiPeriods, db.kpiResults, async () => {
        await db.kpiResults.where('periodId').equals(periodId).delete();
        await db.kpiPeriods.delete(periodId);
      });
      navigate('/kpi');
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menghapus periode KPI.');
      setIsSubmitting(false);
      setConfirmDelete(false);
    }
  };

  if (isEdit && existingPeriod === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Edit Periode KPI"
          subtitle="Kelompok evaluasi kinerja"
          onBack={handleBack}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat periode KPI..." />
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <HideBottomNav />

      <PageHeaderTitle
        title={isEdit ? 'Edit Periode KPI' : 'Periode KPI Baru'}
        subtitle="Kelompok evaluasi kinerja"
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
          deleteTitle="Hapus periode KPI"
        />
      )}

      <form id="kpi-period-form" onSubmit={handleSubmit} className="w-full space-y-5">
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <FormSectionCard title="Informasi Periode Evaluasi">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                Nama Periode Evaluasi <span className="text-rose-500">*</span>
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
        form="kpi-period-form"
        label={isEdit ? 'Simpan' : 'Buat Periode KPI'}
        loading={isSubmitting}
      />
    </div>
  );
}

export default KPIPeriodFormPage;

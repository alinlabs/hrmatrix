import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { Settings, Printer, Wallet, Receipt, Shield, HeartPulse, Banknote } from 'lucide-react';
import { StatCard } from '../../components/ui/stat-card';
import { formatCompactRupiah } from '../../utils/format-currency';
import { 
  DesktopHeaderActions, 
  MobileHeaderActions, 
  PageHeaderTitle, 
  HideBottomNav 
} from '../../context/mobile-nav-context';
import { formatRupiah, formatSimpleDateIndo } from './utils-helper';
import { recalculatePayrollPeriod } from './payroll-recalc';
import { RouteLoadingIndicator } from '../../components/ui/route-loading-indicator';

export function PayrollDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isCalculating, setIsCalculating] = useState(false);
  const autoCalculatedRef = useRef(false);

  const period = useLiveQuery(() => db.payrollPeriods.get(id!));
  
  const records = useLiveQuery(async () => {
    if (!id) return [];
    return await db.payrollRecords.where('payrollPeriodId').equals(id).toArray();
  }, [id]);

  useEffect(() => {
    if (!id || !period) return;
    if (records !== undefined && records.length === 0 && !autoCalculatedRef.current && !isCalculating) {
      autoCalculatedRef.current = true;
      setIsCalculating(true);
      recalculatePayrollPeriod(id)
        .catch((err) => console.error('Failed to calculate payroll:', err))
        .finally(() => setIsCalculating(false));
    }
  }, [id, period, records, isCalculating]);

  if (period === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Detail Payroll"
          subtitle="Gambaran Umum & Informasi Payroll"
          onBack={() => navigate('/payroll')}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat data payroll..." />
      </div>
    );
  }
  if (period === null) {
    return (
      <div className="w-full flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
        <HideBottomNav />
        <PageHeaderTitle
          title="Detail Payroll"
          subtitle="Data tidak ditemukan"
          onBack={() => navigate('/payroll')}
          hideHamburger={true}
        />
        <p className="text-xs font-medium text-rose-500">Periode payroll tidak ditemukan.</p>
      </div>
    );
  }

  // 1. Total Karyawan
  const totalEmployees = records?.length || 0;

  // 2. Total Gaji Pokok & Tunjangan
  const totalBasic = records?.reduce((s, r) => s + (r.basicSalary || 0), 0) || 0;
  const totalGross = records?.reduce((s, r) => s + (r.grossSalary || 0), 0) || 0;
  const totalAllowances = Math.max(0, totalGross - totalBasic);

  // 3. Total Pajak Penghasilan (PPh 21)
  const totalTax = records?.reduce((s, r) => s + (r.tax || 0), 0) || 0;

  // 4. Total BPJS Kesehatan
  const totalBpjsKesehatan = records?.reduce((sum, r) => {
    const health = r.deductionsBreakdown?.find(d => 
      d.id === 'ded_bpjs_kesehatan' || 
      d.name.toLowerCase().includes('bpjs kesehatan')
    );
    return sum + (health?.amount || 0);
  }, 0) || 0;

  // 5. Total BPJS Ketenagakerjaan
  const totalBpjsTk = records?.reduce((sum, r) => {
    const tkDeductions = r.deductionsBreakdown?.filter(d => 
      d.id === 'ded_bpjs_jht' || 
      d.id === 'ded_bpjs_jp' || 
      d.name.toLowerCase().includes('bpjs ketenagakerjaan') ||
      d.name.toLowerCase().includes('jht') ||
      d.name.toLowerCase().includes('jp')
    ) || [];
    const sub = tkDeductions.reduce((acc, d) => acc + (d.amount || 0), 0);
    if (sub === 0 && (r.bpjs || 0) > 0) {
      const healthAmt = r.deductionsBreakdown?.find(d => 
        d.id === 'ded_bpjs_kesehatan' || 
        d.name.toLowerCase().includes('bpjs kesehatan')
      )?.amount || 0;
      return sum + Math.max(0, (r.bpjs || 0) - healthAmt);
    }
    return sum + sub;
  }, 0) || 0;

  // 6. Total Pemotongan & Total Take Home Pay
  const totalDeductions = records?.reduce((s, r) => s + (r.totalDeduction || 0), 0) || 0;
  const totalNet = records?.reduce((s, r) => s + (r.netSalary || 0), 0) || 0;
  const totalOtherDeductions = Math.max(0, totalDeductions - totalTax - totalBpjsKesehatan - totalBpjsTk);

  const periodTitle = period.name ? (period.name.toLowerCase().startsWith('payroll') ? period.name : `Payroll ${period.name}`) : `Payroll ${period.month} ${period.year}`;

  const renderHeaderButtons = () => (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={() => window.print()}
        className="h-8 w-8 sm:h-9 sm:w-9 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-blue-600 rounded-lg shadow-2xs transition-all cursor-pointer flex items-center justify-center shrink-0"
        title="Cetak Ringkasan Payroll"
      >
        <Printer className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => navigate(`/payroll/${id}/pengaturan`)}
        className="h-8 w-8 sm:h-9 sm:w-9 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-blue-600 rounded-lg shadow-2xs transition-all cursor-pointer flex items-center justify-center shrink-0"
        title="Pengaturan Periode Payroll"
      >
        <Settings className="w-4 h-4" />
      </button>
    </div>
  );

  return (
    <div className="w-full flex-1 flex flex-col space-y-4 sm:space-y-6">
      <HideBottomNav />

      {/* Tombol Back di Header */}
      <PageHeaderTitle 
        title={periodTitle} 
        subtitle="Gambaran Umum & Informasi Payroll" 
        onBack={() => navigate('/payroll')}
        hideHamburger={true}
      />

      <DesktopHeaderActions>
        {renderHeaderButtons()}
      </DesktopHeaderActions>
      <MobileHeaderActions>
        {renderHeaderButtons()}
      </MobileHeaderActions>

      {/* 5 KARTU FINANSIAL UTAMA */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <StatCard
          title="Total Gaji Dibayarkan"
          mobileTitle="Total Gaji"
          icon={<Wallet className="w-4 h-4 text-emerald-600" />}
          value={formatRupiah(totalGross)}
          mobileValue={formatCompactRupiah(totalGross)}
          valueClassName="font-mono"
        />

        <StatCard
          title="Potongan Pajak PPh 21"
          mobileTitle="Pajak PPh 21"
          icon={<Receipt className="w-4 h-4 text-amber-600" />}
          value={formatRupiah(totalTax)}
          mobileValue={formatCompactRupiah(totalTax)}
          valueClassName="font-mono"
        />

        <StatCard
          title="Iuran BPJS Ketenagakerjaan"
          mobileTitle="BPJS TK"
          icon={<Shield className="w-4 h-4 text-indigo-600" />}
          value={formatRupiah(totalBpjsTk)}
          mobileValue={formatCompactRupiah(totalBpjsTk)}
          valueClassName="font-mono"
        />

        <StatCard
          title="Iuran BPJS Kesehatan"
          mobileTitle="BPJS Kes."
          icon={<HeartPulse className="w-4 h-4 text-cyan-600" />}
          value={formatRupiah(totalBpjsKesehatan)}
          mobileValue={formatCompactRupiah(totalBpjsKesehatan)}
          valueClassName="font-mono"
        />

        <StatCard
          title="Total Take Home Pay"
          mobileTitle="Take Home Pay"
          icon={<Banknote className="w-4 h-4 text-blue-600" />}
          value={formatRupiah(totalNet)}
          mobileValue={formatCompactRupiah(totalNet)}
          className="col-span-2"
          valueClassName="font-mono"
        />
      </div>

      {/* DETAIL SEPUTAR GAMBARAN UMUM PERIODE PAYROLL */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
        {/* Kolom Kiri: Informasi Parameter Payroll */}
        <div className="lg:col-span-1 space-y-3">
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
            <h4 className="font-bold text-sm text-slate-900">Parameter Payroll</h4>
            <button
              type="button"
              onClick={() => navigate(`/payroll/${id}/employees`)}
              className="text-xs text-slate-500 hover:text-blue-600 font-medium transition-colors cursor-pointer"
            >
              Lihat Rincian
            </button>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Rentang Cut Off Awal</span>
              <span className="font-semibold text-slate-800">{formatSimpleDateIndo(period.startDate)}</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Rentang Cut Off Akhir</span>
              <span className="font-semibold text-slate-800">{formatSimpleDateIndo(period.endDate)}</span>
            </div>
            <div className="flex justify-between items-center py-1.5">
              <span className="text-slate-500 font-medium">Jumlah Karyawan</span>
              <span className="font-bold text-blue-600">{totalEmployees} Orang</span>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Rincian Agregat Tunjangan & Pemotongan */}
        <div className="lg:col-span-2 space-y-3">
          <div className="pb-2.5 border-b border-slate-200">
            <h4 className="font-bold text-sm text-slate-900">Rekapitulasi</h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Box Komponen Penghasilan / Gaji */}
            <div className="p-3.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2.5">
              <div className="text-xs font-bold text-emerald-600">
                Gaji & Tunjangan
              </div>
              <div className="space-y-1.5 text-xs divide-y divide-slate-100">
                <div className="flex justify-between py-1 font-medium text-slate-700">
                  <span>Total Gaji Pokok</span>
                  <span className="font-semibold text-slate-900">{formatRupiah(totalBasic)}</span>
                </div>
                <div className="flex justify-between py-1 font-medium text-slate-700">
                  <span>Total Seluruh Tunjangan & Lembur</span>
                  <span className="font-semibold text-emerald-700">+{formatRupiah(totalAllowances)}</span>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-xs font-bold text-slate-900">
                <span>Total Gaji Bruto Dibayarkan</span>
                <span>{formatRupiah(totalGross)}</span>
              </div>
            </div>

            {/* Box Komponen Pemotongan */}
            <div className="p-3.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2.5">
              <div className="text-xs font-bold text-rose-600">
                Potongan
              </div>
              <div className="space-y-1.5 text-xs divide-y divide-slate-100">
                <div className="flex justify-between py-1 font-medium text-slate-700">
                  <span>Pajak Penghasilan (PPh 21)</span>
                  <span className="font-semibold text-rose-600">-{formatRupiah(totalTax)}</span>
                </div>
                <div className="flex justify-between py-1 font-medium text-slate-700">
                  <span>BPJS Kesehatan (1%)</span>
                  <span className="font-semibold text-rose-600">-{formatRupiah(totalBpjsKesehatan)}</span>
                </div>
                <div className="flex justify-between py-1 font-medium text-slate-700">
                  <span>BPJS Ketenagakerjaan (JHT + JP)</span>
                  <span className="font-semibold text-rose-600">-{formatRupiah(totalBpjsTk)}</span>
                </div>
                {totalOtherDeductions > 0 && (
                  <div className="flex justify-between py-1 font-medium text-slate-700">
                    <span>Potongan Lainnya (Absen, Denda, dll)</span>
                    <span className="font-semibold text-rose-600">-{formatRupiah(totalOtherDeductions)}</span>
                  </div>
                )}
              </div>
              <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-xs font-bold text-slate-900">
                <span>Total Pemotongan Gaji</span>
                <span className="text-rose-600">-{formatRupiah(totalDeductions)}</span>
              </div>
            </div>
          </div>

          {/* Progress / Ratio Bar */}
          <div className="pt-2 space-y-1.5">
            <div className="flex justify-between text-[11px] font-medium text-slate-600">
              <span>Rasio Bersih: Gaji Bersih vs Pemotongan</span>
              <span>{totalGross > 0 ? ((totalNet / totalGross) * 100).toFixed(1) : 0}% Diterima Karyawan</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
              <div 
                className="bg-blue-600 h-full transition-all duration-500" 
                style={{ width: `${totalGross > 0 ? (totalNet / totalGross) * 100 : 0}%` }}
                title="Take Home Pay"
              />
              <div 
                className="bg-red-400 h-full transition-all duration-500" 
                style={{ width: `${totalGross > 0 ? (totalDeductions / totalGross) * 100 : 0}%` }}
                title="Total Potongan"
              />
            </div>
            <div className="flex items-center gap-4 text-[10px] text-slate-500 pt-0.5">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-600 inline-block"></span>
                Take Home Pay ({formatRupiah(totalNet)})
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-400 inline-block"></span>
                Potongan Pajak & BPJS ({formatRupiah(totalDeductions)})
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

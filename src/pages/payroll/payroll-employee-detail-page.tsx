import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ChevronRight,
  ChevronDown,
  Download,
  Printer,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { db } from '../../db/database';
import { Button, CurrencyInput, Select, FormSectionCard, FormHeaderActions, FormSaveBar } from '../../components/ui';
import { EmployeeAvatar } from '../../components/ui/employee-avatar';
import { RouteLoadingIndicator } from '../../components/ui/route-loading-indicator';
import {
  PageHeaderTitle,
  PageHeaderSubbar,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { ExtendedPayrollRecord } from './types';
import { formatRupiah, formatSimpleDateIndo } from './utils-helper';
import { getAllowanceCategory } from '../../utils/allowance-classification';
import { processPayrollRecord } from '../../services/payroll-calculator';
import {
  getPositionDetails,
  getPositionDetailsAsync,
  PositionDetails,
} from '../../services/position-service';
import { resolveSalaryGrade } from '../../data/catalogs/job-desk/compensation-catalog';
import { getSalaryGradingConfigSync } from '../../services/salary-grade-service';
import { buildPayslipPdfArtifact } from '../../utils/pdf-generator';
import {
  GeneratedPdfArtifact,
  downloadPdfArtifact,
  printPdfArtifact,
  revokePdfArtifact,
} from '../../utils/pdf-single-source';
import {
  PdfHeaderZoomControls,
  UnifiedPdfPreviewViewer,
} from '../../components/ui/unified-pdf-preview-viewer';
import { scrollToTop } from '../../components/layout/scroll-to-top';

type PayrollEmployeeTab = 'ringkasan' | 'penyesuaian' | 'slip';

export function PayrollEmployeeDetailPage() {
  const navigate = useNavigate();
  const { periodId, recordId } = useParams<{ periodId: string; recordId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = ((): PayrollEmployeeTab => {
    const t = searchParams.get('tab');
    if (t === 'penyesuaian' || t === 'slip') return t;
    return 'ringkasan';
  })();

  const [activeTab, setActiveTab] = useState<PayrollEmployeeTab>(initialTab);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    scrollToTop(false);
  }, [activeTab]);

  const handleTabChange = (tab: PayrollEmployeeTab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'ringkasan' ? {} : { tab }, { replace: true });
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const period = useLiveQuery(
    () => (periodId ? db.payrollPeriods.get(periodId) : undefined),
    [periodId]
  );
  const company = useLiveQuery(() => db.company.toCollection().first(), []);

  const record = useLiveQuery(async () => {
    if (!recordId) return null;
    const r = await db.payrollRecords.get(recordId);
    if (!r) return null;
    const emp = await db.employees.get(r.employeeId);
    const dept = emp?.departmentId ? await db.departments.get(emp.departmentId) : undefined;
    const pos = emp?.positionId ? await db.positions.get(emp.positionId) : undefined;
    return {
      ...r,
      employee: emp,
      departmentName: dept?.name,
      positionName: pos?.name,
    } as ExtendedPayrollRecord;
  }, [recordId]);

  const emp = record?.employee;
  const empId = emp?.id;
  const periodStart = period?.startDate;
  const periodEnd = period?.endDate;

  // Attendance & Leave for Ringkasan tab
  const attendanceRecords =
    useLiveQuery(async () => {
      if (!empId) return [];
      const list = await db.attendance.where('employeeId').equals(empId).toArray();
      if (periodStart && periodEnd) {
        return list.filter((a) => a.date >= periodStart && a.date <= periodEnd);
      }
      return list;
    }, [empId, periodStart, periodEnd]) || [];

  const leaveRecords =
    useLiveQuery(async () => {
      if (!empId) return [];
      const list = await db.leaves.where('employeeId').equals(empId).toArray();
      if (periodStart && periodEnd) {
        return list.filter(
          (l) => l.startDate <= periodEnd && l.endDate >= periodStart && l.status === 'Approved'
        );
      }
      return list;
    }, [empId, periodStart, periodEnd]) || [];

  const cutoffInfo = useMemo(() => {
    if (!periodStart || !periodEnd) {
      return { text: period?.name || '-', days: 0 };
    }
    const start = new Date(periodStart);
    const end = new Date(periodEnd);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return { text: `${periodStart} – ${periodEnd}`, days: 0 };
    }
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return {
      text: `${formatSimpleDateIndo(periodStart)} – ${formatSimpleDateIndo(periodEnd)}`,
      days: diffDays,
    };
  }, [periodStart, periodEnd, period?.name]);

  const absentItems = useMemo(() => {
    const items: { date: string; label: string; badgeColor: string; notes?: string }[] = [];
    attendanceRecords.forEach((att) => {
      const statusLower = (att.status || '').toLowerCase();
      if (statusLower === 'absent' || statusLower === 'alpa') {
        items.push({
          date: att.date,
          label: 'Alpa / Tanpa Keterangan',
          badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
          notes: att.notes,
        });
      } else if (statusLower === 'sick' || statusLower === 'sakit') {
        items.push({
          date: att.date,
          label: 'Sakit',
          badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
          notes: att.notes,
        });
      } else if (
        statusLower === 'leave' ||
        statusLower === 'cuti' ||
        statusLower === 'permit' ||
        statusLower === 'izin'
      ) {
        items.push({
          date: att.date,
          label: att.notes ? `Izin/Cuti (${att.notes})` : 'Izin / Cuti',
          badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
          notes: att.notes,
        });
      }
    });

    leaveRecords.forEach((l) => {
      const isPresent = items.some((i) => i.date >= l.startDate && i.date <= l.endDate);
      if (!isPresent) {
        items.push({
          date: l.startDate === l.endDate ? l.startDate : `${l.startDate} s/d ${l.endDate}`,
          label: `Cuti (${l.leaveType})`,
          badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
          notes: l.reason,
        });
      }
    });

    return items.sort((a, b) => a.date.localeCompare(b.date));
  }, [attendanceRecords, leaveRecords]);

  // --- Adjustment state ---
  const [jobGrade, setJobGrade] = useState('');
  const [basicSalary, setBasicSalary] = useState(0);
  const [posDetails, setPosDetails] = useState<PositionDetails | null>(null);
  const [bonus, setBonus] = useState(0);
  const [commission, setCommission] = useState(0);
  const [otherIncome, setOtherIncome] = useState(0);
  const [overtime, setOvertime] = useState(0);
  const [lateDeduction, setLateDeduction] = useState(0);
  const [loan, setLoan] = useState(0);
  const [advance, setAdvance] = useState(0);
  const [absenceDeduction, setAbsenceDeduction] = useState(0);
  const [otherDeduction, setOtherDeduction] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  const empPositionId = emp?.positionId;
  useEffect(() => {
    let cancelled = false;
    if (!empPositionId) {
      setPosDetails(null);
      return;
    }
    setPosDetails(getPositionDetails(empPositionId));
    getPositionDetailsAsync(empPositionId).then((loaded) => {
      if (!cancelled && loaded) setPosDetails(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [empPositionId]);

  useEffect(() => {
    if (record) {
      setJobGrade(record.jobGrade || record.employee?.jobGrade || '');
      setBasicSalary(record.basicSalary || 0);
      setBonus(record.bonus || 0);
      setCommission(record.commission || 0);
      setOtherIncome(record.otherIncome || 0);
      setOvertime(record.overtime || 0);
      setLateDeduction(record.lateDeduction || 0);
      setLoan(record.loan || 0);
      setAdvance(record.advance || 0);
      setAbsenceDeduction(record.absenceDeduction || 0);
      setOtherDeduction(record.otherDeduction || 0);
    }
  }, [record]);

  const companyGradeFallback = useMemo(() => {
    const cfg = getSalaryGradingConfigSync();
    return cfg.grades.map((g) => ({
      id: g.id,
      grade: g.code,
      label: g.title,
      minMasaKerja: g.minTenure,
      gajiPokok: {
        minimal: g.minSalary,
        standar: g.midSalary,
        maksimal: g.maxSalary,
      },
    }));
  }, []);

  const positionGrades =
    posDetails?.grades && posDetails.grades.length > 0
      ? posDetails.grades
      : companyGradeFallback;

  const matchedGrade = useMemo(() => {
    if (!jobGrade || positionGrades.length === 0) return null;
    return resolveSalaryGrade(positionGrades, jobGrade);
  }, [jobGrade, positionGrades]);

  const effectiveGradeValue = matchedGrade ? matchedGrade.grade : jobGrade;

  const gradeOptions = useMemo(() => {
    const opts = positionGrades.map((g) => ({
      value: g.grade,
      label: g.label ? `${g.grade} — ${g.label}` : g.grade,
      displayLabel: g.label ? `${g.grade} (${g.label})` : g.grade,
      subLabel: g.gajiPokok?.standar
        ? `Mid: Rp ${new Intl.NumberFormat('id-ID').format(g.gajiPokok.standar)}`
        : undefined,
    }));

    if (
      effectiveGradeValue &&
      !opts.some((o) => o.value.toLowerCase() === effectiveGradeValue.toLowerCase())
    ) {
      opts.unshift({
        value: effectiveGradeValue,
        label: effectiveGradeValue,
        displayLabel: effectiveGradeValue,
        subLabel: 'Grade saat ini',
      });
    }
    return opts;
  }, [positionGrades, effectiveGradeValue]);

  const handleGradeSelectChange = (nextGradeVal: string) => {
    const selected = resolveSalaryGrade(positionGrades, nextGradeVal);
    setJobGrade(selected ? selected.grade : nextGradeVal);
    if (selected && selected.gajiPokok?.standar > 0) {
      setBasicSalary(selected.gajiPokok.standar);
    }
  };

  const handleSaveAdjustment = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!record || !record.employee || !periodId) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsSaving(true);
    try {
      const mergedInputs = {
        jobGrade: effectiveGradeValue || undefined,
        basicSalary,
        bonus,
        commission,
        otherIncome,
        overtime,
        lateDeduction,
        loan,
        advance,
        absenceDeduction,
        otherDeduction,
        attendanceDays: record.attendanceDays || 0,
        absentDays: record.absentDays || 0,
        leaveDays: record.leaveDays || 0,
        sickDays: record.sickDays || 0,
        overtimeHours: record.overtimeHours || 0,
      };
      const recalculated = await processPayrollRecord(
        record.employee,
        mergedInputs,
        period?.startDate,
        period?.disabledRuleIds || []
      );
      await db.payrollRecords.update(record.id, {
        ...recalculated,
        id: record.id,
        payrollPeriodId: periodId,
      });
      setSuccessMsg('Penyesuaian gaji berhasil disimpan dan dihitung ulang.');
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menyimpan penyesuaian payroll.');
    } finally {
      setIsSaving(false);
    }
  };

  // --- Payslip PDF state ---
  const [artifact, setArtifact] = useState<GeneratedPdfArtifact | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [zoom, setZoom] = useState(1.0);
  const activeArtifactRef = useRef<GeneratedPdfArtifact | null>(null);

  const generatePayslipArtifact = useCallback(async () => {
    if (activeTab !== 'slip' || !record || !record.employee || !period) return;
    setPdfLoading(true);
    setPdfError(null);
    try {
      const nextArtifact = await buildPayslipPdfArtifact(record, period, company);
      if (activeArtifactRef.current) revokePdfArtifact(activeArtifactRef.current);
      activeArtifactRef.current = nextArtifact;
      setArtifact(nextArtifact);
    } catch (err: any) {
      console.error('Error building payslip PDF artifact:', err);
      setPdfError(err?.message || 'Gagal menyusun PDF slip gaji.');
    } finally {
      setPdfLoading(false);
    }
  }, [activeTab, record, period, company]);

  useEffect(() => {
    if (activeTab === 'slip' && record && record.employee && period) {
      generatePayslipArtifact();
    }
  }, [activeTab, record, period, company, generatePayslipArtifact]);

  useEffect(() => {
    return () => {
      if (activeArtifactRef.current) {
        revokePdfArtifact(activeArtifactRef.current);
        activeArtifactRef.current = null;
      }
    };
  }, []);

  const handleDownloadPdf = () => {
    if (!artifact) return;
    downloadPdfArtifact(artifact);
  };

  const handlePrintPdf = async () => {
    if (!artifact || isPrinting) return;
    setIsPrinting(true);
    try {
      await printPdfArtifact(artifact);
    } catch (err) {
      console.error('Failed to print payslip PDF:', err);
    } finally {
      setIsPrinting(false);
    }
  };

  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleBack = () => {
    navigate(periodId ? `/payroll/${periodId}/employees` : '/payroll');
  };

  if (period === undefined || record === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Rincian Gaji"
          subtitle="Memuat rincian gaji karyawan..."
          onBack={handleBack}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat rincian gaji karyawan..." />
      </div>
    );
  }

  if (!record || !record.employee || !period) {
    return (
      <div className="w-full flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
        <HideBottomNav />
        <PageHeaderTitle
          title="Rincian Gaji"
          subtitle="Data tidak ditemukan"
          onBack={handleBack}
          hideHamburger={true}
        />
        <p className="text-xs text-slate-500">Catatan gaji karyawan tidak ditemukan.</p>
        <Button type="button" variant="outline" onClick={handleBack} className="text-xs rounded-xl">
          Kembali ke Daftar Karyawan
        </Button>
      </div>
    );
  }

  // Breakdown calculations
  const allowances = record.allowancesBreakdown || [];
  const gajiPokokAmount = record.basicSalary || 0;
  const overtimeAmount = record.overtime || 0;
  const totalGajiDanUpah = gajiPokokAmount + overtimeAmount;

  const fixedAllowancesOnly = allowances.filter(
    (a) => getAllowanceCategory(a) === 'Tunjangan Tetap'
  );
  const totalFixedAllowancesOnly = fixedAllowancesOnly.reduce((s, a) => s + (a.amount || 0), 0);

  const variableAllowancesOnly = allowances.filter(
    (a) => getAllowanceCategory(a) === 'Tunjangan Tidak Tetap'
  );
  const totalVariableAllowancesOnly = variableAllowancesOnly.reduce(
    (s, a) => s + (a.amount || 0),
    0
  );

  const bonusAllowances = allowances.filter(
    (a) => getAllowanceCategory(a) === 'Bonus & Insentif'
  );
  const totalBonusAllowances = bonusAllowances.reduce((s, a) => s + (a.amount || 0), 0);

  const deductions = record.deductionsBreakdown || [];
  const customGeneralDeductions = deductions.filter((d) => {
    const n = (d.name || '').toLowerCase();
    const isBpjsKes =
      n.includes('kesehatan') || n.includes('bpjs_kes') || n.includes('bpjs-kesehatan');
    const isBpjsTk =
      n.includes('ketenagakerjaan') ||
      n.includes('bpjs_tk') ||
      n.includes('bpjs-ketenagakerjaan') ||
      n.includes('jht') ||
      n.includes('jp') ||
      n.includes('jkk') ||
      n.includes('jkm');
    const isTax = n.includes('pph') || n.includes('pajak') || n.includes('tax');
    return !isBpjsKes && !isBpjsTk && !isTax;
  });
  const totalCustomGeneralDeductions = customGeneralDeductions.reduce(
    (s, d) => s + (d.amount || 0),
    0
  );

  const bpjsKesehatanDeduction = deductions.find(
    (d) =>
      d.id === 'ded_bpjs_kesehatan' ||
      d.name.toLowerCase().includes('bpjs kesehatan') ||
      d.name.toLowerCase().includes('kesehatan')
  );
  const bpjsKesehatanAmount = bpjsKesehatanDeduction ? bpjsKesehatanDeduction.amount : 0;

  const bpjsTkDeductions = deductions.filter(
    (d) =>
      d.id === 'ded_bpjs_jht' ||
      d.id === 'ded_bpjs_jp' ||
      d.name.toLowerCase().includes('bpjs ketenagakerjaan') ||
      d.name.toLowerCase().includes('jht') ||
      d.name.toLowerCase().includes('jp')
  );
  const totalBpjsTkAmount = bpjsTkDeductions.reduce((s, d) => s + (d.amount || 0), 0);

  const taxAmount = record.tax || 0;
  const totalEarningsCalculated =
    totalGajiDanUpah +
    totalFixedAllowancesOnly +
    totalVariableAllowancesOnly +
    totalBonusAllowances;
  const grossSalary = record.grossSalary || totalEarningsCalculated;
  const totalDeductions =
    record.totalDeduction ||
    totalCustomGeneralDeductions + bpjsKesehatanAmount + totalBpjsTkAmount + taxAmount;
  const netSalary = record.netSalary || grossSalary - totalDeductions;

  const formatNumberOnly = (amt: number) => new Intl.NumberFormat('id-ID').format(amt || 0);

  const renderCategoryRow = (
    key: string,
    title: string,
    total: number,
    tone: 'neutral' | 'income' | 'deduction',
    rows: { label: string; amount: number }[],
    emptyLabel: string
  ) => {
    const isOpen = !!expandedGroups[key];
    const toneClass =
      tone === 'income'
        ? 'text-emerald-700'
        : tone === 'deduction'
        ? 'text-rose-600'
        : 'text-slate-900';

    return (
      <div key={key} className="border-b border-slate-100 last:border-0 py-2.5">
        <button
          type="button"
          onClick={() => toggleGroup(key)}
          className="w-full flex items-start justify-between cursor-pointer py-1 hover:opacity-80 transition-opacity text-left"
        >
          <span className="font-semibold text-slate-800 text-xs sm:text-[13px] leading-snug">
            {title}
          </span>
          <div className="flex items-start gap-2.5 shrink-0 pt-0.5">
            {!isOpen &&
              (total > 0 ? (
                <div className="flex items-center gap-4">
                  <span className="text-slate-500 font-medium text-xs">Rp</span>
                  <span
                    className={`font-bold text-xs sm:text-[13px] min-w-[85px] text-right ${toneClass}`}
                  >
                    {formatNumberOnly(total)}
                  </span>
                </div>
              ) : (
                <span className="font-medium text-slate-400 text-xs min-w-[105px] text-right pr-0.5">
                  -
                </span>
              ))}
            {isOpen ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
            )}
          </div>
        </button>

        {isOpen && (
          <div className="pt-1.5 pb-1 space-y-2 pl-2">
            {rows.length === 0 ? (
              <div className="text-[11px] text-slate-400 italic pl-3.5">{emptyLabel}</div>
            ) : (
              rows.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start justify-between text-xs text-slate-600"
                >
                  <div className="flex items-start gap-2 min-w-0 pr-2">
                    <span className="text-slate-300 shrink-0 mt-0.5">•</span>
                    <span className="line-clamp-2 break-words leading-snug">{item.label}</span>
                  </div>
                  <div className="flex items-start gap-2.5 shrink-0 pt-0.5">
                    <div className="flex items-center gap-4">
                      <span className="text-slate-500 font-medium text-xs">Rp</span>
                      <span className="font-semibold text-slate-800 text-xs min-w-[85px] text-right">
                        {formatNumberOnly(item.amount)}
                      </span>
                    </div>
                    <div className="w-3.5 h-3.5 shrink-0" />
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    );
  };

  const tabs: { id: PayrollEmployeeTab; label: string }[] = [
    { id: 'ringkasan', label: 'Ringkasan' },
    { id: 'penyesuaian', label: 'Penyesuaian' },
    { id: 'slip', label: 'Slip Gaji' },
  ];

  const headerExtraActions =
    activeTab === 'slip' ? (
      <>
        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={!artifact || pdfLoading}
          className="h-8 w-8 sm:h-9 sm:w-auto sm:px-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
          title="Unduh PDF"
        >
          <Download className="w-4 h-4 text-blue-600" />
          <span className="hidden sm:inline">Unduh</span>
        </button>
        <button
          type="button"
          onClick={handlePrintPdf}
          disabled={!artifact || pdfLoading || isPrinting}
          className="h-8 sm:h-9 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-40"
          title="Cetak PDF"
        >
          {isPrinting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Printer className="w-3.5 h-3.5" />
          )}
          <span className="hidden sm:inline">{isPrinting ? 'Menyiapkan...' : 'Cetak'}</span>
        </button>
      </>
    ) : (
      <button
        type="button"
        onClick={() => handleTabChange('slip')}
        className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-blue-600 inline-flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer"
        title="Lihat Slip Gaji"
      >
        <Printer className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Slip Gaji</span>
      </button>
    );

  const accountHolder = (emp?.bankAccountHolder || '').trim();
  const fullName = (emp?.fullName || '').trim();
  const isHolderDifferent =
    accountHolder.length > 0 && accountHolder.toLowerCase() !== fullName.toLowerCase();

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <HideBottomNav />

      <PageHeaderTitle
        title="Rincian Gaji"
        subtitle={(emp?.fullName || 'Karyawan').slice(0, 30)}
        onBack={handleBack}
        hideHamburger={true}
      />

      <FormHeaderActions>{headerExtraActions}</FormHeaderActions>

      <PageHeaderSubbar>
        <div className="flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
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

      <div className="w-full space-y-6">
        {/* Editorial Top Identity & Take Home Pay Header */}
        <div className="pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <EmployeeAvatar employee={emp as any} name={emp?.fullName} size="lg" />
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-slate-500 truncate">
                {record.positionName || emp?.positionId || 'Staff'}
                {record.jobGrade || emp?.jobGrade
                  ? ` • ${record.jobGrade || emp?.jobGrade}`
                  : ''}
                {record.departmentName ? ` • ${record.departmentName}` : ''}
              </p>
              <h2 className="font-bold text-slate-900 text-lg sm:text-xl truncate leading-tight mt-0.5">
                {emp?.fullName || 'Karyawan'}
              </h2>
            </div>
          </div>

          <div className="sm:text-right shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              Take Home Pay
            </span>
            <span className="text-xl sm:text-2xl font-black text-slate-900 tabular-nums">
              {formatRupiah(netSalary)}
            </span>
            <div className="text-xs text-slate-500 mt-0.5 flex sm:justify-end items-center gap-3 tabular-nums">
              <span>
                Bruto: <strong className="text-slate-800">{formatRupiah(grossSalary)}</strong>
              </span>
              <span>
                Potongan:{' '}
                <strong className="text-rose-600">-{formatRupiah(totalDeductions)}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* TAB 1: RINGKASAN */}
        {activeTab === 'ringkasan' && (
          <div className="space-y-6">
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4 pb-5 border-b border-slate-200">
              <div className="min-w-0">
                <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                  Periode Payroll
                </dt>
                <dd
                  className="mt-1 text-sm font-bold text-slate-900 truncate tabular-nums"
                  title={cutoffInfo.text}
                >
                  {cutoffInfo.text}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                  Durasi Periode
                </dt>
                <dd className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                  {cutoffInfo.days > 0 ? `${cutoffInfo.days} Hari Kalender` : '28 Hari Kalender'}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                  Ketidakhadiran
                </dt>
                <dd className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                  {absentItems.length > 0 ? `${absentItems.length} Hari` : '0 Hari'}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                  Rekening Pembayaran
                </dt>
                <dd className="mt-1 text-sm font-bold text-slate-900 flex flex-wrap items-baseline gap-x-2">
                  <span>{emp?.bankName || 'BCA'}</span>
                  <span className="font-mono text-xs sm:text-sm">{emp?.bankAccount || '-'}</span>
                  {isHolderDifferent && (
                    <span className="text-[11px] font-normal text-slate-500">
                      (a.n. {emp?.bankAccountHolder})
                    </span>
                  )}
                </dd>
              </div>
            </dl>

            {absentItems.length > 0 && (
              <section className="pb-5 border-b border-slate-200">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
                  Catatan Ketidakhadiran ({absentItems.length} Hari)
                </h3>
                <div className="divide-y divide-slate-200 border-y border-slate-200">
                  {absentItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between py-2.5 text-xs gap-3"
                    >
                      <span className="font-medium text-slate-800">
                        {formatSimpleDateIndo(item.date)}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border shrink-0 ${item.badgeColor}`}
                      >
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="space-y-2">
              <div className="pb-2.5 border-b border-slate-200">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Komponen Gaji &amp; Potongan
                </h3>
              </div>
              <div>
                {renderCategoryRow(
                  'gaji',
                  'Gaji & Upah',
                  totalGajiDanUpah,
                  'neutral',
                  [
                    {
                      label: `Gaji Pokok${
                        record.jobGrade || emp?.jobGrade
                          ? ` (${record.jobGrade || emp?.jobGrade})`
                          : ''
                      }`,
                      amount: gajiPokokAmount,
                    },
                    { label: 'Upah Lembur', amount: overtimeAmount },
                  ],
                  'Tidak ada data gaji'
                )}
                {renderCategoryRow(
                  'fixed',
                  'Tunjangan Tetap',
                  totalFixedAllowancesOnly,
                  'income',
                  fixedAllowancesOnly.map((a) => ({ label: a.name, amount: a.amount })),
                  'Tidak ada tunjangan tetap'
                )}
                {renderCategoryRow(
                  'variable',
                  'Tunjangan Tidak Tetap',
                  totalVariableAllowancesOnly,
                  'income',
                  variableAllowancesOnly.map((a) => ({ label: a.name, amount: a.amount })),
                  'Tidak ada tunjangan tidak tetap'
                )}
                {renderCategoryRow(
                  'bonus',
                  'Bonus & Insentif',
                  totalBonusAllowances,
                  'income',
                  bonusAllowances.map((a) => ({ label: a.name, amount: a.amount })),
                  'Tidak ada bonus/insentif'
                )}
                {renderCategoryRow(
                  'generalDeduction',
                  'Potongan Umum',
                  totalCustomGeneralDeductions,
                  'deduction',
                  customGeneralDeductions.map((d) => ({ label: d.name, amount: d.amount })),
                  'Tidak ada potongan umum'
                )}
                {renderCategoryRow(
                  'bpjsKes',
                  'BPJS Kesehatan',
                  bpjsKesehatanAmount,
                  'deduction',
                  [{ label: 'BPJS Kesehatan (1% Karyawan)', amount: bpjsKesehatanAmount }],
                  'Tidak ada potongan BPJS Kesehatan'
                )}
                {renderCategoryRow(
                  'bpjsTk',
                  'BPJS Ketenagakerjaan',
                  totalBpjsTkAmount,
                  'deduction',
                  bpjsTkDeductions.map((d) => ({ label: d.name, amount: d.amount })),
                  'Tidak ada potongan BPJS TK'
                )}
                {renderCategoryRow(
                  'pajak',
                  'Pajak Penghasilan (PPh 21)',
                  taxAmount,
                  'deduction',
                  [
                    {
                      label: `PPh 21 TER (${emp?.taxStatus || 'TK/0'})`,
                      amount: taxAmount,
                    },
                  ],
                  'Tidak ada potongan PPh 21'
                )}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: PENYESUAIAN */}
        {activeTab === 'penyesuaian' && (
          <form id="payroll-adjustment-form" onSubmit={handleSaveAdjustment} className="space-y-5 w-full">
            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <FormSectionCard title="Grade & Gaji Pokok">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Grade / Golongan Gaji"
                  value={effectiveGradeValue}
                  onChange={(e) => handleGradeSelectChange(e.target.value)}
                  options={gradeOptions}
                />
                <CurrencyInput
                  label="Gaji Pokok (Berdasarkan Grade)"
                  value={basicSalary}
                  onChange={(e) => setBasicSalary(Number(e.target.value))}
                  placeholder=""
                />
              </div>
            </FormSectionCard>

            <FormSectionCard title="Penyesuaian Tambahan / Penghasilan">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <CurrencyInput
                  label="Uang Lembur (Overtime)"
                  value={overtime}
                  onChange={(e) => setOvertime(Number(e.target.value))}
                  placeholder=""
                />
                <CurrencyInput
                  label="Bonus & Insentif"
                  value={bonus}
                  onChange={(e) => setBonus(Number(e.target.value))}
                  placeholder=""
                />
                <CurrencyInput
                  label="Komisi Penjualan"
                  value={commission}
                  onChange={(e) => setCommission(Number(e.target.value))}
                  placeholder=""
                />
                <CurrencyInput
                  label="Pendapatan Lain-lain"
                  value={otherIncome}
                  onChange={(e) => setOtherIncome(Number(e.target.value))}
                  placeholder=""
                />
              </div>
            </FormSectionCard>

            <FormSectionCard title="Penyesuaian Pemotongan / Denda">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <CurrencyInput
                  label="Potongan Absen / Alpa"
                  value={absenceDeduction}
                  onChange={(e) => setAbsenceDeduction(Number(e.target.value))}
                  placeholder=""
                />
                <CurrencyInput
                  label="Potongan Keterlambatan"
                  value={lateDeduction}
                  onChange={(e) => setLateDeduction(Number(e.target.value))}
                  placeholder=""
                />
                <CurrencyInput
                  label="Cicilan Kasbon / Pinjaman"
                  value={loan}
                  onChange={(e) => setLoan(Number(e.target.value))}
                  placeholder=""
                />
                <CurrencyInput
                  label="Potongan Uang Muka (Advance)"
                  value={advance}
                  onChange={(e) => setAdvance(Number(e.target.value))}
                  placeholder=""
                />
                <div className="sm:col-span-2 lg:col-span-2">
                  <CurrencyInput
                    label="Potongan Lain-lain"
                    value={otherDeduction}
                    onChange={(e) => setOtherDeduction(Number(e.target.value))}
                    placeholder=""
                  />
                </div>
              </div>
            </FormSectionCard>
          </form>
        )}

        {/* TAB 3: SLIP GAJI PDF */}
        {activeTab === 'slip' && (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col min-h-[70vh] shadow-2xs">
            <div className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70">
              <div className="text-xs text-slate-600 font-medium">
                Periode: <strong className="text-slate-900">{period.name || `${period.month} ${period.year}`}</strong>{' '}
                ({period.startDate} s/d {period.endDate})
              </div>
              <PdfHeaderZoomControls
                zoom={zoom}
                onZoomChange={setZoom}
                disabled={!artifact || pdfLoading}
              />
            </div>
            <div className="flex-1 flex flex-col min-h-[62vh]">
              <UnifiedPdfPreviewViewer
                artifact={artifact}
                loading={pdfLoading}
                error={pdfError}
                onRetry={generatePayslipArtifact}
                zoom={zoom}
              />
            </div>
          </div>
        )}
      </div>

      {activeTab === 'penyesuaian' && (
        <FormSaveBar
          type="submit"
          form="payroll-adjustment-form"
          label="Simpan"
          loading={isSaving}
        />
      )}
    </div>
  );
}

export default PayrollEmployeeDetailPage;

import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { CheckCircle2, AlertCircle, Printer, Pencil } from 'lucide-react';
import { db } from '../../db/database';
import {
  calculateGrade,
  DEFAULT_KPI_RULES,
  ensureKPIRulesAndTemplates,
} from '../../services/kpi-service';
import { KPIRuleConfig } from './types';
import { EmployeeAvatar } from '../../components/ui/employee-avatar';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
  HideBottomNav,
  MobileBottomBar,
} from '../../context/mobile-nav-context';
import { Button, RouteLoadingIndicator } from '../../components/ui';
import { scrollToTop } from '../../components/layout/scroll-to-top';

export function KPIResultDetailPage() {
  const navigate = useNavigate();
  const { periodId, resultId } = useParams<{ periodId: string; resultId: string }>();
  const [rules, setRules] = useState<KPIRuleConfig>(DEFAULT_KPI_RULES);

  useEffect(() => {
    scrollToTop(false);
    ensureKPIRulesAndTemplates()
      .then((res) => {
        if (res?.rules) setRules(res.rules);
      })
      .catch(console.error);
  }, []);

  const result = useLiveQuery(
    () => (resultId ? db.kpiResults.get(resultId) : undefined),
    [resultId]
  );
  const period = useLiveQuery(
    () => (periodId ? db.kpiPeriods.get(periodId) : undefined),
    [periodId]
  );
  const employee = useLiveQuery(
    () => (result?.employeeId ? db.employees.get(result.employeeId) : undefined),
    [result?.employeeId]
  );
  const position = useLiveQuery(
    () => (employee?.positionId ? db.positions.get(employee.positionId) : undefined),
    [employee?.positionId]
  );

  const handleBack = () => {
    if (periodId) {
      navigate(`/kpi?periodId=${periodId}`);
    } else {
      navigate('/kpi');
    }
  };

  const handleEdit = () => {
    if (periodId && result?.employeeId) {
      navigate(`/kpi/${periodId}/input/${result.employeeId}`);
    }
  };

  if (result === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Hasil KPI"
          subtitle="Rincian evaluasi kinerja"
          onBack={handleBack}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat detail hasil KPI..." />
      </div>
    );
  }

  if (!result || !employee) {
    return (
      <div className="w-full flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
        <HideBottomNav />
        <PageHeaderTitle
          title="Hasil KPI"
          subtitle="Data tidak ditemukan"
          onBack={handleBack}
          hideHamburger={true}
        />
        <p className="text-xs text-slate-500">Data hasil evaluasi KPI tidak ditemukan.</p>
        <Button type="button" onClick={handleBack} variant="outline" className="text-xs rounded-xl">
          Kembali ke Periode KPI
        </Button>
      </div>
    );
  }

  const gradeRule = calculateGrade(result.score, rules.grades);
  const isPassing = result.score >= rules.passingScore;

  const headerActions = (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => window.print()}
        className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
        title="Cetak / Unduh"
      >
        <Printer className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={handleEdit}
        className="h-8 sm:h-9 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
        title="Edit Nilai"
      >
        <Pencil className="w-3.5 h-3.5" />
        <span>Edit</span>
      </button>
    </div>
  );

  return (
    <div className="w-full flex-1 flex flex-col space-y-4 sm:space-y-5 pb-24 sm:pb-8">
      <HideBottomNav />

      <PageHeaderTitle
        title="Hasil Evaluasi KPI"
        subtitle={(period?.name || 'Detail Skor Kinerja').slice(0, 30)}
        onBack={handleBack}
        hideHamburger={true}
      />

      <DesktopHeaderActions>{headerActions}</DesktopHeaderActions>
      <MobileHeaderActions>{headerActions}</MobileHeaderActions>

      <div className="w-full space-y-6 text-xs">
        {/* Editorial Identity & Score Band */}
        <div className="pb-6 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-3.5 min-w-0">
            <EmployeeAvatar employee={employee as any} name={employee.fullName} size="lg" />
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-extrabold text-base sm:text-xl text-slate-900 truncate">
                  {employee.fullName}
                </h2>
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${gradeRule.color}`}
                >
                  Grade {result.grade || gradeRule.grade}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500">
                {position?.name || 'Staf'} • ID: <span className="font-mono">{employee.employeeId}</span> • Periode:{' '}
                <span className="font-semibold text-slate-800">{period?.name || result.periodId}</span> • Evaluator: {result.evaluatorId || 'HR'}
              </p>
              <div className="text-xs font-semibold pt-0.5">
                {isPassing ? (
                  <span className="text-emerald-700 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Memenuhi Standar Kelulusan (Min. {rules.passingScore} Skor)
                  </span>
                ) : (
                  <span className="text-rose-700 inline-flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Di Bawah Standar Kelulusan (Min. {rules.passingScore} Skor)
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex sm:items-center lg:flex-col lg:items-end justify-between gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 shrink-0">
            <div>
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider lg:text-right">
                Total Skor Akhir KPI
              </div>
              <div className="text-3xl sm:text-4xl font-black text-slate-900 tabular-nums mt-0.5 lg:text-right">
                {result.score} <span className="text-sm font-bold text-slate-400">Skor</span>
              </div>
            </div>
            <div className="text-xs font-semibold text-slate-600 lg:text-right">
              {result.gradeLabel || gradeRule.label}
            </div>
          </div>
        </div>

        {/* Indicators Breakdown */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Rincian Indikator Kinerja
            </h3>
            <span className="text-[11px] text-slate-500 font-medium tabular-nums">
              {result.items?.length || 0} Indikator
            </span>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
            <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 text-[11px] font-bold text-slate-500 grid grid-cols-12 gap-2 uppercase tracking-wider">
              <div className="col-span-6">Indikator KPI</div>
              <div className="col-span-3 text-center">Nilai Skor</div>
              <div className="col-span-3 text-right">Skor Terbobot</div>
            </div>

            <div className="divide-y divide-slate-100">
              {result.items?.map((it, idx) => (
                <div
                  key={idx}
                  className="px-4 py-3.5 bg-white hover:bg-slate-50/50 transition-colors grid grid-cols-12 gap-2 items-center"
                >
                  <div className="col-span-6 min-w-0">
                    <div className="font-semibold text-xs sm:text-sm text-slate-900">{it.kpiName}</div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                      <span className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-600 font-medium">
                        {it.category}
                      </span>
                      <span className="tabular-nums">
                        Bobot: <strong className="text-slate-700">{it.weight}%</strong>
                      </span>
                    </div>
                  </div>

                  <div className="col-span-3 text-center font-bold text-slate-900 text-xs sm:text-sm tabular-nums">
                    {it.actual}{' '}
                    <span className="text-[10px] font-medium text-slate-400">Skor</span>
                  </div>

                  <div className="col-span-3 text-right font-black text-blue-700 text-xs sm:text-sm tabular-nums">
                    {it.weightedScore}{' '}
                    <span className="text-[10px] font-semibold text-slate-400">Skor</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {result.notes && (
          <section className="p-4 bg-amber-50/60 border border-amber-200/80 rounded-xl space-y-1">
            <div className="font-bold text-amber-900 text-xs">
              Catatan Evaluator / Saran Pengembangan
            </div>
            <p className="text-amber-800 text-xs leading-relaxed">{result.notes}</p>
          </section>
        )}

        <div className="text-[11px] text-slate-400 pt-3 border-t border-slate-200 flex justify-between tabular-nums">
          <span>Tanggal Penilaian: {result.evaluatedAt || '-'}</span>
          <span className="font-mono">ID Catatan: {result.id.slice(0, 8)}</span>
        </div>
      </div>

      <MobileBottomBar>
        <Button
          type="button"
          onClick={handleEdit}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm py-3 rounded-xl shadow-xs cursor-pointer"
        >
          Edit Penilaian KPI
        </Button>
      </MobileBottomBar>
    </div>
  );
}

export default KPIResultDetailPage;

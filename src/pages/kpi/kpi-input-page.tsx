import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Sparkles,
  Info,
  Plus,
  Minus,
  Star,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../../db/database';
import { Button, Input, Textarea, FormSectionCard, FormHeaderActions, FormSaveBar, RouteLoadingIndicator } from '../../components/ui';
import {
  KPIResult,
  KPIItemResult,
  KPIScoringInputType,
  KPIGradeStrategy,
  KPIRuleConfig,
} from './types';
import {
  calculateGrade,
  calculateEmployeeAttendanceScore,
  DEFAULT_KPI_RULES,
  ensureKPIRulesAndTemplates,
} from '../../services/kpi-service';
import { generateAutoEvaluationNote } from './utils-helper';
import { EmployeeAvatar } from '../../components/ui/employee-avatar';
import { useCompany } from '../../context/company-context';
import {
  PageHeaderTitle,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';

export function KPIInputPage() {
  const navigate = useNavigate();
  const { periodId, employeeId } = useParams<{ periodId: string; employeeId: string }>();
  const { requireCompanyRegistration, company } = useCompany();

  const [rules, setRules] = useState<KPIRuleConfig>(DEFAULT_KPI_RULES);
  const [isAutoNotes, setIsAutoNotes] = useState(true);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [autoAttendanceLoading, setAutoAttendanceLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [initializedKey, setInitializedKey] = useState<string | null>(null);

  const [inputType, setInputType] = useState<KPIScoringInputType>(
    () => (localStorage.getItem('kpi_scoring_mode') as KPIScoringInputType) || 'MANUAL'
  );
  const [gradeStrategy] = useState<KPIGradeStrategy>(
    () => (localStorage.getItem('kpi_grade_strategy') as KPIGradeStrategy) || 'MAX'
  );

  useEffect(() => {
    scrollToTop(false);
    ensureKPIRulesAndTemplates()
      .then((res) => {
        if (res?.rules) setRules(res.rules);
      })
      .catch(console.error);
  }, []);

  const period = useLiveQuery(
    () => (periodId ? db.kpiPeriods.get(periodId) : undefined),
    [periodId]
  );
  const employee = useLiveQuery(
    () => (employeeId ? db.employees.get(employeeId) : undefined),
    [employeeId]
  );
  const position = useLiveQuery(
    () => (employee?.positionId ? db.positions.get(employee.positionId) : undefined),
    [employee?.positionId]
  );
  const templates = useLiveQuery(() => db.kpiTemplates.toArray(), []);
  const existingResult = useLiveQuery(async () => {
    if (!periodId || !employeeId) return null;
    const periodResults = await db.kpiResults.where('periodId').equals(periodId).toArray();
    return periodResults.find((r) => r.employeeId === employeeId) || null;
  }, [periodId, employeeId]);

  const activeGeneralTemplates = useMemo(
    () => (templates || []).filter((t) => t.category === 'Umum' || t.isGeneral || !t.category),
    [templates]
  );

  const [items, setItems] = useState<
    {
      templateId: string;
      kpiName: string;
      category: 'Umum' | 'Bidang' | 'Khusus';
      weight: number;
      unit: string;
      target: number;
      actual: number | null;
      minimumScore: number;
      measurementBase?: string;
      description?: string;
      isAttendance?: boolean;
    }[]
  >([]);

  const [expandedInfo, setExpandedInfo] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (!employee || !period || templates === undefined || existingResult === undefined) return;
    const key = `${period.id}:${employee.id}:${existingResult?.id || 'new'}:${templates.length}`;
    if (initializedKey === key) return;

    if (existingResult && existingResult.items && existingResult.items.length > 0) {
      setItems(
        existingResult.items.map((i) => {
          const matchedTpl = templates.find(
            (t) => t.id === i.templateId || t.name.toLowerCase() === i.kpiName.toLowerCase()
          );
          return {
            templateId: i.templateId,
            kpiName: i.kpiName,
            category: i.category || matchedTpl?.category || 'Umum',
            weight: i.weight,
            unit: i.unit || 'Skor',
            target: i.target || 100,
            minimumScore: matchedTpl?.minimumScore || 70,
            measurementBase: matchedTpl?.measurementBase,
            description: matchedTpl?.description,
            actual:
              i.actual !== undefined && i.actual !== null
                ? Math.min(100, Math.max(0, Number(i.actual)))
                : null,
            isAttendance:
              i.kpiName.toLowerCase().includes('hadir') ||
              i.kpiName.toLowerCase().includes('absensi') ||
              i.kpiName.toLowerCase().includes('disiplin'),
          };
        })
      );
      if (existingResult.notes) {
        setNotes(existingResult.notes);
        setIsAutoNotes(false);
      } else {
        setIsAutoNotes(true);
        setNotes('');
      }
    } else {
      const defaultItems = activeGeneralTemplates.map((t) => ({
        templateId: t.id,
        kpiName: t.name,
        category: t.category || 'Umum',
        weight: t.weight || 20,
        unit: 'Skor',
        target: 100,
        minimumScore: t.minimumScore || 70,
        measurementBase: t.measurementBase,
        description: t.description,
        actual: null,
        isAttendance:
          t.name.toLowerCase().includes('hadir') ||
          t.name.toLowerCase().includes('absensi') ||
          t.name.toLowerCase().includes('disiplin'),
      }));
      setItems(defaultItems);
      setIsAutoNotes(true);
      setNotes('');
    }

    setExpandedInfo({});
    setInitializedKey(key);
  }, [employee, period, templates, existingResult, activeGeneralTemplates, initializedKey]);

  const handleBack = () => {
    if (periodId) {
      navigate(`/kpi?periodId=${periodId}`);
    } else {
      navigate('/kpi');
    }
  };

  const handleChangeMode = (mode: KPIScoringInputType) => {
    setInputType(mode);
    localStorage.setItem('kpi_scoring_mode', mode);
  };

  const handleActualScoreChange = (index: number, val: number | null) => {
    const updated = [...items];
    if (val === null || isNaN(val)) {
      updated[index].actual = null;
    } else {
      updated[index].actual = Math.min(100, Math.max(0, val));
    }
    setItems(updated);
  };

  const handleAutoFetchAttendance = async (index: number) => {
    if (!employee || !period) return;
    setAutoAttendanceLoading(true);
    try {
      const res = await calculateEmployeeAttendanceScore(
        employee.id,
        period.startDate,
        period.endDate
      );
      const updated = [...items];
      updated[index].actual = Math.min(100, Math.max(0, res.score));
      setItems(updated);
    } catch (err) {
      console.error(err);
    } finally {
      setAutoAttendanceLoading(false);
    }
  };

  const hasAnyScoreFilled = items.some((i) => i.actual !== null && i.actual !== undefined);

  const computedItemsResult: KPIItemResult[] = items.map((item) => {
    const directScore =
      item.actual !== null && item.actual !== undefined
        ? Math.min(100, Math.max(0, Number(item.actual)))
        : 0;
    const weightedScore = Math.round(((directScore * item.weight) / 100) * 100) / 100;

    return {
      templateId: item.templateId,
      kpiName: item.kpiName,
      category: item.category,
      weight: item.weight,
      unit: 'Skor',
      target: 100,
      actual: directScore,
      score: directScore,
      weightedScore,
    };
  });

  const totalWeight = items.reduce((sum, i) => sum + i.weight, 0);
  const totalScore =
    hasAnyScoreFilled && totalWeight > 0
      ? Math.round(
          computedItemsResult.reduce((sum, i) => sum + i.weightedScore, 0) *
            (100 / totalWeight) *
            100
        ) / 100
      : 0;

  const currentGradeRule = hasAnyScoreFilled
    ? calculateGrade(totalScore, rules.grades)
    : { grade: '-', label: 'Belum Dinilai', color: 'text-slate-400 bg-slate-100 border-slate-200' };

  const handleToggleAutoNotes = () => {
    const nextState = !isAutoNotes;
    setIsAutoNotes(nextState);
    if (!nextState) {
      setNotes('');
    } else if (hasAnyScoreFilled) {
      setNotes(
        generateAutoEvaluationNote(
          currentGradeRule.grade,
          totalScore,
          employee?.fullName,
          company?.name
        )
      );
    } else {
      setNotes('');
    }
  };

  useEffect(() => {
    if (isAutoNotes) {
      if (hasAnyScoreFilled) {
        setNotes(
          generateAutoEvaluationNote(
            currentGradeRule.grade,
            totalScore,
            employee?.fullName,
            company?.name
          )
        );
      } else {
        setNotes('');
      }
    }
  }, [isAutoNotes, totalScore, currentGradeRule.grade, hasAnyScoreFilled, employee, company]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);

    if (
      !requireCompanyRegistration(undefined, {
        title: 'Daftarkan Perusahaan Terlebih Dahulu',
        message:
          'Anda sedang dalam mode eksplorasi. Daftarkan profil perusahaan Anda untuk menyimpan penilaian KPI.',
      })
    ) {
      return;
    }

    if (!employee || !period) return;

    const finalGradeRule = calculateGrade(totalScore, rules.grades);
    setIsSubmitting(true);
    try {
      const evalRecord: KPIResult = {
        id: existingResult?.id || uuidv4(),
        employeeId: employee.id,
        periodId: period.id,
        items: computedItemsResult,
        score: totalScore,
        grade: finalGradeRule.grade,
        gradeLabel: finalGradeRule.label,
        evaluatorId: 'HR Manager',
        notes: notes.trim(),
        evaluatedAt: new Date().toISOString().split('T')[0],
      };

      await db.kpiResults.put(evalRecord);
      navigate(`/kpi?periodId=${period.id}`);
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menyimpan evaluasi KPI. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteResult = async () => {
    if (!existingResult || !period) return;
    if (
      !requireCompanyRegistration(undefined, {
        title: 'Daftarkan Perusahaan Terlebih Dahulu',
        message: 'Daftarkan profil perusahaan Anda untuk menghapus penilaian KPI.',
      })
    ) {
      return;
    }
    setIsSubmitting(true);
    try {
      await db.kpiResults.delete(existingResult.id);
      navigate(`/kpi?periodId=${period.id}`);
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menghapus penilaian KPI.');
      setIsSubmitting(false);
      setConfirmDelete(false);
    }
  };

  if (period === undefined || employee === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Penilaian KPI"
          subtitle="Formulir evaluasi kinerja"
          onBack={handleBack}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat formulir penilaian KPI..." />
      </div>
    );
  }

  if (!period || !employee) {
    return (
      <div className="w-full flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
        <HideBottomNav />
        <PageHeaderTitle
          title="Penilaian KPI"
          subtitle="Data tidak ditemukan"
          onBack={handleBack}
          hideHamburger={true}
        />
        <p className="text-xs text-slate-500">Data karyawan atau periode KPI tidak ditemukan.</p>
        <Button type="button" onClick={handleBack} variant="outline" className="text-xs rounded-xl">
          Kembali ke KPI
        </Button>
      </div>
    );
  }

  const generalItems = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item.category === 'Umum');

  const specificItems = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item.category !== 'Umum');

  const renderIndicatorCard = (item: (typeof items)[0], idx: number) => {
    const minScoreVal = item.minimumScore || 70;
    const isScoreFilled = item.actual !== null && item.actual !== undefined;
    const currentActual = isScoreFilled ? item.actual : 0;
    const isBelowMin = isScoreFilled && (currentActual ?? 0) < minScoreVal;
    const isInfoActive = !!expandedInfo[idx];

    return (
      <div
        key={item.templateId || idx}
        className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:border-slate-300 transition-all space-y-3"
      >
        <div className="flex items-center justify-between gap-3">
          <h4 className="font-bold text-xs sm:text-sm text-slate-900 leading-snug">
            {item.kpiName}
          </h4>

          <button
            type="button"
            onClick={() => setExpandedInfo((prev) => ({ ...prev, [idx]: !prev[idx] }))}
            title={
              isInfoActive
                ? 'Sembunyikan rincian indikator'
                : 'Lihat deskripsi, skor minimum, bobot & dasar pengukuran'
            }
            className="p-1 text-slate-400 hover:text-blue-600 transition-colors cursor-pointer shrink-0"
          >
            <Info
              className={`w-4 h-4 transition-colors ${
                isInfoActive ? 'text-blue-600' : 'text-slate-400 hover:text-blue-600'
              }`}
            />
          </button>
        </div>

        {isInfoActive && (
          <div className="space-y-2.5 pt-0.5 text-xs">
            {item.description && (
              <p className="text-xs text-slate-600 leading-relaxed font-normal">
                {item.description}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="bg-slate-50/70 p-2.5 rounded-xl border border-slate-200/80 text-center">
                <div className="text-[10px] text-slate-400 font-medium">Skor Minimum</div>
                <div className="font-bold text-slate-900 text-xs mt-0.5">{minScoreVal}</div>
              </div>
              <div className="bg-slate-50/70 p-2.5 rounded-xl border border-slate-200/80 text-center">
                <div className="text-[10px] text-slate-400 font-medium">Bobot Indikator</div>
                <div className="font-bold text-slate-900 text-xs mt-0.5">{item.weight}%</div>
              </div>
            </div>

            <div className="bg-slate-50/70 p-2.5 rounded-xl border border-slate-200/80 text-center">
              <div className="text-[10px] text-slate-400 font-medium">Dasar Pengukuran</div>
              <div className="font-bold text-slate-800 text-xs mt-0.5 leading-snug">
                {item.measurementBase || 'Evaluasi Supervisi & Kinerja'}
              </div>
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-slate-100/80">
          {inputType === 'LIKERT' && (
            <div className="py-1">
              <div className="flex items-center justify-between gap-1 sm:gap-2">
                <div className="flex items-center gap-2 sm:gap-3 flex-1">
                  {[
                    { stars: 1, val: 20, title: '1 Bintang (20 Skor)' },
                    { stars: 2, val: 40, title: '2 Bintang (40 Skor)' },
                    { stars: 3, val: 60, title: '3 Bintang (60 Skor)' },
                    { stars: 4, val: 80, title: '4 Bintang (80 Skor)' },
                    { stars: 5, val: 100, title: '5 Bintang (100 Skor)' },
                  ].map((starItem) => {
                    const currentRating = isScoreFilled ? Math.round(Number(item.actual) / 20) : 0;
                    const isFilled = isScoreFilled && currentRating >= starItem.stars;

                    return (
                      <button
                        key={starItem.stars}
                        type="button"
                        title={starItem.title}
                        onClick={() => handleActualScoreChange(idx, starItem.val)}
                        className="p-1 hover:scale-115 transition-transform cursor-pointer group"
                      >
                        <Star
                          className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${
                            isFilled
                              ? 'text-amber-400 fill-amber-400 drop-shadow-2xs'
                              : 'text-slate-300 hover:text-amber-300'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <div
                  className={`font-black text-xs sm:text-sm px-3 py-1 rounded-xl border transition-colors shrink-0 ${
                    !isScoreFilled
                      ? 'text-slate-400 bg-slate-50 border-slate-200'
                      : isBelowMin
                      ? 'text-rose-700 bg-rose-50 border-rose-200'
                      : 'text-blue-700 bg-blue-50 border-blue-200'
                  }`}
                >
                  {isScoreFilled ? `${item.actual} Skor` : '-'}
                </div>
              </div>
            </div>
          )}

          {inputType === 'MANUAL' && (
            <div className="flex items-center gap-2 w-full">
              <button
                type="button"
                onClick={() => handleActualScoreChange(idx, Math.max(0, (item.actual ?? 0) - 5))}
                className="h-10 w-12 sm:w-14 bg-slate-100/90 hover:bg-slate-200 text-slate-700 rounded-xl font-bold flex items-center justify-center transition-colors cursor-pointer shrink-0 active:scale-95"
                title="Kurang 5"
              >
                <Minus className="w-4 h-4" />
              </button>

              <div className="flex-1 min-w-0">
                <Input
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  value={item.actual !== null && item.actual !== undefined ? item.actual : ''}
                  onChange={(e) => {
                    const rawVal = e.target.value;
                    if (rawVal === '') {
                      handleActualScoreChange(idx, null);
                    } else {
                      handleActualScoreChange(idx, Number(rawVal));
                    }
                  }}
                  className={`h-10 text-center text-sm sm:text-base font-black w-full rounded-xl transition-colors ${
                    isBelowMin
                      ? 'border-rose-300 bg-rose-50/40 text-slate-900 focus-visible:ring-rose-500'
                      : 'border-slate-200 bg-[#f3f6fa] text-slate-900 focus-visible:ring-blue-500'
                  }`}
                  aria-label={`Skor ${item.kpiName} (0 sampai 100)`}
                />
              </div>

              <button
                type="button"
                onClick={() => handleActualScoreChange(idx, Math.min(100, (item.actual ?? 0) + 5))}
                className="h-10 w-12 sm:w-14 bg-slate-100/90 hover:bg-slate-200 text-slate-700 rounded-xl font-bold flex items-center justify-center transition-colors cursor-pointer shrink-0 active:scale-95"
                title="Tambah 5"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}

          {inputType === 'SEEKBAR' && (
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-slate-500 font-medium">Geser untuk menentukan nilai:</span>
                <span
                  className={`font-bold px-2.5 py-0.5 rounded-lg text-[11px] border transition-colors ${
                    !isScoreFilled
                      ? 'text-slate-400 bg-slate-100 border-slate-200'
                      : isBelowMin
                      ? 'text-rose-700 bg-rose-50 border-rose-200'
                      : 'text-blue-700 bg-blue-50 border-blue-200'
                  }`}
                >
                  {isScoreFilled ? `${item.actual} Skor` : 'Skor'}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={item.actual ?? 50}
                onChange={(e) => handleActualScoreChange(idx, Number(e.target.value))}
                className={`w-full h-2 rounded-lg appearance-none cursor-pointer transition-colors ${
                  !isScoreFilled
                    ? 'bg-slate-200 accent-slate-500'
                    : isBelowMin
                    ? 'bg-rose-100 accent-rose-600'
                    : 'bg-blue-100 accent-blue-600'
                }`}
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-medium px-0.5">
                <span>0</span>
                <span>50</span>
                <span>100</span>
              </div>
            </div>
          )}

          {inputType === 'GRADE' && (
            <div className="w-full">
              <div className="grid grid-cols-4 gap-2 w-full">
                {rules.grades.map((gr) => {
                  const targetScoreVal =
                    gradeStrategy === 'MAX'
                      ? gr.maxScore
                      : gradeStrategy === 'MIN'
                      ? gr.minScore
                      : Math.round((gr.minScore + gr.maxScore) / 2);

                  const isSelectedGrade =
                    isScoreFilled &&
                    item.actual !== null &&
                    item.actual >= gr.minScore &&
                    item.actual <= gr.maxScore;

                  return (
                    <button
                      key={gr.grade}
                      type="button"
                      onClick={() => handleActualScoreChange(idx, targetScoreVal)}
                      title={`Grade ${gr.grade} (${gr.minScore}-${gr.maxScore}) → Nilai ${targetScoreVal} Skor`}
                      className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex flex-col items-center justify-center min-w-0 ${
                        isSelectedGrade
                          ? `${gr.color} border-current shadow-xs font-black scale-100`
                          : 'bg-slate-100/70 text-slate-400 border-slate-200/80 opacity-60 hover:opacity-100 hover:bg-slate-100'
                      }`}
                    >
                      <span className="text-xs font-black">Grade {gr.grade}</span>
                      <span className="text-[10px] font-medium mt-0.5">{targetScoreVal} Skor</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {item.isAttendance && (
          <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-2.5 flex items-center justify-between text-xs gap-2">
            <span className="text-blue-900 font-medium flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              Terhubung ke Log Presensi Bulan {period.month || ''}
            </span>
            <button
              type="button"
              onClick={() => handleAutoFetchAttendance(idx)}
              disabled={autoAttendanceLoading}
              className="px-2.5 py-1 bg-white border border-blue-200 hover:bg-blue-600 hover:text-white text-blue-700 rounded-lg font-bold text-[11px] transition-all cursor-pointer disabled:opacity-50 shrink-0"
            >
              {autoAttendanceLoading ? 'Menghitung...' : 'Ambil Otomatis'}
            </button>
          </div>
        )}
      </div>
    );
  };

  let cardBgClass = 'bg-white border border-slate-200 text-slate-900 shadow-2xs';
  let subTextClass = 'text-slate-400';
  let mainTextClass = 'text-slate-900';

  if (hasAnyScoreFilled && totalScore > 0) {
    const gr = (currentGradeRule.grade || '').toUpperCase();
    if (gr.includes('A')) {
      cardBgClass =
        'bg-gradient-to-r from-emerald-600 via-teal-600 to-green-700 text-white border border-emerald-500 shadow-md';
    } else if (gr.includes('B')) {
      cardBgClass =
        'bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 text-white border border-blue-500 shadow-md';
    } else if (gr.includes('C')) {
      cardBgClass =
        'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-700 text-white border border-amber-400 shadow-md';
    } else {
      cardBgClass =
        'bg-gradient-to-r from-rose-600 via-red-600 to-rose-800 text-white border border-rose-500 shadow-md';
    }
    subTextClass = 'text-white/80 font-normal';
    mainTextClass = 'text-white font-extrabold';
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <HideBottomNav />

      <PageHeaderTitle
        title={existingResult ? 'Edit Nilai KPI' : 'Input Nilai KPI'}
        subtitle={employee.fullName.slice(0, 30)}
        onBack={handleBack}
        hideHamburger={true}
      />

      {existingResult && (
        <FormHeaderActions
          onDelete={() => setConfirmDelete(true)}
          confirmingDelete={confirmDelete}
          onConfirmDelete={handleDeleteResult}
          onCancelDelete={() => setConfirmDelete(false)}
          deleteDisabled={isSubmitting}
          deleteTitle="Hapus penilaian KPI"
        >
          <button
            type="button"
            onClick={() => navigate(`/kpi/${period.id}/hasil/${existingResult.id}`)}
            className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-blue-600 inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer"
            title="Lihat Ringkasan Hasil"
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ringkasan</span>
          </button>
        </FormHeaderActions>
      )}

      <form id="kpi-input-form" onSubmit={handleSubmit} className="w-full space-y-5 text-xs">
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Employee Identity & Live Score */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-3 min-w-0">
              <EmployeeAvatar employee={employee as any} name={employee.fullName} size="md" />
              <div className="min-w-0">
                <h3 className="font-extrabold text-sm sm:text-base text-slate-900 leading-tight truncate">
                  {employee.fullName}
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5 truncate">
                  {position?.name || 'Staf'} • {employee.employeeId}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0">
              {(['MANUAL', 'SEEKBAR', 'LIKERT', 'GRADE'] as KPIScoringInputType[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handleChangeMode(mode)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                    inputType === mode
                      ? 'bg-white text-blue-600 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {mode === 'MANUAL'
                    ? 'Angka'
                    : mode === 'SEEKBAR'
                    ? 'Slider'
                    : mode === 'LIKERT'
                    ? 'Bintang'
                    : 'Grade'}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`p-4 sm:p-5 rounded-2xl flex items-center justify-between transition-all duration-300 ${cardBgClass}`}
          >
            <div className="min-w-0">
              <p className={`text-[11px] leading-tight ${subTextClass}`}>Periode</p>
              <h4 className={`text-xs sm:text-sm mt-0.5 leading-tight truncate ${mainTextClass}`}>
                {period.name}
              </h4>
            </div>

            <div className="text-right shrink-0">
              <p className={`text-[11px] leading-tight ${subTextClass}`}>Nilai Akhir</p>
              <p className={`text-xs sm:text-sm mt-0.5 leading-tight ${mainTextClass}`}>
                {hasAnyScoreFilled
                  ? `Skor ${totalScore} Grade ${currentGradeRule.grade}`
                  : 'Belum Dinilai'}
              </p>
            </div>
          </div>
        </div>

        {/* General Indicators */}
        {generalItems.length > 0 && (
          <FormSectionCard
            title="Daftar KPI Umum"
            rightAction={
              <span className="text-[11px] text-slate-500 font-medium whitespace-nowrap">
                Bobot:{' '}
                <strong className="text-slate-900">
                  {generalItems.reduce((sum, g) => sum + g.item.weight, 0)}%
                </strong>
              </span>
            }
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {generalItems.map(({ item, index }) => renderIndicatorCard(item, index))}
            </div>
          </FormSectionCard>
        )}

        {/* Specific Indicators */}
        {specificItems.length > 0 && (
          <FormSectionCard
            title="Daftar KPI Spesifik"
            rightAction={
              <span className="text-[11px] text-slate-500 font-medium whitespace-nowrap">
                Bobot:{' '}
                <strong className="text-slate-900">
                  {specificItems.reduce((sum, s) => sum + s.item.weight, 0)}%
                </strong>
              </span>
            }
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {specificItems.map(({ item, index }) => renderIndicatorCard(item, index))}
            </div>
          </FormSectionCard>
        )}

        {/* Catatan Evaluasi */}
        <FormSectionCard
          title="Catatan Evaluasi"
          rightAction={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleAutoNotes}
                className={`text-[11px] font-bold transition-colors cursor-pointer ${
                  isAutoNotes ? 'text-blue-600' : 'text-slate-400'
                }`}
              >
                Otomatis
              </button>
              <button
                type="button"
                onClick={handleToggleAutoNotes}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  isAutoNotes ? 'bg-blue-600' : 'bg-slate-300'
                }`}
                role="switch"
                aria-checked={isAutoNotes}
                title={
                  isAutoNotes ? 'Nonaktifkan catatan otomatis' : 'Aktifkan catatan otomatis'
                }
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    isAutoNotes ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          }
        >
          <Textarea
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              if (isAutoNotes) {
                setIsAutoNotes(false);
              }
            }}
            aria-label="Catatan Evaluasi"
            className="bg-[#f3f6fa] border-slate-200 rounded-xl text-xs min-h-[96px]"
          />
        </FormSectionCard>
      </form>

      <FormSaveBar
        type="submit"
        form="kpi-input-form"
        label={existingResult ? 'Simpan' : 'Simpan Penilaian KPI'}
        loading={isSubmitting}
        loadingLabel="Menyimpan Penilaian..."
      />
    </div>
  );
}

export default KPIInputPage;

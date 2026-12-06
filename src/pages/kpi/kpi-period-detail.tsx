import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  Target, 
  Award, 
  Trophy 
} from 'lucide-react';
import { KPIResult, Employee, Department, Position, KPIPeriodDetailProps } from './types';
import { CardKPIEmployeeItem } from './card-kpi-employee-item';
import { StatCard } from '../../components/ui/stat-card';

export function KPIPeriodDetail({
  period,
  results,
  employees,
  departments,
  positions,
  templates,
  rules,
  globalSearch = '',
}: KPIPeriodDetailProps) {
  const navigate = useNavigate();

  const deptMap = useMemo(() => new Map<string, Department>(departments.map(d => [d.id, d])), [departments]);
  const posMap = useMemo(() => new Map<string, Position>(positions.map(p => [p.id, p])), [positions]);

  const activeEmployees = useMemo(() => {
    return employees.filter(e => e.status !== 'Inactive');
  }, [employees]);

  const periodResults = useMemo(() => {
    return results.filter(r => r.periodId === period.id);
  }, [results, period.id]);

  const resultsByEmployeeId = useMemo(() => {
    const map = new Map<string, KPIResult>();
    for (const r of periodResults) {
      map.set(r.employeeId, r);
    }
    return map;
  }, [periodResults]);

  const combinedRoster = useMemo(() => {
    return activeEmployees.map(emp => {
      const res = resultsByEmployeeId.get(emp.id) || null;
      const dept = deptMap.get(emp.departmentId);
      const pos = posMap.get(emp.positionId);
      return {
        employee: emp,
        result: res,
        isEvaluated: !!res,
        department: dept,
        position: pos
      };
    });
  }, [activeEmployees, resultsByEmployeeId, deptMap, posMap]);

  const filteredRoster = useMemo(() => {
    return combinedRoster.filter(item => {
      const q = globalSearch.toLowerCase().trim();
      if (q) {
        const name = item.employee.fullName.toLowerCase();
        const nip = item.employee.employeeId.toLowerCase();
        const dept = (item.department?.name || '').toLowerCase();
        const pos = (item.position?.name || '').toLowerCase();
        if (!name.includes(q) && !nip.includes(q) && !dept.includes(q) && !pos.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [combinedRoster, globalSearch]);

  const totalCount = activeEmployees.length;
  const evaluatedCount = combinedRoster.filter(r => r.isEvaluated).length;
  const evaluatedResults = periodResults.filter(r => r.score !== undefined);

  const avgScore = evaluatedResults.length > 0
    ? Math.round((evaluatedResults.reduce((s, r) => s + (r.score || 0), 0) / evaluatedResults.length) * 100) / 100
    : 0;

  const passedCount = evaluatedResults.filter(r => (r.score || 0) >= rules.passingScore).length;

  const gradeCounts = {
    A: evaluatedResults.filter(r => r.grade === 'A').length,
    B: evaluatedResults.filter(r => r.grade === 'B').length,
    C: evaluatedResults.filter(r => r.grade === 'C').length,
    D: evaluatedResults.filter(r => r.grade === 'D').length,
  };

  const topEvaluated = useMemo(() => {
    if (evaluatedResults.length === 0) return null;
    const sorted = [...evaluatedResults].sort((a, b) => (b.score || 0) - (a.score || 0));
    const topRes = sorted[0];
    if (!topRes || topRes.score === undefined) return null;
    const emp = activeEmployees.find(e => e.id === topRes.employeeId);
    return {
      result: topRes,
      employee: emp
    };
  }, [evaluatedResults, activeEmployees]);

  const handleOpenInput = (emp: Employee) => {
    navigate(`/kpi/${period.id}/input/${emp.id}`);
  };

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <StatCard
          title="Karyawan Grade A"
          mobileTitle="Grade A"
          icon={<Award className="w-4 h-4 text-emerald-600" />}
          value={`${gradeCounts.A} Orang`}
          mobileValue={gradeCounts.A}
        />
        <StatCard
          title="Karyawan Grade B"
          mobileTitle="Grade B"
          icon={<Award className="w-4 h-4 text-blue-600" />}
          value={`${gradeCounts.B} Orang`}
          mobileValue={gradeCounts.B}
        />
        <StatCard
          title="Karyawan Grade C"
          mobileTitle="Grade C"
          icon={<Award className="w-4 h-4 text-amber-600" />}
          value={`${gradeCounts.C} Orang`}
          mobileValue={gradeCounts.C}
        />
        <StatCard
          title="Karyawan Grade D"
          mobileTitle="Grade D"
          icon={<Award className="w-4 h-4 text-rose-600" />}
          value={`${gradeCounts.D} Orang`}
          mobileValue={gradeCounts.D}
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title="Progres Penilaian KPI"
          mobileTitle="Progres KPI"
          icon={<Users className="w-4 h-4 text-blue-600" />}
          value={`${evaluatedCount} / ${totalCount}`}
        />

        <StatCard
          title={`Rata-Rata Skor (Target ${rules.passingScore})`}
          mobileTitle="Rata-Rata KPI"
          icon={<Target className="w-4 h-4 text-indigo-600" />}
          value={`${avgScore} Poin`}
          mobileValue={avgScore}
        />

        <StatCard
          title="Tingkat Kelulusan KPI"
          mobileTitle="Kelulusan"
          icon={<Award className="w-4 h-4 text-emerald-600" />}
          value={`${evaluatedCount > 0 ? Math.round((passedCount / evaluatedCount) * 100) : 0}%`}
        />

        <StatCard
          title="Skor KPI Tertinggi"
          mobileTitle="Skor Tertinggi"
          icon={<Trophy className="w-4 h-4 text-amber-600" />}
          value={`${topEvaluated ? topEvaluated.result.score : 0} Poin`}
          mobileValue={topEvaluated ? topEvaluated.result.score : 0}
        />
      </div>

      <div>
        {filteredRoster.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 text-center text-slate-500 shadow-2xs">
            <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="font-bold text-slate-800 text-sm">Tidak Ada Karyawan Ditemukan</p>
            <p className="text-xs text-slate-500 mt-1">Coba ubah kata kunci pencarian di header atas.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-3.5">
            {filteredRoster.map(({ employee: emp, result, isEvaluated, department, position }) => (
              <CardKPIEmployeeItem
                key={emp.id}
                employee={emp}
                result={result}
                isEvaluated={isEvaluated}
                department={department}
                position={position}
                templates={templates}
                rules={rules}
                onClick={() => handleOpenInput(emp)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

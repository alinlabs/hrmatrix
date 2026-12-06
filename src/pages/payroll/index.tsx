import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { PeriodStats } from './types';
import { PayrollHeader } from './payroll-header';
import { PayrollNavCards } from './payroll-nav-cards';
import { PayrollCardView } from './payroll-card-view';

export function PayrollList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const periods = useLiveQuery(() =>
    db.payrollPeriods.toArray().then((items) =>
      items.sort((a, b) => (b.startDate || '').localeCompare(a.startDate || ''))
    )
  );
  const allRecords = useLiveQuery(() => db.payrollRecords.toArray());

  const statsByPeriod = useMemo(() => {
    const map = new Map<string, PeriodStats>();
    if (!allRecords) return map;
    allRecords.forEach(r => {
      const cur = map.get(r.payrollPeriodId) || { count: 0, totalNet: 0 };
      cur.count += 1;
      cur.totalNet += (r.netSalary || 0);
      map.set(r.payrollPeriodId, cur);
    });
    return map;
  }, [allRecords]);

  const filteredPeriods = useMemo(() => {
    if (!periods) return [];
    if (!search.trim()) return periods;
    const q = search.toLowerCase().trim();
    return periods.filter(p => {
      const name = (p.name || '').toLowerCase();
      const month = (p.month || '').toLowerCase();
      const year = String(p.year || '');
      const status = (p.status || '').toLowerCase();
      return name.includes(q) || month.includes(q) || year.includes(q) || status.includes(q);
    });
  }, [periods, search]);

  return (
    <div className="w-full flex-1 flex flex-col space-y-4 sm:space-y-5">
      <PayrollHeader
        search={search}
        onSearchChange={setSearch}
        onAddPeriod={() => navigate('/payroll/periode/baru')}
      />

      <PayrollNavCards />

      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          <h2 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
            Daftar Periode Penggajian
          </h2>
          {filteredPeriods && filteredPeriods.length > 0 && (
            <span className="text-[11px] font-semibold text-slate-500">
              ({filteredPeriods.length} Periode)
            </span>
          )}
        </div>
      </div>

      <PayrollCardView
        periods={periods}
        filteredPeriods={filteredPeriods}
        statsByPeriod={statsByPeriod}
        search={search}
        onResetSearch={() => setSearch('')}
        onOpenCreateModal={() => navigate('/payroll/periode/baru')}
        onSelectPeriod={(id) => navigate(`/payroll/${id}`)}
      />
    </div>
  );
}

export default PayrollList;

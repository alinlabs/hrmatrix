import React, { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { KPITemplate } from './types';
import { ensureKPIRulesAndTemplates } from '../../services/kpi-service';
import { 
  PageHeaderTitle, 
  DesktopHeaderActions, 
  MobileHeaderActions, 
  useMobileNav 
} from '../../context/mobile-nav-context';
import { Target, Plus } from 'lucide-react';
import { CardKPICatalogItem } from './card-kpi-catalog-item';

export function KPIGeneralCatalogPage() {
  const navigate = useNavigate();
  const { setHideBottomNav } = useMobileNav();

  useEffect(() => {
    setHideBottomNav(true);
    return () => {
      setHideBottomNav(false);
    };
  }, [setHideBottomNav]);

  useEffect(() => {
    ensureKPIRulesAndTemplates().catch(console.error);
  }, []);

  const allTemplates = useLiveQuery(
    () => db.kpiTemplates.toArray(),
    []
  ) || [];

  const generalTemplates = useMemo(() => {
    return allTemplates.filter(t => t.category === 'Umum' || t.isGeneral || !t.category);
  }, [allTemplates]);

  const handleOpenAdd = () => {
    navigate('/kpi/katalog/baru');
  };

  const handleOpenEdit = (tpl: KPITemplate) => {
    navigate(`/kpi/katalog/${tpl.id}/edit`);
  };

  const headerActionsContent = (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <button
        type="button"
        onClick={handleOpenAdd}
        className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg bg-blue-600 hover:bg-blue-700 active:scale-95 text-white flex items-center justify-center shadow-xs shrink-0 transition-all cursor-pointer"
        title="Tambah Indikator KPI Umum Baru"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );

  return (
    <div className="w-full flex-1 flex flex-col space-y-4 sm:space-y-6">
      <PageHeaderTitle 
        title="Katalog KPI Umum" 
        subtitle="Master Indikator Kinerja" 
        onBack={() => navigate('/kpi')}
        hideHamburger={false}
      />

      <DesktopHeaderActions>{headerActionsContent}</DesktopHeaderActions>
      <MobileHeaderActions>{headerActionsContent}</MobileHeaderActions>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {generalTemplates.length === 0 ? (
          <div className="col-span-full bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-500 shadow-2xs">
            <Target className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-sm text-slate-800">Tidak ada Indikator KPI Umum ditemukan</p>
            <p className="text-xs text-slate-500 mt-1">
              Klik tombol "+" untuk menambahkan indikator baru.
            </p>
          </div>
        ) : (
          generalTemplates.map((tpl) => (
            <CardKPICatalogItem
              key={tpl.id}
              template={tpl}
              onEdit={handleOpenEdit}
            />
          ))
        )}
      </div>
    </div>
  );
}

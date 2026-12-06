import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Building2, Plus, Trash2 } from 'lucide-react';
import { GAVendor, VendorCategory } from './types';
import { GAStorage } from './ga-storage';
import { InitialEmptyCard } from '../../components/ui/initial-empty-card';
import emptyGaVendorAnimation from '../../assets/animations/empty-ga-vendor.json';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
} from '../../context/mobile-nav-context';

const VENDOR_CATEGORY_LABELS: Record<VendorCategory, string> = {
  SUPPLIER_ATK: 'Supplier ATK & Perlengkapan',
  IT_HARDWARE_LEASING: 'IT Hardware & Mesin',
  MAINTENANCE_AC_GEDUNG: 'Maintenance AC & Gedung',
  CATERING_PANTRY: 'Katering & Pantry',
  CLEANING_SECURITY: 'Kebersihan & Keamanan',
  LOGISTIK_EKSPEDISI: 'Logistik & Ekspedisi',
};

const CONTRACT_STATUS_META: Record<GAVendor['contractStatus'], { label: string; colorClass: string }> = {
  AKTIF: { label: 'Kontrak Aktif', colorClass: 'text-emerald-600' },
  MENDEKATI_BERAKHIR: { label: 'Mendekati Berakhir', colorClass: 'text-amber-600' },
  KADALUWARSA: { label: 'Kedaluwarsa', colorClass: 'text-rose-600' },
  TIDAK_AKTIF: { label: 'Tidak Aktif', colorClass: 'text-slate-500' },
};

export const VendorsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [vendors, setVendors] = useState<GAVendor[]>([]);

  // Legacy query compatibility (?tab=izin -> /ga/perizinan)
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'izin' || tabParam === 'permits' || tabParam === 'legalitas') {
      const filter = searchParams.get('filter');
      const nextTarget = filter ? `/ga/perizinan?filter=${encodeURIComponent(filter)}` : '/ga/perizinan';
      navigate(nextTarget, { replace: true });
    }
  }, [searchParams, navigate]);

  const loadData = () => {
    setVendors(GAStorage.getVendors());
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('hrmatrix_ga_update', handleUpdate);
    return () => window.removeEventListener('hrmatrix_ga_update', handleUpdate);
  }, []);

  const handleDeleteVendor = (id: string, companyName: string) => {
    if (window.confirm(`Hapus vendor "${companyName}" dari daftar rekanan?`)) {
      GAStorage.deleteVendor(id);
      loadData();
    }
  };

  const headerActionsContent = (
    <button
      type="button"
      onClick={() => navigate('/ga/vendor/baru')}
      className="h-8 sm:h-9 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 active:scale-95 text-white flex items-center gap-1.5 shadow-xs shrink-0 transition-all cursor-pointer text-xs font-semibold"
    >
      <Plus className="w-3.5 h-3.5" />
      <span>Tambah Vendor</span>
    </button>
  );

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <PageHeaderTitle
        title="Daftar Vendor"
        subtitle="Rekanan supplier & kontrak"
        onBack={() => navigate('/ga')}
      />

      <DesktopHeaderActions>{headerActionsContent}</DesktopHeaderActions>
      <MobileHeaderActions>{headerActionsContent}</MobileHeaderActions>

      {vendors.length === 0 ? (
        <div className="mt-1 w-full flex-1 flex flex-col">
          <InitialEmptyCard
            id="ga-vendors-empty-card"
            title="Bangun Daftar Rekanan Vendor!"
            description="Simpan kontak supplier, mitra servis, dan masa berlaku kontrak kerja sama."
            buttonText="Tambah Vendor Pertama"
            ButtonIcon={Building2}
            onAction={() => navigate('/ga/vendor/baru')}
            animationData={emptyGaVendorAnimation}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {vendors.map((v) => {
            const contractMeta = CONTRACT_STATUS_META[v.contractStatus] || {
              label: v.contractStatus.replace(/_/g, ' '),
              colorClass: 'text-slate-600',
            };
            return (
              <div
                key={v.id}
                onClick={() => navigate(`/ga/vendor/${v.id}/edit`)}
                className="bg-white rounded-2xl border border-slate-200/90 hover:border-blue-300 p-4 sm:p-5 shadow-2xs space-y-3 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-slate-500">
                      <span className="text-blue-600 font-semibold">
                        {VENDOR_CATEGORY_LABELS[v.category] || v.category}
                      </span>
                      {' · '}
                      <span className={`font-semibold ${contractMeta.colorClass}`}>
                        {contractMeta.label}
                      </span>
                    </div>
                    <h4 className="font-bold text-sm sm:text-base text-slate-900 mt-0.5 leading-snug">
                      {v.companyName}
                    </h4>
                    <div className="text-xs text-slate-500 font-medium mt-0.5 tabular-nums">
                      Skor Evaluasi Layanan: <strong className="text-slate-800">{v.rating}.0 / 5</strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteVendor(v.id, v.companyName);
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
                    title="Hapus Vendor"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-200/70 text-xs grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-slate-700">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Contact Person (PIC)</span>
                    <span className="font-semibold text-slate-800">{v.contactPerson}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">Telepon / WhatsApp</span>
                    <span className="font-mono text-slate-700 tabular-nums">{v.phone || '-'}</span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-[11px] text-slate-400 block">Email</span>
                    <span className="text-slate-700 break-all">{v.email || '-'}</span>
                  </div>
                  {v.address && (
                    <div className="sm:col-span-2 pt-1.5 border-t border-slate-200/60">
                      <span className="text-[11px] text-slate-400 block">Alamat</span>
                      <span className="text-slate-600">{v.address}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                  <span>
                    Terms: <strong className="text-slate-700">{v.paymentTerms}</strong>
                  </span>
                  <span className="tabular-nums">
                    Masa Kontrak: {v.contractStartDate} s/d {v.contractEndDate}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

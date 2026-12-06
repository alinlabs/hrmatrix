import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Scale, Clock, Coins, UserCheck, FileText, Pencil, Trash2 } from 'lucide-react';
import { LeaveTypePolicy } from '../../types';
import { getLeavePolicies, deleteLeavePolicy } from '../../services/leave-service';
import { Button, RouteLoadingIndicator } from '../../components/ui';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
  HideBottomNav,
  MobileBottomBar,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';

export function CutiPolicyDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [policy, setPolicy] = useState<LeaveTypePolicy | null | undefined>(undefined);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    scrollToTop(false);
    getLeavePolicies()
      .then((list) => {
        setPolicy(list.find((p) => p.id === id) || null);
      })
      .catch(() => setPolicy(null));
  }, [id]);

  const handleBack = () => navigate('/cuti?tab=kebijakan');

  const handleDelete = async () => {
    if (!id) return;
    await deleteLeavePolicy(id);
    navigate('/cuti?tab=kebijakan');
  };

  if (policy === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Detail Kebijakan"
          subtitle="Pengaturan jenis & kuota cuti"
          onBack={handleBack}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat detail kebijakan cuti..." />
      </div>
    );
  }

  if (!policy) {
    return (
      <div className="w-full flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
        <HideBottomNav />
        <PageHeaderTitle
          title="Detail Kebijakan"
          subtitle="Data tidak ditemukan"
          onBack={handleBack}
          hideHamburger={true}
        />
        <p className="text-xs text-slate-500">Kebijakan cuti tidak ditemukan.</p>
        <Button type="button" variant="outline" onClick={handleBack} className="text-xs rounded-xl">
          Kembali ke Kebijakan
        </Button>
      </div>
    );
  }

  const action = policy.unusedBalanceAction || 'carry_forward';
  const pType = policy.periodType || '1_year';

  let periodLabel = '1 Tahun Kerja';
  if (pType === 'custom') {
    const unitText = policy.periodUnit === 'years' ? 'Tahun' : 'Bulan';
    periodLabel = `Periode Khusus (${policy.periodValue || 1} ${unitText})`;
  } else if (pType === 'entire_tenure') {
    periodLabel = 'Selama Masa Kerja';
  } else if (pType === 'conditional') {
    periodLabel = 'Kondisional';
  }
  const isNoExpiration = pType === 'entire_tenure' || pType === 'conditional';

  const headerActions = (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => setConfirmDelete((p) => !p)}
        className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-500 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
        title="Hapus Kebijakan"
      >
        <Trash2 className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => navigate(`/cuti/kebijakan/${policy.id}/edit`)}
        className="h-8 sm:h-9 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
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
        title="Detail Kebijakan"
        subtitle="Aturan & konfigurasi cuti"
        onBack={handleBack}
        hideHamburger={true}
      />

      <DesktopHeaderActions>{headerActions}</DesktopHeaderActions>
      <MobileHeaderActions>{headerActions}</MobileHeaderActions>

      <div className="w-full space-y-6 text-xs">
        {confirmDelete && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-rose-800 font-medium">
              Hapus kebijakan cuti <strong>{policy.name}</strong>?
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        )}

        <div className="pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 flex items-center gap-2.5 flex-wrap">
            <h2 className="font-bold text-base sm:text-xl text-slate-900">{policy.name}</h2>
            <span className="text-xs font-mono font-semibold text-slate-500">({policy.code})</span>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 ${
              policy.isPaid ? 'text-emerald-700' : 'text-slate-600'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                policy.isPaid ? 'bg-emerald-500' : 'bg-slate-400'
              }`}
            />
            {policy.isPaid ? 'Dibayar (Paid)' : 'Tanpa Gaji'}
          </span>
        </div>

        <section className="space-y-4 pb-6 border-b border-slate-200">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
            Parameter Kebijakan
          </h3>
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5">
            <div className="flex items-start gap-2.5">
              <Scale className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div className="min-w-0">
                <dt className="text-[11px] text-slate-400">Kuota Standar</dt>
                <dd className="font-semibold text-sm text-slate-900 mt-0.5 tabular-nums">
                  {policy.periodType === 'conditional'
                    ? 'Kondisional (Diisi saat mengajukan)'
                    : policy.defaultQuota > 0
                    ? `${policy.defaultQuota} Hari`
                    : 'Fleksibel / Sesuai Izin'}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div className="min-w-0">
                <dt className="text-[11px] text-slate-400">Masa Berlaku Kuota</dt>
                <dd className="font-semibold text-sm text-slate-900 mt-0.5">{periodLabel}</dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Coins className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div className="min-w-0">
                <dt className="text-[11px] text-slate-400">Penanganan Sisa Saldo</dt>
                <dd className="font-semibold text-sm text-slate-900 mt-0.5">
                  {isNoExpiration ? (
                    <span className="text-slate-500 font-normal">Tanpa penanganan masa habis</span>
                  ) : (
                    <>
                      {action === 'carry_forward' &&
                        'Akumulasi / carry over ke periode berikutnya'}
                      {action === 'forfeit' && 'Hangus / jatah kembali ke nol'}
                      {action === 'cashout' && 'Konversi sisa saldo ke tunai / di-uangkan'}
                    </>
                  )}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <UserCheck className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div className="min-w-0">
                <dt className="text-[11px] text-slate-400">Persyaratan Gender</dt>
                <dd className="font-semibold text-sm text-slate-900 mt-0.5">
                  {policy.genderEligibility === 'Female'
                    ? 'Khusus Karyawan Wanita'
                    : policy.genderEligibility === 'Male'
                    ? 'Khusus Karyawan Pria'
                    : 'Berlaku untuk Semua Karyawan'}
                </dd>
              </div>
            </div>
          </dl>
        </section>

        <section className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-900">
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            <span>Keterangan / Regulasi Tambahan</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
            {policy.description || 'Tidak ada keterangan khusus atau regulasi tambahan.'}
          </p>
        </section>
      </div>

      <MobileBottomBar>
        <Button
          type="button"
          onClick={() => navigate(`/cuti/kebijakan/${policy.id}/edit`)}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm py-3 rounded-xl shadow-xs cursor-pointer"
        >
          Edit Kebijakan
        </Button>
      </MobileBottomBar>
    </div>
  );
}

export default CutiPolicyDetailPage;

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRightCircle, AlertCircle, Coins, Archive } from 'lucide-react';
import { LeaveUnusedAction, LeavePeriodType, LeavePeriodUnit } from '../../types';
import {
  getLeavePolicies,
  addLeavePolicy,
  updateLeavePolicy,
  deleteLeavePolicy,
} from '../../services/leave-service';
import {
  Input,
  Select,
  Textarea,
  FormHeaderActions,
  FormSaveBar,
  RouteLoadingIndicator,
} from '../../components/ui';
import { FormSectionCard } from '../../components/ui/form-section-card';
import {
  PageHeaderTitle,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';

export function CutiPolicyFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState<{
    code: string;
    name: string;
    defaultQuota: number;
    isPaid: boolean;
    periodType: LeavePeriodType;
    periodValue: number;
    periodUnit: LeavePeriodUnit;
    unusedBalanceAction: LeaveUnusedAction;
    genderEligibility: 'All' | 'Male' | 'Female';
    description: string;
  }>({
    code: '',
    name: '',
    defaultQuota: 12,
    isPaid: true,
    periodType: '1_year',
    periodValue: 1,
    periodUnit: 'years',
    unusedBalanceAction: 'carry_forward',
    genderEligibility: 'All',
    description: '',
  });

  const [loading, setLoading] = useState(isEdit);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    scrollToTop(false);
    if (isEdit && id) {
      getLeavePolicies()
        .then((list) => {
          const found = list.find((p) => p.id === id);
          if (found) {
            const pType = found.periodType || '1_year';
            setFormData({
              code: found.code || '',
              name: found.name || '',
              defaultQuota: found.defaultQuota ?? 12,
              isPaid: found.isPaid !== undefined ? found.isPaid : true,
              periodType: pType,
              periodValue: found.periodValue || 1,
              periodUnit: found.periodUnit || 'years',
              unusedBalanceAction:
                pType === 'entire_tenure' || pType === 'conditional'
                  ? 'none'
                  : found.unusedBalanceAction || 'carry_forward',
              genderEligibility: found.genderEligibility || 'All',
              description: found.description || '',
            });
          }
        })
        .finally(() => setLoading(false));
    }
  }, [isEdit, id]);

  const handleBack = () => {
    if (isEdit && id) {
      navigate(`/cuti/kebijakan/${id}`);
    } else {
      navigate('/cuti?tab=kebijakan');
    }
  };

  const handlePaidToggle = (isPaid: boolean) => {
    setFormData((prev) => {
      let action = prev.unusedBalanceAction;
      if (!isPaid && action === 'cashout') {
        action = 'forfeit';
      }
      return { ...prev, isPaid, unusedBalanceAction: action };
    });
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);
    if (!formData.name.trim() || !formData.code.trim()) {
      setErrorMsg('Nama jenis cuti dan kode singkatan wajib diisi.');
      return;
    }

    const isNoExpirationPeriod =
      formData.periodType === 'entire_tenure' || formData.periodType === 'conditional';

    setIsSubmitting(true);
    try {
      const payload = {
        code: formData.code.trim().toUpperCase(),
        name: formData.name.trim(),
        defaultQuota:
          formData.periodType === 'conditional' ? 0 : Number(formData.defaultQuota) || 0,
        isPaid: formData.isPaid,
        periodType: formData.periodType,
        periodValue: formData.periodType === 'custom' ? formData.periodValue : undefined,
        periodUnit: formData.periodType === 'custom' ? formData.periodUnit : undefined,
        unusedBalanceAction: isNoExpirationPeriod ? 'none' : formData.unusedBalanceAction,
        genderEligibility: formData.genderEligibility,
        description: formData.description.trim(),
      };

      if (isEdit && id) {
        await updateLeavePolicy(id, payload);
        navigate(`/cuti/kebijakan/${id}`);
      } else {
        await addLeavePolicy(payload as any);
        navigate('/cuti?tab=kebijakan');
      }
    } catch (err) {
      console.error('Failed to save leave policy:', err);
      setErrorMsg('Gagal menyimpan kebijakan cuti.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isNoExpirationPeriod =
    formData.periodType === 'entire_tenure' || formData.periodType === 'conditional';

  const handleDelete = async () => {
    if (!id) return;
    setIsSubmitting(true);
    try {
      await deleteLeavePolicy(id);
      navigate('/cuti?tab=kebijakan');
    } catch (err) {
      console.error('Failed to delete leave policy:', err);
      setErrorMsg('Gagal menghapus kebijakan cuti.');
      setConfirmDelete(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title={isEdit ? 'Edit Kebijakan' : 'Tambah Kebijakan'}
          subtitle="Atur jenis, kuota & sisa saldo"
          onBack={handleBack}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat kebijakan cuti..." />
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <HideBottomNav />

      <PageHeaderTitle
        title={isEdit ? 'Edit Kebijakan' : 'Tambah Kebijakan'}
        subtitle="Atur jenis, kuota & sisa saldo"
        onBack={handleBack}
        hideHamburger={true}
      />

      {isEdit && (
        <FormHeaderActions
          onDelete={() => setConfirmDelete(true)}
          deleteDisabled={isSubmitting}
          confirmingDelete={confirmDelete}
          onConfirmDelete={handleDelete}
          onCancelDelete={() => setConfirmDelete(false)}
        />
      )}

      <form id="cuti-policy-form" onSubmit={handleSubmit} className="w-full space-y-5 text-xs">
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <FormSectionCard title="Identitas & Periode Kebijakan">
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <Input
                  label="Nama Jenis Cuti"
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div>
                <Input
                  label="Kode Singkatan"
                  type="text"
                  required
                  maxLength={6}
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  className="font-bold uppercase"
                />
              </div>
            </div>

            <div>
              <Select
                label="Periode Masa Berlaku Cuti"
                required
                value={formData.periodType}
                onChange={(e) => {
                  const pType = e.target.value as LeavePeriodType;
                  setFormData((prev) => ({
                    ...prev,
                    periodType: pType,
                    defaultQuota:
                      pType === 'conditional'
                        ? 0
                        : prev.defaultQuota === 0
                        ? 12
                        : prev.defaultQuota,
                    unusedBalanceAction:
                      pType === 'entire_tenure' || pType === 'conditional'
                        ? 'none'
                        : prev.unusedBalanceAction === 'none'
                        ? 'carry_forward'
                        : prev.unusedBalanceAction,
                  }));
                }}
                options={[
                  { value: '1_year', label: '1 Tahun Kerja' },
                  { value: 'custom', label: 'Periode Khusus (Custom Bulan / Tahun)' },
                  { value: 'entire_tenure', label: 'Selama Masa Kerja' },
                  { value: 'conditional', label: 'Kondisional' },
                ]}
              />

              {formData.periodType === 'custom' && (
                <div className="grid grid-cols-2 gap-3 mt-3 p-3 bg-blue-50/50 rounded-xl border border-blue-100">
                  <Input
                    label="Durasi Periode"
                    type="number"
                    min={1}
                    value={formData.periodValue}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        periodValue: Math.max(1, Number(e.target.value)),
                      })
                    }
                  />
                  <Select
                    label="Satuan Waktu"
                    value={formData.periodUnit}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        periodUnit: e.target.value as LeavePeriodUnit,
                      })
                    }
                    options={[
                      { value: 'months', label: 'Bulan' },
                      { value: 'years', label: 'Tahun' },
                    ]}
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between gap-1.5 mb-1">
                  <label className="text-[11px] font-normal text-slate-600/75">
                    Default Saldo Kuota (Hari per Periode){' '}
                    <span className="text-rose-500">*</span>
                  </label>
                </div>

                {formData.periodType === 'conditional' ? (
                  <div className="h-9 min-h-[36px] px-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                    <span className="text-xs text-slate-500">Diisi saat pengajuan</span>
                    <span className="text-[11px] font-bold text-amber-700 bg-amber-100/90 border border-amber-300 px-2 py-0.5 rounded-md">
                      Kondisional
                    </span>
                  </div>
                ) : (
                  <Input
                    type="number"
                    min={0}
                    max={365}
                    required
                    value={formData.defaultQuota}
                    onChange={(e) =>
                      setFormData({ ...formData, defaultQuota: Number(e.target.value) })
                    }
                  />
                )}
              </div>

              <div>
                <label className="block text-[11px] font-normal text-slate-600/75 mb-1">
                  Status Upah / Gaji
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handlePaidToggle(true)}
                    className={`flex-1 h-9 min-h-[36px] px-2 rounded-xl border text-xs transition-all cursor-pointer ${
                      formData.isPaid
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700 font-bold'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Gaji Dibayar (Paid)
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePaidToggle(false)}
                    className={`flex-1 h-9 min-h-[36px] px-2 rounded-xl border text-xs transition-all cursor-pointer ${
                      !formData.isPaid
                        ? 'bg-amber-50 border-amber-500 text-amber-700 font-bold'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Tanpa Gaji (Unpaid)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </FormSectionCard>

        <FormSectionCard title="Penanganan Sisa Saldo di Akhir Periode">
          {isNoExpirationPeriod ? (
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-[11px] leading-relaxed flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Tidak Berlaku Penanganan Sisa Saldo</span>
                Karena jenis periode yang dipilih adalah{' '}
                <strong>
                  {formData.periodType === 'entire_tenure'
                    ? 'Selama Masa Kerja'
                    : 'Kondisional'}
                </strong>
                , sisa saldo tidak dipicu reset berkala.
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
              <label
                className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                  formData.unusedBalanceAction === 'carry_forward'
                    ? 'bg-blue-50/90 border-blue-500 ring-1 ring-blue-500'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="unusedBalanceAction"
                  checked={formData.unusedBalanceAction === 'carry_forward'}
                  onChange={() =>
                    setFormData({ ...formData, unusedBalanceAction: 'carry_forward' })
                  }
                  className="mt-0.5 text-blue-600 focus:ring-blue-500"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-1.5">
                    <ArrowRightCircle className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="font-semibold text-xs text-slate-900">
                      Ditambahkan ke Periode Selanjutnya (Carry Over)
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Sisa saldo kuota akan diakumulasikan dan dibawa ke jatah periode berikutnya.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                  formData.unusedBalanceAction === 'forfeit'
                    ? 'bg-blue-50/90 border-blue-500 ring-1 ring-blue-500'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="unusedBalanceAction"
                  checked={formData.unusedBalanceAction === 'forfeit'}
                  onChange={() => setFormData({ ...formData, unusedBalanceAction: 'forfeit' })}
                  className="mt-0.5 text-blue-600 focus:ring-blue-500"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-1.5">
                    <Archive className="w-3.5 h-3.5 text-slate-600" />
                    <span className="font-semibold text-xs text-slate-900">
                      Hangus di Akhir Periode
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Sisa saldo yang tidak terpakai akan hangus (direset menjadi 0) pada pergantian periode.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-2.5 p-3 rounded-xl border transition-all ${
                  !formData.isPaid
                    ? 'bg-slate-100/60 border-slate-200 opacity-60 cursor-not-allowed'
                    : formData.unusedBalanceAction === 'cashout'
                    ? 'bg-blue-50/90 border-blue-500 ring-1 ring-blue-500 cursor-pointer'
                    : 'bg-white border-slate-200 hover:border-slate-300 cursor-pointer'
                }`}
              >
                <input
                  type="radio"
                  name="unusedBalanceAction"
                  disabled={!formData.isPaid}
                  checked={formData.unusedBalanceAction === 'cashout'}
                  onChange={() => {
                    if (formData.isPaid) {
                      setFormData({ ...formData, unusedBalanceAction: 'cashout' });
                    }
                  }}
                  className="mt-0.5 text-blue-600 focus:ring-blue-500"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Coins className="w-3.5 h-3.5 text-purple-600" />
                    <span className="font-semibold text-xs text-slate-900">
                      Terkonversi ke Pembayaran (Encashment)
                    </span>
                    {!formData.isPaid && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                        Hanya Gaji Dibayar
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Sisa saldo kuota yang belum terpakai dikompensasikan ke uang/pembayaran di akhir periode.
                  </p>
                </div>
              </label>
            </div>
          )}
        </FormSectionCard>

        <FormSectionCard title="Ketentuan Tambahan">
          <div className="space-y-4">
            <Select
              label="Berlaku Untuk Peruntukan Gender"
              value={formData.genderEligibility}
              onChange={(e) =>
                setFormData({ ...formData, genderEligibility: e.target.value as any })
              }
              options={[
                { value: 'All', label: 'Semua Karyawan (Pria & Wanita)' },
                { value: 'Female', label: 'Khusus Karyawan Wanita' },
                { value: 'Male', label: 'Khusus Karyawan Pria' },
              ]}
            />

            <div>
              <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                Deskripsi & Aturan Kebijakan
              </label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="bg-[#f3f6fa] border-slate-200 rounded-xl text-xs min-h-[100px]"
              />
            </div>
          </div>
        </FormSectionCard>

      </form>

      <FormSaveBar
        type="submit"
        form="cuti-policy-form"
        label={isEdit ? 'Simpan' : 'Tambah Kebijakan'}
        loading={isSubmitting}
      />
    </div>
  );
}

export default CutiPolicyFormPage;

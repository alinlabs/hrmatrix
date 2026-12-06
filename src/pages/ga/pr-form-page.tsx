import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import {
  CurrencyInput,
  Textarea,
  FormSectionCard,
  FormHeaderActions,
  FormSaveBar,
} from '../../components/ui';
import { PurchaseRequest, PRStatus } from './types';
import { GAStorage } from './ga-storage';
import {
  PageHeaderTitle,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';

export const PrFormPage: React.FC = () => {
  const { prId } = useParams<{ prId?: string }>();
  const navigate = useNavigate();

  const existingPR = useMemo(
    () => (prId ? GAStorage.getPurchaseRequestById(prId) ?? null : null),
    [prId]
  );
  const isEditMode = Boolean(prId && existingPR);

  const [requesterName, setRequesterName] = useState(() => existingPR?.requesterName || '');
  const [department, setDepartment] = useState(() => existingPR?.department || 'General Affairs');
  const [title, setTitle] = useState(() => existingPR?.title || '');
  const [priority, setPriority] = useState<PurchaseRequest['priority']>(
    () => existingPR?.priority || 'SEDANG'
  );
  const [status, setStatus] = useState<PRStatus>(
    () => existingPR?.status || 'MENUNGGU_APPROVAL'
  );
  const [requestDate, setRequestDate] = useState(
    () => existingPR?.requestDate || new Date().toISOString().split('T')[0]
  );
  const [justification, setJustification] = useState(() => existingPR?.justification || '');
  const [items, setItems] = useState<PurchaseRequest['items']>(() =>
    existingPR?.items && existingPR.items.length > 0
      ? existingPR.items.map((it) => ({ ...it }))
      : [{ itemName: '', quantity: 1, unit: 'Rim', estimatedPrice: 0 }]
  );

  useEffect(() => {
    scrollToTop();
    if (existingPR) {
      setRequesterName(existingPR.requesterName);
      setDepartment(existingPR.department);
      setTitle(existingPR.title);
      setPriority(existingPR.priority);
      setStatus(existingPR.status);
      setRequestDate(existingPR.requestDate);
      setJustification(existingPR.justification || '');
      setItems(
        existingPR.items.length > 0
          ? existingPR.items.map((it) => ({ ...it }))
          : [{ itemName: '', quantity: 1, unit: 'Rim', estimatedPrice: 0 }]
      );
    }
  }, [prId, existingPR]);

  const addItem = () => {
    setItems([...items, { itemName: '', quantity: 1, unit: 'Pcs', estimatedPrice: 0 }]);
  };

  const removeItem = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, idx) => idx !== index));
  };

  const updateItem = (
    index: number,
    field: keyof PurchaseRequest['items'][number],
    val: string | number
  ) => {
    setItems(items.map((it, idx) => (idx === index ? { ...it, [field]: val } : it)));
  };

  const totalCost = items.reduce(
    (acc, curr) => acc + (Number(curr.quantity) || 0) * (Number(curr.estimatedPrice) || 0),
    0
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !requesterName.trim() || items.length === 0) return;

    const cleanItems = items.filter((it) => it.itemName.trim().length > 0);
    if (cleanItems.length === 0) return;

    if (isEditMode && existingPR) {
      GAStorage.updatePurchaseRequest(existingPR.id, {
        requestDate,
        requesterName: requesterName.trim(),
        department: department.trim() || 'General Affairs',
        title: title.trim(),
        priority,
        status,
        estimatedCost: totalCost,
        items: cleanItems,
        justification: justification.trim(),
        approvedBy:
          status === 'DISETUJUI' && !existingPR.approvedBy
            ? 'Manager HR & GA'
            : existingPR.approvedBy,
        approvedDate:
          status === 'DISETUJUI' && !existingPR.approvedDate
            ? new Date().toISOString().split('T')[0]
            : existingPR.approvedDate,
      });
    } else {
      const prNumber = `PR-GA-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
      GAStorage.addPurchaseRequest({
        id: `pr-${Date.now()}`,
        prNumber,
        requestDate,
        requesterName: requesterName.trim(),
        department: department.trim() || 'General Affairs',
        title: title.trim(),
        status: 'MENUNGGU_APPROVAL',
        priority,
        estimatedCost: totalCost,
        items: cleanItems,
        justification: justification.trim(),
      });
    }

    navigate('/ga/atk?tab=pengadaan', { replace: true });
  };

  const handleDelete = () => {
    if (!existingPR) return;
    if (window.confirm(`Hapus dokumen Purchase Request "${existingPR.prNumber}"?`)) {
      GAStorage.deletePurchaseRequest(existingPR.id);
      navigate('/ga/atk?tab=pengadaan', { replace: true });
    }
  };

  if (prId && !existingPR) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle
          title="Edit Pengajuan PR"
          subtitle="PR tidak ditemukan"
          onBack={() => navigate('/ga/atk?tab=pengadaan')}
          hideHamburger={true}
        />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">Purchase Request tidak ditemukan</h2>
          <button
            type="button"
            onClick={() => navigate('/ga/atk?tab=pengadaan')}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
          >
            Kembali ke Pengajuan PR
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <PageHeaderTitle
        title={isEditMode ? 'Edit Pengajuan PR' : 'Buat Pengajuan PR'}
        subtitle={isEditMode ? existingPR?.prNumber || 'Ubah pengadaan' : 'Pengajuan pengadaan barang'}
        onBack={() => navigate('/ga/atk?tab=pengadaan')}
        hideHamburger={true}
      />
      <HideBottomNav />
      <FormHeaderActions
        onDelete={isEditMode ? handleDelete : undefined}
        deleteTitle="Hapus pengajuan PR"
      />
      <FormSaveBar
        type="submit"
        form="ga-pr-form"
        label={isEditMode ? 'Simpan' : 'Simpan Pengajuan PR'}
      />

      <form id="ga-pr-form" onSubmit={handleSubmit} className="space-y-5 w-full">
        <FormSectionCard title="Informasi Pemohon & Pengadaan" bodyClassName="p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Nama Pemohon *
              </label>
              <input
                type="text"
                required
                value={requesterName}
                onChange={(e) => setRequesterName(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Departemen Pemohon *
              </label>
              <input
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Tanggal Pengajuan *
              </label>
              <input
                type="date"
                required
                value={requestDate}
                onChange={(e) => setRequestDate(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className={isEditMode ? 'sm:col-span-1' : 'sm:col-span-2'}>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Judul Pengadaan *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Tingkat Urgensi
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PurchaseRequest['priority'])}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold"
              >
                <option value="RENDAH">Rendah (Rutin)</option>
                <option value="SEDANG">Sedang</option>
                <option value="TINGGI">Tinggi</option>
                <option value="URGENT">Mendesak / Urgent</option>
              </select>
            </div>
            {isEditMode && (
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Status Approval
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as PRStatus)}
                  className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold"
                >
                  <option value="DRAFT">Draft</option>
                  <option value="MENUNGGU_APPROVAL">Menunggu Persetujuan</option>
                  <option value="DISETUJUI">Disetujui</option>
                  <option value="DIBELI">Sudah Dibeli</option>
                  <option value="DITOLAK">Ditolak</option>
                </select>
              </div>
            )}
          </div>
        </FormSectionCard>

        <FormSectionCard
          title="Daftar Barang yang Diminta"
          bodyClassName="p-4 sm:p-6 space-y-4"
          rightAction={
            <button
              type="button"
              onClick={addItem}
              className="px-2.5 py-1.5 text-[11px] font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tambah Baris</span>
            </button>
          }
        >
          <div className="space-y-2.5">
            {items.map((item, idx) => (
              <div
                key={idx}
                className="grid grid-cols-2 sm:grid-cols-12 gap-2.5 items-end p-3 bg-slate-50/70 rounded-xl border border-slate-200 text-xs"
              >
                <div className="col-span-2 sm:col-span-5">
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Nama Barang / Spesifikasi *
                  </label>
                  <input
                    type="text"
                    required
                    value={item.itemName}
                    onChange={(e) => updateItem(idx, 'itemName', e.target.value)}
                    className="w-full h-9 px-3 py-1.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs"
                  />
                </div>
                <div className="col-span-1 sm:col-span-2">
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Jumlah
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(idx, 'quantity', Math.max(1, Number(e.target.value)))
                    }
                    className="w-full h-9 px-3 py-1.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-center font-bold"
                  />
                </div>
                <div className="col-span-1 sm:col-span-2">
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Satuan
                  </label>
                  <input
                    type="text"
                    value={item.unit}
                    onChange={(e) => updateItem(idx, 'unit', e.target.value)}
                    className="w-full h-9 px-3 py-1.5 rounded-xl border border-slate-200 bg-[#f3f6fa] text-xs text-center"
                  />
                </div>
                <div className="col-span-2 sm:col-span-2">
                  <CurrencyInput
                    compactPrefix
                    label="Estimasi Harga"
                    value={item.estimatedPrice || ''}
                    onChange={(e) =>
                      updateItem(idx, 'estimatedPrice', Number(e.target.value) || 0)
                    }
                  />
                </div>
                <div className="col-span-2 sm:col-span-1 flex justify-end">
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors"
                      title="Hapus baris"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between p-3.5 bg-slate-50/70 border border-slate-200/80 rounded-xl">
            <span className="text-xs font-bold text-slate-700">Total Estimasi Anggaran:</span>
            <span className="text-base font-bold text-slate-900 font-mono tabular-nums">
              Rp {totalCost.toLocaleString('id-ID')}
            </span>
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Alasan Pengadaan / Justifikasi Kebutuhan
            </label>
            <Textarea
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
            />
          </div>
        </FormSectionCard>

      </form>
    </div>
  );
};

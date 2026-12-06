import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { OfficeSupplyItem, SupplyCategory } from './types';
import { GAStorage } from './ga-storage';
import {
  CurrencyInput,
  FormSectionCard,
  FormHeaderActions,
  FormSaveBar,
} from '../../components/ui';
import {
  PageHeaderTitle,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';

export const SupplyFormPage: React.FC = () => {
  const { supplyId } = useParams<{ supplyId?: string }>();
  const navigate = useNavigate();

  const existingItem = useMemo(
    () => (supplyId ? GAStorage.getSupplyById(supplyId) ?? null : null),
    [supplyId]
  );
  const isEditMode = Boolean(supplyId && existingItem);

  const [code, setCode] = useState(
    () => existingItem?.code || `ATK-${Math.floor(100 + Math.random() * 900)}`
  );
  const [name, setName] = useState(() => existingItem?.name || '');
  const [category, setCategory] = useState<SupplyCategory>(
    () => existingItem?.category || 'ATK_KERTAS'
  );
  const [currentStock, setCurrentStock] = useState(() => existingItem?.currentStock ?? 10);
  const [minStockLevel, setMinStockLevel] = useState(() => existingItem?.minStockLevel ?? 5);
  const [unit, setUnit] = useState(() => existingItem?.unit || 'Rim');
  const [unitPrice, setUnitPrice] = useState(() => existingItem?.unitPrice ?? 50000);
  const [location, setLocation] = useState(
    () => existingItem?.location || 'Lemari ATK Lantai 2'
  );
  const [supplierName, setSupplierName] = useState(() => existingItem?.supplierName || '');
  const [lastRestockedDate, setLastRestockedDate] = useState(
    () => existingItem?.lastRestockedDate || new Date().toISOString().split('T')[0]
  );

  useEffect(() => {
    scrollToTop();
    if (existingItem) {
      setCode(existingItem.code);
      setName(existingItem.name);
      setCategory(existingItem.category);
      setCurrentStock(existingItem.currentStock);
      setMinStockLevel(existingItem.minStockLevel);
      setUnit(existingItem.unit);
      setUnitPrice(existingItem.unitPrice);
      setLocation(existingItem.location);
      setSupplierName(existingItem.supplierName || '');
      setLastRestockedDate(existingItem.lastRestockedDate || new Date().toISOString().split('T')[0]);
    }
  }, [supplyId, existingItem]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const payload: Omit<OfficeSupplyItem, 'id'> = {
      code: code.trim() || `ATK-${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      category,
      currentStock: Math.max(0, Number(currentStock) || 0),
      minStockLevel: Math.max(0, Number(minStockLevel) || 0),
      unit: unit.trim() || 'Pcs',
      unitPrice: Math.max(0, Number(unitPrice) || 0),
      location: location.trim() || 'Gudang ATK',
      lastRestockedDate: lastRestockedDate || new Date().toISOString().split('T')[0],
      supplierName: supplierName.trim() || undefined,
    };

    if (isEditMode && existingItem) {
      GAStorage.updateSupply(existingItem.id, payload);
    } else {
      GAStorage.addSupply({ id: `sup-${Date.now()}`, ...payload });
    }

    navigate('/ga/atk?tab=stok', { replace: true });
  };

  const handleDelete = () => {
    if (!existingItem) return;
    if (window.confirm(`Hapus item stok "${existingItem.name}" dari katalog?`)) {
      GAStorage.deleteSupply(existingItem.id);
      navigate('/ga/atk?tab=stok', { replace: true });
    }
  };

  if (supplyId && !existingItem) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle
          title="Edit Stok ATK"
          subtitle="Item tidak ditemukan"
          onBack={() => navigate('/ga/atk?tab=stok')}
          hideHamburger={true}
        />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">Item stok tidak ditemukan</h2>
          <button
            type="button"
            onClick={() => navigate('/ga/atk?tab=stok')}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
          >
            Kembali ke Stok & Pantry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <PageHeaderTitle
        title={isEditMode ? 'Edit Stok ATK' : 'Tambah Stok ATK'}
        subtitle="Persediaan ATK & pantry"
        onBack={() => navigate('/ga/atk?tab=stok')}
        hideHamburger={true}
      />
      <HideBottomNav />
      <FormHeaderActions
        onDelete={isEditMode ? handleDelete : undefined}
        deleteTitle="Hapus item stok"
      />
      <FormSaveBar
        type="submit"
        form="ga-supply-form"
        label={isEditMode ? 'Simpan' : 'Simpan Stok ATK'}
      />

      <form id="ga-supply-form" onSubmit={handleSubmit} className="space-y-5 w-full">
        <FormSectionCard title="Informasi Barang & Stok" bodyClassName="p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Kode Barang *
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono font-bold text-slate-900 bg-[#f3f6fa]"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Kategori *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SupplyCategory)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium"
              >
                <option value="ATK_KERTAS">Kertas & Alat Tulis</option>
                <option value="TINTA_TONER">Tinta & Toner Printer</option>
                <option value="PANTRY_KONSUMSI">Pantry & Konsumsi Kantor</option>
                <option value="KEBERSIHAN_SANITASI">Kebersihan & Sanitasi</option>
                <option value="SAFETY_FIRSTAID">Kotak P3K & Safety K3</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Nama Barang / Perlengkapan *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                {isEditMode ? 'Stok Saat Ini *' : 'Stok Awal *'}
              </label>
              <input
                type="number"
                min="0"
                required
                value={currentStock}
                onChange={(e) => setCurrentStock(Number(e.target.value))}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono font-bold"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Batas Min *
              </label>
              <input
                type="number"
                min="0"
                required
                value={minStockLevel}
                onChange={(e) => setMinStockLevel(Number(e.target.value))}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Satuan *
              </label>
              <input
                type="text"
                required
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <CurrencyInput
                compactPrefix
                label="Harga Satuan"
                value={unitPrice || ''}
                onChange={(e) => setUnitPrice(Number(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Lokasi Penyimpanan *
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Nama Supplier / Vendor
              </label>
              <input
                type="text"
                value={supplierName}
                onChange={(e) => setSupplierName(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Terakhir Restock
              </label>
              <input
                type="date"
                value={lastRestockedDate}
                onChange={(e) => setLastRestockedDate(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>
        </FormSectionCard>

      </form>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Textarea } from '../../components/ui';
import { X } from 'lucide-react';
import { OfficeAsset, AssetCategory, AssetStatus, AssetCondition } from './types';
import { GAStorage } from './ga-storage';
import { Modal } from '../../components/ui/modal';

interface ModalAssetProps {
  isOpen: boolean;
  onClose: () => void;
  assetToEdit?: OfficeAsset | null;
  onSaved?: () => void;
}

const getInitialAssetForm = (assetToEdit?: OfficeAsset | null): Partial<OfficeAsset> => {
  if (assetToEdit) return { ...assetToEdit };
  return {
    assetCode: `AST-IT-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
    name: '',
    category: 'ELEKTRONIK_IT',
    brandModel: '',
    serialNumber: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    purchaseCost: 0,
    currentValue: 0,
    status: 'TERSEDIA',
    condition: 'SANGAT_BAIK',
    location: 'Lantai 2 - HR & GA Office',
    assignedToEmployeeName: '',
    assignedDepartment: '',
    notes: '',
  };
};

export const ModalAsset: React.FC<ModalAssetProps> = ({ isOpen, onClose, assetToEdit, onSaved }) => {
  const [formData, setFormData] = useState<Partial<OfficeAsset>>(() =>
    getInitialAssetForm(assetToEdit)
  );
  const [activeTab, setActiveTab] = useState<'info' | 'handover'>('info');

  useEffect(() => {
    if (isOpen) {
      setFormData(getInitialAssetForm(assetToEdit));
      setActiveTab('info');
    }
  }, [isOpen, assetToEdit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) return;

    if (assetToEdit) {
      GAStorage.updateAsset(assetToEdit.id, formData);
    } else {
      const newAsset: OfficeAsset = {
        id: `ast-${Date.now()}`,
        assetCode: formData.assetCode || `AST-${Date.now().toString().slice(-4)}`,
        name: formData.name,
        category: formData.category || 'ELEKTRONIK_IT',
        brandModel: formData.brandModel || '-',
        serialNumber: formData.serialNumber || '-',
        purchaseDate: formData.purchaseDate || new Date().toISOString().split('T')[0],
        purchaseCost: Number(formData.purchaseCost) || 0,
        currentValue: Number(formData.currentValue) || Number(formData.purchaseCost) || 0,
        status: formData.status || 'TERSEDIA',
        condition: formData.condition || 'SANGAT_BAIK',
        assignedToEmployeeName: formData.assignedToEmployeeName || undefined,
        assignedDepartment: formData.assignedDepartment || undefined,
        handoverDate:
          formData.status === 'DIPAKAI_KARYAWAN'
            ? formData.handoverDate || new Date().toISOString().split('T')[0]
            : undefined,
        location: formData.location || 'Kantor Pusat',
        notes: formData.notes || '',
        warrantyExpiry: formData.warrantyExpiry || undefined,
      };
      GAStorage.addAsset(newAsset);
    }

    if (onSaved) onSaved();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} contentClassName="sm:max-w-xl flex flex-col max-h-[90vh]">
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl w-full flex flex-col flex-1 min-h-0 overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between gap-3 bg-white shrink-0">
          <div className="min-w-0">
            <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-tight truncate">
              {assetToEdit ? 'Edit Data Aset Kantor' : 'Tambah Aset Baru'}
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5 truncate">
              Inventarisasi & pencatatan kepemilikan perangkat kerja
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
            title="Tutup"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab switch info / handover */}
        <div className="flex border-b border-slate-200 px-5 pt-2 bg-white gap-5 text-xs font-semibold text-slate-500 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('info')}
            className={`pb-2.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'info'
                ? 'border-blue-600 text-blue-600 font-bold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Detail & Spesifikasi Aset
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('handover')}
            className={`pb-2.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'handover'
                ? 'border-blue-600 text-blue-600 font-bold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Penanggung Jawab & Lokasi
          </button>
        </div>

        {/* Form Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
          {activeTab === 'info' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Kode Aset (Barcode ID) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.assetCode || ''}
                    onChange={(e) => setFormData({ ...formData, assetCode: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono font-bold text-blue-700 bg-[#f3f6fa]"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Kategori Aset *
                  </label>
                  <select
                    value={formData.category || 'ELEKTRONIK_IT'}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value as AssetCategory })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  >
                    <option value="ELEKTRONIK_IT">Elektronik & IT (Laptop/PC/Printer)</option>
                    <option value="KENDARAAN_OPERASIONAL">Kendaraan Dinas Operasional</option>
                    <option value="FURNITUR_KANTOR">Furnitur Kantor (Meja/Kursi/Lemari)</option>
                    <option value="MESIN_ALAT_KERJA">Mesin & Alat Kerja (Genset/AC/Fotocopy)</option>
                    <option value="PERLENGKAPAN_GEDUNG">Perlengkapan & Fasilitas Gedung</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Nama Barang / Deskripsi Aset *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: MacBook Pro 14 M3 Pro / Kursi Ergonomis"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Merk / Tipe / Model
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Apple / Lenovo T14 / Daikin 2PK"
                    value={formData.brandModel || ''}
                    onChange={(e) => setFormData({ ...formData, brandModel: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Nomor Seri (Serial Number / Plat)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: SN: C02G8492MD6R / B 1829 SZO"
                    value={formData.serialNumber || ''}
                    onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Tanggal Beli
                  </label>
                  <input
                    type="date"
                    value={formData.purchaseDate || ''}
                    onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Harga Perolehan (Rp)
                  </label>
                  <input
                    type="number"
                    value={formData.purchaseCost || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, purchaseCost: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Garansi Berakhir
                  </label>
                  <input
                    type="date"
                    value={formData.warrantyExpiry || ''}
                    onChange={(e) => setFormData({ ...formData, warrantyExpiry: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Status Penggunaan *
                  </label>
                  <select
                    value={formData.status || 'TERSEDIA'}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value as AssetStatus })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold text-slate-800"
                  >
                    <option value="TERSEDIA">Tersedia di Gudang / Standby</option>
                    <option value="DIPAKAI_KARYAWAN">Digunakan Karyawan</option>
                    <option value="SEDANG_SERVIS">Sedang Dalam Perbaikan / Servis</option>
                    <option value="RUSAK">Rusak</option>
                    <option value="DIHAPUSKAN">Dihapuskan / Dijual</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Kondisi Fisik *
                  </label>
                  <select
                    value={formData.condition || 'SANGAT_BAIK'}
                    onChange={(e) =>
                      setFormData({ ...formData, condition: e.target.value as AssetCondition })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  >
                    <option value="SANGAT_BAIK">Sangat Baik (100% Berfungsi Normal)</option>
                    <option value="BAIK">Baik (Ada Bekas Pemakaian Normal)</option>
                    <option value="PERLU_PERBAIKAN">Perlu Perbaikan / Servis</option>
                    <option value="RUSAK_BERAT">Rusak Berat (Tidak Berfungsi)</option>
                  </select>
                </div>
              </div>

              {formData.status === 'DIPAKAI_KARYAWAN' && (
                <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-200 space-y-3">
                  <div className="text-xs font-bold text-slate-800">
                    Data Penanggung Jawab Pemegang Aset (BAST)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                        Nama Karyawan Pemegang
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: Budi Santoso"
                        value={formData.assignedToEmployeeName || ''}
                        onChange={(e) =>
                          setFormData({ ...formData, assignedToEmployeeName: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                        Departemen
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: Engineering / IT"
                        value={formData.assignedDepartment || ''}
                        onChange={(e) =>
                          setFormData({ ...formData, assignedDepartment: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                      Tanggal Serah Terima Aset
                    </label>
                    <input
                      type="date"
                      value={formData.handoverDate || ''}
                      onChange={(e) => setFormData({ ...formData, handoverDate: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Lokasi Penempatan / Ruangan
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Lantai 3 - Workspace Dev / Basement Parkir"
                  value={formData.location || ''}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Catatan GA / Kelengkapan Aksesoris
                </label>
                <Textarea
                  placeholder="Contoh: Kelengkapan tas ransel, adaptor charger 70W, mouse bluetooth, kabel HDMI..."
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>
            </>
          )}
        </div>

        {/* Sticky Footer (SPEC_MODAL: Single Full-Width Primary Action) */}
        <div className="p-4 sm:p-5 border-t border-slate-100 bg-white shrink-0">
          <button
            type="submit"
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-bold text-sm rounded-xl transition-all shadow-2xs cursor-pointer"
          >
            Simpan Data Aset
          </button>
        </div>
      </form>
    </Modal>
  );
};

import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Printer, ShieldCheck } from 'lucide-react';
import {
  CurrencyInput,
  Textarea,
  FormSectionCard,
  FormHeaderActions,
  FormSaveBar,
} from '../../components/ui';
import { OfficeAsset, AssetCategory, AssetStatus, AssetCondition } from './types';
import { GAStorage } from './ga-storage';
import {
  PageHeaderTitle,
  PageHeaderSubbar,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';

type AssetTab = 'info' | 'handover' | 'qr' | 'bast';

const createDefaultAsset = (): Partial<OfficeAsset> => ({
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
});

export const AssetFormPage: React.FC = () => {
  const { assetId } = useParams<{ assetId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const existingAsset = useMemo(
    () => (assetId ? GAStorage.getAssetById(assetId) ?? null : null),
    [assetId]
  );
  const isEditMode = Boolean(assetId && existingAsset);

  const initialTabParam = searchParams.get('tab') as AssetTab | null;
  const [activeTab, setActiveTab] = useState<AssetTab>(() => {
    if (isEditMode && initialTabParam && ['info', 'handover', 'qr', 'bast'].includes(initialTabParam)) {
      return initialTabParam;
    }
    return 'info';
  });

  const [formData, setFormData] = useState<Partial<OfficeAsset>>(() =>
    existingAsset ? { ...existingAsset } : createDefaultAsset()
  );

  useEffect(() => {
    scrollToTop();
    if (existingAsset) {
      setFormData({ ...existingAsset });
    } else if (!assetId) {
      setFormData(createDefaultAsset());
    }
  }, [assetId, existingAsset]);

  const handleTabChange = (tab: AssetTab) => {
    setActiveTab(tab);
    if (isEditMode) {
      setSearchParams(tab === 'info' ? {} : { tab }, { replace: true });
    }
    scrollToTop(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) return;

    const payload: Partial<OfficeAsset> = {
      ...formData,
      assetCode: formData.assetCode?.trim() || `AST-${Date.now().toString().slice(-4)}`,
      name: formData.name.trim(),
      brandModel: formData.brandModel?.trim() || '-',
      serialNumber: formData.serialNumber?.trim() || undefined,
      purchaseCost: Number(formData.purchaseCost) || 0,
      currentValue: Number(formData.currentValue) || Number(formData.purchaseCost) || 0,
      assignedToEmployeeName: formData.assignedToEmployeeName?.trim() || undefined,
      assignedDepartment: formData.assignedDepartment?.trim() || undefined,
      handoverDate:
        formData.status === 'DIPAKAI_KARYAWAN'
          ? formData.handoverDate || new Date().toISOString().split('T')[0]
          : undefined,
      location: formData.location?.trim() || 'Kantor Pusat',
      notes: formData.notes?.trim() || '',
      warrantyExpiry: formData.warrantyExpiry || undefined,
    };

    if (isEditMode && existingAsset) {
      GAStorage.updateAsset(existingAsset.id, payload);
    } else {
      const newAsset: OfficeAsset = {
        id: `ast-${Date.now()}`,
        assetCode: payload.assetCode!,
        name: payload.name!,
        category: payload.category || 'ELEKTRONIK_IT',
        brandModel: payload.brandModel || '-',
        serialNumber: payload.serialNumber,
        purchaseDate: payload.purchaseDate || new Date().toISOString().split('T')[0],
        purchaseCost: payload.purchaseCost || 0,
        currentValue: payload.currentValue || 0,
        status: payload.status || 'TERSEDIA',
        condition: payload.condition || 'SANGAT_BAIK',
        assignedToEmployeeName: payload.assignedToEmployeeName,
        assignedDepartment: payload.assignedDepartment,
        handoverDate: payload.handoverDate,
        location: payload.location || 'Kantor Pusat',
        notes: payload.notes,
        warrantyExpiry: payload.warrantyExpiry,
      };
      GAStorage.addAsset(newAsset);
    }

    navigate('/ga/aset', { replace: true });
  };

  const handleDelete = () => {
    if (!existingAsset) return;
    if (window.confirm(`Yakin ingin menghapus aset "${existingAsset.name}" dari inventaris?`)) {
      GAStorage.deleteAsset(existingAsset.id);
      navigate('/ga/aset', { replace: true });
    }
  };

  if (assetId && !existingAsset) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle
          title="Edit Aset"
          subtitle="Aset tidak ditemukan"
          onBack={() => navigate('/ga/aset')}
          hideHamburger={true}
        />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">Data aset tidak ditemukan</h2>
          <p className="text-xs text-slate-500">
            Aset yang Anda cari tidak tersedia atau telah dihapus dari penyimpanan lokal.
          </p>
          <button
            type="button"
            onClick={() => navigate('/ga/aset')}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer hover:bg-blue-700"
          >
            Kembali ke Inventaris Aset
          </button>
        </div>
      </div>
    );
  }

  const tabs: { id: AssetTab; label: string }[] = isEditMode
    ? [
        { id: 'info', label: 'Detail Aset' },
        { id: 'handover', label: 'Pemegang & Lokasi' },
        { id: 'qr', label: 'Label QR' },
        { id: 'bast', label: 'Dokumen BAST' },
      ]
    : [
        { id: 'info', label: 'Detail Aset' },
        { id: 'handover', label: 'Pemegang & Lokasi' },
      ];

  const showPrintAction = activeTab === 'qr' || activeTab === 'bast';

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <PageHeaderTitle
        title={isEditMode ? 'Edit Aset' : 'Tambah Aset'}
        subtitle={isEditMode ? existingAsset?.assetCode || 'Ubah data aset' : 'Pencatatan inventaris kantor'}
        onBack={() => navigate('/ga/aset')}
        hideHamburger={true}
      />
      <HideBottomNav />
      <FormHeaderActions
        onDelete={isEditMode ? handleDelete : undefined}
        deleteTitle="Hapus aset"
      >
        {showPrintAction && (
          <button
            type="button"
            onClick={() => window.print()}
            className="h-8 sm:h-9 px-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak</span>
          </button>
        )}
      </FormHeaderActions>
      {!showPrintAction && (
        <FormSaveBar
          type="submit"
          form="ga-asset-form"
          label={isEditMode ? 'Simpan' : 'Simpan Aset'}
        />
      )}

      <PageHeaderSubbar>
        <div className="flex items-center justify-between w-full px-3.5 md:px-5 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`flex-1 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold transition-all relative cursor-pointer px-2 text-center shrink-0 whitespace-nowrap ${
                  isActive ? 'text-blue-600 font-bold' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full shadow-2xs" />
                )}
              </button>
            );
          })}
        </div>
      </PageHeaderSubbar>

      <form id="ga-asset-form" onSubmit={handleSubmit} className="space-y-5 w-full">
        {activeTab === 'info' && (
          <FormSectionCard title="Detail & Spesifikasi Aset" bodyClassName="p-4 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Kode Aset (Barcode ID) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.assetCode || ''}
                  onChange={(e) => setFormData({ ...formData, assetCode: e.target.value })}
                  className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono font-bold text-slate-900 bg-[#f3f6fa]"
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
                  className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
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
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Merk / Tipe / Model
                </label>
                <input
                  type="text"
                  value={formData.brandModel || ''}
                  onChange={(e) => setFormData({ ...formData, brandModel: e.target.value })}
                  className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Nomor Seri (Serial Number / Plat)
                </label>
                <input
                  type="text"
                  value={formData.serialNumber || ''}
                  onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                  className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Tanggal Beli
                </label>
                <input
                  type="date"
                  value={formData.purchaseDate || ''}
                  onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                  className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div>
                <CurrencyInput
                  label="Harga Perolehan"
                  value={formData.purchaseCost || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, purchaseCost: Number(e.target.value) || 0 })
                  }
                />
              </div>
              <div>
                <CurrencyInput
                  label="Nilai Buku Saat Ini"
                  value={formData.currentValue || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, currentValue: Number(e.target.value) || 0 })
                  }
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
                  className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
            </div>

            {isEditMode && formData.category === 'KENDARAAN_OPERASIONAL' && (
              <div className="pt-2 flex items-center justify-between gap-3 p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/80">
                <div className="text-xs text-slate-700">
                  <strong className="text-slate-900">Kendaraan Operasional:</strong> Pantau jadwal pajak STNK & Uji KIR pada modul perizinan GA.
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/ga/perizinan?filter=kendaraan')}
                  className="px-3 py-1.5 rounded-lg bg-white border border-blue-200 text-blue-700 hover:bg-blue-50 text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Kelola STNK / KIR</span>
                </button>
              </div>
            )}
          </FormSectionCard>
        )}

        {activeTab === 'handover' && (
          <FormSectionCard title="Penanggung Jawab & Lokasi" bodyClassName="p-4 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Status Penggunaan *
                </label>
                <select
                  value={formData.status || 'TERSEDIA'}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value as AssetStatus })
                  }
                  className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold text-slate-800"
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
                  className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                >
                  <option value="SANGAT_BAIK">Sangat Baik (100% Berfungsi Normal)</option>
                  <option value="BAIK">Baik (Ada Bekas Pemakaian Normal)</option>
                  <option value="PERLU_PERBAIKAN">Perlu Perbaikan / Servis</option>
                  <option value="RUSAK_BERAT">Rusak Berat (Tidak Berfungsi)</option>
                </select>
              </div>
            </div>

            {formData.status === 'DIPAKAI_KARYAWAN' && (
              <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200 space-y-3">
                <div className="text-xs font-bold text-slate-800">
                  Data Penanggung Jawab Pemegang Aset (BAST)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                      Nama Karyawan Pemegang
                    </label>
                    <input
                      type="text"
                      value={formData.assignedToEmployeeName || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, assignedToEmployeeName: e.target.value })
                      }
                      className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                      Departemen
                    </label>
                    <input
                      type="text"
                      value={formData.assignedDepartment || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, assignedDepartment: e.target.value })
                      }
                      className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                      Tanggal Serah Terima
                    </label>
                    <input
                      type="date"
                      value={formData.handoverDate || ''}
                      onChange={(e) => setFormData({ ...formData, handoverDate: e.target.value })}
                      className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Lokasi Penempatan / Ruangan
              </label>
              <input
                type="text"
                value={formData.location || ''}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Catatan GA / Kelengkapan Aksesoris
              </label>
              <Textarea
                value={formData.notes || ''}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </FormSectionCard>
        )}

        {activeTab === 'qr' && isEditMode && (
          <FormSectionCard title="Stiker Label Barcode Aset" bodyClassName="p-4 sm:p-6 space-y-4">
            <div className="w-full p-5 bg-slate-50/80 border border-slate-200 rounded-2xl space-y-3">
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Properti Perusahaan
              </div>
              <div className="font-bold text-base text-slate-900">{formData.name}</div>
              <div className="p-5 bg-white border border-slate-200 rounded-xl flex items-center justify-center">
                <div className="font-mono text-center">
                  <div className="text-xl font-bold tracking-widest text-slate-900">
                    {formData.assetCode}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">Tag Inventaris Kantor</div>
                </div>
              </div>
              <div className="text-xs text-slate-600 flex justify-between pt-1 gap-2">
                <span className="truncate">Lokasi: {formData.location}</span>
                <span className="font-semibold text-slate-800 shrink-0">
                  {formData.assignedToEmployeeName || 'Gudang GA'}
                </span>
              </div>
            </div>
          </FormSectionCard>
        )}

        {activeTab === 'bast' && isEditMode && (
          <FormSectionCard title="Berita Acara Serah Terima (BAST)" bodyClassName="p-4 sm:p-6">
            <div className="w-full text-xs space-y-4 text-slate-700 leading-relaxed border p-6 rounded-xl border-slate-200 bg-slate-50/50 font-serif">
              <div className="text-center font-bold font-sans text-sm uppercase text-slate-900 border-b pb-3 border-slate-200">
                SURAT TANDA TERIMA INVENTARIS KANTOR
                <div className="text-[11px] font-normal text-slate-500 mt-0.5">
                  Nomor: BAST/GA/{new Date().getFullYear()}/{formData.assetCode}
                </div>
              </div>

              <p>
                Pada hari ini, tanggal{' '}
                <strong>
                  {formData.handoverDate || new Date().toLocaleDateString('id-ID')}
                </strong>
                , telah diserahkan 1 (satu) unit aset inventaris kerja operasional kepada:
              </p>

              <div className="p-4 bg-white rounded-lg border border-slate-200 space-y-1.5 font-sans text-xs">
                <div>
                  <strong>Nama Penerima:</strong>{' '}
                  {formData.assignedToEmployeeName || '(Nama Karyawan)'}
                </div>
                <div>
                  <strong>Departemen:</strong> {formData.assignedDepartment || '(Departemen)'}
                </div>
                <div>
                  <strong>Nama Barang:</strong> {formData.name}
                </div>
                <div>
                  <strong>Kode Aset:</strong> {formData.assetCode}
                </div>
                <div>
                  <strong>Merk & Model:</strong> {formData.brandModel || '-'}
                </div>
                <div>
                  <strong>Serial Number:</strong> {formData.serialNumber || '-'}
                </div>
                <div>
                  <strong>Kondisi Fisik:</strong> {formData.condition}
                </div>
              </div>

              <p className="text-[11px] text-slate-600">
                Penerima berkewajiban merawat dan menjaga keamanan aset tersebut sesuai ketentuan
                Peraturan Perusahaan. Apabila terjadi kerusakan atau kehilangan karena kelalaian,
                penerima wajib segera melaporkan ke General Affairs.
              </p>

              <div className="grid grid-cols-2 text-center pt-6 font-sans text-xs">
                <div>
                  <div className="text-slate-500">Yang Menyerahkan (GA)</div>
                  <div className="h-14" />
                  <div className="font-bold underline text-slate-800">General Affairs Dept</div>
                </div>
                <div>
                  <div className="text-slate-500">Yang Menerima (Karyawan)</div>
                  <div className="h-14" />
                  <div className="font-bold underline text-slate-800">
                    {formData.assignedToEmployeeName || 'Karyawan'}
                  </div>
                </div>
              </div>
            </div>
          </FormSectionCard>
        )}

      </form>
    </div>
  );
};

import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Textarea,
  PhoneInput,
  FormSectionCard,
  FormHeaderActions,
  FormSaveBar,
} from '../../components/ui';
import { validateIndonesianPhone } from '../../utils/phone-indonesia';
import { GAVendor, VendorCategory } from './types';
import { GAStorage } from './ga-storage';
import { calculateRenewalExpiry, formatISODateLocal } from './permit-utils';
import {
  PageHeaderTitle,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';

export const VendorFormPage: React.FC = () => {
  const { vendorId } = useParams<{ vendorId?: string }>();
  const navigate = useNavigate();

  const existingVendor = useMemo(
    () => (vendorId ? GAStorage.getVendorById(vendorId) ?? null : null),
    [vendorId]
  );
  const isEditMode = Boolean(vendorId && existingVendor);

  const todayStr = formatISODateLocal(new Date());

  const [companyName, setCompanyName] = useState(() => existingVendor?.companyName || '');
  const [category, setCategory] = useState<VendorCategory>(
    () => existingVendor?.category || 'SUPPLIER_ATK'
  );
  const [contactPerson, setContactPerson] = useState(() => existingVendor?.contactPerson || '');
  const [phone, setPhone] = useState(() => existingVendor?.phone || '');
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [email, setEmail] = useState(() => existingVendor?.email || '');
  const [address, setAddress] = useState(() => existingVendor?.address || '');
  const [contractStatus, setContractStatus] = useState<GAVendor['contractStatus']>(
    () => existingVendor?.contractStatus || 'AKTIF'
  );
  const [contractStartDate, setContractStartDate] = useState(
    () => existingVendor?.contractStartDate || todayStr
  );
  const [contractEndDate, setContractEndDate] = useState(
    () => existingVendor?.contractEndDate || calculateRenewalExpiry(todayStr, 'ANNUAL')
  );
  const [paymentTerms, setPaymentTerms] = useState(
    () => existingVendor?.paymentTerms || 'TOP 30 Hari'
  );
  const [rating, setRating] = useState(() => existingVendor?.rating ?? 5);
  const [notes, setNotes] = useState(() => existingVendor?.notes || '');

  useEffect(() => {
    scrollToTop();
    if (existingVendor) {
      setCompanyName(existingVendor.companyName);
      setCategory(existingVendor.category);
      setContactPerson(existingVendor.contactPerson);
      setPhone(existingVendor.phone || '');
      setEmail(existingVendor.email || '');
      setAddress(existingVendor.address || '');
      setContractStatus(existingVendor.contractStatus);
      setContractStartDate(existingVendor.contractStartDate);
      setContractEndDate(existingVendor.contractEndDate);
      setPaymentTerms(existingVendor.paymentTerms);
      setRating(existingVendor.rating);
      setNotes(existingVendor.notes || '');
      setPhoneError(null);
    }
  }, [vendorId, existingVendor]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactPerson.trim()) return;

    if (phone.trim()) {
      const phoneCheck = validateIndonesianPhone(phone, { required: false });
      if (!phoneCheck.valid) {
        setPhoneError(phoneCheck.reason || 'Format nomor telepon / WhatsApp tidak valid');
        return;
      }
    }
    setPhoneError(null);

    const payload: Omit<GAVendor, 'id'> = {
      companyName: companyName.trim(),
      category,
      contactPerson: contactPerson.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      contractStatus,
      contractStartDate,
      contractEndDate,
      paymentTerms: paymentTerms.trim() || 'TOP 30 Hari',
      rating: Number(rating) || 5,
      notes: notes.trim() || undefined,
    };

    if (isEditMode && existingVendor) {
      GAStorage.updateVendor(existingVendor.id, payload);
    } else {
      GAStorage.addVendor({ id: `vnd-${Date.now()}`, ...payload });
    }

    navigate('/ga/vendor', { replace: true });
  };

  const handleDelete = () => {
    if (!existingVendor) return;
    if (window.confirm(`Hapus vendor "${existingVendor.companyName}" dari daftar rekanan?`)) {
      GAStorage.deleteVendor(existingVendor.id);
      navigate('/ga/vendor', { replace: true });
    }
  };

  if (vendorId && !existingVendor) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle
          title="Edit Vendor"
          subtitle="Vendor tidak ditemukan"
          onBack={() => navigate('/ga/vendor')}
          hideHamburger={true}
        />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">Data vendor tidak ditemukan</h2>
          <button
            type="button"
            onClick={() => navigate('/ga/vendor')}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
          >
            Kembali ke Daftar Vendor
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <PageHeaderTitle
        title={isEditMode ? 'Edit Vendor' : 'Tambah Vendor'}
        subtitle="Mitra supplier & kontrak"
        onBack={() => navigate('/ga/vendor')}
        hideHamburger={true}
      />
      <HideBottomNav />
      <FormHeaderActions
        onDelete={isEditMode ? handleDelete : undefined}
        deleteTitle="Hapus vendor"
      />
      <FormSaveBar
        type="submit"
        form="ga-vendor-form"
        label={isEditMode ? 'Simpan' : 'Simpan Vendor'}
      />

      <form id="ga-vendor-form" onSubmit={handleSubmit} className="space-y-5 w-full">
        <FormSectionCard title="Profil Perusahaan Rekanan" bodyClassName="p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Nama Perusahaan / Vendor *
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Kategori Bidang Layanan *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as VendorCategory)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium"
              >
                <option value="SUPPLIER_ATK">Supplier ATK & Perlengkapan Kantor</option>
                <option value="IT_HARDWARE_LEASING">IT Hardware & Mesin Fotocopy</option>
                <option value="MAINTENANCE_AC_GEDUNG">Maintenance AC, HVAC & Genset</option>
                <option value="CATERING_PANTRY">Katering Makan & Pantry Kopi/Galon</option>
                <option value="CLEANING_SECURITY">Cleaning Service & Satpam</option>
                <option value="LOGISTIK_EKSPEDISI">Logistik & Ekspedisi Kurir</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Contact Person (PIC) *
              </label>
              <input
                type="text"
                required
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <PhoneInput
                label="Nomor WhatsApp / Telp"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (phoneError) setPhoneError(null);
                }}
              />
              {phoneError && <p className="mt-1 text-[11px] text-rose-600">{phoneError}</p>}
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Email Resmi
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Alamat Kantor / Gudang Vendor
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>
        </FormSectionCard>

        <FormSectionCard title="Kontrak, Pembayaran & Evaluasi" bodyClassName="p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Status Kontrak
              </label>
              <select
                value={contractStatus}
                onChange={(e) => setContractStatus(e.target.value as GAVendor['contractStatus'])}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold"
              >
                <option value="AKTIF">Kontrak Aktif</option>
                <option value="MENDEKATI_BERAKHIR">Mendekati Berakhir</option>
                <option value="KADALUWARSA">Kedaluwarsa</option>
                <option value="TIDAK_AKTIF">Tidak Aktif</option>
              </select>
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Syarat Pembayaran (Terms)
              </label>
              <input
                type="text"
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Rating Evaluasi Layanan (1–5)
              </label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold text-slate-800"
              >
                <option value="5">5 - Sangat Memuaskan & Tepat Waktu</option>
                <option value="4">4 - Baik & Sesuai Kontrak</option>
                <option value="3">3 - Cukup Standar</option>
                <option value="2">2 - Kurang Memuaskan</option>
                <option value="1">1 - Perlu Evaluasi Ulang</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Mulai Kontrak / Kerja Sama
              </label>
              <input
                type="date"
                value={contractStartDate}
                onChange={(e) => setContractStartDate(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Berakhir Kontrak (Expiry)
              </label>
              <input
                type="date"
                value={contractEndDate}
                onChange={(e) => setContractEndDate(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Catatan GA / Perjanjian Khusus
            </label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </FormSectionCard>
      </form>
    </div>
  );
};

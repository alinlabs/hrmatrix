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
import { GuestVisitorLog } from './types';
import { GAStorage } from './ga-storage';
import {
  PageHeaderTitle,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';

export const VisitorFormPage: React.FC = () => {
  const { guestId } = useParams<{ guestId?: string }>();
  const navigate = useNavigate();

  const existingGuest = useMemo(
    () => (guestId ? GAStorage.getGuestById(guestId) ?? null : null),
    [guestId]
  );
  const isEditMode = Boolean(guestId && existingGuest);

  const [visitorName, setVisitorName] = useState(() => existingGuest?.visitorName || '');
  const [institution, setInstitution] = useState(() => existingGuest?.institution || '');
  const [phone, setPhone] = useState(() => existingGuest?.phone || '');
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [destinationPerson, setDestinationPerson] = useState(
    () => existingGuest?.destinationPerson || ''
  );
  const [destinationDepartment, setDestinationDepartment] = useState(
    () => existingGuest?.destinationDepartment || 'HR & GA'
  );
  const [purpose, setPurpose] = useState(() => existingGuest?.purpose || '');
  const [identityType, setIdentityType] = useState<GuestVisitorLog['identityType']>(
    () => existingGuest?.identityType || 'KTP'
  );
  const [visitorPassNumber, setVisitorPassNumber] = useState(
    () => existingGuest?.visitorPassNumber || `VIS-${Math.floor(100 + Math.random() * 900)}`
  );
  const [status, setStatus] = useState<GuestVisitorLog['status']>(
    () => existingGuest?.status || 'CHECKED_IN'
  );
  const [temperatureOrNotes, setTemperatureOrNotes] = useState(
    () => existingGuest?.temperatureOrNotes || ''
  );

  useEffect(() => {
    scrollToTop();
    if (existingGuest) {
      setVisitorName(existingGuest.visitorName);
      setInstitution(existingGuest.institution);
      setPhone(existingGuest.phone || '');
      setDestinationPerson(existingGuest.destinationPerson);
      setDestinationDepartment(existingGuest.destinationDepartment);
      setPurpose(existingGuest.purpose);
      setIdentityType(existingGuest.identityType);
      setVisitorPassNumber(existingGuest.visitorPassNumber);
      setStatus(existingGuest.status);
      setTemperatureOrNotes(existingGuest.temperatureOrNotes || '');
      setPhoneError(null);
    }
  }, [guestId, existingGuest]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim() || !destinationPerson.trim()) return;

    if (phone.trim()) {
      const phoneCheck = validateIndonesianPhone(phone, { required: false });
      if (!phoneCheck.valid) {
        setPhoneError(phoneCheck.reason || 'Format nomor kontak / WhatsApp tidak valid');
        return;
      }
    }
    setPhoneError(null);

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

    if (isEditMode && existingGuest) {
      GAStorage.updateGuest(existingGuest.id, {
        visitorName: visitorName.trim(),
        institution: institution.trim() || 'Pribadi / Umum',
        phone: phone.trim(),
        destinationPerson: destinationPerson.trim(),
        destinationDepartment: destinationDepartment.trim() || 'HR & GA',
        purpose: purpose.trim(),
        identityType,
        visitorPassNumber: visitorPassNumber.trim() || existingGuest.visitorPassNumber,
        status,
        checkOutTime:
          status === 'CHECKED_OUT' ? existingGuest.checkOutTime || nowStr : undefined,
        temperatureOrNotes: temperatureOrNotes.trim() || undefined,
      });
    } else {
      GAStorage.addGuest({
        id: `gst-${Date.now()}`,
        visitorName: visitorName.trim(),
        institution: institution.trim() || 'Pribadi / Umum',
        phone: phone.trim(),
        destinationPerson: destinationPerson.trim(),
        destinationDepartment: destinationDepartment.trim() || 'HR & GA',
        purpose: purpose.trim(),
        visitorPassNumber: visitorPassNumber.trim() || `VIS-${Math.floor(100 + Math.random() * 900)}`,
        checkInTime: nowStr,
        status: 'CHECKED_IN',
        identityType,
        temperatureOrNotes: temperatureOrNotes.trim() || undefined,
      });
    }

    navigate('/ga/buku-tamu?tab=tamu', { replace: true });
  };

  const handleDelete = () => {
    if (!existingGuest) return;
    if (window.confirm(`Hapus catatan tamu "${existingGuest.visitorName}"?`)) {
      GAStorage.deleteGuest(existingGuest.id);
      navigate('/ga/buku-tamu?tab=tamu', { replace: true });
    }
  };

  if (guestId && !existingGuest) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle
          title="Edit Data Tamu"
          subtitle="Tamu tidak ditemukan"
          onBack={() => navigate('/ga/buku-tamu?tab=tamu')}
          hideHamburger={true}
        />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">Catatan tamu tidak ditemukan</h2>
          <button
            type="button"
            onClick={() => navigate('/ga/buku-tamu?tab=tamu')}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
          >
            Kembali ke Daftar Tamu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <PageHeaderTitle
        title={isEditMode ? 'Edit Data Tamu' : 'Check-In Tamu'}
        subtitle="Buku tamu & visitor pass"
        onBack={() => navigate('/ga/buku-tamu?tab=tamu')}
        hideHamburger={true}
      />
      <HideBottomNav />
      <FormHeaderActions
        onDelete={isEditMode ? handleDelete : undefined}
        deleteTitle="Hapus catatan tamu"
      />
      <FormSaveBar
        type="submit"
        form="ga-visitor-form"
        label={isEditMode ? 'Simpan' : 'Simpan Data Tamu'}
      />

      <form id="ga-visitor-form" onSubmit={handleSubmit} className="space-y-5 w-full">
        <FormSectionCard title="Identitas & Kunjungan Tamu" bodyClassName="p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Nama Lengkap Tamu *
              </label>
              <input
                type="text"
                required
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Asal Instansi / Perusahaan
              </label>
              <input
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <PhoneInput
                label="Nomor Kontak / WhatsApp"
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
                ID Badge Pass
              </label>
              <input
                type="text"
                value={visitorPassNumber}
                onChange={(e) => setVisitorPassNumber(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 font-mono font-bold text-slate-900 bg-[#f3f6fa] text-center"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Karyawan yang Dituju *
              </label>
              <input
                type="text"
                required
                value={destinationPerson}
                onChange={(e) => setDestinationPerson(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Departemen Tujuan
              </label>
              <input
                type="text"
                value={destinationDepartment}
                onChange={(e) => setDestinationDepartment(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Maksud & Keperluan Kunjungan *
            </label>
            <Textarea
              required
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
            />
          </div>

          <div className={`grid grid-cols-1 ${isEditMode ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-4`}>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Tanda Pengenal Dititipkan
              </label>
              <select
                value={identityType}
                onChange={(e) =>
                  setIdentityType(e.target.value as GuestVisitorLog['identityType'])
                }
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="KTP">KTP Elektronik</option>
                <option value="SIM">SIM (A/C)</option>
                <option value="PASSPORT">Paspor</option>
                <option value="ID_CARD">ID Card Perusahaan Tamu</option>
              </select>
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Catatan Khusus / Suhu
              </label>
              <input
                type="text"
                value={temperatureOrNotes}
                onChange={(e) => setTemperatureOrNotes(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            {isEditMode && (
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Status Kunjungan
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as GuestVisitorLog['status'])}
                  className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold"
                >
                  <option value="CHECKED_IN">Sedang Berkunjung (Check-In)</option>
                  <option value="CHECKED_OUT">Sudah Check-Out</option>
                </select>
              </div>
            )}
          </div>
        </FormSectionCard>

      </form>
    </div>
  );
};

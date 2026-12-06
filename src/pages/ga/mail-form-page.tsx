import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Textarea, FormSectionCard, FormHeaderActions, FormSaveBar } from '../../components/ui';
import { OfficeMailLog } from './types';
import { GAStorage } from './ga-storage';
import {
  PageHeaderTitle,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';

export const MailFormPage: React.FC = () => {
  const { mailId } = useParams<{ mailId?: string }>();
  const navigate = useNavigate();

  const existingMail = useMemo(
    () => (mailId ? GAStorage.getMailById(mailId) ?? null : null),
    [mailId]
  );
  const isEditMode = Boolean(mailId && existingMail);

  const [mailType, setMailType] = useState<OfficeMailLog['type']>(
    () => existingMail?.type || 'SURAT_MASUK'
  );
  const [referenceNumber, setReferenceNumber] = useState(
    () => existingMail?.referenceNumber || ''
  );
  const [date, setDate] = useState(
    () => existingMail?.date || new Date().toISOString().split('T')[0]
  );
  const [senderOrRecipient, setSenderOrRecipient] = useState(
    () => existingMail?.senderOrRecipient || ''
  );
  const [subject, setSubject] = useState(() => existingMail?.subject || '');
  const [recipientEmployeeName, setRecipientEmployeeName] = useState(
    () => existingMail?.recipientEmployeeName || ''
  );
  const [courierService, setCourierService] = useState(
    () => existingMail?.courierService || 'JNE Express'
  );
  const [receivedStatus, setReceivedStatus] = useState<OfficeMailLog['receivedStatus']>(
    () => existingMail?.receivedStatus || 'DITERIMA_RESEPSIONIS'
  );
  const [notes, setNotes] = useState(() => existingMail?.notes || '');

  useEffect(() => {
    scrollToTop();
    if (existingMail) {
      setMailType(existingMail.type);
      setReferenceNumber(existingMail.referenceNumber);
      setDate(existingMail.date);
      setSenderOrRecipient(existingMail.senderOrRecipient);
      setSubject(existingMail.subject);
      setRecipientEmployeeName(existingMail.recipientEmployeeName || '');
      setCourierService(existingMail.courierService || '');
      setReceivedStatus(existingMail.receivedStatus);
      setNotes(existingMail.notes || '');
    }
  }, [mailId, existingMail]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !senderOrRecipient.trim()) return;

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

    if (isEditMode && existingMail) {
      GAStorage.updateMail(existingMail.id, {
        type: mailType,
        referenceNumber: referenceNumber.trim() || existingMail.referenceNumber,
        date,
        senderOrRecipient: senderOrRecipient.trim(),
        subject: subject.trim(),
        recipientEmployeeName: recipientEmployeeName.trim(),
        courierService: courierService.trim() || undefined,
        receivedStatus,
        notes: notes.trim() || undefined,
      });
    } else {
      GAStorage.addMail({
        id: `ml-${Date.now()}`,
        type: mailType,
        referenceNumber: referenceNumber.trim() || `LOG-${Date.now().toString().slice(-6)}`,
        date,
        senderOrRecipient: senderOrRecipient.trim(),
        subject: subject.trim(),
        recipientEmployeeName: recipientEmployeeName.trim(),
        courierService: courierService.trim() || undefined,
        receivedStatus: mailType === 'SURAT_KELUAR' ? 'TERKIRIM' : 'DITERIMA_RESEPSIONIS',
        receivedAt: nowStr,
        notes: notes.trim() || undefined,
      });
    }

    navigate('/ga/buku-tamu?tab=surat', { replace: true });
  };

  const handleDelete = () => {
    if (!existingMail) return;
    if (window.confirm(`Hapus arsip surat "${existingMail.subject}"?`)) {
      GAStorage.deleteMail(existingMail.id);
      navigate('/ga/buku-tamu?tab=surat', { replace: true });
    }
  };

  if (mailId && !existingMail) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle
          title="Edit Log Surat"
          subtitle="Arsip tidak ditemukan"
          onBack={() => navigate('/ga/buku-tamu?tab=surat')}
          hideHamburger={true}
        />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">Arsip surat / paket tidak ditemukan</h2>
          <button
            type="button"
            onClick={() => navigate('/ga/buku-tamu?tab=surat')}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
          >
            Kembali ke Log Surat
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <PageHeaderTitle
        title={isEditMode ? 'Edit Log Surat' : 'Catat Surat'}
        subtitle="Agenda surat & paket kurir"
        onBack={() => navigate('/ga/buku-tamu?tab=surat')}
        hideHamburger={true}
      />
      <HideBottomNav />
      <FormHeaderActions
        onDelete={isEditMode ? handleDelete : undefined}
        deleteTitle="Hapus arsip surat"
      />
      <FormSaveBar
        type="submit"
        form="ga-mail-form"
        label={isEditMode ? 'Simpan' : 'Simpan Log Surat'}
      />

      <form id="ga-mail-form" onSubmit={handleSubmit} className="space-y-5 w-full">
        <FormSectionCard title="Informasi Surat / Paket Ekspedisi" bodyClassName="p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Jenis Dokumen / Paket *
              </label>
              <select
                value={mailType}
                onChange={(e) => setMailType(e.target.value as OfficeMailLog['type'])}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold text-slate-800"
              >
                <option value="SURAT_MASUK">Surat Masuk Resmi</option>
                <option value="SURAT_KELUAR">Surat Keluar Resmi</option>
                <option value="PAKET_EKSPEDISI">Paket Barang / Ekspedisi</option>
              </select>
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Nomor Surat / Nomor Resi
              </label>
              <input
                type="text"
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-mono"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Tanggal Agenda *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                {mailType === 'SURAT_KELUAR'
                  ? 'Tujuan Surat / Penerima Eksternal *'
                  : 'Pengirim / Asal Instansi *'}
              </label>
              <input
                type="text"
                required
                value={senderOrRecipient}
                onChange={(e) => setSenderOrRecipient(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Perihal / Isi Ringkas Surat *
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div className={`grid grid-cols-1 ${isEditMode ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-4`}>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Penerima Internal / PIC
              </label>
              <input
                type="text"
                value={recipientEmployeeName}
                onChange={(e) => setRecipientEmployeeName(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Kurir / Ekspedisi Pengantar
              </label>
              <input
                type="text"
                value={courierService}
                onChange={(e) => setCourierService(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            {isEditMode && (
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Status Penerimaan
                </label>
                <select
                  value={receivedStatus}
                  onChange={(e) =>
                    setReceivedStatus(e.target.value as OfficeMailLog['receivedStatus'])
                  }
                  className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold"
                >
                  <option value="DITERIMA_RESEPSIONIS">Diterima Resepsionis</option>
                  <option value="DISERAHKAN_KE_PENERIMA">Diserahkan ke Penerima</option>
                  <option value="TERKIRIM">Terkirim</option>
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Catatan Resepsionis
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

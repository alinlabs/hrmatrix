import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { RoomBooking } from './types';
import { GAStorage } from './ga-storage';
import { FormSectionCard, FormHeaderActions, FormSaveBar } from '../../components/ui';
import {
  PageHeaderTitle,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';

const ROOM_OPTIONS = [
  'Ruang Garuda (Meeting Room Utama - Kapasitas 16 Orang)',
  'Ruang Merpati (Meeting Room Kecil - Kapasitas 6 Orang)',
  'Ruang Boardroom Eksekutif (Lantai 3 - Kapasitas 10 Orang)',
  'Training Center & Hall (Lantai 1 - Kapasitas 40 Orang)',
];

export const BookingFormPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId?: string }>();
  const navigate = useNavigate();

  const existingBooking = useMemo(
    () => (bookingId ? GAStorage.getRoomBookingById(bookingId) ?? null : null),
    [bookingId]
  );
  const isEditMode = Boolean(bookingId && existingBooking);

  const [bookedByEmployeeName, setBookedByEmployeeName] = useState(
    () => existingBooking?.bookedByEmployeeName || ''
  );
  const [department, setDepartment] = useState(
    () => existingBooking?.department || 'General Affairs'
  );
  const [roomName, setRoomName] = useState(() => existingBooking?.roomName || ROOM_OPTIONS[0]);
  const [date, setDate] = useState(
    () => existingBooking?.date || new Date().toISOString().split('T')[0]
  );
  const [startTime, setStartTime] = useState(() => existingBooking?.startTime || '09:00');
  const [endTime, setEndTime] = useState(() => existingBooking?.endTime || '11:00');
  const [purpose, setPurpose] = useState(() => existingBooking?.purpose || '');
  const [attendeesCount, setAttendeesCount] = useState(
    () => existingBooking?.attendeesCount ?? 6
  );
  const [needsPantry, setNeedsPantry] = useState(() => existingBooking?.needsPantry ?? true);
  const [needsProjector, setNeedsProjector] = useState(
    () => existingBooking?.needsProjector ?? true
  );
  const [status, setStatus] = useState<RoomBooking['status']>(
    () => existingBooking?.status || 'CONFIRMED'
  );

  useEffect(() => {
    scrollToTop();
    if (existingBooking) {
      setBookedByEmployeeName(existingBooking.bookedByEmployeeName);
      setDepartment(existingBooking.department);
      setRoomName(existingBooking.roomName);
      setDate(existingBooking.date);
      setStartTime(existingBooking.startTime);
      setEndTime(existingBooking.endTime);
      setPurpose(existingBooking.purpose);
      setAttendeesCount(existingBooking.attendeesCount);
      setNeedsPantry(existingBooking.needsPantry);
      setNeedsProjector(existingBooking.needsProjector);
      setStatus(existingBooking.status);
    }
  }, [bookingId, existingBooking]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!purpose.trim() || !bookedByEmployeeName.trim()) return;

    const payload: Omit<RoomBooking, 'id'> = {
      roomName,
      date,
      startTime,
      endTime,
      bookedByEmployeeName: bookedByEmployeeName.trim(),
      department: department.trim() || 'General Affairs',
      purpose: purpose.trim(),
      attendeesCount: Math.max(1, Number(attendeesCount) || 1),
      needsPantry,
      needsProjector,
      status,
    };

    if (isEditMode && existingBooking) {
      GAStorage.updateRoomBooking(existingBooking.id, payload);
    } else {
      GAStorage.addRoomBooking({ id: `rm-${Date.now()}`, ...payload });
    }

    navigate('/ga/fasilitas?tab=ruangan', { replace: true });
  };

  const handleDelete = () => {
    if (!existingBooking) return;
    if (window.confirm(`Batalkan & hapus reservasi "${existingBooking.roomName}"?`)) {
      GAStorage.deleteRoomBooking(existingBooking.id);
      navigate('/ga/fasilitas?tab=ruangan', { replace: true });
    }
  };

  if (bookingId && !existingBooking) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle
          title="Edit Booking"
          subtitle="Reservasi tidak ditemukan"
          onBack={() => navigate('/ga/fasilitas?tab=ruangan')}
          hideHamburger={true}
        />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">Reservasi ruangan tidak ditemukan</h2>
          <button
            type="button"
            onClick={() => navigate('/ga/fasilitas?tab=ruangan')}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
          >
            Kembali ke Jadwal Ruangan
          </button>
        </div>
      </div>
    );
  }

  const roomOptionsWithCurrent = ROOM_OPTIONS.includes(roomName)
    ? ROOM_OPTIONS
    : [roomName, ...ROOM_OPTIONS];

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <PageHeaderTitle
        title={isEditMode ? 'Edit Booking Ruang' : 'Booking Ruang'}
        subtitle="Reservasi ruang & fasilitas"
        onBack={() => navigate('/ga/fasilitas?tab=ruangan')}
        hideHamburger={true}
      />
      <HideBottomNav />
      <FormHeaderActions
        onDelete={isEditMode ? handleDelete : undefined}
        deleteTitle="Hapus reservasi"
      />
      <FormSaveBar
        type="submit"
        form="ga-booking-form"
        label={isEditMode ? 'Simpan' : 'Simpan Booking'}
      />

      <form id="ga-booking-form" onSubmit={handleSubmit} className="space-y-5 w-full">
        <FormSectionCard title="Detail Reservasi Ruang Rapat" bodyClassName="p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Nama Pemesan *
              </label>
              <input
                type="text"
                required
                value={bookedByEmployeeName}
                onChange={(e) => setBookedByEmployeeName(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Departemen *
              </label>
              <input
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className={isEditMode ? 'sm:col-span-2' : 'sm:col-span-3'}>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Pilih Ruang Rapat *
              </label>
              <select
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium"
              >
                {roomOptionsWithCurrent.map((room) => (
                  <option key={room} value={room}>
                    {room}
                  </option>
                ))}
              </select>
            </div>
            {isEditMode && (
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Status Reservasi
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as RoomBooking['status'])}
                  className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-semibold"
                >
                  <option value="CONFIRMED">Terkonfirmasi</option>
                  <option value="ONGOING">Sedang Berlangsung</option>
                  <option value="COMPLETED">Selesai</option>
                  <option value="CANCELLED">Dibatalkan</option>
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Tanggal Booking *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Jam Mulai *
              </label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Jam Selesai *
              </label>
              <input
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Agenda / Keperluan Rapat *
            </label>
            <input
              type="text"
              required
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-[#f3f6fa] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-50/70 border border-slate-200 rounded-xl">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Perkiraan Peserta
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={attendeesCount}
                onChange={(e) => setAttendeesCount(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-[#f3f6fa] text-center font-bold"
              />
            </div>
            <label className="flex items-center gap-2 pt-2 sm:pt-5 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={needsPantry}
                onChange={(e) => setNeedsPantry(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 cursor-pointer"
              />
              <span>Siapkan Kopi / Snack</span>
            </label>
            <label className="flex items-center gap-2 pt-2 sm:pt-5 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={needsProjector}
                onChange={(e) => setNeedsProjector(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 cursor-pointer"
              />
              <span>Proyektor & Mic</span>
            </label>
          </div>
        </FormSectionCard>

      </form>
    </div>
  );
};

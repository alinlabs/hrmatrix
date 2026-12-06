import React, { useState, useEffect, useRef } from 'react';
import { Clock, X, ChevronUp, ChevronDown } from 'lucide-react';
import { Modal } from '../../components/ui/modal';
import { Button } from '../../components/ui';
import {
  parseTimeString,
  formatTimeParts,
  stepHour,
  stepMinute,
} from './presensi-time-helper';

export interface ModalTimePickerProps {
  isOpen: boolean;
  onClose: () => void;
  employeeName: string;
  mode: 'checkIn' | 'checkOut';
  initialTime: string;
  shiftLabel?: string;
  shiftDefaultTime?: string;
  onConfirm: (selectedTime: string) => void | Promise<void>;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

export function ModalTimePicker({
  isOpen,
  onClose,
  employeeName,
  mode,
  initialTime,
  shiftLabel,
  shiftDefaultTime,
  onConfirm,
}: ModalTimePickerProps) {
  const [draftHour, setDraftHour] = useState<number>(8);
  const [draftMinute, setDraftMinute] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hourListRef = useRef<HTMLDivElement | null>(null);
  const minuteListRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      const parsed = parseTimeString(initialTime, mode === 'checkIn' ? '08:00' : '17:00');
      setDraftHour(parsed.hour);
      setDraftMinute(parsed.minute);
      setIsSubmitting(false);
    }
  }, [isOpen, initialTime, mode]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      const activeHourEl = hourListRef.current?.querySelector<HTMLElement>('[data-selected="true"]');
      activeHourEl?.scrollIntoView({ block: 'center' });
      const activeMinEl = minuteListRef.current?.querySelector<HTMLElement>('[data-selected="true"]');
      activeMinEl?.scrollIntoView({ block: 'center' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  const handleSetNow = () => {
    const now = new Date();
    setDraftHour(now.getHours());
    setDraftMinute(now.getMinutes());
  };

  const handleSetShiftDefault = () => {
    if (!shiftDefaultTime) return;
    const parsed = parseTimeString(shiftDefaultTime, mode === 'checkIn' ? '08:00' : '17:00');
    setDraftHour(parsed.hour);
    setDraftMinute(parsed.minute);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const formatted = formatTimeParts(draftHour, draftMinute);
      await onConfirm(formatted);
      onClose();
    } catch (err) {
      console.error('Gagal menyimpan jam presensi:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isCheckIn = mode === 'checkIn';
  const formattedPreview = formatTimeParts(draftHour, draftMinute);

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? undefined : onClose}
      contentClassName="sm:max-w-sm"
    >
      <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 bg-white">
        {/* 1. Header */}
        <div className="flex justify-between items-center p-4 sm:p-5 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${
                isCheckIn
                  ? 'bg-emerald-50 border-emerald-100 text-emerald-600'
                  : 'bg-rose-50 border-rose-100 text-rose-600'
              }`}
            >
              <Clock className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base text-slate-900 leading-tight truncate">
                {isCheckIn ? 'Atur Jam Masuk' : 'Atur Jam Pulang'}
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5 truncate">
                {employeeName || 'Karyawan'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer disabled:opacity-40 shrink-0 ml-2"
            title="Tutup"
            aria-label="Tutup Modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 2. Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs flex-1">
          {/* Live Digital Preview */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 text-center space-y-1">
            <div className="flex items-center justify-center gap-1.5">
              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                  isCheckIn
                    ? 'bg-emerald-100/80 text-emerald-700'
                    : 'bg-rose-100/80 text-rose-700'
                }`}
              >
                {isCheckIn ? 'Check-In (IN)' : 'Check-Out (OUT)'}
              </span>
              {shiftLabel && (
                <span className="text-[10px] font-medium text-slate-500 truncate max-w-[160px]">
                  {shiftLabel}
                </span>
              )}
            </div>
            <div
              data-testid="time-picker-preview"
              className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight tabular-nums pt-0.5"
            >
              {formattedPreview}
            </div>
          </div>

          {/* Interactive Hour & Minute Stepper + Scrollable Selectors */}
          <div className="grid grid-cols-2 gap-3">
            {/* Hour Column */}
            <div className="flex flex-col items-center bg-[#f3f6fa] border border-slate-200/90 rounded-2xl p-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Jam (00-23)
              </span>
              <button
                type="button"
                onClick={() => setDraftHour((prev) => stepHour(prev, 1))}
                aria-label="Tambah jam"
                className="w-full h-8 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronUp className="w-4 h-4" />
              </button>

              <div
                ref={hourListRef}
                role="listbox"
                aria-label="Pilih jam"
                className="w-full h-36 overflow-y-auto my-1.5 space-y-1 pr-0.5"
              >
                {HOURS.map((h) => {
                  const selected = h === draftHour;
                  const label = String(h).padStart(2, '0');
                  return (
                    <button
                      key={h}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      data-selected={selected ? 'true' : 'false'}
                      onClick={() => setDraftHour(h)}
                      className={`w-full py-1.5 rounded-lg text-sm font-bold tabular-nums transition-colors cursor-pointer ${
                        selected
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'bg-white/80 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setDraftHour((prev) => stepHour(prev, -1))}
                aria-label="Kurangi jam"
                className="w-full h-8 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            {/* Minute Column */}
            <div className="flex flex-col items-center bg-[#f3f6fa] border border-slate-200/90 rounded-2xl p-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Menit (00-59)
              </span>
              <button
                type="button"
                onClick={() => setDraftMinute((prev) => stepMinute(prev, 1))}
                aria-label="Tambah menit"
                className="w-full h-8 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronUp className="w-4 h-4" />
              </button>

              <div
                ref={minuteListRef}
                role="listbox"
                aria-label="Pilih menit"
                className="w-full h-36 overflow-y-auto my-1.5 space-y-1 pr-0.5"
              >
                {MINUTES.map((m) => {
                  const selected = m === draftMinute;
                  const label = String(m).padStart(2, '0');
                  return (
                    <button
                      key={m}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      data-selected={selected ? 'true' : 'false'}
                      onClick={() => setDraftMinute(m)}
                      className={`w-full py-1.5 rounded-lg text-sm font-bold tabular-nums transition-colors cursor-pointer ${
                        selected
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'bg-white/80 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setDraftMinute((prev) => stepMinute(prev, -1))}
                aria-label="Kurangi menit"
                className="w-full h-8 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick-set shortcuts */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSetNow}
              className="flex-1 min-w-[110px] py-2 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-[11px] transition-colors cursor-pointer text-center"
            >
              Jam Sekarang
            </button>
            {shiftDefaultTime && (
              <button
                type="button"
                onClick={handleSetShiftDefault}
                className="flex-1 min-w-[110px] py-2 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-[11px] transition-colors cursor-pointer text-center"
              >
                Default ({shiftDefaultTime})
              </button>
            )}
          </div>

          <p className="text-[11px] text-slate-400 text-center leading-snug">
            Perubahan baru tersimpan ke kartu setelah menekan tombol Konfirmasi.
          </p>
        </div>

        {/* 3. Sticky Footer - Single Primary Action Button (SPEC_MODAL) */}
        <div className="p-4 sm:p-5 border-t border-slate-100 shrink-0 bg-white">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm py-2.5 rounded-xl transition-all shadow-2xs cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? 'Menyimpan...' : 'Konfirmasi'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

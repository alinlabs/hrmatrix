import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Upload, Download, CheckCircle2, AlertCircle } from 'lucide-react';
import { FormSectionCard, FormSaveBar } from '../../components/ui';
import { PageHeaderTitle, HideBottomNav } from '../../context/mobile-nav-context';
import { useScrollToTop } from '../../components/layout/scroll-to-top';
import { db } from '../../db/database';
import {
  getAttendanceConfig,
  FIVE_DEFAULT_SHIFTS,
} from '../../services/attendance-config-service';
import { setSingleShiftSchedule } from '../../services/shift-service';

export function JadwalImportPage() {
  useScrollToTop();
  const navigate = useNavigate();
  const location = useLocation();
  const backTo =
    (location.state as { backTo?: string } | null)?.backTo || '/jadwal?tab=pengaturan';

  const employees = useLiveQuery(() => db.employees.toArray(), []) || [];
  const activeConfig = useLiveQuery(() => getAttendanceConfig(), []);
  const availableShifts =
    activeConfig?.shifts && activeConfig.shifts.length > 0
      ? activeConfig.shifts
      : FIVE_DEFAULT_SHIFTS;

  const [isImporting, setIsImporting] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const handleDownloadTemplate = () => {
    const headers = ['employeeId', 'employeeName', 'date', 'shiftCode', 'notes'];
    const sampleRows = [
      ['EMP-001', 'Ahmad Rizky', '2026-08-25', 'PAGI', 'NON SHIFT'],
      ['EMP-002', 'Budi Santoso', '2026-08-25', 'SIANG', 'Shift Siang'],
      ['EMP-003', 'Citra Dewi', '2026-08-25', 'OFF', 'Hari Libur'],
    ];

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...sampleRows.map((e) => e.join(','))].join('\n');

    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', 'template_import_jadwal_shift.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportStatus(null);
    setImportError(null);
    setIsImporting(true);

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        if (!text) throw new Error('Berkas kosong.');

        const lines = text
          .split('\n')
          .map((l) => l.trim())
          .filter((l) => l.length > 0);
        if (lines.length < 2) {
          throw new Error('Format CSV tidak valid atau tidak memiliki baris data.');
        }

        let successCount = 0;
        const empCodeMap = new Map(employees.map((emp) => [emp.employeeId.toLowerCase(), emp.id]));

        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
          if (cols.length >= 3) {
            const empCode = cols[0];
            const dateStr = cols[2];
            const shiftCode = cols[3] || 'PAGI';
            const notes = cols[4] || 'Import CSV';

            const empId = empCodeMap.get(empCode.toLowerCase());
            if (empId) {
              const shiftObj = availableShifts.find(
                (s) =>
                  s.code.toLowerCase() === shiftCode.toLowerCase() ||
                  s.id.toLowerCase() === shiftCode.toLowerCase()
              );
              const shiftName = shiftCode === 'OFF' ? 'OFF' : shiftObj?.name || shiftCode;

              await setSingleShiftSchedule(
                empId,
                dateStr,
                shiftObj?.id || shiftCode,
                shiftName,
                shiftObj?.startTime,
                shiftObj?.endTime,
                notes
              );
              successCount++;
            }
          }
        }

        setImportStatus(`Berhasil mengimpor ${successCount} baris jadwal shift!`);
      } catch (err) {
        setImportError((err as Error).message || 'Gagal memproses berkas CSV.');
      } finally {
        setIsImporting(false);
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 animate-in fade-in duration-200">
      <HideBottomNav />
      <PageHeaderTitle
        title="Impor Jadwal"
        subtitle="Unggah Berkas CSV Massal"
        onBack={() => navigate(backTo)}
        hideHamburger={true}
      />

      <FormSectionCard title="Template & Unggah CSV" bodyClassName="space-y-4">
        <div className="flex items-center justify-between p-3.5 bg-slate-50/80 rounded-xl border border-slate-200/80 gap-3">
          <div className="min-w-0">
            <span className="text-xs sm:text-sm font-bold text-slate-800 block">
              Template Berkas CSV
            </span>
            <span className="text-[11px] text-slate-500 block">
              Unduh format kolom yang sesuai sebelum mengunggah data
            </span>
          </div>
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="px-3 py-2 bg-white border border-slate-200 hover:border-blue-400 text-blue-600 hover:text-blue-700 font-bold text-xs rounded-lg shadow-2xs flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Unduh Template
          </button>
        </div>

        <div className="border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-xl p-8 text-center transition-colors bg-slate-50/40">
          <input
            type="file"
            accept=".csv"
            id="jadwal-csv-file-input"
            onChange={handleFileUpload}
            disabled={isImporting}
            className="hidden"
          />
          <label htmlFor="jadwal-csv-file-input" className="cursor-pointer space-y-2 block">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 mx-auto flex items-center justify-center border border-blue-100 shadow-2xs">
              <Upload className="w-5 h-5 stroke-[2]" />
            </div>
            <span className="text-xs sm:text-sm font-bold text-blue-600 block">
              {isImporting ? 'Memproses berkas...' : 'Klik untuk pilih berkas CSV'}
            </span>
            <span className="text-[11px] text-slate-400 block">
              Format kolom: employeeId, employeeName, date, shiftCode, notes
            </span>
          </label>
        </div>

        {importStatus && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{importStatus}</span>
          </div>
        )}

        {importError && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span className="font-semibold">{importError}</span>
          </div>
        )}
      </FormSectionCard>

      <FormSaveBar type="button" label="Selesai" onClick={() => navigate(backTo)} />
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Clock, Layers, CheckCircle2 } from 'lucide-react';
import { Input, FormSaveBar } from '../../components/ui';
import { FormSectionCard } from '../../components/ui/form-section-card';
import {
  PageHeaderTitle,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';

const STORAGE_KEY = 'hrmatrix_cuti_settings_v1';

interface CutiSettingsState {
  defaultAnnualQuota: number;
  minMonthsService: number;
  carryOverMax: number;
  carryOverExpiryMonths: number;
  autoDeductJointHoliday: boolean;
  minNoticeDays: number;
  requireAttachment: boolean;
}

const DEFAULT_SETTINGS: CutiSettingsState = {
  defaultAnnualQuota: 12,
  minMonthsService: 12,
  carryOverMax: 6,
  carryOverExpiryMonths: 6,
  autoDeductJointHoliday: true,
  minNoticeDays: 3,
  requireAttachment: true,
};

function loadSettings(): CutiSettingsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function CutiSettingsPage() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<CutiSettingsState>(loadSettings);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    scrollToTop(false);
  }, []);

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      setSavedNotice(true);
      setTimeout(() => {
        navigate('/cuti?tab=saldo');
      }, 450);
    } catch {
      navigate('/cuti?tab=saldo');
    }
  };

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <HideBottomNav />

      <PageHeaderTitle
        title="Pengaturan Cuti"
        subtitle="Konfigurasi kuota & carry over"
        onBack={() => navigate('/cuti?tab=saldo')}
        hideHamburger={true}
      />

      <form id="cuti-settings-form" onSubmit={handleSave} className="w-full space-y-5 text-xs">
        {savedNotice && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Pengaturan cuti berhasil disimpan.</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <FormSectionCard
          title="1. Hak & Kuota Cuti Tahunan"
          rightAction={<CalendarDays className="w-4 h-4 text-blue-600" />}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Jatah Cuti Tahunan Standar (Hari / Tahun)"
              type="number"
              min={1}
              max={60}
              value={settings.defaultAnnualQuota}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  defaultAnnualQuota: parseInt(e.target.value, 10) || 0,
                })
              }
            />
            <Input
              label="Masa Kerja Minimal Berhak Cuti (Bulan Kerja)"
              type="number"
              min={0}
              max={36}
              value={settings.minMonthsService}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  minMonthsService: parseInt(e.target.value, 10) || 0,
                })
              }
            />
          </div>
        </FormSectionCard>

        <FormSectionCard
          title="2. Akumulasi & Sisa Cuti (Carry Over)"
          rightAction={<Layers className="w-4 h-4 text-emerald-600" />}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Maksimal Hari yang Dapat Dibawa (Hari)"
              type="number"
              min={0}
              max={20}
              value={settings.carryOverMax}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  carryOverMax: parseInt(e.target.value, 10) || 0,
                })
              }
            />
            <Input
              label="Masa Kedaluwarsa Sisa Cuti (Bulan)"
              type="number"
              min={1}
              max={12}
              value={settings.carryOverExpiryMonths}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  carryOverExpiryMonths: parseInt(e.target.value, 10) || 0,
                })
              }
            />
          </div>
        </FormSectionCard>
        </div>

        <FormSectionCard
          title="3. Ketentuan Pengajuan & Cuti Bersama"
          rightAction={<Clock className="w-4 h-4 text-amber-600" />}
        >
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-slate-800 text-xs">
                  Batas Pengajuan Cuti Tahunan
                </div>
                <div className="text-[11px] text-slate-500">
                  Minimal hari sebelum tanggal pelaksanaan cuti (H - X)
                </div>
              </div>
              <div className="w-24 shrink-0">
                <Input
                  type="number"
                  min={0}
                  max={30}
                  value={settings.minNoticeDays}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      minNoticeDays: parseInt(e.target.value, 10) || 0,
                    })
                  }
                  className="text-center font-bold"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <div>
                <div className="font-semibold text-slate-800 text-xs">
                  Otomatis Potong Cuti Bersama
                </div>
                <div className="text-[11px] text-slate-500">
                  Hari libur cuti bersama pemerintah otomatis memotong kuota tahunan
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={settings.autoDeductJointHoliday}
                  onChange={(e) =>
                    setSettings({ ...settings, autoDeductJointHoliday: e.target.checked })
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600" />
              </label>
            </div>

            <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <div>
                <div className="font-semibold text-slate-800 text-xs">
                  Wajib Lampiran Dokumen Pendukung
                </div>
                <div className="text-[11px] text-slate-500">
                  Karyawan wajib mengunggah bukti/surat pendukung untuk cuti khusus/melahirkan
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={settings.requireAttachment}
                  onChange={(e) =>
                    setSettings({ ...settings, requireAttachment: e.target.checked })
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600" />
              </label>
            </div>
          </div>
        </FormSectionCard>

      </form>

      <FormSaveBar type="submit" form="cuti-settings-form" label="Simpan" />
    </div>
  );
}

export default CutiSettingsPage;

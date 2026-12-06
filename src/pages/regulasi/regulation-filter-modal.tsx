import React from 'react';
import { X } from 'lucide-react';
import { Modal } from '../../components/ui/modal';
import {
  RegulationMainTab,
  RegulationCategory,
  CompanyRegulationChapter,
  IsoDomainCategory,
} from './types';

export const REGULATION_CATEGORIES_META: { id: RegulationCategory; label: string }[] = [
  { id: 'ALL', label: 'Semua Regulasi' },
  { id: 'KONTRAK_PKWT_PKWTT', label: 'Kontrak Kerja (PKWT / PKWTT) & Ijazah' },
  { id: 'ALIH_DAYA_PEMAGANGAN', label: 'Alih Daya, Pemagangan & TKA' },
  { id: 'KOMPENSASI_PESANGON', label: 'Kompensasi PKWT, Pesangon PHK & DCP' },
  { id: 'SURAT_PERINGATAN_DISIPLIN', label: 'Surat Peringatan (SP) & Sanksi' },
  { id: 'JAM_KERJA_LEMBUR', label: 'Waktu Kerja & Upah Lembur' },
  { id: 'PENGUPAHAN_THR', label: 'Upah Minimum, KHL & THR Keagamaan' },
  { id: 'BPJS_JAMINAN_SOSIAL', label: 'BPJS & JKP (PP 6/2025)' },
  { id: 'CUTI_ISTIRAHAT_IZIN', label: 'Hak Cuti, Cuti Bersama & Izin Resmi' },
  { id: 'SERIKAT_PPHI_K3', label: 'Serikat Pekerja, PPHI, K3 & Pengawasan' },
];

export const ISO_DOMAINS_META: { id: IsoDomainCategory; label: string }[] = [
  { id: 'ALL', label: 'Semua Standar ISO' },
  { id: 'HRM_TALENT_DIVERSITY', label: 'Human Resource Management & D&I' },
  { id: 'MUTU_OPERASIONAL', label: 'Mutu & Manajemen Organisasi' },
  { id: 'K3_LINGKUNGAN', label: 'K3 & Lingkungan Kerja' },
  { id: 'KEAMANAN_DATA_ETIKA', label: 'Keamanan Informasi & Anti Penyuapan' },
  { id: 'KELANGSUNGAN_BISNIS', label: 'Kelangsungan Bisnis & Resiliensi' },
];

interface RegulationFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeMainTab: RegulationMainTab;
  companyRegulations: CompanyRegulationChapter[] | null;
  selectedCompanyChapterId: string;
  onSelectCompanyChapterId: (id: string) => void;
  selectedLawCategory: RegulationCategory;
  onSelectLawCategory: (category: RegulationCategory) => void;
  selectedIsoDomain: IsoDomainCategory;
  onSelectIsoDomain: (domain: IsoDomainCategory) => void;
}

export const RegulationFilterModal: React.FC<RegulationFilterModalProps> = ({
  isOpen,
  onClose,
  activeMainTab,
  companyRegulations,
  selectedCompanyChapterId,
  onSelectCompanyChapterId,
  selectedLawCategory,
  onSelectLawCategory,
  selectedIsoDomain,
  onSelectIsoDomain,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      contentClassName="sm:max-w-md"
      hideBottomNav={false}
    >
      <div className="flex flex-col flex-1 min-h-0">
        <div className="flex justify-between items-center p-4 sm:p-5 border-b border-slate-100 shrink-0">
          <div className="min-w-0">
            <h3 className="font-bold text-sm sm:text-base text-slate-900 leading-tight truncate">
              {activeMainTab === 'peraturan_perusahaan'
                ? 'Filter Bab Peraturan'
                : activeMainTab === 'undang_undang'
                  ? 'Filter Kategori Regulasi'
                  : 'Filter Domain Standar ISO'}
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5 truncate">
              Saring pasal & standar yang ditampilkan
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0 ml-2"
            title="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-2 text-xs font-semibold">
          {activeMainTab === 'peraturan_perusahaan' && (
            <>
              <button
                type="button"
                onClick={() => onSelectCompanyChapterId('ALL')}
                className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedCompanyChapterId === 'ALL'
                    ? 'bg-blue-50 border-blue-600 text-blue-700 font-bold shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                Semua Bab Peraturan Perusahaan
              </button>
              {(companyRegulations || []).map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onSelectCompanyChapterId(ch.id)}
                  className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    selectedCompanyChapterId === ch.id
                      ? 'bg-blue-50 border-blue-600 text-blue-700 font-bold shadow-2xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {ch.chapterNumber}: {ch.title}
                </button>
              ))}
            </>
          )}

          {activeMainTab === 'undang_undang' &&
            REGULATION_CATEGORIES_META.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectLawCategory(cat.id)}
                className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedLawCategory === cat.id
                    ? 'bg-blue-50 border-blue-600 text-blue-700 font-bold shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {cat.label}
              </button>
            ))}

          {activeMainTab === 'standar_iso' &&
            ISO_DOMAINS_META.map((dom) => (
              <button
                key={dom.id}
                type="button"
                onClick={() => onSelectIsoDomain(dom.id)}
                className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedIsoDomain === dom.id
                    ? 'bg-blue-50 border-blue-600 text-blue-700 font-bold shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {dom.label}
              </button>
            ))}
        </div>

        <div className="p-4 sm:p-5 border-t border-slate-100 shrink-0 bg-white space-y-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-2xs cursor-pointer"
          >
            Terapkan Filter
          </button>
          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                if (activeMainTab === 'peraturan_perusahaan') onSelectCompanyChapterId('ALL');
                else if (activeMainTab === 'undang_undang') onSelectLawCategory('ALL');
                else onSelectIsoDomain('ALL');
              }}
              className="text-xs font-semibold text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

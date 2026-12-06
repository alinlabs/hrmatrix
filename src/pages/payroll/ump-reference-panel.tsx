import React, { useMemo, useState } from 'react';
import { Search, Check } from 'lucide-react';
import { UMP_UMK_2026_LIST, RegionalWageReference } from '../../data/master/ump-umk-2026';
import { cn } from '../../utils/cn';

interface UmpReferencePanelProps {
  activeRegionId: string;
  onSelectActiveRegion: (region: RegionalWageReference) => void;
}

type LevelFilter = 'ALL' | 'UMP' | 'UMK';

function formatRupiah(amount: number): string {
  return `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`;
}

export const UmpReferencePanel: React.FC<UmpReferencePanelProps> = ({
  activeRegionId,
  onSelectActiveRegion,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('ALL');

  const counts = useMemo(() => {
    const ump = UMP_UMK_2026_LIST.filter((r) => r.level === 'UMP').length;
    const umk = UMP_UMK_2026_LIST.filter((r) => r.level === 'UMK').length;
    return { all: UMP_UMK_2026_LIST.length, ump, umk };
  }, []);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return UMP_UMK_2026_LIST.filter((item) => {
      if (levelFilter !== 'ALL' && item.level !== levelFilter) return false;
      if (!q) return true;
      return (
        item.regionName.toLowerCase().includes(q) ||
        item.province.toLowerCase().includes(q) ||
        item.shortCode.toLowerCase().includes(q) ||
        item.level.toLowerCase().includes(q) ||
        item.legalBasis.toLowerCase().includes(q) ||
        (item.aliases || []).some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, levelFilter]);

  return (
    <div className="space-y-4">
      {/* Search & Segmented Level Filter */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari provinsi, kota/kabupaten, kode (mis. JKT, Bekasi, Surabaya, Jawa Tengah)..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50/70 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0 self-start lg:self-auto">
          {(
            [
              { id: 'ALL' as const, label: `Semua (${counts.all})` },
              { id: 'UMP' as const, label: `UMP Provinsi (${counts.ump})` },
              { id: 'UMK' as const, label: `UMK Kab/Kota (${counts.umk})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setLevelFilter(tab.id)}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums',
                levelFilter === tab.id
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop High-Density Table */}
      <div className="hidden md:block bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Wilayah / Provinsi</th>
                <th className="py-3 px-3">Jenis</th>
                <th className="py-3 px-3">Kode</th>
                <th className="py-3 px-4 text-right">Upah Minimum 2026</th>
                <th className="py-3 px-4">Dasar Penetapan</th>
                <th className="py-3 px-4 text-right">Lokasi Perusahaan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    Tidak ada data UMP/UMK yang sesuai dengan kata kunci "{searchQuery}".
                  </td>
                </tr>
              ) : (
                filteredList.map((item) => {
                  const isActive = item.id === activeRegionId;
                  return (
                    <tr
                      key={item.id}
                      className={cn(
                        'transition-colors',
                        isActive ? 'bg-blue-50/40' : 'hover:bg-slate-50/70'
                      )}
                    >
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{item.regionName}</div>
                        <div className="text-[11px] text-slate-500">{item.province}</div>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-700 whitespace-nowrap">
                        {item.level}
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                        {item.shortCode}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatRupiah(item.amount)}
                      </td>
                      <td className="py-3 px-4 text-slate-600">{item.legalBasis}</td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {isActive ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700">
                            <Check className="w-3.5 h-3.5" />
                            Lokasi Aktif
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onSelectActiveRegion(item)}
                            className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:text-blue-600 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Jadikan Lokasi Aktif
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-2.5">
        {filteredList.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-500">
            Tidak ada data UMP/UMK yang sesuai dengan kata kunci "{searchQuery}".
          </div>
        ) : (
          filteredList.map((item) => {
            const isActive = item.id === activeRegionId;
            return (
              <div
                key={item.id}
                className={cn(
                  'bg-white border rounded-xl p-4 space-y-2.5',
                  isActive ? 'border-blue-300 bg-blue-50/30' : 'border-slate-200'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-slate-500">
                      {item.level} · {item.shortCode} · {item.province}
                    </div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5">{item.regionName}</div>
                  </div>
                  <div className="text-sm font-bold text-slate-900 tabular-nums shrink-0">
                    {formatRupiah(item.amount)}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <span className="text-[11px] text-slate-500 truncate">{item.legalBasis}</span>
                  {isActive ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 shrink-0">
                      <Check className="w-3.5 h-3.5" />
                      Lokasi Aktif
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectActiveRegion(item)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 shrink-0 cursor-pointer"
                    >
                      Pilih Lokasi
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Regulatory Reference Footnote */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-1.5 text-xs text-slate-600 leading-relaxed">
        <div className="font-bold text-slate-900">
          Catatan Kepatuhan Struktur & Skala Upah (PP No. 49/2025, PP No. 51/2023 & UU No. 27/2026)
        </div>
        <p>
          Pengusaha wajib menyusun struktur dan skala upah dengan memperhatikan golongan, jabatan, masa kerja, pendidikan, dan kompetensi. Batas minimum Grade 1 bagi pekerja dengan masa kerja kurang dari 1 tahun tidak boleh lebih rendah dari UMP/UMK yang berlaku di lokasi kerja, serta proporsi upah pokok sekurang-kurangnya 75% dari jumlah upah pokok dan tunjangan tetap.
        </p>
      </div>
    </div>
  );
};

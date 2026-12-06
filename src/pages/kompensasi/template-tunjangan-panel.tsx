import React, { useState } from 'react';
import { AllowanceTemplate } from '../../data/catalogs/templates/allowances';
import { Gift, Percent, ChevronRight, X, Tag, Search } from 'lucide-react';

interface TemplateTunjanganPanelProps {
  templates: AllowanceTemplate[];
  onSelectTemplate: (tpl: AllowanceTemplate) => void;
  onClose: () => void;
}

export const TemplateTunjanganPanel: React.FC<TemplateTunjanganPanelProps> = ({
  templates,
  onSelectTemplate,
  onClose,
}) => {
  const [templateSearch, setTemplateSearch] = useState('');
  const [selectedTemplateCat, setSelectedTemplateCat] = useState<
    'all' | 'jabatan' | 'keahlian' | 'operasional' | 'bonus'
  >('all');

  const filteredList = templates.filter((tpl) => {
    const matchesSearch =
      templateSearch.trim() === '' ||
      tpl.title.toLowerCase().includes(templateSearch.toLowerCase()) ||
      tpl.subtitle.toLowerCase().includes(templateSearch.toLowerCase()) ||
      (tpl.data.nama || '').toLowerCase().includes(templateSearch.toLowerCase());

    if (!matchesSearch) return false;
    if (selectedTemplateCat === 'all') return true;
    const idLower = tpl.id.toLowerCase();
    const titleLower = tpl.title.toLowerCase();
    if (selectedTemplateCat === 'jabatan') return idLower.includes('jabatan') || titleLower.includes('jabatan');
    if (selectedTemplateCat === 'keahlian') {
      return (
        idLower.includes('keahlian') ||
        idLower.includes('k3') ||
        idLower.includes('sio') ||
        idLower.includes('iso') ||
        titleLower.includes('keahlian') ||
        titleLower.includes('k3')
      );
    }
    if (selectedTemplateCat === 'operasional') {
      return (
        idLower.includes('makan') ||
        idLower.includes('operasional') ||
        idLower.includes('shift') ||
        idLower.includes('mobilitas') ||
        idLower.includes('kendaraan') ||
        idLower.includes('komunikasi') ||
        idLower.includes('housing') ||
        idLower.includes('keluarga')
      );
    }
    if (selectedTemplateCat === 'bonus') {
      return (
        idLower.includes('insentif') ||
        idLower.includes('bonus') ||
        idLower.includes('thr') ||
        idLower.includes('kelipatan')
      );
    }
    return true;
  });

  return (
    <div className="bg-white border border-blue-200 rounded-2xl overflow-hidden shadow-xs space-y-0">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-blue-50/40">
        <div className="flex items-center gap-2 min-w-0">
          <Tag className="w-4 h-4 text-blue-600 shrink-0" />
          <div className="min-w-0">
            <h4 className="font-bold text-xs sm:text-sm text-slate-900 truncate">
              Katalog Template Tunjangan
            </h4>
            <p className="text-[11px] text-slate-500 truncate">
              Klik template untuk mengisi formulir otomatis
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
          title="Tutup panel template"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3.5 sm:p-4 space-y-3 border-b border-slate-100 bg-slate-50/40">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari template tunjangan, jabatan, shift..."
            value={templateSearch}
            onChange={(e) => setTemplateSearch(e.target.value)}
            className="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'jabatan', label: 'Jabatan & Level' },
            { id: 'keahlian', label: 'Keahlian & K3' },
            { id: 'operasional', label: 'Operasional & Shift' },
            { id: 'bonus', label: 'Bonus & Insentif' },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedTemplateCat(cat.id as typeof selectedTemplateCat)}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                selectedTemplateCat === cat.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-3.5 sm:p-4 max-h-80 overflow-y-auto">
        {filteredList.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            Tidak ada template yang ditemukan.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {filteredList.map((tpl, idx) => {
              const nameLower = `${tpl.title} ${tpl.data.nama || ''}`.toLowerCase();
              const CardIcon =
                nameLower.includes('bonus') || nameLower.includes('thr')
                  ? Gift
                  : nameLower.includes('insentif')
                  ? Percent
                  : Tag;

              return (
                <button
                  key={`${tpl.id}-${idx}`}
                  type="button"
                  onClick={() => {
                    onSelectTemplate(tpl);
                    onClose();
                  }}
                  className="p-3 bg-white border border-slate-200/90 hover:border-blue-500 hover:bg-blue-50/40 rounded-xl text-left transition-all group flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center shrink-0 mt-0.5 transition-colors">
                      <CardIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h5 className="font-bold text-xs text-slate-800 group-hover:text-blue-600 truncate">
                        {tpl.title}
                      </h5>
                      <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">{tpl.subtitle}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0" />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

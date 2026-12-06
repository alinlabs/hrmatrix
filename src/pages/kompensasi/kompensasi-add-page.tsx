import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck, Tag, Calculator, ChevronRight } from 'lucide-react';
import { PageHeaderTitle, HideBottomNav } from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';

export const KompensasiAddPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const backTo = (location.state as { backTo?: string } | null)?.backTo || '/kompensasi';

  useEffect(() => {
    scrollToTop();
  }, []);

  const handleSelect = (path: string) => {
    navigate(path, { state: { backTo } });
  };

  const options = [
    {
      path: '/kompensasi/add/tunjangan',
      title: 'Buat Tunjangan',
      desc: 'Master template komponen tunjangan karyawan, tunjangan tidak tetap, & bonus insentif.',
      icon: Tag,
    },
    {
      path: '/kompensasi/add/jaminan',
      title: 'Buat Jaminan Sosial',
      desc: 'Regulasi iuran BPJS Kesehatan & BPJS Ketenagakerjaan (JHT, JP, JKK, JKM).',
      icon: ShieldCheck,
    },
    {
      path: '/kompensasi/add/pajak',
      title: 'Buat Pajak PPh 21',
      desc: 'Aturan perhitungan pajak PPh 21, lapisan progresif UU HPP, dan formula TER.',
      icon: Calculator,
    },
  ];

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 pb-12">
      <HideBottomNav />
      <PageHeaderTitle
        title="Tambah Kompensasi"
        subtitle="Pilih jenis formulir aturan"
        onBack={() => navigate(backTo)}
        hideHamburger={true}
      />

      <div className="w-full space-y-3">
        {options.map((opt) => {
          const Icon = opt.icon;
          return (
            <button
              key={opt.path}
              type="button"
              onClick={() => handleSelect(opt.path)}
              className="w-full flex items-center justify-between p-4 sm:p-5 rounded-2xl border border-slate-200/90 bg-white hover:bg-blue-50/40 hover:border-blue-400 transition-all text-left group cursor-pointer shadow-2xs"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-slate-900 group-hover:text-blue-700">
                    {opt.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{opt.desc}</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0 ml-3" />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default KompensasiAddPage;

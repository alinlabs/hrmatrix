import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, UserPlus } from 'lucide-react';
import {
  WelcomeVisualizer,
  EmployeesVisualizer,
  KpiVisualizer,
  PayrollVisualizer,
  ReadyVisualizer,
} from './wizard-visualizers';

export interface WizardSlide {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  visualizer: React.ReactNode;
}

const WIZARD_SLIDES: WizardSlide[] = [
  {
    id: 'welcome',
    title: 'Selamat Datang di HRMatrix',
    subtitle: 'Sistem Manajemen HR, GA, Payroll & Produktivitas',
    visualizer: <WelcomeVisualizer />,
    description: 'Platform terintegrasi untuk mengelola data karyawan, absensi, perhitungan gaji, aset kantor, dan evaluasi kinerja secara akurat dan modern.',
  },
  {
    id: 'hr-ops',
    title: 'Database SDM & Operasional',
    subtitle: 'Biodata, Presensi QR, Shift Matrix & General Affairs',
    visualizer: <EmployeesVisualizer />,
    description: 'Kelola struktur departemen & jabatan, uraian tugas, presensi harian, penjadwalan shift kerja, cuti, hingga inventaris aset perusahaan.',
  },
  {
    id: 'payroll-reg',
    title: 'Payroll & Kepatuhan Regulasi',
    subtitle: 'Gaji Pokok, Tunjangan, PPh 21 TER & BPJS Resmi',
    visualizer: <PayrollVisualizer />,
    description: 'Kalkulasi penggajian otomatis lengkap dengan formula PPh 21 TER (PP 58/2023), iuran BPJS Kesehatan & Ketenagakerjaan, serta slip gaji PDF.',
  },
  {
    id: 'kpi-analytics',
    title: 'Penilaian Kinerja & Analitik',
    subtitle: 'Katalog KPI Terstandar, Bobot Objektif & Laporan',
    visualizer: <KpiVisualizer />,
    description: 'Susun target kinerja dengan indikator KPI terukur, lakukan evaluasi tim berkala, dan pantau ringkasan performa perusahaan secara real-time.',
  },
  {
    id: 'ready',
    title: 'Siap Kelola Perusahaan Anda?',
    subtitle: 'Privasi Database Lokal IndexedDB & Siap Digunakan',
    visualizer: <ReadyVisualizer />,
    description: 'Seluruh data tersimpan privat di peramban Anda dengan dukungan backup dan restore JSON. Pilih Daftar Sekarang untuk membuat akun perusahaan atau langsung coba Mode Demo.',
  },
];

interface WizardProps {
  onRegister?: () => void | Promise<void>;
  onStartDemo?: () => void | Promise<void>;
  onComplete?: () => void;
}

export function Wizard({ onRegister, onStartDemo, onComplete }: WizardProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [loadingChoice, setLoadingChoice] = useState<'register' | 'demo' | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const totalSlides = WIZARD_SLIDES.length;
  const isLastSlide = activeIndex === totalSlides - 1;

  // Mouse Drag to Slide support for desktop
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);

  // Update active slide index on scroll
  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    const { scrollLeft, clientWidth } = containerRef.current;
    if (clientWidth === 0) return;
    const newIndex = Math.round(scrollLeft / clientWidth);
    if (newIndex >= 0 && newIndex < totalSlides && newIndex !== activeIndex) {
      setActiveIndex(newIndex);
    }
  }, [activeIndex, totalSlides]);

  const scrollToSlide = useCallback((index: number) => {
    if (!containerRef.current) return;
    const targetLeft = index * containerRef.current.clientWidth;
    containerRef.current.scrollTo({
      left: targetLeft,
      behavior: 'smooth',
    });
    setActiveIndex(index);
  }, []);

  // Re-align scroll position when viewport resizes (e.g. orientation change or window resize)
  useEffect(() => {
    const handleResize = () => {
      if (!containerRef.current) return;
      containerRef.current.scrollTo({
        left: activeIndex * containerRef.current.clientWidth,
        behavior: 'auto',
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activeIndex]);

  // Keyboard left/right arrow navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (loadingChoice !== null) return;
      if (e.key === 'ArrowRight') {
        if (activeIndex < totalSlides - 1) {
          scrollToSlide(activeIndex + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        if (activeIndex > 0) {
          scrollToSlide(activeIndex - 1);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, loadingChoice, scrollToSlide, totalSlides]);

  // Mouse Drag Events
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!containerRef.current || loadingChoice !== null) return;
    isDraggingRef.current = true;
    startXRef.current = e.pageX - containerRef.current.offsetLeft;
    scrollLeftRef.current = containerRef.current.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !containerRef.current) return;
    e.preventDefault();
    const x = e.pageX - containerRef.current.offsetLeft;
    const walk = (x - startXRef.current) * 1.2;
    containerRef.current.scrollLeft = scrollLeftRef.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    if (!isDraggingRef.current || !containerRef.current) return;
    isDraggingRef.current = false;
    const { scrollLeft, clientWidth } = containerRef.current;
    if (clientWidth === 0) return;
    const nearestIndex = Math.round(scrollLeft / clientWidth);
    scrollToSlide(nearestIndex);
  };

  const handleChooseRegister = async () => {
    if (loadingChoice !== null) return;
    setLoadingChoice('register');
    try {
      if (onRegister) {
        await onRegister();
      } else if (onComplete) {
        onComplete();
      }
    } catch (err) {
      console.error('Failed to navigate to registration:', err);
      setLoadingChoice(null);
    }
  };

  const handleChooseDemo = async () => {
    if (loadingChoice !== null) return;
    setLoadingChoice('demo');
    try {
      if (onStartDemo) {
        await onStartDemo();
      } else if (onComplete) {
        onComplete();
      }
    } catch (err) {
      console.error('Failed to load demo workspace:', err);
      setLoadingChoice(null);
    }
  };

  return (
    <div className="relative h-[100dvh] w-full max-w-none bg-white text-slate-900 flex flex-col justify-between items-center overflow-hidden select-none">
      {/* Desktop-only Left & Right Edge Chevron Navigation */}
      <button
        type="button"
        onClick={() => activeIndex > 0 && scrollToSlide(activeIndex - 1)}
        disabled={activeIndex === 0 || loadingChoice !== null}
        aria-label="Slide sebelumnya"
        className={`hidden md:flex items-center justify-center absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-30 w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-white/95 border border-slate-200/90 shadow-sm transition-all ${
          activeIndex === 0 || loadingChoice !== null
            ? 'opacity-30 text-slate-300 cursor-not-allowed'
            : 'text-slate-600 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50/40 active:scale-95 cursor-pointer'
        }`}
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={() => activeIndex < totalSlides - 1 && scrollToSlide(activeIndex + 1)}
        disabled={isLastSlide || loadingChoice !== null}
        aria-label="Slide berikutnya"
        className={`hidden md:flex items-center justify-center absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-30 w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-white/95 border border-slate-200/90 shadow-sm transition-all ${
          isLastSlide || loadingChoice !== null
            ? 'opacity-30 text-slate-300 cursor-not-allowed'
            : 'text-slate-600 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50/40 active:scale-95 cursor-pointer'
        }`}
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* View Pager Horizontal Slider Container */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        className="w-full flex-1 flex flex-row overflow-x-auto overflow-y-hidden snap-x snap-mandatory scroll-smooth cursor-grab active:cursor-grabbing no-scrollbar touch-pan-x"
      >
        {WIZARD_SLIDES.map((slide, index) => (
          <div
            key={slide.id}
            className="w-full min-w-full flex-shrink-0 snap-center snap-always flex items-center justify-center h-full px-5 sm:px-8 md:px-20 lg:px-24 overflow-hidden"
          >
            {/* Mobile: Vertical Centered (Title+Subtitle -> Lottie -> Description)
                Desktop (md+): 2-Column Split (Lottie Left, Title+Subtitle+Description Right) */}
            <div className="w-full max-w-md md:max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto flex flex-col items-center text-center md:grid md:grid-cols-12 md:gap-x-10 lg:gap-x-16 md:gap-y-3 md:items-center md:text-left">
              {/* Header Text: Top on mobile, Right-top on desktop */}
              <div className="w-full md:col-span-6 md:col-start-7 md:row-start-1 md:self-end">
                <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-snug px-2 md:px-0">
                  {slide.title}
                </h1>
                <p className="text-xs sm:text-sm md:text-base font-normal md:font-medium text-slate-500 mt-1 md:mt-2 px-3 md:px-0 tracking-normal">
                  {slide.subtitle}
                </p>
              </div>

              {/* Lottie Visualizer: Middle on mobile, Left column spanning 2 rows on desktop */}
              <div className="w-full md:col-span-6 md:col-start-1 md:row-start-1 md:row-span-2 my-3 sm:my-5 md:my-0 flex items-center justify-center shrink-0">
                {slide.visualizer}
              </div>

              {/* Description: Bottom on mobile, Right-bottom on desktop (+ dual action buttons on slide 5 for desktop) */}
              <div className="w-full md:col-span-6 md:col-start-7 md:row-start-2 md:self-start">
                <p className="text-[11px] sm:text-xs md:text-sm lg:text-base font-normal text-slate-600 leading-relaxed max-w-sm sm:max-w-md md:max-w-lg mx-auto md:mx-0 px-4 md:px-0">
                  {slide.description}
                </p>

                {index === totalSlides - 1 && (
                  <div className="hidden md:flex md:flex-wrap md:items-center md:gap-3 mt-6">
                    <button
                      type="button"
                      disabled={loadingChoice !== null}
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={handleChooseRegister}
                      className="px-6 h-12 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <UserPlus className="w-4 h-4 shrink-0" />
                      <span>
                        {loadingChoice === 'register' ? 'Membuka...' : 'Daftar Sekarang'}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={loadingChoice !== null}
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={handleChooseDemo}
                      className="px-5 h-12 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.98] text-slate-800 font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <Sparkles className={`w-4 h-4 text-slate-600 shrink-0 ${loadingChoice === 'demo' ? 'animate-spin' : ''}`} />
                      <span>
                        {loadingChoice === 'demo' ? 'Memuat Mode Demo...' : 'Mode Demo'}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Area:
          - Desktop: 5 Bullets Indicator across all slides (2 action buttons are under slide 5 description)
          - Mobile: 5 Bullets Indicator on Slides 1-4, and 2 Action Buttons ("Mulai Dari Awal Kosong" & "Mode Demo") on Slide 5 */}
      <div
        className={`w-full max-w-md md:max-w-lg flex items-center justify-center px-6 shrink-0 z-20 ${
          isLastSlide
            ? 'py-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:h-20 md:py-0 md:pb-6'
            : 'h-16 sm:h-20 pb-4 sm:pb-6'
        }`}
      >
        <div
          className={`items-center justify-center gap-1.5 sm:gap-2 animate-in fade-in duration-200 ${
            isLastSlide ? 'hidden md:flex' : 'flex'
          }`}
        >
          {WIZARD_SLIDES.map((slide, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                disabled={loadingChoice !== null}
                onClick={() => scrollToSlide(index)}
                aria-label={`Halaman ${index + 1}`}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  isActive
                    ? 'w-6 sm:w-8 h-2 bg-blue-600'
                    : 'w-2 h-2 bg-slate-200 hover:bg-slate-300'
                }`}
              />
            );
          })}
        </div>

        {isLastSlide && (
          <div className="w-full max-w-xs sm:max-w-sm flex flex-col gap-2.5 animate-in fade-in zoom-in-95 duration-200 md:hidden">
            <button
              type="button"
              disabled={loadingChoice !== null}
              onClick={handleChooseRegister}
              className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <UserPlus className="w-4 h-4 shrink-0" />
              <span>{loadingChoice === 'register' ? 'Membuka...' : 'Daftar Sekarang'}</span>
            </button>

            <button
              type="button"
              disabled={loadingChoice !== null}
              onClick={handleChooseDemo}
              className="w-full h-11 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.98] text-slate-800 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Sparkles className={`w-4 h-4 text-slate-600 shrink-0 ${loadingChoice === 'demo' ? 'animate-spin' : ''}`} />
              <span>{loadingChoice === 'demo' ? 'Memuat Mode Demo...' : 'Mode Demo'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Wizard;

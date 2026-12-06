import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface DashboardChartSlideItem {
  id: string;
  label: string;
  node: React.ReactNode;
}

interface DashboardMobileChartCarouselProps {
  slides: DashboardChartSlideItem[];
}

export function DashboardMobileChartCarousel({
  slides,
}: DashboardMobileChartCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const safeActiveIndex =
    slides.length > 0 ? Math.min(activeIndex, slides.length - 1) : 0;

  useEffect(() => {
    if (activeIndex >= slides.length && slides.length > 0) {
      setActiveIndex(slides.length - 1);
    }
  }, [activeIndex, slides.length]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const syncActiveIndexFromScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const children = Array.from(track.children) as HTMLElement[];
    if (children.length === 0) return;

    const currentLeft = track.scrollLeft;
    let closestIndex = 0;
    let minDistance = Infinity;

    for (let i = 0; i < children.length; i++) {
      const distance = Math.abs(children[i].offsetLeft - currentLeft);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = i;
      }
    }

    setActiveIndex(closestIndex);
  }, []);

  const handleScroll = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      syncActiveIndexFromScroll();
    });
  }, [syncActiveIndexFromScroll]);

  const scrollToSlide = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track || slides.length === 0) return;
      const clamped = Math.max(0, Math.min(index, slides.length - 1));
      const target = track.children[clamped] as HTMLElement | undefined;
      if (target) {
        track.scrollTo({
          left: target.offsetLeft,
          behavior: 'smooth',
        });
      }
      setActiveIndex(clamped);
    },
    [slides.length]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        scrollToSlide(safeActiveIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        scrollToSlide(safeActiveIndex + 1);
      }
    },
    [safeActiveIndex, scrollToSlide]
  );

  if (slides.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Slide Grafik Dashboard"
      onKeyDown={handleKeyDown}
      className="w-full flex flex-col"
    >
      {/* Top carousel bar: section label + slide counter + prev/next buttons */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-semibold text-slate-600 truncate">
          Analitik & Grafik
        </span>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[11px] font-semibold text-slate-500 tabular-nums mr-1">
            {safeActiveIndex + 1} / {slides.length}
          </span>
          <button
            type="button"
            onClick={() => scrollToSlide(safeActiveIndex - 1)}
            disabled={safeActiveIndex === 0}
            aria-label="Grafik sebelumnya"
            className="w-7 h-7 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:text-blue-600 hover:border-blue-200 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollToSlide(safeActiveIndex + 1)}
            disabled={safeActiveIndex === slides.length - 1}
            aria-label="Grafik berikutnya"
            className="w-7 h-7 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:text-blue-600 hover:border-blue-200 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontal per-card snap slider with uniform equal row height across all chart cards */}
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="grid grid-flow-col auto-cols-[100%] items-stretch gap-3 overflow-x-auto overflow-y-hidden snap-x snap-mandatory scroll-smooth no-scrollbar"
      >
        {slides.map((slide) => (
          <div
            key={slide.id}
            className="w-full min-w-0 min-h-[420px] snap-center snap-always flex flex-col p-0.5"
          >
            {slide.node}
          </div>
        ))}
      </div>

      {/* Slide indicator dots */}
      {slides.length > 1 && (
        <div
          className="flex items-center justify-center gap-1.5 mt-2.5"
          role="tablist"
          aria-label="Pilih slide grafik"
        >
          {slides.map((slide, idx) => {
            const isActive = idx === safeActiveIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Grafik ${idx + 1}: ${slide.label}`}
                onClick={() => scrollToSlide(idx)}
                className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'w-5 bg-blue-600'
                    : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}

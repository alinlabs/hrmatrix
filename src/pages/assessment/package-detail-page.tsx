import React, { useState, useEffect, Suspense } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Share2,
  Play,
  Pencil,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
  MobileBottomBar,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { TestPackage } from './types';
import { getAllPackagesWithBank } from './assessment-storage';
import { ModalShareTest } from './modal-share-test';
import { scrollToTop } from '../../components/layout/scroll-to-top';
import { lazyWithRetry } from '../../utils/lazy-with-retry';
import { RouteLoadingIndicator } from '../../components/ui/route-loading-indicator';

const TestTakingView = lazyWithRetry(() =>
  import('./test-taking-view').then((m) => ({ default: m.TestTakingView }))
);

export const PackageDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { packageId } = useParams<{ packageId: string }>();
  const [pkg, setPkg] = useState<TestPackage | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simCandidateName, setSimCandidateName] = useState('');
  const [simPosition, setSimPosition] = useState('');

  useEffect(() => {
    scrollToTop();
    if (packageId) {
      const all = getAllPackagesWithBank();
      const found = all.find((p) => p.id === packageId || p.slug === packageId) || null;
      setPkg(found);
    }
    setLoaded(true);
  }, [packageId]);

  if (isSimulating && pkg) {
    return (
      <Suspense fallback={<RouteLoadingIndicator />}>
        <TestTakingView
          testPackage={pkg}
          initialCandidateName={simCandidateName}
          initialPosition={simPosition}
          onExit={() => setIsSimulating(false)}
        />
      </Suspense>
    );
  }

  if (loaded && !pkg) {
    return (
      <div className="w-full flex-1 flex flex-col items-center justify-center p-8 text-center">
        <HideBottomNav />
        <PageHeaderTitle
          title="Paket Asesmen"
          subtitle="Data tidak ditemukan"
          onBack={() => navigate('/assessment')}
          hideHamburger={true}
        />
        <AlertCircle className="w-12 h-12 text-slate-400 mb-3" />
        <h2 className="text-base font-bold text-slate-800">Paket tes tidak ditemukan</h2>
        <button
          type="button"
          onClick={() => navigate('/assessment')}
          className="mt-4 px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 cursor-pointer"
        >
          Kembali ke Asesmen
        </button>
      </div>
    );
  }

  if (!loaded) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Paket Asesmen"
          subtitle="Spesifikasi paket tes"
          onBack={() => navigate('/assessment')}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat paket asesmen..." />
      </div>
    );
  }

  if (!pkg) return null;

  const shortTitle = pkg.title.length > 20 ? `${pkg.title.slice(0, 19)}…` : pkg.title;

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 pb-20 sm:pb-8">
      <HideBottomNav />
      <PageHeaderTitle
        title={shortTitle}
        subtitle="Spesifikasi paket tes"
        onBack={() => navigate('/assessment')}
        hideHamburger={true}
      />

      <DesktopHeaderActions>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsShareOpen(true)}
            className="h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Bagikan</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/assessment/form', { state: { editPackageId: pkg.id } })}
            className="h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-blue-50 text-blue-600 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit Paket</span>
          </button>
          <button
            type="button"
            onClick={() => setIsSimulating(true)}
            className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Simulasi Tes</span>
          </button>
        </div>
      </DesktopHeaderActions>

      <MobileHeaderActions>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsShareOpen(true)}
            className="h-8 w-8 rounded-lg border border-slate-200 bg-white text-slate-700 flex items-center justify-center cursor-pointer"
            aria-label="Bagikan Link"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/assessment/form', { state: { editPackageId: pkg.id } })}
            className="h-8 w-8 rounded-lg border border-slate-200 bg-white text-blue-600 flex items-center justify-center cursor-pointer"
            aria-label="Edit Paket"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        </div>
      </MobileHeaderActions>

      <MobileBottomBar>
        <button
          type="button"
          onClick={() => setIsSimulating(true)}
          className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white text-xs font-bold shadow-xs flex items-center justify-center gap-2 cursor-pointer"
        >
          <Play className="w-4 h-4" />
          <span>Uji &amp; Simulasi Test</span>
        </button>
      </MobileBottomBar>

      <div className="w-full space-y-7 text-xs text-slate-700">
        {/* Top Editorial Summary */}
        <section className="pb-6 border-b border-slate-200 space-y-3">
          <h2 className="text-base sm:text-xl font-bold text-slate-900">{pkg.title}</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {pkg.fullDescription || pkg.shortDescription}
          </p>
          <div className="pt-1">
            <span className="text-[11px] font-medium text-slate-400 block">
              Sasaran Posisi / Target Kandidat
            </span>
            <span className="text-xs sm:text-sm font-semibold text-slate-800">
              {pkg.targetAudience || 'Semua level calon karyawan & staf'}
            </span>
          </div>
        </section>

        {/* Key Specs Strip */}
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-4 pb-6 border-b border-slate-200 tabular-nums">
          <div>
            <dt className="text-[11px] text-slate-400">Durasi Tes</dt>
            <dd className="font-bold text-slate-900 text-base mt-0.5">{pkg.durationMinutes} Menit</dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-400">Jumlah Soal</dt>
            <dd className="font-bold text-slate-900 text-base mt-0.5">{pkg.totalQuestions} Butir</dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-400">Batas Keluar Sesi</dt>
            <dd className="font-bold text-slate-900 text-sm mt-0.5">
              {pkg.maxSessionExits === undefined
                ? 'Tidak Dibatasi'
                : pkg.maxSessionExits === 0
                ? '0x (Ketat)'
                : `${pkg.maxSessionExits}x Toleransi`}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-400">Urutan Soal</dt>
            <dd className="font-bold text-slate-900 text-sm mt-0.5">
              {pkg.randomizePerCandidate ? 'Diacak Otomatis' : 'Sesuai Urutan'}
            </dd>
          </div>
        </dl>

        {pkg.measuringPoints && pkg.measuringPoints.length > 0 && (
          <section className="space-y-3.5 pb-6 border-b border-slate-200">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Dimensi &amp; Elemen Pengukuran
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5">
              {pkg.measuringPoints.map((point, idx) => (
                <div key={idx} className="flex items-start gap-2.5 py-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="font-medium text-slate-700 leading-snug">{point}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {pkg.instructions && pkg.instructions.length > 0 && (
          <section className="space-y-3 pb-6 border-b border-slate-200">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Petunjuk Pengerjaan Kandidat
            </h3>
            <ol className="space-y-2">
              {pkg.instructions.map((inst, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-bold text-slate-400 w-5 shrink-0 tabular-nums">{idx + 1}.</span>
                  <span className="text-slate-600 leading-relaxed">{inst}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <h5 className="font-bold text-slate-900 text-xs">Sistem Evaluasi Terstandar HRMatrix</h5>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Hasil asesmen dihitung otomatis dan akurat. Menyediakan visualisasi grafik kuadran DISC, skor potensi kognitif, dan laporan rekomendasi rekrutmen siap pakai.
            </p>
          </div>
        </div>
      </div>

      <ModalShareTest
        testPackage={pkg}
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        onStartSimulation={(candidateName, appliedPosition) => {
          setIsShareOpen(false);
          setSimCandidateName(candidateName);
          setSimPosition(appliedPosition);
          setIsSimulating(true);
        }}
      />
    </div>
  );
};

export default PackageDetailPage;

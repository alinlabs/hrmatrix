import React, { useEffect, useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, Settings, LogIn, UserPlus } from 'lucide-react';
import { cn } from '../../utils/cn';
import { HRMatrixLogo } from '../ui/logo';
import { EmployeeAvatar } from '../ui/employee-avatar';
import { PWAInstallButton } from '../pwa/pwa-install-button';
import { useCompany } from '../../context/company-context';
import { NavMainItem } from './navigation-config';
import { SidebarNavItem } from './sidebar-nav-item';
import { prefetchRoute } from '../../utils/route-prefetch';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  mainNavigation: NavMainItem[];
  recruitmentNavigation: NavMainItem[];
  legalNavigation: NavMainItem[];
  gaNavigation: NavMainItem[];
  reportsNavigation: NavMainItem[];
  systemNavigation: NavMainItem[];
  infoNavigation: NavMainItem[];
  openDropdowns: Record<string, boolean>;
  toggleDropdown: (name: string) => void;
  currentPathname: string;
  currentSearch: string;
  onMasukClick: () => void;
  onDaftarClick: () => void;
  onAccountClick: () => void;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = React.memo(({
  isOpen,
  onClose,
  mainNavigation,
  recruitmentNavigation,
  legalNavigation,
  gaNavigation,
  reportsNavigation,
  systemNavigation,
  infoNavigation,
  openDropdowns,
  toggleDropdown,
  currentPathname,
  currentSearch,
  onMasukClick,
  onDaftarClick,
  onAccountClick
}) => {
  const dashboardItem = useMemo(() => mainNavigation.find(item => item.name === 'Dashboard'), [mainNavigation]);
  const operasionalNavigation = useMemo(() => mainNavigation.filter(item => item.name !== 'Dashboard'), [mainNavigation]);

  const { company, isRegistered } = useCompany();

  const userName = company?.userName?.trim() || 'Alvareza Hilka Pratama';
  const userPosition = company?.userRole === 'admin' 
    ? 'HR Manager & Ops' 
    : (company?.userRole || 'HR Administrator');

  // Close drawer on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 z-50 flex overscroll-contain touch-none select-none"
          id="mobile-drawer-portal"
        >
          {/* Backdrop with smooth blur and fade animation */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm cursor-pointer"
            onClick={onClose}
            onWheel={(e) => {
              if (e.target === e.currentTarget) e.preventDefault();
            }}
            onTouchMove={(e) => {
              if (e.target === e.currentTarget) e.preventDefault();
            }}
            id="mobile-drawer-backdrop"
          />

          {/* Sidebar drawer with smooth slide in / slide out animation */}
          <motion.div 
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300, mass: 0.8 }}
            data-sidebar="true"
            data-no-scroll-reset="true"
            className="relative w-72 max-w-[85vw] bg-white text-slate-700 h-full flex flex-col shadow-2xl border-r border-slate-200 overscroll-contain touch-auto select-auto z-10"
            onClick={e => e.stopPropagation()}
            id="mobile-drawer-sidebar"
          >
            {/* Drawer Header */}
            <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200/80 bg-white shrink-0">
              <div className="flex items-center space-x-2.5">
                <HRMatrixLogo className="w-8 h-8" showText={true} textColor="text-slate-900" showSubtitle={true} subtitle="Indonesia" />
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Tutup Menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Links */}
            <nav data-sidebar="true" data-no-scroll-reset="true" className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
              {/* Dashboard: Di paling atas tanpa judul group */}
              {dashboardItem && (
                <SidebarNavItem
                  key={dashboardItem.name}
                  item={dashboardItem}
                  isOpen={!!openDropdowns[dashboardItem.name]}
                  onToggle={() => toggleDropdown(dashboardItem.name)}
                  onItemClick={onClose}
                  currentPathname={currentPathname}
                  currentSearch={currentSearch}
                />
              )}

              <div className="pt-2 px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-1">
                Operasional
              </div>
              {operasionalNavigation.map((item) => (
                <SidebarNavItem
                  key={item.name}
                  item={item}
                  isOpen={!!openDropdowns[item.name]}
                  onToggle={() => toggleDropdown(item.name)}
                  onItemClick={onClose}
                  currentPathname={currentPathname}
                  currentSearch={currentSearch}
                />
              ))}

              {recruitmentNavigation.length > 0 && (
                <>
                  <div className="pt-2.5 px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-1.5">
                    Rekrutmen
                  </div>
                  {recruitmentNavigation.map((item) => (
                    <SidebarNavItem
                      key={item.name}
                      item={item}
                      isOpen={!!openDropdowns[item.name]}
                      onToggle={() => toggleDropdown(item.name)}
                      onItemClick={onClose}
                      currentPathname={currentPathname}
                      currentSearch={currentSearch}
                    />
                  ))}
                </>
              )}

              <div className="pt-2.5 px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-1.5">
                Legal Affairs
              </div>
              {legalNavigation.map((item) => (
                <SidebarNavItem
                  key={item.name}
                  item={item}
                  isOpen={!!openDropdowns[item.name]}
                  onToggle={() => toggleDropdown(item.name)}
                  onItemClick={onClose}
                  currentPathname={currentPathname}
                  currentSearch={currentSearch}
                />
              ))}

              {gaNavigation.length > 0 && (
                <>
                  <div className="pt-2.5 px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-1.5">
                    General Affair
                  </div>
                  {gaNavigation.map((item) => (
                    <SidebarNavItem
                      key={item.name}
                      item={item}
                      isOpen={!!openDropdowns[item.name]}
                      onToggle={() => toggleDropdown(item.name)}
                      onItemClick={onClose}
                      currentPathname={currentPathname}
                      currentSearch={currentSearch}
                    />
                  ))}
                </>
              )}

              <div className="pt-2.5 px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-1.5">
                Laporan
              </div>
              {reportsNavigation.map((item) => (
                <SidebarNavItem
                  key={item.name}
                  item={item}
                  isOpen={!!openDropdowns[item.name]}
                  onToggle={() => toggleDropdown(item.name)}
                  onItemClick={onClose}
                  currentPathname={currentPathname}
                  currentSearch={currentSearch}
                />
              ))}

              <div className="pt-2.5 px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-1.5">
                Sistem
              </div>
              {systemNavigation.map((item) => (
                <SidebarNavItem
                  key={item.name}
                  item={item}
                  isOpen={!!openDropdowns[item.name]}
                  onToggle={() => toggleDropdown(item.name)}
                  onItemClick={onClose}
                  currentPathname={currentPathname}
                  currentSearch={currentSearch}
                />
              ))}

              <div className="pt-2.5 px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-1.5">
                Informasi
              </div>
              {infoNavigation.map((item) => {
                const isInfoPathActive =
                  currentPathname === item.href ||
                  (item.href === '/promo' && (currentPathname === '/promosi' || currentPathname === '/pricing'));
                return (
                  <NavLink
                    key={item.name}
                    to={item.href!}
                    onClick={onClose}
                    onMouseEnter={() => prefetchRoute(item.href!)}
                    onFocus={() => prefetchRoute(item.href!)}
                    onTouchStart={() => prefetchRoute(item.href!)}
                    className={() =>
                      cn(
                        'group flex items-center px-4 py-2.5 rounded-xl text-sm font-medium transition-colors',
                        isInfoPathActive
                          ? 'text-blue-600 font-semibold hover:bg-slate-50'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      )
                    }
                  >
                    {item.icon && (
                      <item.icon
                        className={cn(
                          'mr-3 flex-shrink-0 h-5 w-5 transition-colors',
                          isInfoPathActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'
                        )}
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{item.name}</span>
                  </NavLink>
                );
              })}

              {/* Tombol Install Aplikasi dengan logo Google selalu ada di paling bawah Tentang */}
              <PWAInstallButton variant="nav-item" onItemClick={onClose} />
            </nav>

            {/* Drawer Footer / Account Card atau Tombol Daftar & Claim Promo */}
            <div className="p-3 bg-slate-50/95 border-t border-slate-200/80 shrink-0">
              {isRegistered ? (
                /* User Account Card (Hanya muncul jika sudah daftar / mode demo -> arahkan ke Pengaturan) */
                <div 
                  onClick={() => {
                    onClose();
                    onAccountClick();
                  }}
                  onMouseEnter={() => prefetchRoute('/settings')}
                  onFocus={() => prefetchRoute('/settings')}
                  onTouchStart={() => prefetchRoute('/settings')}
                  className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer group"
                  title="Buka Pengaturan Akun"
                >
                  {/* Gambar Akun: Terstandarisasi seperti card karyawan di daftar karyawan */}
                  <EmployeeAvatar
                    name={userName}
                    src={company?.logo}
                    size="md"
                    className="group-hover:scale-105 transition-transform shrink-0"
                  />

                  {/* Nama & Posisi (Tanpa Badge) */}
                  <div className="min-w-0 flex-1">
                    <span className="block text-xs font-bold text-slate-900 truncate group-hover:text-blue-600 transition-colors" title={userName}>
                      {userName}
                    </span>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5 font-medium">
                      {userPosition}
                    </p>
                  </div>

                  {/* Icon Pengaturan untuk membuka halaman Pengaturan Akun */}
                  <Settings 
                    className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" 
                    aria-hidden="true" 
                  />
                </div>
              ) : (
                /* Tombol Daftar & Masuk Sticky Footer (Jika belum login/daftar) */
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onMasukClick();
                    }}
                    onMouseEnter={() => prefetchRoute('/login')}
                    onFocus={() => prefetchRoute('/login')}
                    onTouchStart={() => prefetchRoute('/login')}
                    className="h-9 px-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                    <span>Masuk</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onDaftarClick();
                    }}
                    onMouseEnter={() => prefetchRoute('/login')}
                    onFocus={() => prefetchRoute('/login')}
                    onTouchStart={() => prefetchRoute('/login')}
                    className="h-9 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Daftar</span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
});

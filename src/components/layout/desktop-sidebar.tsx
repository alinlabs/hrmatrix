import React, { useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import { Settings, LogIn, UserPlus } from 'lucide-react';
import { cn } from '../../utils/cn';
import { HRMatrixLogo } from '../ui/logo';
import { EmployeeAvatar } from '../ui/employee-avatar';
import { PWAInstallButton } from '../pwa/pwa-install-button';
import { useCompany } from '../../context/company-context';
import { NavMainItem } from './navigation-config';
import { SidebarNavItem } from './sidebar-nav-item';
import { prefetchRoute } from '../../utils/route-prefetch';

interface DesktopSidebarProps {
  hideDesktopSidebar: boolean;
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

export const DesktopSidebar: React.FC<DesktopSidebarProps> = React.memo(({
  hideDesktopSidebar,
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

  return (
    <aside 
      data-sidebar="true"
      data-no-scroll-reset="true"
      className={cn(
        "bg-white flex-col shrink-0 h-full text-slate-700 border-r border-slate-200/90 shadow-2xs z-30 transition-all duration-200",
        hideDesktopSidebar ? "hidden" : "hidden md:flex w-64"
      )}
    >
      {/* Sidebar Header */}
      <div className="h-16 px-5 flex items-center border-b border-slate-200/80 shrink-0">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('hrmatrix_replay_splash'))}
          className="flex items-center text-left cursor-pointer hover:opacity-85 transition-opacity"
          title="Klik untuk memutar ulang animasi intro HRMatrix"
        >
          <HRMatrixLogo className="w-8 h-8" showText={true} textColor="text-slate-900" showSubtitle={true} subtitle="Indonesia" />
        </button>
      </div>
      
      {/* Navigation Links Scroll Container */}
      <nav data-sidebar="true" data-no-scroll-reset="true" className="flex-1 py-4 px-2 space-y-1 overflow-y-auto min-h-0">
        {/* Dashboard: Berada di paling atas tanpa judul group */}
        {dashboardItem && (
          <SidebarNavItem
            key={dashboardItem.name}
            item={dashboardItem}
            isOpen={!!openDropdowns[dashboardItem.name]}
            onToggle={() => toggleDropdown(dashboardItem.name)}
            currentPathname={currentPathname}
            currentSearch={currentSearch}
          />
        )}

        {/* Group Operasional */}
        <div className="pt-2.5 px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-1">
          Operasional
        </div>
        {operasionalNavigation.map((item) => (
          <SidebarNavItem
            key={item.name}
            item={item}
            isOpen={!!openDropdowns[item.name]}
            onToggle={() => toggleDropdown(item.name)}
            currentPathname={currentPathname}
            currentSearch={currentSearch}
          />
        ))}

        {recruitmentNavigation.length > 0 && (
          <>
            <div className="pt-3 px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-2">
              Rekrutmen
            </div>
            {recruitmentNavigation.map((item) => (
              <SidebarNavItem
                key={item.name}
                item={item}
                isOpen={!!openDropdowns[item.name]}
                onToggle={() => toggleDropdown(item.name)}
                currentPathname={currentPathname}
                currentSearch={currentSearch}
              />
            ))}
          </>
        )}

        <div className="pt-3 px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-2">
          Legal Affairs
        </div>
        {legalNavigation.map((item) => (
          <SidebarNavItem
            key={item.name}
            item={item}
            isOpen={!!openDropdowns[item.name]}
            onToggle={() => toggleDropdown(item.name)}
            currentPathname={currentPathname}
            currentSearch={currentSearch}
          />
        ))}

        {gaNavigation.length > 0 && (
          <>
            <div className="pt-3 px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-2">
              General Affair
            </div>
            {gaNavigation.map((item) => (
              <SidebarNavItem
                key={item.name}
                item={item}
                isOpen={!!openDropdowns[item.name]}
                onToggle={() => toggleDropdown(item.name)}
                currentPathname={currentPathname}
                currentSearch={currentSearch}
              />
            ))}
          </>
        )}

        <div className="pt-3 px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-2">
          Laporan
        </div>
        {reportsNavigation.map((item) => (
          <SidebarNavItem
            key={item.name}
            item={item}
            isOpen={!!openDropdowns[item.name]}
            onToggle={() => toggleDropdown(item.name)}
            currentPathname={currentPathname}
            currentSearch={currentSearch}
          />
        ))}

        <div className="pt-3 px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-2">
          Sistem
        </div>
        {systemNavigation.map((item) => (
          <SidebarNavItem
            key={item.name}
            item={item}
            isOpen={!!openDropdowns[item.name]}
            onToggle={() => toggleDropdown(item.name)}
            currentPathname={currentPathname}
            currentSearch={currentSearch}
          />
        ))}

        <div className="pt-3 px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-2">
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
        <PWAInstallButton variant="nav-item" />
      </nav>
      
      {/* Sidebar Footer / Account Card atau Tombol Daftar & Claim Promo */}
      <div className={cn(
        'bg-slate-50/90 border-t border-slate-200/80 shrink-0',
        isRegistered ? 'px-3 py-2.5 h-[61px] flex items-center' : 'p-3'
      )}>
        {isRegistered ? (
          /* User Account Card (Hanya muncul jika sudah daftar / mode demo -> arahkan ke Pengaturan) */
          <div 
            onClick={onAccountClick}
            onMouseEnter={() => prefetchRoute('/settings')}
            onFocus={() => prefetchRoute('/settings')}
            onTouchStart={() => prefetchRoute('/settings')}
            className="flex items-center gap-2.5 px-1.5 h-10 w-full rounded-xl hover:bg-slate-100/90 transition-colors cursor-pointer group"
            title="Buka Pengaturan Akun"
          >
            {/* Gambar Akun: Terstandarisasi seperti card karyawan di daftar karyawan */}
            <EmployeeAvatar
              name={userName}
              src={company?.logo}
              size="sm"
              className="group-hover:scale-105 transition-transform shrink-0"
            />

            {/* Nama & Posisi (Tanpa Badge) */}
            <div className="min-w-0 flex-1 leading-tight">
              <span className="block text-xs font-bold text-slate-900 truncate leading-tight group-hover:text-blue-600 transition-colors" title={userName}>
                {userName}
              </span>
              <p className="text-[11px] text-slate-500 truncate mt-0.5 leading-tight font-medium">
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
          /* Tombol Daftar / Masuk Sticky Footer (Jika belum login/daftar) */
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onMasukClick}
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
              onClick={onDaftarClick}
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
    </aside>
  );
});

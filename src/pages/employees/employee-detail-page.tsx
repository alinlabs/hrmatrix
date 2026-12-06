import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Award,
  Banknote,
  Edit,
  Trash2,
  ExternalLink,
  QrCode,
  Share2,
  Download,
  Check,
  User,
  FileText,
  FolderOpen,
} from 'lucide-react';
import { SoftQRCode, SoftQRCodeHandle } from './soft-qr-code';
import { db } from '../../db/database';
import {
  getPositionName,
  getDepartmentName,
  getPositionDetails,
} from '../../services/position-service';
import { EmployeeAvatar } from '../../components/ui/employee-avatar';
import { RouteLoadingIndicator } from '../../components/ui';
import { useCompany } from '../../context/company-context';
import {
  PageHeaderTitle,
  DesktopHeaderActions,
  MobileHeaderActions,
  MobileBottomBar,
  PageHeaderSubbar,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { scrollToTop } from '../../components/layout/scroll-to-top';

type TabType = 'profil' | 'detail' | 'berkas' | 'kpi' | 'payroll';

function truncateText(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1).trimEnd()}…`;
}

export const EmployeeDetailPage: React.FC = () => {
  const { employeeId } = useParams<{ employeeId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { company, requireCompanyRegistration } = useCompany();

  const basePath = location.pathname.startsWith('/employees') ? '/employees' : '/karyawan';

  const [activeTab, setActiveTab] = useState<TabType>('profil');
  const qrRef = useRef<SoftQRCodeHandle>(null);
  const [qrActions, setQrActions] = useState<{
    download: () => Promise<void>;
    share: () => Promise<void>;
    openMyPresensi: () => void;
    copied: boolean;
    isDownloading: boolean;
  } | null>(null);

  useEffect(() => {
    scrollToTop();
    setActiveTab('profil');
  }, [employeeId]);

  const employee = useLiveQuery(async () => {
    if (!employeeId) return null;
    const direct = await db.employees.get(employeeId);
    if (direct) return direct;
    const lower = employeeId.toLowerCase();
    const all = await db.employees.toArray();
    return (
      all.find(
        (e) =>
          e.id.toLowerCase() === lower ||
          (e.employeeId && e.employeeId.toLowerCase() === lower) ||
          (e.nik && e.nik.toLowerCase() === lower)
      ) || null
    );
  }, [employeeId]);

  const kpiResults =
    useLiveQuery(
      () => (employee?.id ? db.kpiResults.where('employeeId').equals(employee.id).toArray() : []),
      [employee?.id]
    ) || [];

  const kpiPeriods = useLiveQuery(() => db.kpiPeriods.toArray(), []) || [];

  const payrollRecords =
    useLiveQuery(
      () =>
        employee?.id ? db.payrollRecords.where('employeeId').equals(employee.id).toArray() : [],
      [employee?.id]
    ) || [];

  const payrollPeriods = useLiveQuery(() => db.payrollPeriods.toArray(), []) || [];

  const handleBack = () => navigate(basePath);

  const handleDelete = async () => {
    if (!employee) return;
    if (
      !requireCompanyRegistration(undefined, {
        title: 'Daftarkan Perusahaan Terlebih Dahulu',
        message:
          'Anda sedang dalam mode eksplorasi. Daftarkan profil perusahaan Anda terlebih dahulu untuk mengelola data.',
      })
    ) {
      return;
    }
    if (
      window.confirm(
        `Apakah Anda yakin ingin menghapus data karyawan ${employee.fullName}? Data yang dihapus tidak dapat dikembalikan.`
      )
    ) {
      await db.employees.delete(employee.id);
      navigate(basePath, { replace: true });
    }
  };

  if (employee === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Detail Karyawan"
          subtitle="Profil & berkas karyawan"
          onBack={handleBack}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat profil karyawan..." />
      </div>
    );
  }

  if (employee === null) {
    return (
      <div className="w-full py-10 space-y-4">
        <PageHeaderTitle
          title="Detail Karyawan"
          subtitle="Data tidak ditemukan"
          onBack={handleBack}
          hideHamburger={true}
        />
        <HideBottomNav />
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <h2 className="text-base font-bold text-slate-900">Data karyawan tidak ditemukan</h2>
          <p className="text-xs text-slate-500">
            Karyawan yang diminta tidak tersedia atau telah dihapus dari database.
          </p>
          <button
            type="button"
            onClick={handleBack}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
          >
            Kembali ke Daftar Karyawan
          </button>
        </div>
      </div>
    );
  }

  const posDetails = getPositionDetails(employee.positionId);
  const positionDisplay = posDetails?.name || getPositionName(employee.positionId) || 'Staff';
  const departmentDisplay =
    getDepartmentName(employee.departmentId, employee.positionId) ||
    posDetails?.department ||
    'Operasional Umum';
  const categoryDisplay = employee.category || posDetails?.category || 'Umum';
  const levelDisplay = employee.level || posDetails?.level || 'Staff';

  const headerActions = (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={handleDelete}
        className="h-8 sm:h-9 px-2.5 sm:px-3 bg-white hover:bg-rose-50 border border-slate-200 text-rose-600 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        title="Hapus Karyawan"
      >
        <Trash2 className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Hapus</span>
      </button>
      <button
        type="button"
        onClick={() => navigate(`${basePath}/${employee.id}/edit`)}
        className="h-8 sm:h-9 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
      >
        <Edit className="w-3.5 h-3.5" />
        <span>Edit</span>
      </button>
    </div>
  );

  const tabs: { id: TabType; label: string; icon: React.ComponentType<{ className?: string }> }[] =
    [
      { id: 'profil', label: 'Akun & QR', icon: User },
      { id: 'detail', label: 'Detail', icon: FileText },
      { id: 'berkas', label: 'Berkas', icon: FolderOpen },
      { id: 'kpi', label: 'KPI', icon: Award },
      { id: 'payroll', label: 'Payroll', icon: Banknote },
    ];

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 pb-20 sm:pb-8">
      <PageHeaderTitle
        title={truncateText(employee.fullName || 'Detail Karyawan', 20)}
        subtitle={truncateText(`${employee.employeeId || employee.nik || '-'} · ${positionDisplay}`, 30)}
        onBack={handleBack}
        hideHamburger={true}
      />
      <HideBottomNav />
      <DesktopHeaderActions>{headerActions}</DesktopHeaderActions>
      <MobileHeaderActions>{headerActions}</MobileHeaderActions>

      <PageHeaderSubbar>
        <div className="flex items-center w-full px-3.5 md:px-5 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold relative transition-all cursor-pointer px-2.5 whitespace-nowrap shrink-0 ${
                  isActive ? 'text-blue-600 font-bold' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>{tab.label}</span>
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full" />
                )}
              </button>
            );
          })}
        </div>
      </PageHeaderSubbar>

      {/* Summary Strip */}
      <div className="pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <EmployeeAvatar employee={employee} size="lg" />
          <div className="min-w-0">
            <h2 className="font-bold text-base sm:text-xl text-slate-900 truncate">
              {employee.fullName}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 truncate mt-0.5">
              <span className="font-mono">{employee.employeeId || employee.nik}</span> · {positionDisplay} · {departmentDisplay}
            </p>
            <div className="text-xs font-semibold mt-1">
              <span
                className={
                  employee.status === 'Active' ? 'text-emerald-600' : 'text-slate-500'
                }
              >
                {employee.status === 'Active' ? 'Karyawan Aktif' : employee.status || 'Non-Aktif'}
              </span>
              {employee.contractType && (
                <span className="text-slate-400 font-normal"> · {employee.contractType}</span>
              )}
            </div>
          </div>
        </div>

        {activeTab === 'profil' && (
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                qrActions?.openMyPresensi
                  ? qrActions.openMyPresensi()
                  : qrRef.current?.openMyPresensi()
              }
              className="h-9 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <QrCode className="w-4 h-4" />
              <span>Buka My Presensi</span>
            </button>
            <button
              type="button"
              onClick={() => (qrActions?.share ? qrActions.share() : qrRef.current?.share())}
              className={`h-9 w-9 flex items-center justify-center rounded-xl border cursor-pointer ${
                qrActions?.copied
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-600'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
              title="Salin Tautan Presensi"
            >
              {qrActions?.copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() =>
                qrActions?.download ? qrActions.download() : qrRef.current?.download()
              }
              disabled={qrActions?.isDownloading}
              className="h-9 w-9 flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer disabled:opacity-60"
              title="Unduh Gambar QR Code"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* TAB 1: AKUN & QR */}
      {activeTab === 'profil' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <section className="lg:col-span-5 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 pb-2.5 border-b border-slate-200">
              Kartu QR Presensi
            </h3>
            <div className="flex justify-center items-center py-4 bg-white border border-slate-200 rounded-xl">
              <SoftQRCode
                ref={qrRef}
                hideInlineActions={true}
                onActionsChange={setQrActions}
                employeeId={employee.employeeId || employee.id}
                nik={employee.nik}
                employeeName={employee.fullName}
                logoUrl={company?.logoUrl || company?.logo || '/icon.svg'}
                size={220}
              />
            </div>
          </section>

          <section className="lg:col-span-7 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 pb-2.5 border-b border-slate-200">
              Ringkasan Struktur &amp; Kontak
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 pt-1">
              <div className="border-b border-slate-100 pb-3">
                <dt className="text-[11px] font-medium text-slate-400">Posisi</dt>
                <dd className="text-sm font-semibold text-slate-900 mt-1">{positionDisplay}</dd>
              </div>
              <div className="border-b border-slate-100 pb-3">
                <dt className="text-[11px] font-medium text-slate-400">Departemen</dt>
                <dd className="text-sm font-semibold text-slate-900 mt-1">{departmentDisplay}</dd>
              </div>
              <div className="border-b border-slate-100 pb-3">
                <dt className="text-[11px] font-medium text-slate-400">Kategori</dt>
                <dd className="text-sm font-semibold text-slate-900 mt-1">{categoryDisplay}</dd>
              </div>
              <div className="border-b border-slate-100 pb-3">
                <dt className="text-[11px] font-medium text-slate-400">Level</dt>
                <dd className="text-sm font-semibold text-slate-900 mt-1">{levelDisplay}</dd>
              </div>
              <div className="border-b border-slate-100 pb-3">
                <dt className="text-[11px] font-medium text-slate-400">Telepon / HP</dt>
                <dd className="text-sm font-medium text-slate-800 mt-1 font-mono tabular-nums">
                  {employee.phone || '-'}
                </dd>
              </div>
              <div className="border-b border-slate-100 pb-3">
                <dt className="text-[11px] font-medium text-slate-400">Email</dt>
                <dd className="text-sm font-medium text-slate-800 mt-1 break-all">
                  {employee.email || '-'}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      )}

      {/* TAB 2: DETAIL */}
      {activeTab === 'detail' && (
        <div className="space-y-8">
          <section className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-2.5 border-b border-slate-200">
              Informasi Pribadi
            </h3>
            <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-4">
              <div>
                <dt className="text-slate-400 text-[11px]">Nama Lengkap</dt>
                <dd className="text-sm font-medium text-slate-900 mt-0.5">{employee.fullName}</dd>
              </div>
              <div>
                <dt className="text-slate-400 text-[11px]">Nama Panggilan</dt>
                <dd className="text-sm font-medium text-slate-900 mt-0.5">{employee.nickname || '-'}</dd>
              </div>
              <div>
                <dt className="text-slate-400 text-[11px]">NIK e-KTP</dt>
                <dd className="text-sm font-medium text-slate-900 font-mono tabular-nums mt-0.5">
                  {employee.nik || '-'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400 text-[11px]">Tempat, Tgl Lahir</dt>
                <dd className="text-sm font-medium text-slate-900 mt-0.5">
                  {employee.birthPlace || '-'}
                  {employee.birthDate ? `, ${employee.birthDate}` : ''}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400 text-[11px]">Jenis Kelamin</dt>
                <dd className="text-sm font-medium text-slate-900 mt-0.5">
                  {employee.gender === 'Male' ? 'Laki-Laki' : 'Perempuan'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400 text-[11px]">Status Pernikahan</dt>
                <dd className="text-sm font-medium text-slate-900 mt-0.5">
                  {employee.maritalStatus || '-'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400 text-[11px]">Jumlah Tanggungan</dt>
                <dd className="text-sm font-medium text-slate-900 tabular-nums mt-0.5">
                  {employee.dependents ?? 0} Orang
                </dd>
              </div>
              <div>
                <dt className="text-slate-400 text-[11px]">No. Telepon / HP</dt>
                <dd className="text-sm font-medium text-slate-900 font-mono tabular-nums mt-0.5">
                  {employee.phone || '-'}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-400 text-[11px]">Email</dt>
                <dd className="text-sm font-medium text-slate-900 mt-0.5 break-all">
                  {employee.email || '-'}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-400 text-[11px]">Kontak Darurat</dt>
                <dd className="text-sm font-medium text-slate-900 mt-0.5">
                  {employee.emergencyContactName || employee.emergencyContact || '-'}{' '}
                  {employee.emergencyContactPhone ? `(${employee.emergencyContactPhone})` : ''}
                </dd>
              </div>
            </dl>
          </section>

          <section className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-2.5 border-b border-slate-200">
              Alamat &amp; Domisili
            </h3>
            <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-4">
              <div className="col-span-2 sm:col-span-3 lg:col-span-4">
                <dt className="text-slate-400 text-[11px]">Alamat Detail</dt>
                <dd className="text-sm font-medium text-slate-900 mt-0.5">{employee.address || '-'}</dd>
              </div>
              <div>
                <dt className="text-slate-400 text-[11px]">RT / RW</dt>
                <dd className="text-sm font-medium text-slate-900 tabular-nums mt-0.5">
                  {employee.rt ? `RT ${employee.rt}` : '-'} /{' '}
                  {employee.rw ? `RW ${employee.rw}` : '-'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400 text-[11px]">Desa / Kelurahan</dt>
                <dd className="text-sm font-medium text-slate-900 mt-0.5">{employee.village || '-'}</dd>
              </div>
              <div>
                <dt className="text-slate-400 text-[11px]">Kecamatan</dt>
                <dd className="text-sm font-medium text-slate-900 mt-0.5">{employee.district || '-'}</dd>
              </div>
              <div>
                <dt className="text-slate-400 text-[11px]">Kabupaten / Kota</dt>
                <dd className="text-sm font-medium text-slate-900 mt-0.5">{employee.city || '-'}</dd>
              </div>
              <div>
                <dt className="text-slate-400 text-[11px]">Provinsi</dt>
                <dd className="text-sm font-medium text-slate-900 mt-0.5">{employee.province || '-'}</dd>
              </div>
              <div>
                <dt className="text-slate-400 text-[11px]">Kode Pos</dt>
                <dd className="text-sm font-medium text-slate-900 tabular-nums mt-0.5">
                  {employee.postalCode || '-'}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-400 text-[11px]">Status Tempat Tinggal</dt>
                <dd className="text-sm font-medium text-slate-900 mt-0.5">
                  {employee.residenceStatus || '-'}
                </dd>
              </div>
            </dl>
          </section>

          <section className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-2.5 border-b border-slate-200">
              Kepegawaian &amp; Kerja
            </h3>
            <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-4">
              <div>
                <dt className="text-slate-400 text-[11px]">ID Karyawan</dt>
                <dd className="text-sm font-medium text-slate-900 font-mono mt-0.5">
                  {employee.employeeId || '-'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400 text-[11px]">Status Karyawan</dt>
                <dd className="text-sm font-medium text-slate-900 mt-0.5">
                  {employee.status || 'Active'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400 text-[11px]">Tipe Kontrak</dt>
                <dd className="text-sm font-medium text-slate-900 mt-0.5">
                  {employee.contractType || '-'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400 text-[11px]">Tanggal Bergabung</dt>
                <dd className="text-sm font-medium text-slate-900 tabular-nums mt-0.5">
                  {employee.joinDate || '-'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400 text-[11px]">Lokasi Kerja</dt>
                <dd className="text-sm font-medium text-slate-900 mt-0.5">
                  {employee.workLocation || '-'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400 text-[11px]">Shift Kerja</dt>
                <dd className="text-sm font-medium text-slate-900 mt-0.5">
                  {employee.shift || '-'}
                </dd>
              </div>
            </dl>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <section className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-2.5 border-b border-slate-200">
                Penggajian &amp; Rekening Bank
              </h3>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                <div>
                  <dt className="text-slate-400 text-[11px]">
                    Gaji Pokok
                    {employee.jobGrade
                      ? ` (${employee.jobGrade.toLowerCase().startsWith('grade') ? employee.jobGrade : `Grade ${employee.jobGrade}`})`
                      : ''}
                  </dt>
                  <dd className="text-sm text-slate-900 tabular-nums font-semibold mt-0.5">
                    Rp {new Intl.NumberFormat('id-ID').format(employee.basicSalary || 0)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400 text-[11px]">Tunjangan Tetap</dt>
                  <dd className="text-sm text-slate-900 tabular-nums font-semibold mt-0.5">
                    Rp {new Intl.NumberFormat('id-ID').format(employee.fixedAllowance || 0)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400 text-[11px]">
                    No. Rekening (
                    {employee.bankName
                      ? employee.bankName.toLowerCase().startsWith('bank')
                        ? employee.bankName
                        : `Bank ${employee.bankName}`
                      : 'Bank BCA'}
                    )
                  </dt>
                  <dd className="text-sm text-slate-900 font-mono tabular-nums mt-0.5">
                    {employee.bankAccount || '-'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400 text-[11px]">Atas Nama Rekening</dt>
                  <dd className="text-sm text-slate-900 mt-0.5">
                    {employee.bankAccountHolder || employee.fullName}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-2.5 border-b border-slate-200">
                Pajak &amp; BPJS
              </h3>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                <div>
                  <dt className="text-slate-400 text-[11px]">Status PTKP</dt>
                  <dd className="text-sm font-medium text-slate-900 mt-0.5">
                    {employee.taxProfile?.ptkpStatus || employee.taxStatus || 'TK/0'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400 text-[11px]">Metode PPh 21</dt>
                  <dd className="text-sm font-medium text-slate-900 mt-0.5">
                    {employee.taxProfile?.taxMethod || 'Gross'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400 text-[11px]">Nomor NPWP</dt>
                  <dd className="text-sm text-slate-900 font-mono tabular-nums mt-0.5">
                    {employee.taxProfile?.npwp || employee.npwp || '-'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400 text-[11px]">BPJS Kesehatan</dt>
                  <dd className="text-sm text-slate-900 font-mono tabular-nums mt-0.5">
                    {employee.bpjsKesehatanProfile?.participantNumber ||
                      (typeof employee.bpjsKesehatan === 'string'
                        ? employee.bpjsKesehatan
                        : '-') ||
                      '-'}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-slate-400 text-[11px]">
                    BPJS Ketenagakerjaan (KPJ)
                  </dt>
                  <dd className="text-sm text-slate-900 font-mono tabular-nums mt-0.5">
                    {employee.bpjsKetenagakerjaanProfile?.kpjNumber ||
                      (typeof employee.bpjsKetenagakerjaan === 'string'
                        ? employee.bpjsKetenagakerjaan
                        : '-') ||
                      '-'}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        </div>
      )}

      {/* TAB 3: BERKAS */}
      {activeTab === 'berkas' && (
        <section className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-2.5 border-b border-slate-200">
            Daftar Berkas Karyawan
          </h3>
          {!employee.documents || employee.documents.length === 0 ? (
            <div className="py-10 text-center text-slate-400 text-xs border-b border-slate-200">
              Belum ada berkas terlampir.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 border-b border-slate-200">
              {employee.documents.map((doc, idx) => {
                const trimmedUrl = doc.url?.trim() || '';
                const isSafeUrl = /^(https?:\/\/|\/)/i.test(trimmedUrl);
                return (
                  <div
                    key={doc.id || idx}
                    className="py-3.5 px-1 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-slate-900 truncate">
                        {doc.name || 'Berkas Tanpa Nama'}
                      </div>
                    </div>
                    {isSafeUrl && (
                      <a
                        href={trimmedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer shrink-0"
                        title="Buka Berkas"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 4: KPI */}
      {activeTab === 'kpi' && (
        <section className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-2.5 border-b border-slate-200">
            Riwayat Penilaian KPI
          </h3>
          {kpiResults.length === 0 ? (
            <div className="py-10 text-center space-y-1.5 border-b border-slate-200">
              <Award className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs font-medium text-slate-700">Belum Ada Data KPI</p>
              <p className="text-[11px] text-slate-400">
                Tidak ada catatan penilaian KPI per periode untuk karyawan ini.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 border-b border-slate-200">
              {[...kpiResults]
                .sort((a, b) => {
                  const pA = kpiPeriods.find((p) => p.id === a.periodId);
                  const pB = kpiPeriods.find((p) => p.id === b.periodId);
                  return (pB?.startDate || b.periodId || '').localeCompare(
                    pA?.startDate || a.periodId || ''
                  );
                })
                .map((kpi) => {
                  const period = kpiPeriods.find((p) => p.id === kpi.periodId);
                  return (
                    <div
                      key={kpi.id}
                      className="py-3.5 px-1 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-sm font-semibold text-slate-900">
                          {period ? `${period.month} ${period.year}` : `Periode: ${kpi.periodId}`}
                        </div>
                        <div className="text-xs text-slate-500">
                          Grade: {kpi.gradeLabel || kpi.grade || 'Lulus'}
                        </div>
                      </div>
                      <div className="text-sm font-bold text-blue-600 shrink-0 tabular-nums">
                        Skor: {kpi.score ?? '-'}
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </section>
      )}

      {/* TAB 5: PAYROLL */}
      {activeTab === 'payroll' && (
        <section className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-2.5 border-b border-slate-200">
            Riwayat Payroll &amp; Slip Gaji
          </h3>
          {payrollRecords.length === 0 ? (
            <div className="py-10 text-center space-y-1.5 border-b border-slate-200">
              <Banknote className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs font-medium text-slate-700">Belum Ada Riwayat Payroll</p>
              <p className="text-[11px] text-slate-400">
                Tidak ada slip atau catatan penggajian per periode untuk karyawan ini.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 border-b border-slate-200">
              {[...payrollRecords]
                .sort((a, b) => {
                  const pA = payrollPeriods.find((p) => p.id === a.payrollPeriodId);
                  const pB = payrollPeriods.find((p) => p.id === b.payrollPeriodId);
                  return (pB?.startDate || b.payrollPeriodId || '').localeCompare(
                    pA?.startDate || a.payrollPeriodId || ''
                  );
                })
                .map((pay) => {
                  const period = payrollPeriods.find((p) => p.id === pay.payrollPeriodId);
                  const takeHomePay = pay.netSalary ?? pay.grossSalary ?? pay.basicSalary ?? 0;
                  return (
                    <div key={pay.id} className="py-3.5 px-1 space-y-1.5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-sm font-semibold text-slate-900">
                          {period
                            ? `Periode ${period.month} ${period.year}`
                            : 'Periode Penggajian'}
                        </div>
                        <div className="text-sm font-bold text-slate-900 text-right shrink-0 font-mono tabular-nums">
                          Rp {new Intl.NumberFormat('id-ID').format(takeHomePay)}
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                        <div>Status: {pay.status === 'Paid' ? 'Dibayar' : 'Draft'}</div>
                        <div className="text-right shrink-0 tabular-nums">
                          Gaji Pokok
                          {pay.jobGrade || employee.jobGrade
                            ? ` (${pay.jobGrade || employee.jobGrade})`
                            : ''}
                          : Rp {new Intl.NumberFormat('id-ID').format(pay.basicSalary || 0)}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </section>
      )}

      {activeTab === 'profil' && (
        <MobileBottomBar>
          <div className="flex items-center gap-2 w-full">
            <button
              type="button"
              onClick={() =>
                qrActions?.openMyPresensi
                  ? qrActions.openMyPresensi()
                  : qrRef.current?.openMyPresensi()
              }
              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              <span>Buka My Presensi</span>
            </button>
            <button
              type="button"
              onClick={() => (qrActions?.share ? qrActions.share() : qrRef.current?.share())}
              className={`h-10 w-10 flex items-center justify-center rounded-xl border shrink-0 cursor-pointer ${
                qrActions?.copied
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-600'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
              title="Salin Tautan Presensi"
            >
              {qrActions?.copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() =>
                qrActions?.download ? qrActions.download() : qrRef.current?.download()
              }
              disabled={qrActions?.isDownloading}
              className="h-10 w-10 flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shrink-0 cursor-pointer disabled:opacity-60"
              title="Unduh Gambar QR Code"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </MobileBottomBar>
      )}
    </div>
  );
};

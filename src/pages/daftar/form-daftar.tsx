import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../../db/database';
import { Button, Input, PhoneInput, Select, HRMatrixLogo } from '../../components/ui';
import {
  Sparkles,
  ChevronLeft,
  ShieldCheck,
  Check,
  Upload,
  Eye,
  EyeOff,
  AlertCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { LoginPanel } from './login-panel';
import { sendRegistrationAutoEmails } from '../../services/email-service';
import { validateEmailFormat } from '../../services/email-validator';
import { hashPassword } from '../../utils/password-hash';
import { markOnboardingCompleted } from '../../utils/onboarding-state';
import {
  type RegistrationFormData,
  validateAllRegistrationFields,
  getFirstInvalidRegistrationStep,
} from './daftar-validation';

const REGISTRATION_STEPS: Array<{
  id: 1 | 2 | 3;
  shortLabel: string;
  title: string;
  subtitle: string;
}> = [
  {
    id: 1,
    shortLabel: 'Akun',
    title: 'Akun Pengguna',
    subtitle: 'Langkah 1 dari 3 · Data pengelola & kata sandi',
  },
  {
    id: 2,
    shortLabel: 'Perusahaan',
    title: 'Informasi Perusahaan',
    subtitle: 'Langkah 2 dari 3 · Identitas & bidang usaha',
  },
  {
    id: 3,
    shortLabel: 'Ketentuan',
    title: 'Syarat & Ketentuan',
    subtitle: 'Langkah 3 dari 3 · Persetujuan layanan',
  },
];

export function FormDaftar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isRegisterMode =
    searchParams.get('user') === 'new' ||
    location.search.toLowerCase().includes('user=new') ||
    location.pathname === '/daftar';
  const companies = useLiveQuery(() => db.company.toArray(), []);
  const registeredCompany = companies && companies.length > 0 ? companies[0] : null;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loadingMode, setLoadingMode] = useState<'demo' | 'empty' | 'submit' | 'login' | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);
  const [hasUploadedLogo, setHasUploadedLogo] = useState(false);
  const [formBannerError, setFormBannerError] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setFormData((prev) => ({
          ...prev,
          logo: event.target?.result as string,
        }));
        setHasUploadedLogo(true);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const [formData, setFormData] = useState<RegistrationFormData>({
    userName: '',
    userEmail: '',
    userPhone: '',
    userRole: '',
    password: '',
    confirmPassword: '',
    name: '',
    legalEntity: '',
    industry: '',
    employeeCount: '',
    email: '',
    logo: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [step, isRegisterMode]);

  const clearFieldError = (field: keyof RegistrationFormData) => {
    setFormBannerError(null);
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setFormBannerError(null);
    if (step < 3) {
      setStep((prev) => (prev + 1) as 1 | 2 | 3);
    }
  };

  const handleBack = () => {
    setFormBannerError(null);
    if (step > 1) {
      setStep((prev) => (prev - 1) as 1 | 2 | 3);
    }
  };

  const handleUseSampleData = async () => {
    try {
      setFormBannerError(null);
      setLoadingMode('demo');
      const { populateSampleCompanyAndEmployees } = await import('../../utils/sample-data-generator');
      await populateSampleCompanyAndEmployees();
      markOnboardingCompleted('demo');
      setLoadingMode(null);
      navigate('/');
    } catch (error) {
      console.error('Failed to populate sample data', error);
      setFormBannerError('Gagal memuat Mode Demo: ' + (error as Error).message);
      setLoadingMode(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormBannerError(null);

    if (!agreed) {
      setFormBannerError('Anda harus menyetujui syarat & ketentuan layanan sebelum melanjutkan.');
      return;
    }

    const validationErrors = validateAllRegistrationFields(formData);
    const invalidStep = getFirstInvalidRegistrationStep(validationErrors);

    if (invalidStep !== null) {
      setErrors(validationErrors);
      setStep(invalidStep);
      setFormBannerError(
        invalidStep === 1
          ? 'Mohon lengkapi seluruh data akun pengguna pada Langkah 1 dengan benar.'
          : 'Mohon lengkapi seluruh informasi perusahaan pada Langkah 2 dengan benar.'
      );
      return;
    }

    try {
      setLoadingMode('submit');
      const companyId = uuidv4();
      const passwordHash = await hashPassword(formData.password);
      await db.company.add({
        id: companyId,
        name: formData.name.trim(),
        shortName: formData.name.trim().substring(0, 15),
        logo: formData.logo || undefined,
        address: 'Alamat Perusahaan Belum Ditentukan',
        phone: formData.userPhone || '',
        email: formData.email.trim(),
        currentYear: new Date().getFullYear(),
        currency: 'IDR',
        payrollFormat: 'Monthly',
        payrollPeriod: '26-25',
        userName: formData.userName.trim(),
        userEmail: formData.userEmail.trim(),
        userPhone: formData.userPhone,
        userRole: formData.userRole,
        passwordHash,
        legalEntity: formData.legalEntity,
        industry: formData.industry,
        employeeCount: formData.employeeCount,
      });

      try {
        localStorage.setItem('hrmatrix_remembered_login_email', formData.userEmail.trim());
        sessionStorage.setItem('hrmatrix_reg_modal_dismissed', 'true');
      } catch {}

      try {
        const { GAStorage } = await import('../ga/ga-storage');
        GAStorage.clearDemoDataIfSeeded();
      } catch {}

      sendRegistrationAutoEmails({
        userName: formData.userName.trim(),
        userEmail: formData.userEmail.trim(),
        userPhone: formData.userPhone,
        userRole: formData.userRole,
        companyName: formData.name.trim(),
        companyEmail: formData.email.trim(),
        legalEntity: formData.legalEntity,
        industry: formData.industry,
        employeeCount: formData.employeeCount,
      }).catch((err) => {
        console.warn('Auto email background trigger error:', err);
      });

      markOnboardingCompleted('registered');
      setLoadingMode(null);
      navigate('/');
    } catch (error) {
      console.error('Failed to setup company', error);
      setFormBannerError('Gagal menyimpan data perusahaan. Silakan coba kembali.');
      setLoadingMode(null);
    }
  };

  const currentStepMeta = REGISTRATION_STEPS[step - 1];
  const userEmailSuggestion = validateEmailFormat(formData.userEmail).suggestion;
  const companyEmailSuggestion = validateEmailFormat(formData.email).suggestion;
  const contentWidthClass = step === 3 ? 'max-w-[540px]' : 'max-w-[480px]';

  return (
    <div className="h-[100dvh] w-full bg-gradient-to-b from-blue-600 via-blue-700 to-blue-800 lg:bg-none lg:bg-white flex flex-col lg:flex-row overflow-hidden">
      {/* Header Mobile Only */}
      <div className="lg:hidden px-5 pt-6 pb-5 shrink-0 flex flex-col items-center text-center text-white select-none">
        <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center p-2 shadow-lg shadow-blue-950/20 mb-2.5 shrink-0">
          <HRMatrixLogo className="w-full h-full" animated={true} />
        </div>
        <h1 className="text-lg sm:text-xl font-extrabold leading-tight text-white tracking-tight">
          HRMatrix Indonesia
        </h1>
        <p className="text-xs text-blue-100/90 font-medium mt-0.5">
          {isRegisterMode ? 'Pendaftaran Akun Perusahaan' : 'Masuk ke Workspace Perusahaan'}
        </p>
      </div>

      {/* BAGIAN KIRI: Minimal Brand Panel (50% Desktop) */}
      <aside
        data-testid="auth-left-panel"
        className="hidden lg:flex lg:w-1/2 lg:flex-none min-w-0 bg-slate-50 border-r border-slate-200/80 p-12 xl:p-16 text-slate-800 flex-col justify-between relative overflow-hidden select-none h-full"
      >
        {/* Subtle ambient accent */}
        <div className="absolute -top-24 -left-24 w-80 h-80 bg-blue-500/[0.07] rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-28 -right-24 w-96 h-96 bg-blue-600/[0.06] rounded-full blur-3xl pointer-events-none" />

        {/* Top Brand Mark */}
        <div className="relative z-10 flex items-center gap-3">
          <HRMatrixLogo className="w-11 h-11 text-blue-600 shrink-0" />
          <div>
            <span className="text-xl font-black tracking-tight text-slate-900 block leading-none">
              HRMatrix
            </span>
            <span className="text-[11px] text-slate-500 font-semibold tracking-[0.2em] mt-1 block">
              INDONESIA
            </span>
          </div>
        </div>

        {/* Minimal Center Headline */}
        <div className="relative z-10 my-auto max-w-md space-y-3">
          <h1 className="text-3xl xl:text-4xl font-extrabold leading-[1.18] text-slate-900 tracking-tight text-balance">
            Satu Ruang Digital Untuk Semua Karyawan
          </h1>
          <p className="text-sm xl:text-[15px] text-slate-500 font-normal leading-relaxed">
            Absensi, KPI, dan penggajian dalam satu sistem privat.
          </p>
        </div>

        {/* Quiet Bottom Privacy Note */}
        <div className="relative z-10 pt-4 border-t border-slate-200/80 flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Data Terverifikasi & Terenkripsi</span>
        </div>
      </aside>

      {/* BAGIAN KANAN: Form Area Putih (50% Desktop, Rounded Sheet Mobile) */}
      <main
        data-testid="auth-right-panel"
        className="w-full lg:w-1/2 lg:flex-none min-w-0 bg-white flex flex-col flex-1 lg:h-full min-h-0 overflow-hidden relative rounded-t-[28px] lg:rounded-none shadow-[0_-10px_30px_-10px_rgba(15,23,42,0.25)] lg:shadow-none"
      >
        {!isRegisterMode ? (
          <LoginPanel
            registeredCompany={registeredCompany}
            loadingMode={loadingMode}
            onLoginSuccess={() => navigate('/')}
            onSwitchToRegister={() => {
              setErrors({});
              setFormBannerError(null);
              setStep(1);
              navigate('/login?user=new');
            }}
            onUseSampleData={handleUseSampleData}
            onSetLoadingMode={setLoadingMode}
          />
        ) : (
          <div
            className={`flex flex-col flex-1 min-h-0 ${
              step < 3 ? 'lg:justify-center lg:overflow-y-auto lg:py-8' : ''
            }`}
          >
            {/* HEADER + 3-LINE STEP INDICATOR */}
            <div
              className={`px-5 sm:px-7 pt-5 pb-4 bg-white border-b border-slate-100 shrink-0 ${
                step < 3 ? 'lg:pt-0 lg:pb-6 lg:border-b-0' : 'lg:pt-8 lg:pb-5'
              }`}
            >
              <div className={`${contentWidthClass} mx-auto w-full flex items-center justify-between gap-3`}>
                <div className="flex items-center gap-1.5 min-w-0">
                  {step > 1 && (
                    <button
                      type="button"
                      onClick={handleBack}
                      className="p-1.5 -ml-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors cursor-pointer shrink-0"
                      aria-label="Kembali ke langkah sebelumnya"
                      title="Kembali ke langkah sebelumnya"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                  )}
                  <h2 className="text-base sm:text-lg lg:text-2xl font-bold text-slate-900 leading-tight truncate tracking-tight">
                    {currentStepMeta.title}
                  </h2>
                </div>

                {/* 3 Line Indicators (no text) */}
                <nav
                  aria-label="Langkah Pendaftaran"
                  className="flex items-center gap-1.5 shrink-0"
                >
                  {REGISTRATION_STEPS.map((item) => {
                    const isActive = item.id === step;
                    const isCompleted = item.id < step;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-label={`Langkah ${item.id}: ${item.title}`}
                        aria-current={isActive ? 'step' : undefined}
                        onClick={() => {
                          setFormBannerError(null);
                          setStep(item.id);
                        }}
                        className={`h-1.5 rounded-full transition-all duration-200 focus:outline-none ${
                          isActive
                            ? 'w-7 bg-blue-600 cursor-default'
                            : isCompleted
                            ? 'w-4 bg-blue-300 hover:bg-blue-400 cursor-pointer'
                            : 'w-4 bg-slate-200 hover:bg-slate-300 cursor-pointer'
                        }`}
                      />
                    );
                  })}
                </nav>
              </div>
            </div>

            {/* SCROLLABLE FORM AREA */}
            <div
              ref={scrollContainerRef}
              className={`overflow-y-auto px-5 sm:px-7 pt-5 pb-6 flex-1 min-h-0 ${
                step < 3 ? 'lg:overflow-visible lg:py-0 lg:flex-initial' : ''
              }`}
            >
              <div className={`${contentWidthClass} mx-auto w-full`}>
                {formBannerError && (
                  <div
                    role="alert"
                    className="mb-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs text-rose-800"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <p className="leading-relaxed font-medium">{formBannerError}</p>
                  </div>
                )}

                {/* LANGKAH 1: AKUN PENGGUNA */}
                {step === 1 && (
                  <form onSubmit={handleNext} id="form-step-1" className="space-y-4" noValidate>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="Nama Pengguna"
                        value={formData.userName}
                        onChange={(e) => {
                          setFormData({ ...formData, userName: e.target.value });
                          if (errors.userName && e.target.value.trim()) {
                            clearFieldError('userName');
                          }
                        }}
                        error={errors.userName}
                      />

                      <div>
                        <Input
                          label="Email Pengguna"
                          type="email"
                          autoComplete="email"
                          value={formData.userEmail}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFormData({ ...formData, userEmail: val });
                            if (errors.userEmail && validateEmailFormat(val).valid) {
                              clearFieldError('userEmail');
                            }
                          }}
                          error={errors.userEmail}
                        />
                        {userEmailSuggestion && (
                          <button
                            type="button"
                            onClick={() => {
                              setFormData((prev) => ({ ...prev, userEmail: userEmailSuggestion }));
                              clearFieldError('userEmail');
                            }}
                            className="mt-1.5 text-[11px] text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2.5 py-1 rounded-md text-left transition-colors cursor-pointer inline-flex items-center gap-1 font-medium"
                          >
                            <span>
                              Maksud Anda: <strong>{userEmailSuggestion}</strong>?
                            </span>
                            <span className="underline ml-0.5 font-semibold">Terapkan</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <PhoneInput
                        label="Nomor Telepon"
                        value={formData.userPhone}
                        onChange={(e) => {
                          setFormData({ ...formData, userPhone: e.target.value });
                          if (errors.userPhone) clearFieldError('userPhone');
                        }}
                        error={errors.userPhone}
                        placeholder=""
                      />

                      <Select
                        label="Sebagai (Peran Anda)"
                        value={formData.userRole}
                        onChange={(e) => {
                          setFormData({ ...formData, userRole: e.target.value });
                          if (e.target.value) clearFieldError('userRole');
                        }}
                        error={errors.userRole}
                        placeholder=""
                        options={[
                          { value: 'karyawan', label: 'Karyawan' },
                          { value: 'hrd', label: 'HRD / General Affair' },
                          { value: 'owner', label: 'Business Owner' },
                          { value: 'mahasiswa', label: 'Mahasiswa / Akademisi' },
                        ]}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="w-full">
                        <label
                          htmlFor="reg-password"
                          className="block mb-1 text-[11px] font-normal text-slate-600/75"
                        >
                          Kata Sandi Akun
                        </label>
                        <div className="relative">
                          <input
                            id="reg-password"
                            type={showRegPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            value={formData.password}
                            onChange={(e) => {
                              const val = e.target.value;
                              setFormData({ ...formData, password: val });
                              if (errors.password && val.length >= 6) {
                                clearFieldError('password');
                              }
                            }}
                            className={`flex h-9 w-full rounded-xl border bg-[#f3f6fa] pl-3 pr-10 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:border-transparent box-border min-h-[36px] leading-5 ${
                              errors.password
                                ? 'border-red-500 focus:ring-red-500'
                                : 'border-slate-200/90 focus:ring-blue-500'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowRegPassword((prev) => !prev)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                            aria-label={showRegPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                          >
                            {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        {errors.password && (
                          <p className="mt-1 text-xs text-red-500">{errors.password}</p>
                        )}
                      </div>

                      <div className="w-full">
                        <label
                          htmlFor="reg-confirm-password"
                          className="block mb-1 text-[11px] font-normal text-slate-600/75"
                        >
                          Konfirmasi Kata Sandi
                        </label>
                        <div className="relative">
                          <input
                            id="reg-confirm-password"
                            type={showRegConfirmPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            value={formData.confirmPassword}
                            onChange={(e) => {
                              const val = e.target.value;
                              setFormData({ ...formData, confirmPassword: val });
                              if (errors.confirmPassword && val === formData.password) {
                                clearFieldError('confirmPassword');
                              }
                            }}
                            className={`flex h-9 w-full rounded-xl border bg-[#f3f6fa] pl-3 pr-10 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:border-transparent box-border min-h-[36px] leading-5 ${
                              errors.confirmPassword
                                ? 'border-red-500 focus:ring-red-500'
                                : 'border-slate-200/90 focus:ring-blue-500'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowRegConfirmPassword((prev) => !prev)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                            aria-label={
                              showRegConfirmPassword
                                ? 'Sembunyikan konfirmasi sandi'
                                : 'Lihat konfirmasi sandi'
                            }
                          >
                            {showRegConfirmPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                        {errors.confirmPassword && (
                          <p className="mt-1 text-xs text-red-500">{errors.confirmPassword}</p>
                        )}
                      </div>
                    </div>
                  </form>
                )}

                {/* LANGKAH 2: INFORMASI PERUSAHAAN */}
                {step === 2 && (
                  <form onSubmit={handleNext} id="form-step-2" className="space-y-4" noValidate>
                    {/* Logo Upload Initial Wide Card (only before first upload) */}
                    {!hasUploadedLogo && !formData.logo && (
                      <label
                        data-testid="logo-upload-wide"
                        className="w-full rounded-2xl border border-dashed border-slate-300 hover:border-blue-400 bg-transparent hover:bg-slate-50/50 px-4 py-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors"
                      >
                        <span className="text-sm sm:text-[15px] font-bold text-slate-800 leading-snug">
                          Unggah Logo Perusahaan
                        </span>
                        <span className="text-[11px] font-light text-slate-400 mt-1">
                          Rekomendasi Ukuran Rasio 1:1
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleLogoFileChange}
                        />
                      </label>
                    )}

                    {/* Nama Perusahaan (+ compact 1:1 logo slot on the left after first upload) */}
                    <div className="flex items-start gap-3">
                      {(hasUploadedLogo || formData.logo) &&
                        (formData.logo ? (
                          <button
                            type="button"
                            data-testid="logo-slot-filled"
                            onClick={() => setFormData((prev) => ({ ...prev, logo: '' }))}
                            title="Klik untuk menghapus logo"
                            aria-label="Hapus logo perusahaan"
                            className="w-14 h-14 aspect-square shrink-0 rounded-xl overflow-hidden border border-slate-200 cursor-pointer relative group focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <img
                              src={formData.logo}
                              alt="Logo Perusahaan"
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <span className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-[10px] font-semibold text-white transition-opacity">
                              Hapus
                            </span>
                          </button>
                        ) : (
                          <label
                            data-testid="logo-slot-empty"
                            title="Klik untuk unggah logo baru"
                            aria-label="Unggah ulang logo perusahaan"
                            className="w-14 h-14 aspect-square shrink-0 rounded-xl border border-dashed border-slate-300 hover:border-blue-400 bg-transparent hover:bg-slate-50/60 flex items-center justify-center text-slate-400 hover:text-blue-500 cursor-pointer transition-colors"
                          >
                            <Upload className="w-4 h-4 stroke-[1.75]" />
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleLogoFileChange}
                            />
                          </label>
                        ))}

                      <div className="flex-1 min-w-0">
                        <Input
                          label="Nama Perusahaan"
                          value={formData.name}
                          onChange={(e) => {
                            setFormData({ ...formData, name: e.target.value });
                            if (errors.name) clearFieldError('name');
                          }}
                          error={errors.name}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Input
                          label="Email Resmi Perusahaan"
                          type="email"
                          value={formData.email}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFormData({ ...formData, email: val });
                            if (errors.email && validateEmailFormat(val).valid) {
                              clearFieldError('email');
                            }
                          }}
                          error={errors.email}
                        />
                        {companyEmailSuggestion && (
                          <button
                            type="button"
                            onClick={() => {
                              setFormData((prev) => ({ ...prev, email: companyEmailSuggestion }));
                              clearFieldError('email');
                            }}
                            className="mt-1.5 text-[11px] text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2.5 py-1 rounded-md text-left transition-colors cursor-pointer inline-flex items-center gap-1 font-medium"
                          >
                            <span>
                              Maksud Anda: <strong>{companyEmailSuggestion}</strong>?
                            </span>
                            <span className="underline ml-0.5 font-semibold">Terapkan</span>
                          </button>
                        )}
                      </div>

                      <Select
                        label="Badan Hukum"
                        value={formData.legalEntity}
                        onChange={(e) => {
                          setFormData({ ...formData, legalEntity: e.target.value });
                          if (e.target.value) clearFieldError('legalEntity');
                        }}
                        error={errors.legalEntity}
                        placeholder=""
                        options={[
                          { value: 'PT', label: 'Perseroan Terbatas (PT)' },
                          { value: 'CV', label: 'Commanditaire Vennootschap (CV)' },
                          { value: 'Yayasan', label: 'Yayasan' },
                          { value: 'Perorangan', label: 'Usaha Perorangan (UD)' },
                          { value: 'Lainnya', label: 'Lainnya / Belum Berbadan Hukum' },
                        ]}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Select
                        label="Jenis Industri"
                        value={formData.industry}
                        onChange={(e) => {
                          setFormData({ ...formData, industry: e.target.value });
                          if (e.target.value) clearFieldError('industry');
                        }}
                        error={errors.industry}
                        placeholder=""
                        options={[
                          { value: 'Manufaktur', label: 'Manufaktur & Produksi' },
                          { value: 'Teknologi', label: 'Teknologi & Informasi' },
                          { value: 'F&B', label: 'F&B / Kuliner' },
                          { value: 'Jasa', label: 'Jasa Profesional / Konsultan' },
                          { value: 'Retail', label: 'Perdagangan & Retail' },
                          { value: 'Konstruksi', label: 'Konstruksi & Properti' },
                          { value: 'Lainnya', label: 'Lainnya' },
                        ]}
                      />

                      <Select
                        label="Estimasi Jumlah Karyawan"
                        value={formData.employeeCount}
                        onChange={(e) => {
                          setFormData({ ...formData, employeeCount: e.target.value });
                          if (e.target.value) clearFieldError('employeeCount');
                        }}
                        error={errors.employeeCount}
                        placeholder=""
                        options={[
                          { value: '1-10', label: '1 - 10 Karyawan' },
                          { value: '11-50', label: '11 - 50 Karyawan' },
                          { value: '51-200', label: '51 - 200 Karyawan' },
                          { value: '201+', label: 'Lebih dari 200 Karyawan' },
                        ]}
                      />
                    </div>
                  </form>
                )}

          {/* SECTION 3: PERJANJIAN & KESEPAKATAN */}
          {step === 3 && (
            <form onSubmit={handleSubmit} id="form-step-3" className="space-y-4">
              <div className="space-y-5 text-xs text-slate-500 leading-relaxed text-justify">
                {/* Prolog Sapaan Pencipta */}
                <div className="pb-3 border-b border-slate-100 text-slate-600 text-justify">
                  <p className="font-semibold text-slate-800 mb-1.5 text-left">
                    Halo, Selamat Datang!
                  </p>
                  <p className="font-light">
                    Saya <strong className="font-semibold text-slate-700">Alvareza Hilka Pratama</strong> selaku Pencipta aplikasi HRMatrix mengucapkan terima kasih yang sebesar-besarnya atas kepercayaan Anda dalam memilih platform ini sebagai solusi manajemen operasional bisnis Anda. Aplikasi ini dirancang secara khusus untuk mengoptimalkan efisiensi pengelolaan payroll, SDM, dan evaluasi performa kerja secara modern dan transparan. Sebelum Anda melangkah lebih jauh, mohon luangkan waktu sejenak untuk membaca dan memahami beberapa poin ketentuan penting serta landasan hukum ketenagakerjaan dan privasi di bawah ini demi menjamin rasa aman, nyaman, dan kejelasan hak penggunaan kita bersama.
                  </p>
                </div>

                {/* Pasal 1 */}
                <div className="flex items-start gap-2.5">
                  <span className="shrink-0 w-4 text-right font-semibold text-slate-700">1.</span>
                  <div className="flex-1">
                    <strong className="text-slate-700 font-medium block text-left">
                      Transparansi Pengiriman Data ke Server (UU No. 27 Tahun 2022 tentang PDP)
                    </strong>
                    <p className="mt-1.5 font-light text-slate-500 text-justify">
                      Sesuai dengan ketentuan ketat dalam Undang-Undang Pelindungan Data Pribadi (UU PDP), platform HRMatrix berkomitmen penuh menjaga kedaulatan informasi digital Anda. Hanya informasi identitas dasar pengguna (seperti nama akun administratif dan alamat email utama) serta identitas profil eksternal perusahaan (nama perusahaan dan email kontak resmi) yang dikirimkan dan disimpan pada sistem cloud server HRMatrix. Seluruh transmisi data ini dilindungi menggunakan protokol enkripsi Secure Sockets Layer (SSL/TLS) tingkat lanjut guna mencegah intersepsi ilegal oleh pihak ketiga. Data yang dikirimkan ini digunakan secara eksklusif untuk kepentingan administrasi lisensi operasional, verifikasi keandalan sistem, pemantauan kepatuhan lisensi, serta analisis statistik performa layanan agregat tanpa menyentuh data personal karyawan Anda.
                    </p>
                  </div>
                </div>

                {/* Pasal 2 */}
                <div className="flex items-start gap-2.5">
                  <span className="shrink-0 w-4 text-right font-semibold text-slate-700">2.</span>
                  <div className="flex-1">
                    <strong className="text-slate-700 font-medium block text-left">
                      Keamanan Data Lokal & Penerapan Teknologi IndexedDB
                    </strong>
                    <p className="mt-1.5 font-light text-slate-500 text-justify">
                      Seluruh data operasional yang bersifat sangat rahasia, krusial, dan sensitif, termasuk profil lengkap seluruh karyawan, struktur rincian jabatan, bagan departemen, rekam kehadiran harian, lembar evaluasi kinerja (KPI), hingga rincian nominal kompensasi serta slip gaji bulanan, disimpan secara lokal di dalam penyimpanan web browser peramban Anda dengan memanfaatkan infrastruktur teknologi <em className="font-normal text-slate-600">IndexedDB</em>. Merujuk pada Peraturan Pemerintah Nomor 71 Tahun 2019 tentang Penyelenggaraan Sistem dan Transaksi Elektronik (PSTE), metode penyimpanan sandboxed ini menjamin kedaulatan penuh berada di tangan Anda; tidak ada kebocoran data terpusat pada server pihak ketiga karena kendali fisik media penyimpanan sepenuhnya berada di dalam perangkat keras yang Anda operasikan sendiri.
                    </p>
                  </div>
                </div>

                {/* Pasal 3 */}
                <div className="flex items-start gap-2.5">
                  <span className="shrink-0 w-4 text-right font-semibold text-slate-700">3.</span>
                  <div className="flex-1">
                    <strong className="text-slate-700 font-medium block text-left">
                      Akurasi & Kepatuhan Perhitungan Pajak Penghasilan (PP No. 58 Tahun 2023)
                    </strong>
                    <p className="mt-1.5 font-light text-slate-500 text-justify">
                      Sistem kalkulasi potongan Pajak Penghasilan (PPh) Pasal 21 dalam platform HRMatrix sepenuhnya diprogram untuk tunduk pada skema Tarif Efektif Rata-Rata (TER) yang diatur berdasarkan Peraturan Pemerintah Republik Indonesia Nomor 58 Tahun 2023 serta peraturan turunan dari Direktorat Jenderal Pajak (DJP). Sistem ini berfungsi sebagai alat bantu hitung otomatis; perusahaan pengguna tetap bertanggung jawab penuh atas validitas penentuan status Penghasilan Tidak Kena Pajak (PTKP), penggolongan status perkawinan/tanggungan, dan kebenaran input nilai parameter awal yang dimasukkan ke dalam sistem perhitungan. Kelalaian pengisian parameter pajak yang berdampak pada selisih lapor pajak di luar tanggung jawab sistem.
                    </p>
                  </div>
                </div>

                {/* Pasal 4 */}
                <div className="flex items-start gap-2.5">
                  <span className="shrink-0 w-4 text-right font-semibold text-slate-700">4.</span>
                  <div className="flex-1">
                    <strong className="text-slate-700 font-medium block text-left">
                      Integrasi & Kebijakan Program Jaminan Sosial BPJS
                    </strong>
                    <p className="mt-1.5 font-light text-slate-500 text-justify">
                      Formulasi kalkulasi iuran jaminan sosial BPJS Kesehatan dan BPJS Ketenagakerjaan (mencakup iuran Jaminan Hari Tua [JHT], Jaminan Pensiun [JP], Jaminan Kecelakaan Kerja [JKK], Jaminan Kematian [JKM], serta Jaminan Kehilangan Pekerjaan [JKP]) dirancang merujuk pada Undang-Undang Nomor 24 Tahun 2011 tentang Badan Penyelenggara Jaminan Sosial serta regulasi pemerintah pelaksana terkait lainnya. Akurasi pemotongan nilai iuran sangat bergantung pada ketepatan input nilai dasar upah minimum wilayah (UMR/UMK) serta kepatuhan batas atas upah (ceiling wage) yang disetel oleh pengguna dalam modul pengaturan payroll.
                    </p>
                  </div>
                </div>

                {/* Pasal 5 */}
                <div className="flex items-start gap-2.5">
                  <span className="shrink-0 w-4 text-right font-semibold text-slate-700">5.</span>
                  <div className="flex-1">
                    <strong className="text-slate-700 font-medium block text-left">
                      Ketentuan Kustomisasi, Modifikasi Fitur, & Integrasi Eksternal
                    </strong>
                    <p className="mt-1.5 font-light text-slate-500 text-justify">
                      HRMatrix menyediakan fungsionalitas aplikasi siap pakai sesuai standar sistem yang telah diuji (as-is). Segala bentuk permintaan kustomisasi antarmuka pengguna khusus, perubahan logika perhitungan formula internal yang bersifat non-standar, penambahan integrasi dengan Application Programming Interface (API) eksternal milik pihak ketiga, atau implementasi fitur tambahan khusus yang disesuaikan secara spesifik dengan struktur unik operasional perusahaan Anda, dikategorikan sebagai layanan pengembangan profesional tambahan dan akan diatur dalam kontrak kerja sama serta kesepakatan nilai jasa profesional terpisah yang disetujui bersama secara tertulis.
                    </p>
                  </div>
                </div>

                {/* Pasal 6 */}
                <div className="flex items-start gap-2.5">
                  <span className="shrink-0 w-4 text-right font-semibold text-slate-700">6.</span>
                  <div className="flex-1">
                    <strong className="text-slate-700 font-medium block text-left">
                      Kepemilikan Kekayaan Intelektual & Perlindungan Hak Cipta (UU No. 28 Tahun 2014)
                    </strong>
                    <p className="mt-1.5 font-light text-slate-500 text-justify">
                      Seluruh arsitektur kode sumber, kesatuan desain tata letak visual, ilustrasi grafis, nama merek dagang, basis algoritma kalkulasi payroll, dan fungsionalitas sistem HRMatrix secara keseluruhan dirancang, dibangun, dan dimiliki sepenuhnya secara mutlak oleh <strong className="text-slate-700 font-semibold">Alvareza Hilka Pratama</strong> selaku pencipta dan pemegang hak cipta sah yang dilindungi undang-undang. Berdasarkan Undang-Undang Nomor 28 Tahun 2014 tentang Hak Cipta, dilarang keras menyalin, menggandakan, memodifikasi, mendistribusikan ulang, membongkar paksa kode sumber (reverse engineering), atau menjual kembali sistem ini tanpa persetujuan tertulis yang sah dari pemilik cipta. Pelanggaran atas hak eksklusif ini dapat dikenakan sanksi perdata yang berat serta tuntutan pidana sesuai ketentuan hukum yang berlaku di wilayah hukum Republik Indonesia.
                    </p>
                  </div>
                </div>

                {/* Pasal 7 */}
                <div className="flex items-start gap-2.5">
                  <span className="shrink-0 w-4 text-right font-semibold text-slate-700">7.</span>
                  <div className="flex-1">
                    <strong className="text-slate-700 font-medium block text-left">
                      Batasan Tanggung Jawab & Hukum Transaksi Elektronik (UU ITE)
                    </strong>
                    <p className="mt-1.5 font-light text-slate-500 text-justify">
                      Sistem HRMatrix ini disediakan "sebagaimana adanya" tanpa jaminan tersurat maupun tersirat mengenai kecocokan mutlak untuk tujuan bisnis spesifik tanpa penyesuaian parameter mandiri. Berdasarkan UU No. 11 Tahun 2008 jo. UU No. 19 Tahun 2016 serta perubahannya pada UU No. 1 Tahun 2024 tentang Informasi dan Transaksi Elektronik (UU ITE), pihak pengembang tidak bertanggung jawab atas kerugian finansial, sengketa hubungan industrial ketenagakerjaan, selisih perhitungan internal, atau hilangnya data lokal yang disebabkan oleh kelalaian input parameter, kerusakan perangkat keras fisik pengguna, serangan malware lokal pada browser, ataupun terhapusnya cache penyimpanan lokal secara tidak sengaja oleh pihak pengguna.
                    </p>
                  </div>
                </div>

                {/* Pasal 8 */}
                <div className="flex items-start gap-2.5">
                  <span className="shrink-0 w-4 text-right font-semibold text-slate-700">8.</span>
                  <div className="flex-1">
                    <strong className="text-slate-700 font-medium block text-left">
                      Keamanan Kredensial, Autentikasi, dan Perlindungan Akun Pengguna
                    </strong>
                    <p className="mt-1.5 font-light text-slate-500 text-justify">
                      Pengguna bertanggung jawab penuh untuk menjaga kerahasiaan kata sandi, token akses sesi, dan data otorisasi administratif yang digunakan untuk masuk ke dalam dasbor HRMatrix. Anda menyetujui untuk tidak membagikan kredensial login kepada pihak ketiga yang tidak berwenang dalam struktur manajemen perusahaan Anda. Segala bentuk transaksi, manipulasi data karyawan, persetujuan payroll, dan pengisian data administratif yang dilakukan menggunakan akun yang sah dari perusahaan Anda akan dianggap sebagai tindakan hukum resmi yang sah dari perusahaan tersebut.
                    </p>
                  </div>
                </div>

                {/* Pasal 9 */}
                <div className="flex items-start gap-2.5">
                  <span className="shrink-0 w-4 text-right font-semibold text-slate-700">9.</span>
                  <div className="flex-1">
                    <strong className="text-slate-700 font-medium block text-left">
                      Penanganan Sengketa Hukum, Arbitrase, dan Jurisdiksi Pengadilan
                    </strong>
                    <p className="mt-1.5 font-light text-slate-500 text-justify">
                      Ketentuan layanan dan seluruh hubungan hukum yang timbul dari penggunaan platform HRMatrix ini diatur dan ditafsirkan berdasarkan hukum positif yang berlaku di Republik Indonesia. Apabila timbul perselisihan atau perbedaan penafsiran mengenai pelaksanaan syarat dan ketentuan ini, Anda dan pihak pengembang sepakat untuk menyelesaikan permasalahan tersebut terlebih dahulu melalui musyawarah untuk mencapai mufakat. Jika penyelesaian mufakat tidak tercapai dalam waktu 30 (tiga puluh) hari kalender, maka penyelesaian sengketa akan dibawa ke hadapan jurisdiksi hukum Pengadilan Negeri yang ditentukan oleh pemegang hak cipta sah.
                    </p>
                  </div>
                </div>

                {/* Pasal 10 */}
                <div className="flex items-start gap-2.5">
                  <span className="shrink-0 w-4 text-right font-semibold text-slate-700">10.</span>
                  <div className="flex-1">
                    <strong className="text-slate-700 font-medium block text-left">
                      Kebijakan Audit, Pemulihan, dan Rekonsiliasi Data Historis
                    </strong>
                    <p className="mt-1.5 font-light text-slate-500 text-justify">
                      Mengingat penyimpanan utama berada pada database lokal browser (`IndexedDB`), sistem menyediakan fitur ekspor data dalam format cadangan (backup/export) untuk memfasilitasi audit internal dan rekonsiliasi periodik perusahaan. Pengguna sangat disarankan untuk melakukan pengunduhan berkas cadangan data secara berkala setiap kali selesai melakukan penutupan buku payroll bulanan. Kehilangan data historis akibat kegagalan sinkronisasi atau pembersihan total sistem browser tanpa adanya berkas cadangan lokal sepenuhnya merupakan risiko operasional pengguna.
                    </p>
                  </div>
                </div>

                {/* Pasal 11 */}
                <div className="flex items-start gap-2.5">
                  <span className="shrink-0 w-4 text-right font-semibold text-slate-700">11.</span>
                  <div className="flex-1">
                    <strong className="text-slate-700 font-medium block text-left">
                      Keadaan Memaksa (Force Majeure) dalam Layanan Operasional Digital
                    </strong>
                    <p className="mt-1.5 font-light text-slate-500 text-justify">
                      Pihak pengembang dibebaskan dari tanggung jawab atas kegagalan kinerja, keterlambatan fungsional sistem, atau ketidaktersediaan layanan sementara yang disebabkan oleh keadaan di luar kendali wajar (Force Majeure). Keadaan memaksa tersebut mencakup namun tidak terbatas pada bencana alam, pemadaman listrik massal nasional, kegagalan infrastruktur internet global, sabotase siber pihak ketiga, kebijakan restriksi jaringan internet oleh pemerintah, atau kerusakan masif pada pusat data server autentikasi eksternal yang menghambat kelancaran operasional sistem.
                    </p>
                  </div>
                </div>

                {/* Pasal 12 */}
                <div className="flex items-start gap-2.5">
                  <span className="shrink-0 w-4 text-right font-semibold text-slate-700">12.</span>
                  <div className="flex-1">
                    <strong className="text-slate-700 font-medium block text-left">
                      Kepatuhan Pelaporan Wajib Ketenagakerjaan (UU No. 7 Tahun 1981)
                    </strong>
                    <p className="mt-1.5 font-light text-slate-500 text-justify">
                      Meskipun HRMatrix memfasilitasi pelaporan statistik demografi karyawan, rekapitulasi upah, dan pelaporan internal departemen, platform ini tidak menggantikan kewajiban hukum perusahaan pengguna untuk melaporkan data ketenagakerjaannya secara periodik kepada Kementerian Ketenagakerjaan Republik Indonesia sebagaimana diamanatkan oleh Undang-Undang Nomor 7 Tahun 1981 tentang Wajib Lapor Ketenagakerjaan di Perusahaan. Segala bentuk pelaporan hukum eksternal wajib dilakukan secara mandiri oleh tim legal perusahaan Anda.
                    </p>
                  </div>
                </div>

                {/* Pasal 13 */}
                <div className="flex items-start gap-2.5">
                  <span className="shrink-0 w-4 text-right font-semibold text-slate-700">13.</span>
                  <div className="flex-1">
                    <strong className="text-slate-700 font-medium block text-left">
                      Kebijakan Penghapusan Data, Retensi Informasi, dan Hak untuk Dilupakan
                    </strong>
                    <p className="mt-1.5 font-light text-slate-500 text-justify">
                      Anda memiliki hak penuh untuk menghapus seluruh data perusahaan yang tersimpan di dalam IndexedDB browser Anda kapan saja melalui fitur hapus database yang disediakan pada panel keamanan aplikasi. Setelah instruksi penghapusan tersebut dieksekusi oleh pengguna administratif, seluruh data karyawan, slip gaji, absensi, dan informasi sensitif lainnya akan terhapus secara permanen dari penyimpanan browser lokal tanpa menyisakan salinan apa pun di server kami, sejalan dengan asas "Right to be Forgotten" dalam pelindungan privasi global.
                    </p>
                  </div>
                </div>

                {/* Pasal 14 */}
                <div className="flex items-start gap-2.5">
                  <span className="shrink-0 w-4 text-right font-semibold text-slate-700">14.</span>
                  <div className="flex-1">
                    <strong className="text-slate-700 font-medium block text-left">
                      Hak Perubahan, Adendum, dan Pembaruan Ketentuan Layanan secara Berkala
                    </strong>
                    <p className="mt-1.5 font-light text-slate-500 text-justify">
                      Pencipta berhak untuk melakukan pembaruan, perubahan, penambahan, atau pengurangan klausul pada dokumen Syarat & Ketentuan Layanan ini sewaktu-waktu guna menyesuaikan dengan perubahan regulasi undang-undang ketenagakerjaan, peraturan perpajakan baru, atau peningkatan infrastruktur keamanan teknologi aplikasi. Setiap pembaruan mayor akan diinformasikan secara transparan kepada pengguna melalui notifikasi dasbor utama sistem sebelum perubahan tersebut mulai berlaku secara efektif.
                    </p>
                  </div>
                </div>
              </div>
            </form>
          )}
              </div>
            </div>

            {/* Sticky Action Footer Bar */}
            <div
              className={`px-5 sm:px-7 py-4 sm:py-5 bg-white border-t border-slate-100 shadow-lg lg:shadow-none shrink-0 ${
                step < 3 ? 'lg:pt-6 lg:pb-0 lg:border-t-0' : ''
              }`}
            >
              <div className={`${contentWidthClass} mx-auto w-full flex flex-col gap-3`}>
                <AnimatePresence mode="wait">
                  {step < 3 ? (
                    <motion.div
                      key={`next-btn-${step}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="w-full"
                    >
                      <Button
                        type="submit"
                        form={`form-step-${step}`}
                        disabled={loadingMode !== null}
                        size="lg"
                        className="w-full h-11 sm:h-12 text-sm sm:text-base font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md transition-all cursor-pointer active:scale-[0.99] flex items-center justify-center"
                      >
                        {step === 1
                          ? 'Lanjut ke Info Perusahaan'
                          : 'Lanjut ke Syarat & Ketentuan'}
                      </Button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="step-3-actions"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="w-full space-y-3"
                    >
                      <label className="flex items-center gap-2.5 px-1 py-0.5 cursor-pointer select-none">
                        <span className="relative flex items-center shrink-0">
                          <input
                            type="checkbox"
                            checked={agreed}
                            onChange={(e) => {
                              setAgreed(e.target.checked);
                              setFormBannerError(null);
                            }}
                            className="sr-only"
                          />
                          <span
                            className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                              agreed
                                ? 'bg-blue-600 border-blue-600 text-white'
                                : 'bg-white border-slate-300'
                            }`}
                          >
                            {agreed && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                        </span>
                        <span className="text-xs sm:text-[13px] text-slate-600 font-medium leading-snug">
                          Saya menyetujui Syarat & Ketentuan Layanan
                        </span>
                      </label>

                      <Button
                        type="submit"
                        form="form-step-3"
                        disabled={!agreed || loadingMode !== null}
                        size="lg"
                        className={`w-full h-11 sm:h-12 text-sm sm:text-base font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                          agreed && loadingMode === null
                            ? 'text-white shadow-md bg-blue-600 hover:bg-blue-700 active:scale-[0.99] cursor-pointer'
                            : 'text-slate-400 bg-slate-200 hover:bg-slate-200 shadow-none cursor-not-allowed opacity-100'
                        }`}
                      >
                        {loadingMode === 'submit' ? (
                          <span className="flex items-center gap-1">
                            <Sparkles className="w-4 h-4 animate-spin" />
                            Mendaftarkan...
                          </span>
                        ) : (
                          <>
                            <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
                            Daftarkan Perusahaan
                          </>
                        )}
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {step === 1 && (
                  <p className="w-full text-xs text-slate-500 text-center leading-relaxed">
                    Sudah punya akun?{' '}
                    <button
                      type="button"
                      disabled={loadingMode !== null}
                      onClick={() => {
                        setErrors({});
                        setFormBannerError(null);
                        setStep(1);
                        navigate('/login');
                      }}
                      className="font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer disabled:opacity-50"
                    >
                      Masuk di sini
                    </button>{' '}
                    atau{' '}
                    <button
                      type="button"
                      disabled={loadingMode !== null}
                      onClick={handleUseSampleData}
                      className="font-semibold text-slate-700 hover:text-blue-600 hover:underline cursor-pointer transition-colors disabled:opacity-50"
                    >
                      {loadingMode === 'demo' ? 'Memuat Mode Demo...' : 'Mode Demo'}
                    </button>
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export { FormDaftar as Setup };
export default FormDaftar;

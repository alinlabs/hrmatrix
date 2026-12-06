import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  UserPlus,
} from 'lucide-react';
import { db } from '../../db/database';
import { Company } from '../../types';
import { Button, Input, PhoneInput } from '../../components/ui';
import { EmployeeAvatar } from '../../components/ui/employee-avatar';
import { validateEmailFormat } from '../../services/email-validator';
import { validateIndonesianPhone, parseStoredIndonesianPhoneToLocalDigits } from '../../utils/phone-indonesia';
import { hashPassword, verifyPassword } from '../../utils/password-hash';
import { markOnboardingCompleted } from '../../utils/onboarding-state';

const REMEMBERED_EMAIL_KEY = 'hrmatrix_remembered_login_email';

interface LoginPanelProps {
  registeredCompany: Company | null;
  loadingMode: 'demo' | 'empty' | 'submit' | 'login' | null;
  onLoginSuccess: () => void;
  onSwitchToRegister: () => void;
  onUseSampleData: () => void;
  onSetLoadingMode: (mode: 'demo' | 'empty' | 'submit' | 'login' | null) => void;
}

export function LoginPanel({
  registeredCompany,
  loadingMode,
  onLoginSuccess,
  onSwitchToRegister,
  onUseSampleData,
  onSetLoadingMode,
}: LoginPanelProps) {
  const [loginEmail, setLoginEmail] = useState<string>(() => {
    try {
      return localStorage.getItem(REMEMBERED_EMAIL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberEmail, setRememberEmail] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(REMEMBERED_EMAIL_KEY));
    } catch {
      return true;
    }
  });
  const [loginErrors, setLoginErrors] = useState<Record<string, string>>({});
  const [authBannerError, setAuthBannerError] = useState<string | null>(null);
  const [authSuccessMsg, setAuthSuccessMsg] = useState<string | null>(null);

  // Local password recovery mode
  const [isResetMode, setIsResetMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetPhone, setResetPhone] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetErrors, setResetErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!loginEmail && registeredCompany) {
      const remembered = (() => {
        try {
          return localStorage.getItem(REMEMBERED_EMAIL_KEY);
        } catch {
          return null;
        }
      })();
      if (remembered) {
        setLoginEmail(remembered);
      }
    }
  }, [loginEmail, registeredCompany]);

  const primaryAdminEmail = registeredCompany?.userEmail || registeredCompany?.email || '';
  const companyDisplayName = registeredCompany
    ? registeredCompany.legalEntity &&
      registeredCompany.legalEntity !== 'Lainnya' &&
      !registeredCompany.name.toLowerCase().startsWith(registeredCompany.legalEntity.toLowerCase())
      ? `${registeredCompany.legalEntity} ${registeredCompany.name}`
      : registeredCompany.name
    : '';

  const emailSuggestion = validateEmailFormat(loginEmail).suggestion;

  const handleQuickUseWorkspace = async () => {
    if (!registeredCompany) return;
    const targetEmail = registeredCompany.userEmail || registeredCompany.email || '';
    setLoginEmail(targetEmail);
    setLoginErrors({});
    setAuthBannerError(null);

    if (!registeredCompany.passwordHash) {
      try {
        if (rememberEmail && targetEmail) {
          localStorage.setItem(REMEMBERED_EMAIL_KEY, targetEmail);
        }
        sessionStorage.setItem('hrmatrix_reg_modal_dismissed', 'true');
      } catch {
        // ignore storage errors
      }
      markOnboardingCompleted('registered');
      onLoginSuccess();
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBannerError(null);
    setAuthSuccessMsg(null);

    const nextErrors: Record<string, string> = {};
    const trimmedEmail = loginEmail.trim();
    const emailValidation = validateEmailFormat(trimmedEmail);
    if (!emailValidation.valid) {
      nextErrors.email = emailValidation.reason || 'Format email tidak valid';
    }

    if (registeredCompany?.passwordHash && !loginPassword) {
      nextErrors.password = 'Kata sandi wajib diisi';
    } else if (!registeredCompany && !loginPassword) {
      nextErrors.password = 'Kata sandi wajib diisi';
    }

    if (Object.keys(nextErrors).length > 0) {
      setLoginErrors(nextErrors);
      return;
    }

    if (!registeredCompany) {
      setAuthBannerError(
        'Belum ada akun perusahaan terdaftar di perangkat ini. Silakan daftar akun baru terlebih dahulu atau jelajahi Mode Demo.'
      );
      return;
    }

    onSetLoadingMode('login');
    try {
      const normalizedInputEmail = trimmedEmail.toLowerCase();
      const matchesUserEmail =
        (registeredCompany.userEmail || '').trim().toLowerCase() === normalizedInputEmail;
      const matchesCompanyEmail =
        (registeredCompany.email || '').trim().toLowerCase() === normalizedInputEmail;

      if (!matchesUserEmail && !matchesCompanyEmail) {
        setAuthBannerError(
          'Email tidak cocok dengan akun perusahaan yang terdaftar pada perangkat ini.'
        );
        onSetLoadingMode(null);
        return;
      }

      if (registeredCompany.passwordHash) {
        const isPasswordValid = await verifyPassword(
          loginPassword,
          registeredCompany.passwordHash
        );
        if (!isPasswordValid) {
          setAuthBannerError('Kata sandi yang Anda masukkan salah. Silakan periksa kembali.');
          onSetLoadingMode(null);
          return;
        }
      }

      try {
        if (rememberEmail) {
          localStorage.setItem(REMEMBERED_EMAIL_KEY, trimmedEmail);
        } else {
          localStorage.removeItem(REMEMBERED_EMAIL_KEY);
        }
        sessionStorage.setItem('hrmatrix_reg_modal_dismissed', 'true');
      } catch {
        // ignore storage errors
      }
      markOnboardingCompleted('registered');

      onSetLoadingMode(null);
      onLoginSuccess();
    } catch (err) {
      console.error('Login error:', err);
      setAuthBannerError('Terjadi kendala saat memverifikasi akun. Silakan coba lagi.');
      onSetLoadingMode(null);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBannerError(null);
    setAuthSuccessMsg(null);

    const nextErr: Record<string, string> = {};
    const emailVal = validateEmailFormat(resetEmail.trim());
    if (!emailVal.valid) {
      nextErr.resetEmail = emailVal.reason || 'Format email tidak valid';
    }
    const phoneVal = validateIndonesianPhone(resetPhone, { required: true });
    if (!phoneVal.valid) {
      nextErr.resetPhone = phoneVal.reason || 'Nomor telepon tidak valid';
    }
    if (resetNewPassword.length < 6) {
      nextErr.resetNewPassword = 'Kata sandi baru minimal 6 karakter';
    }

    if (Object.keys(nextErr).length > 0) {
      setResetErrors(nextErr);
      return;
    }

    if (!registeredCompany) {
      setAuthBannerError('Belum ada profil perusahaan terdaftar untuk dipulihkan.');
      return;
    }

    const inputEmailLower = resetEmail.trim().toLowerCase();
    const matchesEmail =
      (registeredCompany.userEmail || '').trim().toLowerCase() === inputEmailLower ||
      (registeredCompany.email || '').trim().toLowerCase() === inputEmailLower;

    const storedDigits = parseStoredIndonesianPhoneToLocalDigits(
      registeredCompany.userPhone || registeredCompany.phone || ''
    );
    const inputDigits = parseStoredIndonesianPhoneToLocalDigits(resetPhone);
    const matchesPhone = Boolean(storedDigits) && storedDigits === inputDigits;

    if (!matchesEmail || !matchesPhone) {
      setAuthBannerError(
        'Email atau nomor telepon pemulihan tidak sesuai dengan data akun pengelola terdaftar.'
      );
      return;
    }

    const newHash = await hashPassword(resetNewPassword);
    await db.company.update(registeredCompany.id, { passwordHash: newHash });

    setLoginEmail(resetEmail.trim());
    setLoginPassword('');
    setResetNewPassword('');
    setResetErrors({});
    setIsResetMode(false);
    setAuthSuccessMsg('Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru Anda.');
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 lg:justify-center lg:overflow-y-auto lg:py-8">
      {/* TOP HEADER PANEL */}
      <div className="px-5 sm:px-7 pt-5 pb-4 lg:pt-0 lg:pb-6 bg-white border-b border-slate-100 lg:border-b-0 shrink-0">
        <div className="max-w-[420px] mx-auto w-full min-w-0">
          <h2 className="text-base sm:text-lg lg:text-2xl font-bold text-slate-900 leading-tight tracking-tight">
            {isResetMode ? 'Atur Ulang Kata Sandi' : 'Masuk ke Workspace'}
          </h2>
          {isResetMode && (
            <p className="text-xs sm:text-[13px] text-slate-500 font-normal mt-1">
              Verifikasi email dan nomor telepon pengelola terdaftar
            </p>
          )}
        </div>
      </div>

      {/* SCROLLABLE CONTENT BODY */}
      <div className="overflow-y-auto lg:overflow-visible px-5 sm:px-7 pt-5 pb-6 lg:py-0 flex-1 lg:flex-initial min-h-0">
        <div className="max-w-[420px] mx-auto w-full space-y-5">
          {/* Quick-access card if local workspace already exists */}
          {registeredCompany && !isResetMode && (
            <div className="bg-slate-50/90 border border-slate-200/90 rounded-2xl p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <EmployeeAvatar
                  name={registeredCompany.name || 'HRMatrix'}
                  src={registeredCompany.logo}
                  size="md"
                  className="shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate">
                    {companyDisplayName}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate mt-0.5">
                    {primaryAdminEmail || 'Workspace Lokal Terdaftar'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleQuickUseWorkspace}
                className="shrink-0 px-3 py-1.5 rounded-lg bg-white hover:bg-blue-50 text-blue-600 border border-slate-200 hover:border-blue-200 text-[11px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1 shadow-2xs"
              >
                <span>{registeredCompany.passwordHash ? 'Pilih Akun' : 'Lanjut Masuk'}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Success Notice */}
          {authSuccessMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-2.5 text-xs text-emerald-800 animate-in fade-in duration-150">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed font-medium">{authSuccessMsg}</p>
            </div>
          )}

          {/* Error Notice */}
          {authBannerError && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs text-rose-800 animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1 space-y-2">
                <p className="leading-relaxed font-medium">{authBannerError}</p>
                {!registeredCompany && (
                  <button
                    type="button"
                    onClick={onSwitchToRegister}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold transition-colors cursor-pointer shadow-2xs"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Daftar Perusahaan Baru</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {!isResetMode ? (
            <form id="form-login" onSubmit={handleLoginSubmit} className="space-y-4" noValidate>
              <div>
                <Input
                  label="Email Pengguna atau Perusahaan"
                  type="email"
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => {
                    const val = e.target.value;
                    setLoginEmail(val);
                    setAuthBannerError(null);
                    if (loginErrors.email) {
                      const res = validateEmailFormat(val);
                      if (res.valid) {
                        setLoginErrors((prev) => {
                          const next = { ...prev };
                          delete next.email;
                          return next;
                        });
                      }
                    }
                  }}
                  error={loginErrors.email}
                />
                {emailSuggestion && (
                  <button
                    type="button"
                    onClick={() => {
                      setLoginEmail(emailSuggestion);
                      setLoginErrors((prev) => {
                        const next = { ...prev };
                        delete next.email;
                        return next;
                      });
                    }}
                    className="mt-1.5 text-[11px] text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2.5 py-1 rounded-md text-left transition-colors cursor-pointer inline-flex items-center gap-1 font-medium"
                  >
                    <span>
                      Maksud Anda: <strong>{emailSuggestion}</strong>?
                    </span>
                    <span className="underline ml-0.5 font-semibold">Terapkan</span>
                  </button>
                )}
              </div>

              <div className="w-full">
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      setAuthBannerError(null);
                      if (loginErrors.password) {
                        setLoginErrors((prev) => {
                          const next = { ...prev };
                          delete next.password;
                          return next;
                        });
                      }
                    }}
                    className={`flex h-9 w-full rounded-xl border bg-[#f3f6fa] pl-3 pr-10 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:border-transparent box-border min-h-[36px] leading-5 ${
                      loginErrors.password
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-slate-200/90 focus:ring-blue-500'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {loginErrors.password && (
                  <p className="mt-1 text-xs text-red-500">{loginErrors.password}</p>
                )}
              </div>

              {/* Remember Me + Forgot Password Row */}
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none text-xs text-slate-600">
                  <span className="relative flex items-center">
                    <input
                      type="checkbox"
                      checked={rememberEmail}
                      onChange={(e) => setRememberEmail(e.target.checked)}
                      className="sr-only"
                    />
                    <span
                      className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                        rememberEmail
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'bg-white border-slate-300'
                      }`}
                    >
                      {rememberEmail && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                  </span>
                  <span>Ingat email saya</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setIsResetMode(true);
                    setAuthBannerError(null);
                    setAuthSuccessMsg(null);
                    setResetEmail(loginEmail || primaryAdminEmail);
                  }}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                >
                  Lupa kata sandi?
                </button>
              </div>
            </form>
          ) : (
            <form
              id="form-reset-password"
              onSubmit={handleResetPasswordSubmit}
              className="space-y-4 animate-in fade-in duration-150"
              noValidate
            >
              <Input
                label="Email Terdaftar"
                type="email"
                value={resetEmail}
                onChange={(e) => {
                  setResetEmail(e.target.value);
                  setAuthBannerError(null);
                }}
                error={resetErrors.resetEmail}
              />

              <PhoneInput
                label="Nomor Telepon Pengelola Terdaftar"
                value={resetPhone}
                onChange={(e) => {
                  setResetPhone(e.target.value);
                  setAuthBannerError(null);
                }}
                error={resetErrors.resetPhone}
                placeholder=""
              />

              <div className="w-full">
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Kata Sandi Baru
                </label>
                <div className="relative">
                  <input
                    type={showResetPassword ? 'text' : 'password'}
                    value={resetNewPassword}
                    onChange={(e) => {
                      setResetNewPassword(e.target.value);
                      setAuthBannerError(null);
                    }}
                    className={`flex h-9 w-full rounded-xl border bg-[#f3f6fa] pl-3 pr-10 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:border-transparent box-border min-h-[36px] leading-5 ${
                      resetErrors.resetNewPassword
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-slate-200/90 focus:ring-blue-500'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                    aria-label={showResetPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  >
                    {showResetPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {resetErrors.resetNewPassword && (
                  <p className="mt-1 text-xs text-red-500">{resetErrors.resetNewPassword}</p>
                )}
              </div>

              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setIsResetMode(false);
                    setResetErrors({});
                    setAuthBannerError(null);
                  }}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 hover:underline cursor-pointer"
                >
                  Kembali ke halaman masuk
                </button>
              </div>
            </form>
          )}

        </div>
      </div>

      {/* STICKY ACTION FOOTER BAR */}
      <div className="px-5 sm:px-7 py-4 sm:py-5 lg:pt-6 lg:pb-0 bg-white border-t border-slate-100 lg:border-t-0 shadow-lg lg:shadow-none shrink-0">
        <div className="max-w-[420px] mx-auto w-full flex flex-col gap-3.5">
          {!isResetMode ? (
            <Button
              type="submit"
              form="form-login"
              disabled={loadingMode !== null}
              size="lg"
              className="w-full h-11 sm:h-12 text-sm sm:text-base font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md transition-all cursor-pointer active:scale-[0.99] flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>{loadingMode === 'login' ? 'Memverifikasi...' : 'Masuk ke Workspace'}</span>
            </Button>
          ) : (
            <Button
              type="submit"
              form="form-reset-password"
              disabled={loadingMode !== null}
              size="lg"
              className="w-full h-11 sm:h-12 text-sm sm:text-base font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md transition-all cursor-pointer active:scale-[0.99] flex items-center justify-center gap-2"
            >
              <KeyRound className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Simpan Kata Sandi Baru</span>
            </Button>
          )}

          <p className="w-full text-xs text-slate-500 text-center leading-relaxed">
            Belum punya akun?{' '}
            <button
              type="button"
              onClick={onSwitchToRegister}
              disabled={loadingMode !== null}
              className="font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer disabled:opacity-50"
            >
              Daftar Sekarang
            </button>{' '}
            atau{' '}
            <button
              type="button"
              disabled={loadingMode !== null}
              onClick={onUseSampleData}
              className="font-semibold text-slate-700 hover:text-blue-600 hover:underline cursor-pointer transition-colors disabled:opacity-50"
            >
              {loadingMode === 'demo' ? 'Memuat Mode Demo...' : 'Mode Demo'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

import { validateEmailFormat } from '../../services/email-validator';
import { validateIndonesianPhone } from '../../utils/phone-indonesia';

export interface RegistrationFormData {
  // Step 1: Akun Pengguna
  userName: string;
  userEmail: string;
  userPhone: string;
  userRole: string;
  password: string;
  confirmPassword: string;

  // Step 2: Informasi Perusahaan
  name: string;
  legalEntity: string;
  industry: string;
  employeeCount: string;
  email: string;
  logo: string;
}

export const STEP_1_FIELD_KEYS: (keyof RegistrationFormData)[] = [
  'userName',
  'userEmail',
  'userPhone',
  'userRole',
  'password',
  'confirmPassword',
];

export const STEP_2_FIELD_KEYS: (keyof RegistrationFormData)[] = [
  'name',
  'legalEntity',
  'industry',
  'employeeCount',
  'email',
];

export function validateRegistrationStep1(data: RegistrationFormData): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!data.userName.trim()) {
    errors.userName = 'Nama pengguna wajib diisi';
  }

  const userEmailValidation = validateEmailFormat(data.userEmail);
  if (!userEmailValidation.valid) {
    errors.userEmail = userEmailValidation.reason || 'Format email pengguna tidak valid';
  }

  const phoneValidation = validateIndonesianPhone(data.userPhone, { required: true });
  if (!phoneValidation.valid) {
    errors.userPhone = phoneValidation.reason || 'Nomor telepon tidak valid';
  }

  if (!data.userRole) {
    errors.userRole = 'Silakan pilih peran Anda';
  }

  if (!data.password || data.password.length < 6) {
    errors.password = 'Kata sandi minimal 6 karakter';
  }

  if (data.confirmPassword !== data.password) {
    errors.confirmPassword = 'Konfirmasi kata sandi tidak cocok';
  }

  return errors;
}

export function validateRegistrationStep2(data: RegistrationFormData): Record<string, string> {
  const errors: Record<string, string> = {};

  const trimmedName = data.name.trim();
  if (!trimmedName) {
    errors.name = 'Nama perusahaan wajib diisi';
  } else {
    const lowerName = trimmedName.toLowerCase();
    if (
      lowerName === 'pt' ||
      lowerName === 'cv' ||
      lowerName.startsWith('pt ') ||
      lowerName.startsWith('cv ') ||
      lowerName.startsWith('pt.') ||
      lowerName.startsWith('cv.')
    ) {
      errors.name =
        'Jangan gunakan kata PT. atau CV. di depan nama perusahaan (isi nama aslinya saja)';
    }
  }

  if (!data.legalEntity) {
    errors.legalEntity = 'Badan hukum wajib diisi';
  }

  if (!data.industry) {
    errors.industry = 'Jenis industri wajib diisi';
  }

  if (!data.employeeCount) {
    errors.employeeCount = 'Estimasi karyawan wajib diisi';
  }

  const companyEmailValidation = validateEmailFormat(data.email);
  if (!companyEmailValidation.valid) {
    errors.email = companyEmailValidation.reason || 'Format email perusahaan tidak valid';
  }

  return errors;
}

export function validateAllRegistrationFields(
  data: RegistrationFormData
): Record<string, string> {
  return {
    ...validateRegistrationStep1(data),
    ...validateRegistrationStep2(data),
  };
}

export function getFirstInvalidRegistrationStep(
  errors: Record<string, string>
): 1 | 2 | null {
  const errorKeys = Object.keys(errors);
  if (errorKeys.length === 0) return null;
  if (errorKeys.some((key) => STEP_1_FIELD_KEYS.includes(key as keyof RegistrationFormData))) {
    return 1;
  }
  if (errorKeys.some((key) => STEP_2_FIELD_KEYS.includes(key as keyof RegistrationFormData))) {
    return 2;
  }
  return null;
}

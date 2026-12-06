import { Employee } from '../../types';

export const formatDateShortNumeric = (dateStr?: string): string => {
  if (!dateStr) return '';
  try {
    const [y, m, d] = dateStr.split('-');
    if (y && m && d) {
      const dd = d.padStart(2, '0');
      const mm = m.padStart(2, '0');
      const yy = y.slice(-2);
      return `${dd}/${mm}/${yy}`;
    }
    return dateStr;
  } catch {
    return dateStr;
  }
};

export const extractCleanCode = (input: string): string => {
  const text = input.trim();
  if (!text) return '';

  if (text.includes('?code=') || text.includes('&code=')) {
    try {
      const match = text.match(/[?&]code=([^&]+)/);
      if (match && match[1]) {
        return decodeURIComponent(match[1]).trim();
      }
    } catch {}
  }

  if (text.includes('?qr=') || text.includes('&qr=')) {
    try {
      const match = text.match(/[?&]qr=([^&]+)/);
      if (match && match[1]) {
        return decodeURIComponent(match[1]).trim();
      }
    } catch {}
  }

  if (text.startsWith('{') && text.endsWith('}')) {
    try {
      const parsed = JSON.parse(text);
      if (parsed.employeeId && parsed.nik) {
        return `${parsed.employeeId}/${parsed.nik}`;
      }
      return (parsed.employeeId || parsed.id || parsed.nik || text).toString().trim();
    } catch {}
  }

  return text;
};

export interface ScanEmployeeMatchResult {
  matchedEmployee: Employee | null;
  verificationStatus: 'VERIFIED' | 'NEEDS_VERIFICATION';
  warningReason?: string;
}

export function matchEmployeeFromScanCode(
  cleanCode: string,
  employees: Employee[]
): ScanEmployeeMatchResult {
  if (!cleanCode) {
    return { matchedEmployee: null, verificationStatus: 'VERIFIED' };
  }

  if (cleanCode.includes('/')) {
    const parts = cleanCode.split('/');
    const idPart = parts[0]?.trim().toLowerCase() || '';
    const nikPart = parts[1]?.trim().toLowerCase() || '';

    const empById = employees.find(
      (e) =>
        (e.employeeId && e.employeeId.toLowerCase() === idPart) ||
        (e.id && e.id.toLowerCase() === idPart)
    );
    const empByNik = employees.find((e) => e.nik && e.nik.toLowerCase() === nikPart);

    if (empById && empByNik) {
      if (empById.id === empByNik.id) {
        return { matchedEmployee: empById, verificationStatus: 'VERIFIED' };
      }
      return {
        matchedEmployee: empById,
        verificationStatus: 'NEEDS_VERIFICATION',
        warningReason: 'ID dan NIK tidak sesuai pada satu karyawan',
      };
    }

    if (empById && !empByNik) {
      return {
        matchedEmployee: empById,
        verificationStatus: 'NEEDS_VERIFICATION',
        warningReason: 'ID terdeteksi, namun NIK tidak cocok',
      };
    }

    if (!empById && empByNik) {
      return {
        matchedEmployee: empByNik,
        verificationStatus: 'NEEDS_VERIFICATION',
        warningReason: 'NIK terdeteksi, namun ID tidak cocok',
      };
    }

    return { matchedEmployee: null, verificationStatus: 'VERIFIED' };
  }

  const lowerTarget = cleanCode.toLowerCase();
  const matched =
    employees.find(
      (e) =>
        (e.employeeId && e.employeeId.toLowerCase() === lowerTarget) ||
        (e.id && e.id.toLowerCase() === lowerTarget) ||
        (e.nik && e.nik.toLowerCase() === lowerTarget) ||
        (e.fullName && e.fullName.toLowerCase() === lowerTarget)
    ) || null;

  return {
    matchedEmployee: matched,
    verificationStatus: 'VERIFIED',
  };
}

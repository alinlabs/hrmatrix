const EMSIFA_V2_BASE_URL = 'https://www.emsifa.com/api-wilayah-indonesia/v2';

export interface WilayahProvince {
  id: string;
  name: string;
  capital?: string;
  lat?: number;
  lng?: number;
  elv?: number;
  tz?: number;
  population?: number;
  total_area?: number;
  has_path?: boolean;
}

export interface WilayahRegency {
  id: string;
  name: string;
  capital?: string;
  lat?: number;
  lng?: number;
  elv?: number;
  tz?: number;
  population?: number;
  total_area?: number;
  has_path?: boolean;
  province?: { id: string; name: string };
}

export interface WilayahDistrict {
  id: string;
  name: string;
  lat?: number;
  lng?: number;
  has_path?: boolean;
  province?: { id: string; name: string };
  regency?: { id: string; name: string };
}

export interface WilayahVillage {
  id: string;
  name: string;
  postal_code?: string;
  lat?: number;
  lng?: number;
  has_path?: boolean;
  province?: { id: string; name: string };
  regency?: { id: string; name: string };
  district?: { id: string; name: string };
}

export interface WilayahPostalCodeMatch {
  id: string;
  name: string;
  postal_code: string;
  province?: { id: string; name: string };
  regency?: { id: string; name: string };
  district?: { id: string; name: string };
}

interface EmsifaV2Response<T> {
  data: T;
  meta?: {
    updated_at?: string;
    generated_at?: string;
    level?: number;
  };
}

let provincesCache: WilayahProvince[] | null = null;
let provincesPromise: Promise<WilayahProvince[]> | null = null;
const regenciesCache = new Map<string, WilayahRegency[]>();
const districtsCache = new Map<string, WilayahDistrict[]>();
const villagesCache = new Map<string, WilayahVillage[]>();
const postalCodeCache = new Map<string, WilayahPostalCodeMatch[]>();

async function fetchEmsifaData<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${EMSIFA_V2_BASE_URL}${path}`);
    if (!res.ok) return null;
    const json: EmsifaV2Response<T> | T = await res.json();
    if (json && typeof json === 'object' && 'data' in (json as object)) {
      return (json as EmsifaV2Response<T>).data;
    }
    return json as T;
  } catch (err) {
    console.error(`Gagal mengambil data wilayah (${path}):`, err);
    return null;
  }
}

export function normalizeWilayahName(name?: string): string {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '');
}

export function isSameWilayahName(a?: string, b?: string): boolean {
  if (!a || !b) return false;
  const cleanA = a.trim().toLowerCase();
  const cleanB = b.trim().toLowerCase();
  if (cleanA === cleanB) return true;
  return normalizeWilayahName(a) === normalizeWilayahName(b);
}

export async function fetchProvinces(): Promise<WilayahProvince[]> {
  if (provincesCache) return provincesCache;
  if (!provincesPromise) {
    provincesPromise = fetchEmsifaData<WilayahProvince[]>('/provinces.json').then((list) => {
      const safeList = Array.isArray(list) ? list : [];
      if (safeList.length > 0) {
        provincesCache = safeList;
      }
      provincesPromise = null;
      return safeList;
    });
  }
  return provincesPromise;
}

export async function fetchRegencies(provinceCode: string): Promise<WilayahRegency[]> {
  const code = String(provinceCode || '').trim();
  if (!code) return [];
  const cached = regenciesCache.get(code);
  if (cached) return cached;

  const list = await fetchEmsifaData<WilayahRegency[]>(`/regencies/${encodeURIComponent(code)}.json`);
  const safeList = Array.isArray(list) ? list : [];
  if (safeList.length > 0) {
    regenciesCache.set(code, safeList);
  }
  return safeList;
}

export async function fetchDistricts(regencyCode: string): Promise<WilayahDistrict[]> {
  const code = String(regencyCode || '').trim();
  if (!code) return [];
  const cached = districtsCache.get(code);
  if (cached) return cached;

  const list = await fetchEmsifaData<WilayahDistrict[]>(`/districts/${encodeURIComponent(code)}.json`);
  const safeList = Array.isArray(list) ? list : [];
  if (safeList.length > 0) {
    districtsCache.set(code, safeList);
  }
  return safeList;
}

export async function fetchVillages(districtCode: string): Promise<WilayahVillage[]> {
  const code = String(districtCode || '').trim();
  if (!code) return [];
  const cached = villagesCache.get(code);
  if (cached) return cached;

  const list = await fetchEmsifaData<WilayahVillage[]>(`/villages/${encodeURIComponent(code)}.json`);
  const safeList = Array.isArray(list) ? list : [];
  if (safeList.length > 0) {
    villagesCache.set(code, safeList);
  }
  return safeList;
}

export async function fetchByPostalCode(postalCode: string): Promise<WilayahPostalCodeMatch[]> {
  const cleanCode = String(postalCode || '').replace(/\D/g, '');
  if (cleanCode.length !== 5) return [];
  const cached = postalCodeCache.get(cleanCode);
  if (cached) return cached;

  const list = await fetchEmsifaData<WilayahPostalCodeMatch[]>(
    `/postal-codes/${encodeURIComponent(cleanCode)}.json`
  );
  const safeList = Array.isArray(list) ? list : [];
  if (safeList.length > 0) {
    postalCodeCache.set(cleanCode, safeList);
  }
  return safeList;
}

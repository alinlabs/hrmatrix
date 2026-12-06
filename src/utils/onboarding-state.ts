import { isSearchCrawlerUserAgent } from '../data/seo-routes';

export const ONBOARDING_STORAGE_KEY = 'hrmatrix_onboarding_completed';
export const ONBOARDING_COOKIE_NAME = 'hrmatrix_onboarding';
export const REMEMBERED_EMAIL_KEY = 'hrmatrix_remembered_login_email';
export const REG_MODAL_DISMISSED_KEY = 'hrmatrix_reg_modal_dismissed';

export type OnboardingCompletionMode = 'empty' | 'demo' | 'registered';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem?(key: string, value: string): void;
  removeItem?(key: string): void;
}

export function hasOnboardingCookie(cookieString?: string): boolean {
  const source =
    cookieString !== undefined
      ? cookieString
      : typeof document !== 'undefined'
        ? document.cookie
        : '';
  if (!source) return false;

  const pairs = source.split(';');
  for (const rawPair of pairs) {
    const eqIdx = rawPair.indexOf('=');
    if (eqIdx === -1) continue;
    const key = rawPair.slice(0, eqIdx).trim();
    const val = rawPair.slice(eqIdx + 1).trim();
    if (key === ONBOARDING_COOKIE_NAME && Boolean(val) && val !== '0' && val !== 'false') {
      return true;
    }
  }
  return false;
}

export function hasAuthOrOnboardingCache(params: {
  hasRegisteredCompany: boolean;
  storage?: StorageLike | null;
  cookieString?: string;
}): boolean {
  if (params.hasRegisteredCompany) {
    return true;
  }

  const storage =
    params.storage !== undefined
      ? params.storage
      : typeof window !== 'undefined'
        ? window.localStorage
        : null;

  try {
    if (storage) {
      const onboardingFlag = storage.getItem(ONBOARDING_STORAGE_KEY);
      if (onboardingFlag && onboardingFlag !== 'false' && onboardingFlag !== '0') {
        return true;
      }

      const rememberedEmail = storage.getItem(REMEMBERED_EMAIL_KEY);
      if (rememberedEmail && rememberedEmail.trim().length > 0) {
        return true;
      }
    }
  } catch {
    // Ignore storage access restrictions
  }

  return hasOnboardingCookie(params.cookieString);
}

export function markOnboardingCompleted(mode: OnboardingCompletionMode): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(ONBOARDING_STORAGE_KEY, mode);
    }
  } catch {
    // ignore storage errors
  }

  try {
    if (typeof window !== 'undefined' && window.sessionStorage && mode === 'empty') {
      window.sessionStorage.setItem(REG_MODAL_DISMISSED_KEY, 'true');
    }
  } catch {
    // ignore storage errors
  }

  try {
    if (typeof document !== 'undefined') {
      const isHttps = typeof window !== 'undefined' && window.location?.protocol === 'https:';
      const secureAttr = isHttps ? '; Secure' : '';
      document.cookie = `${ONBOARDING_COOKIE_NAME}=${encodeURIComponent(mode)}; path=/; max-age=31536000; SameSite=Lax${secureAttr}`;
    }
  } catch {
    // ignore cookie errors
  }
}

export function clearOnboardingState(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }

  try {
    if (typeof document !== 'undefined') {
      document.cookie = `${ONBOARDING_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
    }
  } catch {
    // ignore cookie errors
  }
}

export function shouldBypassInitialWizard(
  rawPathname: string,
  rawSearch = '',
  userAgent?: string
): boolean {
  const ua =
    userAgent !== undefined
      ? userAgent
      : typeof navigator !== 'undefined'
        ? navigator.userAgent
        : '';
  if (isSearchCrawlerUserAgent(ua)) {
    return true;
  }

  const path = (rawPathname || '/').toLowerCase().trim();
  const search = (rawSearch || '').toLowerCase();

  if (
    path.includes('sitemap') ||
    path.includes('robots') ||
    path.endsWith('.xml') ||
    path.endsWith('.txt') ||
    path.startsWith('/api')
  ) {
    return true;
  }

  if (
    path === '/demo' ||
    path.startsWith('/demo/') ||
    path === '/my-presensi' ||
    path.startsWith('/my-presensi/') ||
    path === '/login' ||
    path.startsWith('/login/') ||
    path === '/daftar' ||
    path.startsWith('/daftar/') ||
    path === '/setup' ||
    path.startsWith('/setup/') ||
    path === '/403' ||
    path === '/404' ||
    path === '/500'
  ) {
    return true;
  }

  if (
    search.includes('user=new') ||
    search.includes('code=') ||
    search.includes('qr=') ||
    search.includes('data=clear')
  ) {
    return true;
  }

  return false;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ONBOARDING_COOKIE_NAME,
  ONBOARDING_STORAGE_KEY,
  REMEMBERED_EMAIL_KEY,
  hasAuthOrOnboardingCache,
  hasOnboardingCookie,
  shouldBypassInitialWizard,
} from './onboarding-state.ts';

function createMemoryStorage(initial: Record<string, string> = {}) {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
    removeItem(key: string) {
      map.delete(key);
    },
  };
}

test('hasOnboardingCookie detects valid onboarding cookie only', () => {
  assert.equal(hasOnboardingCookie(''), false);
  assert.equal(hasOnboardingCookie('other=123; theme=light'), false);
  assert.equal(hasOnboardingCookie(`${ONBOARDING_COOKIE_NAME}=0`), false);
  assert.equal(hasOnboardingCookie(`${ONBOARDING_COOKIE_NAME}=false`), false);
  assert.equal(hasOnboardingCookie(`${ONBOARDING_COOKIE_NAME}=empty`), true);
  assert.equal(hasOnboardingCookie(`foo=bar; ${ONBOARDING_COOKIE_NAME}=demo; baz=1`), true);
});

test('hasAuthOrOnboardingCache checks company DB, localStorage onboarding, remembered email, and cookies', () => {
  const emptyStorage = createMemoryStorage();

  // Brand new user with zero cache, zero cookies, no company -> false (shows Wizard)
  assert.equal(
    hasAuthOrOnboardingCache({
      hasRegisteredCompany: false,
      storage: emptyStorage,
      cookieString: '',
    }),
    false
  );

  // Registered company or Demo company in IndexedDB -> true (skips Wizard)
  assert.equal(
    hasAuthOrOnboardingCache({
      hasRegisteredCompany: true,
      storage: emptyStorage,
      cookieString: '',
    }),
    true
  );

  // LocalStorage onboarding completed ('empty' or 'demo') -> true
  assert.equal(
    hasAuthOrOnboardingCache({
      hasRegisteredCompany: false,
      storage: createMemoryStorage({ [ONBOARDING_STORAGE_KEY]: 'empty' }),
      cookieString: '',
    }),
    true
  );

  // Remembered login email in localStorage -> true
  assert.equal(
    hasAuthOrOnboardingCache({
      hasRegisteredCompany: false,
      storage: createMemoryStorage({ [REMEMBERED_EMAIL_KEY]: 'hr@perusahaan.co.id' }),
      cookieString: '',
    }),
    true
  );

  // Cookie present even without localStorage -> true
  assert.equal(
    hasAuthOrOnboardingCache({
      hasRegisteredCompany: false,
      storage: emptyStorage,
      cookieString: `${ONBOARDING_COOKIE_NAME}=demo`,
    }),
    true
  );
});

test('shouldBypassInitialWizard skips wizard for login, demo, self-attendance, SEO, and crawlers', () => {
  const normalBrowser = 'Mozilla/5.0 Chrome/125.0.0.0 Safari/537.36';
  const googleBot = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';

  assert.equal(shouldBypassInitialWizard('/', '', normalBrowser), false);
  assert.equal(shouldBypassInitialWizard('/karyawan', '', normalBrowser), false);
  assert.equal(shouldBypassInitialWizard('/payroll', '', normalBrowser), false);

  // Direct auth / demo / employee QR / SEO / crawler routes bypass Wizard
  assert.equal(shouldBypassInitialWizard('/login', '', normalBrowser), true);
  assert.equal(shouldBypassInitialWizard('/login', '?user=new', normalBrowser), true);
  assert.equal(shouldBypassInitialWizard('/daftar', '', normalBrowser), true);
  assert.equal(shouldBypassInitialWizard('/demo', '', normalBrowser), true);
  assert.equal(shouldBypassInitialWizard('/my-presensi', '?code=EMP1', normalBrowser), true);
  assert.equal(shouldBypassInitialWizard('/', '?code=EMP1', normalBrowser), true);
  assert.equal(shouldBypassInitialWizard('/sitemap.xml', '', normalBrowser), true);
  assert.equal(shouldBypassInitialWizard('/robots.txt', '', normalBrowser), true);
  assert.equal(shouldBypassInitialWizard('/', '', googleBot), true);
});

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  repositories,
  paginateItems,
  getRepositoryConfig,
  getModuleDataSource,
  setRepositoryConfig,
  resetRepositoryConfig,
  buildApiUrl,
  apiRequest,
  RepositoryApiError,
} from './index';

function installMemoryLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    get length() {
      return store.size;
    },
  };

  const prevLocalStorage = (globalThis as Record<string, unknown>).localStorage;
  const prevWindow = (globalThis as Record<string, unknown>).window;
  (globalThis as Record<string, unknown>).localStorage = mockStorage;
  if (!prevWindow) {
    (globalThis as Record<string, unknown>).window = {
      localStorage: mockStorage,
      dispatchEvent: () => true,
    };
  }

  return () => {
    if (prevLocalStorage === undefined) {
      delete (globalThis as Record<string, unknown>).localStorage;
    } else {
      (globalThis as Record<string, unknown>).localStorage = prevLocalStorage;
    }
    if (prevWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      (globalThis as Record<string, unknown>).window = prevWindow;
    }
  };
}

test('repository runtime config defaults to local and supports per-module D1 overrides', () => {
  resetRepositoryConfig();
  assert.equal(getRepositoryConfig().defaultSource, 'local');
  assert.equal(getRepositoryConfig().apiBaseUrl, '/api');
  assert.equal(getModuleDataSource('catalogs.jobs'), 'local');

  setRepositoryConfig({
    apiBaseUrl: 'https://api.hrmatrix.my.id/v1/',
    moduleOverrides: {
      'catalogs.sop': 'd1',
      'catalogs.regulasi': 'd1',
    },
  });

  assert.equal(getRepositoryConfig().apiBaseUrl, 'https://api.hrmatrix.my.id/v1');
  assert.equal(getModuleDataSource('catalogs.sop'), 'd1');
  assert.equal(getModuleDataSource('catalogs.regulasi'), 'd1');
  assert.equal(getModuleDataSource('hris.core'), 'local');

  resetRepositoryConfig();
  assert.equal(getModuleDataSource('catalogs.sop'), 'local');
});

test('paginateItems clamps out-of-range pages and computes totals accurately', () => {
  const data = [1, 2, 3, 4, 5, 6, 7];
  const p1 = paginateItems(data, 1, 3);
  assert.deepEqual(p1, { items: [1, 2, 3], total: 7, page: 1, pageSize: 3, totalPages: 3 });

  const pOverflow = paginateItems(data, 99, 3);
  assert.deepEqual(pOverflow, { items: [7], total: 7, page: 3, pageSize: 3, totalPages: 3 });

  const pEmpty = paginateItems([], 1, 10);
  assert.deepEqual(pEmpty, { items: [], total: 0, page: 1, pageSize: 10, totalPages: 1 });
});

test('remote http-client builds query URLs, parses JSON, handles 204, and throws RepositoryApiError', async () => {
  assert.equal(
    buildApiUrl('/catalogs/jobs', { search: 'hr', page: 2, empty: '', skip: undefined }, 'https://x.test/api/'),
    'https://x.test/api/catalogs/jobs?search=hr&page=2'
  );

  const okFetch = (async () =>
    new Response(JSON.stringify({ ok: true, count: 3 }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    })) as typeof fetch;

  const okRes = await apiRequest<{ ok: boolean; count: number }>('/ping', {
    baseUrl: 'https://x.test/api',
    fetchImpl: okFetch,
  });
  assert.deepEqual(okRes, { ok: true, count: 3 });

  const noContentFetch = (async () => new Response(null, { status: 204 })) as typeof fetch;
  const emptyRes = await apiRequest<void>('/items/1', {
    method: 'DELETE',
    baseUrl: 'https://x.test/api',
    fetchImpl: noContentFetch,
  });
  assert.equal(emptyRes, undefined);

  const errFetch = (async () =>
    new Response(JSON.stringify({ message: 'Unauthorized tenant', code: 'AUTH_403' }), {
      status: 403,
      headers: { 'content-type': 'application/json' },
    })) as typeof fetch;

  await assert.rejects(
    () => apiRequest('/employees', { baseUrl: 'https://x.test/api', fetchImpl: errFetch }),
    (err: unknown) => {
      assert.ok(err instanceof RepositoryApiError);
      assert.equal(err.status, 403);
      assert.equal(err.code, 'AUTH_403');
      assert.equal(err.message, 'Unauthorized tenant');
      return true;
    }
  );
});

test('async catalog repositories lazily load and filter all 9 static catalog domains', async () => {
  const liteJobs = await repositories.catalogs.jobs.listLiteIndex();
  assert.ok(liteJobs.length > 50);

  const wages = await repositories.catalogs.master.listRegionalWages();
  assert.ok(wages.length > 30);
  const firstWage = await repositories.catalogs.master.getRegionalWageById(wages[0].id);
  assert.equal(firstWage?.id, wages[0].id);

  const sops = await repositories.catalogs.sop.list();
  assert.ok(sops.length > 0);
  const sopMatch = await repositories.catalogs.sop.getById(sops[0].id);
  assert.equal(sopMatch?.code, sops[0].code);

  const laws = await repositories.catalogs.regulasi.listLaws();
  const ppChapters = await repositories.catalogs.regulasi.listCompanyRegulationChapters();
  const isos = await repositories.catalogs.regulasi.listIsoStandards();
  assert.ok(laws.length > 0 && ppChapters.length > 0 && isos.length > 0);

  // E-Book summary must exclude heavy subsections payload
  const summaries = await repositories.catalogs.ebook.listChapterSummaries();
  assert.equal(summaries.length, 12);
  assert.equal('subsections' in summaries[0], false);
  assert.ok(summaries[0].subsectionCount > 0);
  const fullChapter = await repositories.catalogs.ebook.getChapterById(summaries[0].id);
  assert.equal(fullChapter?.subsections.length, summaries[0].subsectionCount);

  const pkgs = await repositories.catalogs.assessment.listDefaultPackages();
  assert.ok(pkgs.length > 0);

  const allowances = await repositories.catalogs.templates.listAllowanceTemplates();
  assert.ok(allowances.length > 20);
  assert.equal(typeof allowances[0].iconKey, 'string');

  const promptPage = await repositories.catalogs.prompt.list({ page: 1, pageSize: 5 });
  assert.equal(promptPage.items.length, 5);
  assert.ok(promptPage.total > 5);

  const promoBundle = await repositories.catalogs.promo.getPromoBundle();
  assert.ok(promoBundle.allModules.length > 0 && promoBundle.faqs.length > 0);
});

test('async localStorage repositories perform CRUD safely without auto-seeding raw reads', async () => {
  const restore = installMemoryLocalStorage();
  try {
    // Raw reads must return empty without mutating storage
    assert.deepEqual(await repositories.storage.contracts.listRaw(), []);
    assert.deepEqual(await repositories.storage.letters.listRaw(), []);
    assert.equal(localStorage.length, 0);

    // GA repository async CRUD
    await repositories.storage.ga.addAsset({
      id: 'ast-test-1',
      assetCode: 'AST-001',
      name: 'MacBook Pro M4',
      category: 'ELEKTRONIK_IT',
      brandModel: 'Apple',
      purchaseDate: '2026-01-10',
      purchaseCost: 28000000,
      currentValue: 26000000,
      condition: 'BAIK',
      status: 'TERSEDIA',
      location: 'HQ Lantai 3',
    });
    const assets = await repositories.storage.ga.listAssets();
    assert.equal(assets.length, 1);
    assert.equal(assets[0].name, 'MacBook Pro M4');
    await repositories.storage.ga.deleteAsset('ast-test-1');
    assert.equal((await repositories.storage.ga.listAssets()).length, 0);

    // Custom SOP checklist async round-trip
    await repositories.storage.customSops.saveChecklistProgress('sop-hr-001', { step1: true });
    assert.deepEqual(
      await repositories.storage.customSops.getChecklistProgress('sop-hr-001'),
      { step1: true }
    );

    // Job Desk custom templates async CRUD (using a real JobTemplate shape)
    const { default: techJobs } = await import('../data/catalogs/jobs/teknologi');
    await repositories.storage.jobDesk.saveCustomTemplate({
      ...techJobs[0],
      id: 'job-custom-1',
      nama: 'Data Engineer D1',
    });
    const customJobs = await repositories.storage.jobDesk.listCustomTemplates();
    assert.equal(customJobs.length, 1);
    assert.equal(customJobs[0].nama, 'Data Engineer D1');
    await repositories.storage.jobDesk.removeCustomTemplate('job-custom-1');
    assert.equal((await repositories.storage.jobDesk.listCustomTemplates()).length, 0);
  } finally {
    restore();
  }
});

test('localHrisRepositories exposes all 19 Dexie table adapters with full CRUD contract', () => {
  const expectedTables = [
    'company',
    'employees',
    'departments',
    'positions',
    'attendance',
    'shiftSchedules',
    'shiftSwaps',
    'extraShifts',
    'leaves',
    'payrollPeriods',
    'payrollRecords',
    'payrollRules',
    'regulatorySources',
    'salaryHistory',
    'kpiTemplates',
    'kpiPeriods',
    'kpiResults',
    'settings',
    'deletedEntityIds',
  ] as const;

  const crudMethods = [
    'list',
    'getById',
    'count',
    'upsert',
    'upsertMany',
    'update',
    'remove',
    'clear',
  ] as const;

  for (const tableKey of expectedTables) {
    const repo = repositories.hris[tableKey];
    assert.ok(repo, `Missing HRIS repository for table: ${tableKey}`);
    for (const method of crudMethods) {
      assert.equal(
        typeof repo[method],
        'function',
        `HRIS repository '${tableKey}' missing method '${method}'`
      );
    }
  }
  assert.equal(typeof repositories.hris.clearAllTables, 'function');
});

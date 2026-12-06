import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { LOCAL_STORAGE_KEYS, readStorageArrayRaw } from './storage-keys';
import { QUICK_TEMPLATES } from './catalogs/templates/allowances';
import { UMP_UMK_2026_LIST } from './master/ump-umk-2026';
import { STANDARD_SOP_DATA } from './catalogs/sop';
import { PANDUAN_CHAPTERS, HR_GLOSSARY, HR_FAQ, REGULATORY_REFERENCES } from './catalogs/ebook/ebook-data';
import { HR_FORMULA_DETAILS } from './catalogs/ebook/ebook-formulas';
import { assessmentPackages } from './catalogs/assessment/test-packages-data';
import { PRICING_DATA, ALL_MODULES, FAQS_DATA } from './catalogs/promo';
import { DAFTAR_PROMPT_HALAMAN, KATEGORI_PROMPT } from './catalogs/prompt';
import { REGULATION_DATA } from './catalogs/regulasi/regulation-data';
import { COMPANY_REGULATION_DATA, PP_KEMNAKER_CHECKLIST } from './catalogs/regulasi/company-regulation-data';
import { ISO_STANDARDS_DATA } from './catalogs/regulasi/iso-standards-data';
import {
  INITIAL_ASSETS,
  INITIAL_SUPPLIES,
  INITIAL_PURCHASE_REQUESTS,
  INITIAL_MAINTENANCE_SCHEDULES,
  INITIAL_ROOM_BOOKINGS,
  INITIAL_MAINTENANCE_TICKETS,
  INITIAL_VENDORS,
  INITIAL_PERMITS,
  INITIAL_GUESTS,
  INITIAL_MAILS,
} from './seeds/ga-data';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_ROOT = path.resolve(__dirname, '..');

/**
 * Walks any JS value and asserts it contains only pure JSON-serializable data
 * (no functions, symbols, BigInts, React elements, or circular references).
 */
function assertJsonSerializable(value: unknown, label: string): void {
  const seen = new WeakSet<object>();

  const walk = (node: unknown, currentPath: string) => {
    if (node === null || node === undefined) return;
    const t = typeof node;
    if (t === 'string' || t === 'boolean') return;
    if (t === 'number') {
      assert.equal(
        Number.isFinite(node),
        true,
        `${currentPath} contains non-finite number (${String(node)})`
      );
      return;
    }
    if (t === 'function' || t === 'symbol' || t === 'bigint') {
      assert.fail(`${currentPath} contains non-serializable type: ${t}`);
    }
    if (t === 'object') {
      const obj = node as Record<string, unknown>;
      assert.equal(seen.has(obj), false, `${currentPath} contains circular reference`);
      seen.add(obj);

      if ('$$typeof' in obj) {
        assert.fail(`${currentPath} contains a React element`);
      }

      if (Array.isArray(obj)) {
        obj.forEach((item, idx) => {
          assert.notEqual(
            item,
            undefined,
            `${currentPath}[${idx}] is undefined inside an array`
          );
          walk(item, `${currentPath}[${idx}]`);
        });
      } else {
        Object.entries(obj).forEach(([k, v]) => {
          walk(v, `${currentPath}.${k}`);
        });
      }
      seen.delete(obj);
    }
  };

  walk(value, label);
  const serialized = JSON.stringify(value);
  assert.equal(typeof serialized, 'string', `${label} failed JSON.stringify`);
  const parsed = JSON.parse(serialized);
  assert.deepEqual(parsed, JSON.parse(JSON.stringify(parsed)), `${label} failed JSON round-trip`);
}

function collectTsFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTsFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts')) {
      results.push(full);
    }
  }
  return results;
}

test('readStorageArrayRaw handles missing, invalid, non-array, valid, and throwing storage safely', () => {
  const emptyStorage = { getItem: () => null };
  assert.deepEqual(readStorageArrayRaw(LOCAL_STORAGE_KEYS.CONTRACTS, emptyStorage), []);

  const invalidJsonStorage = { getItem: () => '{bad json' };
  assert.deepEqual(readStorageArrayRaw(LOCAL_STORAGE_KEYS.CONTRACTS, invalidJsonStorage), []);

  const objectJsonStorage = { getItem: () => '{"id":"1"}' };
  assert.deepEqual(readStorageArrayRaw(LOCAL_STORAGE_KEYS.CONTRACTS, objectJsonStorage), []);

  const validStorage = { getItem: () => '[{"id":"a","name":"Test"}]' };
  assert.deepEqual(readStorageArrayRaw<{ id: string; name: string }>('k', validStorage), [
    { id: 'a', name: 'Test' },
  ]);

  const throwingStorage = {
    getItem: () => {
      throw new Error('Quota / sandbox error');
    },
  };
  assert.deepEqual(readStorageArrayRaw('k', throwingStorage), []);
});

test('QUICK_TEMPLATES (templates-tunjangan) is purely JSON-serializable with string iconKey', () => {
  assert.ok(QUICK_TEMPLATES.length > 0, 'QUICK_TEMPLATES should not be empty');
  const ids = new Set<string>();
  for (const tpl of QUICK_TEMPLATES) {
    assert.equal(typeof tpl.id, 'string');
    assert.equal(ids.has(tpl.id), false, `Duplicate template id: ${tpl.id}`);
    ids.add(tpl.id);
    assert.equal(typeof tpl.iconKey, 'string', `Template ${tpl.id} must use string iconKey`);
    assert.ok(tpl.iconKey.length > 0, `Template ${tpl.id} iconKey cannot be empty`);
    assert.equal('icon' in tpl, false, `Template ${tpl.id} must not carry React icon component`);
  }
  assertJsonSerializable(QUICK_TEMPLATES, 'QUICK_TEMPLATES');
});

test('Core static catalog & seed exports are strictly JSON-serializable for Cloudflare D1 seeding', () => {
  assertJsonSerializable(UMP_UMK_2026_LIST, 'UMP_UMK_2026_LIST');
  assertJsonSerializable(STANDARD_SOP_DATA, 'STANDARD_SOP_DATA');
  assertJsonSerializable(PANDUAN_CHAPTERS, 'PANDUAN_CHAPTERS');
  assertJsonSerializable(HR_GLOSSARY, 'HR_GLOSSARY');
  assertJsonSerializable(HR_FAQ, 'HR_FAQ');
  assertJsonSerializable(REGULATORY_REFERENCES, 'REGULATORY_REFERENCES');
  assertJsonSerializable(HR_FORMULA_DETAILS, 'HR_FORMULA_DETAILS');
  assertJsonSerializable(assessmentPackages, 'assessmentPackages');
  assertJsonSerializable(PRICING_DATA, 'PRICING_DATA');
  assertJsonSerializable(ALL_MODULES, 'ALL_MODULES');
  assertJsonSerializable(FAQS_DATA, 'FAQS_DATA');
  assertJsonSerializable(KATEGORI_PROMPT, 'KATEGORI_PROMPT');
  assertJsonSerializable(DAFTAR_PROMPT_HALAMAN, 'DAFTAR_PROMPT_HALAMAN');
  assertJsonSerializable(REGULATION_DATA, 'REGULATION_DATA');
  assertJsonSerializable(COMPANY_REGULATION_DATA, 'COMPANY_REGULATION_DATA');
  assertJsonSerializable(PP_KEMNAKER_CHECKLIST, 'PP_KEMNAKER_CHECKLIST');
  assertJsonSerializable(ISO_STANDARDS_DATA, 'ISO_STANDARDS_DATA');
  assertJsonSerializable(
    {
      INITIAL_ASSETS,
      INITIAL_SUPPLIES,
      INITIAL_PURCHASE_REQUESTS,
      INITIAL_MAINTENANCE_SCHEDULES,
      INITIAL_ROOM_BOOKINGS,
      INITIAL_MAINTENANCE_TICKETS,
      INITIAL_VENDORS,
      INITIAL_PERMITS,
      INITIAL_GUESTS,
      INITIAL_MAILS,
    },
    'GA_INITIAL_SEEDS'
  );
});

test('Static data files contain zero React/UI imports or browser DOM globals', () => {
  const forbiddenImportRe =
    /from\s+['"](react|react-dom|lucide-react|motion|motion\/react|lottie-react|dexie)['"]/;
  const forbiddenGlobalRe = /\b(window|document|localStorage)\./;

  const targetFiles: string[] = [
    ...collectTsFiles(path.join(SRC_ROOT, 'data/master')),
    ...collectTsFiles(path.join(SRC_ROOT, 'data/catalogs/assessment')),
    ...collectTsFiles(path.join(SRC_ROOT, 'data/catalogs/ebook')),
    ...collectTsFiles(path.join(SRC_ROOT, 'data/catalogs/job-desk')),
    ...collectTsFiles(path.join(SRC_ROOT, 'data/catalogs/promo')),
    ...collectTsFiles(path.join(SRC_ROOT, 'data/catalogs/prompt')),
    ...collectTsFiles(path.join(SRC_ROOT, 'data/catalogs/regulasi')),
    ...collectTsFiles(path.join(SRC_ROOT, 'data/catalogs/sop')),
    ...collectTsFiles(path.join(SRC_ROOT, 'data/catalogs/templates')),
    path.join(SRC_ROOT, 'data/seeds/ga-data.ts'),
  ];

  assert.ok(targetFiles.length >= 30, `Expected >= 30 static data files, got ${targetFiles.length}`);

  for (const filePath of targetFiles) {
    assert.equal(fs.existsSync(filePath), true, `Missing expected data file: ${filePath}`);
    const content = fs.readFileSync(filePath, 'utf8');
    const rel = path.relative(SRC_ROOT, filePath);
    assert.equal(
      forbiddenImportRe.test(content),
      false,
      `${rel} must not import React/UI/Dexie libraries`
    );
    assert.equal(
      forbiddenGlobalRe.test(content),
      false,
      `${rel} must not reference window/document/localStorage globals`
    );
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const INIT_SQL_PATH = path.join(__dirname, 'migrations', '0001_init.sql');
const INIT_SQL = fs.readFileSync(INIT_SQL_PATH, 'utf8');

function openInitializedMemoryDb(): DatabaseSync {
  const db = new DatabaseSync(':memory:');
  db.exec(INIT_SQL);
  return db;
}

test('0001_init.sql executes cleanly on real SQLite and is idempotent', () => {
  const db = openInitializedMemoryDb();
  try {
    // Re-running must not throw (all tables and indexes use IF NOT EXISTS)
    db.exec(INIT_SQL);

    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
      .all() as Array<{ name: string }>;

    assert.ok(tables.length >= 50, `Expected at least 50 tables, found ${tables.length}`);
  } finally {
    db.close();
  }
});

test('every multi-tenant table defines id, company_id, created_at, and updated_at columns', () => {
  const globalTables = new Set([
    'users',
    'companies',
    'sessions',
    'user_preferences',
    'promo_orders',
    'ref_regional_wages',
    'ref_master_items',
    'catalog_jobs',
    'catalog_sops',
    'catalog_regulations',
    'catalog_pp_kemnaker_checklist',
    'catalog_ebook_chapters',
    'catalog_ebook_formulas',
    'catalog_ebook_glossary',
    'catalog_ebook_faqs',
    'catalog_assessment_packages',
    'catalog_assessment_questions',
    'catalog_document_templates',
    'catalog_prompts',
    'catalog_promo_tiers',
  ]);

  const db = openInitializedMemoryDb();
  try {
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
      .all() as Array<{ name: string }>;

    for (const { name } of tables) {
      const cols = db.prepare(`PRAGMA table_info(${name})`).all() as Array<{
        name: string;
        pk: number;
      }>;
      const colNames = new Set(cols.map((c) => c.name));
      assert.ok(colNames.has('id'), `Table '${name}' missing 'id' column`);
      assert.ok(colNames.has('created_at'), `Table '${name}' missing 'created_at' column`);
      assert.ok(colNames.has('updated_at'), `Table '${name}' missing 'updated_at' column`);

      if (!globalTables.has(name)) {
        assert.ok(
          colNames.has('company_id'),
          `Tenant table '${name}' MUST include 'company_id' column for multi-tenant isolation`
        );
      }
    }
  } finally {
    db.close();
  }
});

test('multi-tenant uniqueness and GA child history cascade deletes work properly', () => {
  const db = openInitializedMemoryDb();
  try {
    db.exec(`
      INSERT INTO companies (id, name) VALUES ('comp-a', 'PT Alpha'), ('comp-b', 'PT Beta');

      -- Same employee_code 'EMP-001' allowed in two different companies
      INSERT INTO employees (id, company_id, employee_code, full_name)
      VALUES ('emp-a1', 'comp-a', 'EMP-001', 'Budi Alpha'),
             ('emp-b1', 'comp-b', 'EMP-001', 'Siti Beta');
    `);

    // Duplicate employee_code within the SAME company must fail
    assert.throws(() => {
      db.exec(`
        INSERT INTO employees (id, company_id, employee_code, full_name)
        VALUES ('emp-a2', 'comp-a', 'EMP-001', 'Duplikat Alpha');
      `);
    });

    // GA permit + normalized child record cascade delete
    db.exec(`
      INSERT INTO ga_permits (id, company_id, permit_number, name, category, expiry_date)
      VALUES ('pmt-1', 'comp-a', 'STNK-001', 'STNK Avanza', 'STNK_KENDARAAN', '2027-05-01');

      INSERT INTO ga_permit_records (id, company_id, permit_id, recorded_at, action_type, title)
      VALUES ('prec-1', 'comp-a', 'pmt-1', '2026-05-01', 'PERPANJANGAN', 'Pajak Tahunan');
    `);

    const beforeCount = (
      db.prepare('SELECT COUNT(*) AS c FROM ga_permit_records WHERE permit_id = ?').get('pmt-1') as { c: number }
    ).c;
    assert.equal(beforeCount, 1);

    db.prepare('DELETE FROM ga_permits WHERE id = ?').run('pmt-1');

    const afterCount = (
      db.prepare('SELECT COUNT(*) AS c FROM ga_permit_records WHERE permit_id = ?').get('pmt-1') as { c: number }
    ).c;
    assert.equal(afterCount, 0);
  } finally {
    db.close();
  }
});

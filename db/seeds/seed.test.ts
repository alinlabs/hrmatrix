import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import {
  DEFAULT_MAX_BATCH_BYTES,
  buildUpsert,
  slugifyId,
  splitStatementsByBytes,
  sqlBool,
  sqlInt,
  sqlJson,
  sqlString,
} from './sql-utils';
import { buildCatalogSeedBatches } from './generate-seed-sql';
import { buildDemoSeedBatches, DEFAULT_DEMO_BASE_DATE } from './generate-demo-seed';

const SCHEMA_PATH = path.resolve(process.cwd(), 'db/migrations/0001_init.sql');
const SCHEMA_SQL = fs.readFileSync(SCHEMA_PATH, 'utf8');

function createInitializedDb(): DatabaseSync {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec(SCHEMA_SQL);
  return db;
}

function getRowCount(db: DatabaseSync, table: string): number {
  const row = db.prepare(`SELECT COUNT(*) AS cnt FROM ${table}`).get() as { cnt: number };
  return Number(row.cnt);
}

test('sql-utils safely escapes SQLite values, builds ON CONFLICT upserts, and splits batches by bytes', () => {
  assert.equal(sqlString("O'Brien\u0000"), "'O''Brien'");
  assert.equal(sqlString(null), 'NULL');
  assert.equal(sqlBool(true), '1');
  assert.equal(sqlBool(false), '0');
  assert.equal(sqlInt('42.6'), '43');
  assert.equal(sqlInt('not-a-number', 0), '0');
  assert.equal(sqlJson({ note: "it's ok" }), `'{"note":"it''s ok"}'`);
  assert.equal(slugifyId('Perbankan & Keuangan (Syariah)'), 'perbankan-keuangan-syariah');

  const upsert = buildUpsert(
    'sample',
    ['id', 'name', 'created_at'],
    ["'id-1'", "'Alpha'", "'2026-01-01'"]
  );
  assert.match(upsert, /^INSERT INTO sample \(id, name, created_at\) VALUES/);
  assert.match(upsert, /ON CONFLICT\(id\) DO UPDATE SET name = excluded\.name;$/);

  const stmts = Array.from({ length: 10 }, (_, i) => `INSERT INTO t VALUES (${i}, '${'x'.repeat(40)}');`);
  const batches = splitStatementsByBytes('99_test', stmts, ['Header'], 240);
  assert.ok(batches.length > 1, 'Expected statements to split into multiple batches');
  assert.equal(batches[0].filename, '99_test_part01.sql');
  assert.equal(
    batches.reduce((sum, b) => sum + b.statementCount, 0),
    stmts.length
  );
});

test('catalog seed generator produces D1-safe SQL batches with exact row counts and is idempotent (2x run)', () => {
  const db = createInitializedDb();
  const { batches, expectedCounts } = buildCatalogSeedBatches({
    maxBytes: DEFAULT_MAX_BATCH_BYTES,
  });

  assert.ok(batches.length >= 9, `Expected at least 9 catalog SQL batch files, got ${batches.length}`);

  for (const batch of batches) {
    assert.ok(
      !batch.content.includes('BEGIN TRANSACTION'),
      `${batch.filename} must not contain explicit BEGIN TRANSACTION for Wrangler D1 compatibility`
    );
    // Allow tiny overhead for the "-- Part X of Y" comment line
    assert.ok(
      batch.bytes <= DEFAULT_MAX_BATCH_BYTES + 256,
      `${batch.filename} exceeded byte budget: ${batch.bytes} bytes`
    );
  }

  // First execution pass
  for (const batch of batches) {
    db.exec(batch.content);
  }

  const firstRunCounts: Record<string, number> = {};
  for (const [table, expected] of Object.entries(expectedCounts)) {
    const actual = getRowCount(db, table);
    firstRunCounts[table] = actual;
    assert.equal(actual, expected, `First-run row count mismatch on ${table}`);
  }

  // Verify JSON payloads in sampled tables are valid JSON
  const sampleJob = db.prepare('SELECT payload_json FROM catalog_jobs LIMIT 1').get() as {
    payload_json: string;
  };
  assert.doesNotThrow(() => JSON.parse(sampleJob.payload_json));

  // Foreign key check must return zero violations
  const fkErrors1 = db.prepare('PRAGMA foreign_key_check').all();
  assert.equal(fkErrors1.length, 0, `Foreign key violations after 1st run: ${JSON.stringify(fkErrors1)}`);

  // Second execution pass (idempotency test)
  for (const batch of batches) {
    db.exec(batch.content);
  }

  for (const [table, expected] of Object.entries(expectedCounts)) {
    const actual = getRowCount(db, table);
    assert.equal(actual, expected, `Second-run (idempotency) row count mismatch on ${table}`);
    assert.equal(actual, firstRunCounts[table]);
  }

  db.close();
});

test('demo tenant seed generator populates HRIS + GA (+ normalized child history tables) idempotently (2x run)', () => {
  const db = createInitializedDb();
  const { batches, expectedCounts } = buildDemoSeedBatches({
    baseDate: new Date(DEFAULT_DEMO_BASE_DATE),
    maxBytes: DEFAULT_MAX_BATCH_BYTES,
  });

  assert.ok(batches.length >= 5, `Expected multi-part demo SQL batches, got ${batches.length}`);
  assert.ok(expectedCounts.attendance > 5000, 'Expected full multi-month demo attendance rows');
  assert.ok(expectedCounts.ga_service_records > 0, 'Expected normalized GA service records');
  assert.ok(expectedCounts.ga_ticket_records > 0, 'Expected normalized GA ticket records');
  assert.ok(expectedCounts.ga_permit_records > 0, 'Expected normalized GA permit records');

  for (const batch of batches) {
    assert.ok(
      batch.bytes <= DEFAULT_MAX_BATCH_BYTES + 256,
      `${batch.filename} exceeded byte budget: ${batch.bytes} bytes`
    );
  }

  // First execution pass
  for (const batch of batches) {
    db.exec(batch.content);
  }

  for (const [table, expected] of Object.entries(expectedCounts)) {
    const actual = getRowCount(db, table);
    assert.equal(actual, expected, `First-run demo row count mismatch on ${table}`);
  }

  const fkErrors1 = db.prepare('PRAGMA foreign_key_check').all();
  assert.equal(fkErrors1.length, 0, `Demo FK violations: ${JSON.stringify(fkErrors1)}`);

  // Second execution pass (proves ON CONFLICT DO UPDATE does NOT cascade-delete child rows)
  for (const batch of batches) {
    db.exec(batch.content);
  }

  for (const [table, expected] of Object.entries(expectedCounts)) {
    const actual = getRowCount(db, table);
    assert.equal(actual, expected, `Second-run demo idempotency mismatch on ${table}`);
  }

  const fkErrors2 = db.prepare('PRAGMA foreign_key_check').all();
  assert.equal(fkErrors2.length, 0, `Demo FK violations after re-seed: ${JSON.stringify(fkErrors2)}`);

  db.close();
});

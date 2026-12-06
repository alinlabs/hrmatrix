/**
 * Pure SQLite / Cloudflare D1 SQL serialization & batch-splitting utilities.
 * Zero runtime dependencies — intended strictly for offline Node/tsx seed scripts.
 */

import fs from 'node:fs';
import path from 'node:path';

/**
 * Conservative per-file byte limit for Cloudflare D1 remote SQL execution.
 * Keeps each generated seed file well below D1 upload/batch ceilings.
 */
export const DEFAULT_MAX_BATCH_BYTES = 380_000;

export interface SqlBatchFile {
  filename: string;
  content: string;
  bytes: number;
  statementCount: number;
}

export function sqlString(value: unknown): string {
  if (value === null || value === undefined) return 'NULL';
  const str = String(value).replace(/\u0000/g, '');
  return `'${str.replace(/'/g, "''")}'`;
}

export function sqlNullableString(value: unknown): string {
  if (value === null || value === undefined) return 'NULL';
  const str = String(value).replace(/\u0000/g, '');
  return str.length === 0 ? 'NULL' : `'${str.replace(/'/g, "''")}'`;
}

export function sqlNumber(value: unknown, fallback: number | null = null): string {
  if (value === null || value === undefined || value === '') {
    return fallback === null ? 'NULL' : String(fallback);
  }
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return fallback === null ? 'NULL' : String(fallback);
  }
  return String(num);
}

export function sqlInt(value: unknown, fallback: number | null = null): string {
  if (value === null || value === undefined || value === '') {
    return fallback === null ? 'NULL' : String(Math.trunc(fallback));
  }
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return fallback === null ? 'NULL' : String(Math.trunc(fallback));
  }
  return String(Math.round(num));
}

export function sqlBool(value: unknown, fallback = false): string {
  if (value === null || value === undefined) return fallback ? '1' : '0';
  return value ? '1' : '0';
}

export function sqlJson(value: unknown): string {
  if (value === null || value === undefined) return 'NULL';
  return sqlString(JSON.stringify(value));
}

export function slugifyId(input: string, maxLen = 80): string {
  const slug = input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen);
  return slug || 'item';
}

/**
 * Builds an idempotent SQLite UPSERT statement using `ON CONFLICT(...) DO UPDATE SET`.
 * Unlike `INSERT OR REPLACE`, this NEVER deletes existing rows, so child rows with
 * `ON DELETE CASCADE` or `ON DELETE SET NULL` foreign keys remain intact on re-seed.
 */
export function buildUpsert(
  table: string,
  columns: readonly string[],
  values: readonly string[],
  conflictColumns: readonly string[] = ['id'],
  preserveOnUpdate: readonly string[] = ['created_at']
): string {
  if (columns.length !== values.length) {
    throw new Error(
      `Column/value length mismatch for table "${table}": ${columns.length} cols vs ${values.length} values`
    );
  }
  const conflictSet = new Set(conflictColumns);
  const preserveSet = new Set(preserveOnUpdate);
  const updateCols = columns.filter((col) => !conflictSet.has(col) && !preserveSet.has(col));

  const colsSql = columns.join(', ');
  const valsSql = values.join(', ');
  const conflictSql = conflictColumns.join(', ');

  if (updateCols.length === 0) {
    return `INSERT INTO ${table} (${colsSql}) VALUES (${valsSql}) ON CONFLICT(${conflictSql}) DO NOTHING;`;
  }

  const setSql = updateCols.map((col) => `${col} = excluded.${col}`).join(', ');
  return `INSERT INTO ${table} (${colsSql}) VALUES (${valsSql}) ON CONFLICT(${conflictSql}) DO UPDATE SET ${setSql};`;
}

/**
 * Splits a list of SQL statements into one or more batch files under `maxBytes`.
 * Avoids wrapping in explicit `BEGIN TRANSACTION` / `COMMIT` because `wrangler d1 execute`
 * manages transactions automatically and rejects nested manual transaction statements.
 */
export function splitStatementsByBytes(
  filePrefix: string,
  statements: readonly string[],
  headerLines: readonly string[],
  maxBytes = DEFAULT_MAX_BATCH_BYTES
): SqlBatchFile[] {
  const header = headerLines.map((line) => `-- ${line}`).join('\n');
  const headerBlock = `${header}\n\n`;
  const headerBytes = Buffer.byteLength(headerBlock, 'utf8');

  if (statements.length === 0) {
    return [];
  }

  const chunks: string[][] = [];
  let current: string[] = [];
  let currentBytes = headerBytes;

  for (const stmt of statements) {
    const stmtLine = `${stmt}\n`;
    const stmtBytes = Buffer.byteLength(stmtLine, 'utf8');

    if (current.length > 0 && currentBytes + stmtBytes > maxBytes) {
      chunks.push(current);
      current = [stmt];
      currentBytes = headerBytes + stmtBytes;
    } else {
      current.push(stmt);
      currentBytes += stmtBytes;
    }
  }

  if (current.length > 0) {
    chunks.push(current);
  }

  const totalParts = chunks.length;
  return chunks.map((chunk, idx) => {
    const partLabel =
      totalParts === 1 ? '' : `_part${String(idx + 1).padStart(2, '0')}`;
    const filename = `${filePrefix}${partLabel}.sql`;
    const partComment =
      totalParts === 1
        ? headerBlock
        : `${header}\n-- Part ${idx + 1} of ${totalParts} (${chunk.length} statements)\n\n`;
    const content = `${partComment}${chunk.join('\n')}\n`;
    return {
      filename,
      content,
      bytes: Buffer.byteLength(content, 'utf8'),
      statementCount: chunk.length,
    };
  });
}

export function writeSqlBatchFiles(
  outDir: string,
  batches: readonly SqlBatchFile[],
  cleanPrefix?: string
): { written: SqlBatchFile[]; totalBytes: number; totalStatements: number } {
  fs.mkdirSync(outDir, { recursive: true });

  if (cleanPrefix !== undefined) {
    for (const existing of fs.readdirSync(outDir)) {
      if (existing.endsWith('.sql') && (cleanPrefix === '' || existing.startsWith(cleanPrefix))) {
        fs.unlinkSync(path.join(outDir, existing));
      }
    }
  }

  let totalBytes = 0;
  let totalStatements = 0;
  for (const batch of batches) {
    fs.writeFileSync(path.join(outDir, batch.filename), batch.content, 'utf8');
    totalBytes += batch.bytes;
    totalStatements += batch.statementCount;
  }

  return { written: [...batches], totalBytes, totalStatements };
}

/**
 * Shared async repository contracts for HRMatrix.
 * Enables seamless switching between local-first storage (Dexie / localStorage / static catalogs)
 * and Cloudflare D1 (via Workers / Pages Functions REST API) without altering UI components.
 */

export type DataSourceMode = 'local' | 'd1';

export type RepositoryModuleKey =
  | 'catalogs.jobs'
  | 'catalogs.master'
  | 'catalogs.sop'
  | 'catalogs.regulasi'
  | 'catalogs.ebook'
  | 'catalogs.assessment'
  | 'catalogs.templates'
  | 'catalogs.prompt'
  | 'catalogs.promo'
  | 'storage.ga'
  | 'storage.contracts'
  | 'storage.letters'
  | 'storage.vacancies'
  | 'storage.evaluations'
  | 'storage.interviews'
  | 'storage.assessment'
  | 'storage.jobDesk'
  | 'storage.customSops'
  | 'hris.core';

export interface ListQueryOptions {
  search?: string;
  category?: string;
  page?: number;
  pageSize?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Standard async CRUD contract implemented by all table-backed repositories.
 */
export interface AsyncCrudRepository<T extends { id: TId }, TId extends string = string> {
  list(): Promise<T[]>;
  getById(id: TId): Promise<T | null>;
  count(): Promise<number>;
  upsert(item: T): Promise<T>;
  upsertMany(items: T[]): Promise<void>;
  update(id: TId, patch: Partial<T>): Promise<T | null>;
  remove(id: TId): Promise<void>;
  clear(): Promise<void>;
}

/**
 * Lightweight chapter metadata (excludes heavy subsections payload for D1 read efficiency).
 */
export interface EbookChapterSummary {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  iconName: string;
  category: string;
  readingTime: string;
  summary: string;
  primaryPath: string;
  subsectionCount: number;
}

export function paginateItems<T>(
  items: readonly T[],
  page = 1,
  pageSize = 25
): PaginatedResult<T> {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const safePage = Math.min(Math.max(1, Math.floor(page)), totalPages);
  const start = (safePage - 1) * safePageSize;
  return {
    items: items.slice(start, start + safePageSize),
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
  };
}

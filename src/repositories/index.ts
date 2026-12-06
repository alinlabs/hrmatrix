/**
 * Unified HRMatrix async repository entry point.
 *
 * Currently backed by local adapters (`localCatalogRepositories`,
 * `localStorageRepositories`, `localHrisRepositories`). In Fase 6, individual
 * modules can be routed to Cloudflare D1 endpoints via `getModuleDataSource()`.
 */

export * from './types';
export * from './config';
export { apiRequest, buildApiUrl, RepositoryApiError } from './remote/http-client';
export type { ApiRequestOptions } from './remote/http-client';

export {
  localCatalogRepositories,
  jobsCatalogRepository,
  masterCatalogRepository,
  sopCatalogRepository,
  regulationCatalogRepository,
  ebookCatalogRepository,
  assessmentCatalogRepository,
  templateCatalogRepository,
  promptCatalogRepository,
  promoCatalogRepository,
} from './local/catalog-repositories';

export {
  localStorageRepositories,
  gaRepository,
  contractRepository,
  letterRepository,
  vacancyRepository,
  evaluationRepository,
  interviewRepository,
  assessmentStorageRepository,
  jobDeskStorageRepository,
  customSopRepository,
} from './local/storage-repositories';

export { localHrisRepositories } from './local/hris-repositories';

import { localCatalogRepositories } from './local/catalog-repositories';
import { localStorageRepositories } from './local/storage-repositories';
import { localHrisRepositories } from './local/hris-repositories';

export const repositories = {
  catalogs: localCatalogRepositories,
  storage: localStorageRepositories,
  hris: localHrisRepositories,
} as const;

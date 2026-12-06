/**
 * Canonical localStorage keys shared across HRMatrix modules.
 * Kept dependency-free so lightweight consumers (such as Dashboard snapshots)
 * can read stored arrays without pulling heavy template/seed modules into their bundle.
 */
export const LOCAL_STORAGE_KEYS = {
  CONTRACTS: 'hr_matrix_saved_contracts_v1',
  OFFICIAL_LETTERS: 'hrmatrix_saved_official_letters',
  JOB_DESK_CUSTOM_TEMPLATES: 'job_desk_custom_templates_v2',
  JOB_DESK_CUSTOM_TEMPLATES_LEGACY: 'hrmatrix_custom_job_templates',
  JOB_DESK_DELETED_TEMPLATE_IDS: 'job_desk_deleted_template_ids_v1',
  VACANCIES: 'hrmatrix_vacancies_records_v1',
  CANDIDATE_EVALUATIONS: 'hrmatrix_candidate_evaluations_v1',
  EVALUATION_WEIGHTS: 'hrmatrix_evaluation_weights_v1',
  INTERVIEW_RECORDS: 'hrmatrix_interview_records_v1',
  CUSTOM_SOPS: 'hrmatrix_custom_sops_v1',
  SOP_CHECKLIST: 'hrmatrix_sop_checklist_v1',
  APP_MODULES_CONFIG: 'hrmatrix_app_modules_config_v1',
  SALARY_GRADING_CONFIG: 'hrmatrix_salary_grading_config_v1',
  ONBOARDING_COMPLETED: 'hrmatrix_onboarding_completed',
} as const;

type StorageReader = Pick<Storage, 'getItem'>;

/**
 * Pure read-only helper for reading a JSON array from localStorage without
 * triggering any auto-seeding side effects.
 */
export function readStorageArrayRaw<T>(key: string, storage?: StorageReader): T[] {
  try {
    const reader =
      storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
    if (!reader) return [];
    const raw = reader.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

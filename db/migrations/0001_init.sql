-- =============================================================================
-- HRMatrix Indonesia — Initial Cloudflare D1 (SQLite) Schema
-- Migration: 0001_init.sql
-- Status   : PREPARATION ONLY (aplikasi saat ini tetap berjalan local-first)
-- Engine   : SQLite 3 / Cloudflare D1
--
-- Konvensi Standar:
--   * id         : TEXT PRIMARY KEY (UUID v4)
--   * timestamps : TEXT ISO-8601 UTC (e.g. '2026-12-06T00:00:00.000Z')
--   * soft delete: deleted_at TEXT NULL
--   * multi-tenant: company_id TEXT NOT NULL (khusus tabel transaksional user)
--   * JSON blobs : kolom *_json TEXT berisi JSON tervalidasi
--   * booleans   : INTEGER (0 = false, 1 = true)
-- =============================================================================

PRAGMA foreign_keys = ON;

-- -----------------------------------------------------------------------------
-- 1. AUTH & MULTI-TENANT
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  last_login_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS companies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  business_entity TEXT,
  industry TEXT,
  npwp TEXT,
  nib TEXT,
  email TEXT,
  phone TEXT,
  website TEXT,
  logo_url TEXT,
  address TEXT,
  kelurahan TEXT,
  kecamatan TEXT,
  kabupaten TEXT,
  provinsi TEXT,
  postal_code TEXT,
  director_name TEXT,
  hr_manager_name TEXT,
  city_ump_id TEXT,
  profile_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS company_members (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'hr_admin', -- owner | hr_admin | manager | viewer | employee
  status TEXT NOT NULL DEFAULT 'active', -- active | invited | suspended
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE (company_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_company_members_user ON company_members(user_id, status);
CREATE INDEX IF NOT EXISTS idx_company_members_company ON company_members(company_id, status);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  active_company_id TEXT,
  token_hash TEXT NOT NULL UNIQUE,
  user_agent TEXT,
  ip_address TEXT,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (active_company_id) REFERENCES companies(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

-- -----------------------------------------------------------------------------
-- 2. GLOBAL / REFERENCE CATALOGS (tanpa company_id — disarankan pakai Cache)
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS ref_regional_wages (
  id TEXT PRIMARY KEY,
  year INTEGER NOT NULL,
  level TEXT NOT NULL, -- UMP | UMK
  province TEXT NOT NULL,
  region_name TEXT NOT NULL,
  amount INTEGER NOT NULL,
  decree_number TEXT,
  effective_date TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_ref_regional_wages_province ON ref_regional_wages(province, year);
CREATE INDEX IF NOT EXISTS idx_ref_regional_wages_level ON ref_regional_wages(level, year);

CREATE TABLE IF NOT EXISTS ref_master_items (
  id TEXT PRIMARY KEY,
  domain TEXT NOT NULL, -- pajak | bpjs | tunjangan | kota | level_posisi | fasilitas | kompetensi | sertifikasi | dokumen | dasar_ukur | provider_keuangan | jenis_karyawan | struktur_organisasi | kpi_umum | aturan_penggajian
  code TEXT,
  name TEXT NOT NULL,
  category TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  payload_json TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_ref_master_items_domain ON ref_master_items(domain, is_active, sort_order);

CREATE TABLE IF NOT EXISTS catalog_jobs (
  id TEXT PRIMARY KEY,
  industry_slug TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT,
  department TEXT,
  level TEXT,
  reports_to TEXT,
  summary TEXT,
  task_count INTEGER NOT NULL DEFAULT 0,
  kpi_count INTEGER NOT NULL DEFAULT 0,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_catalog_jobs_industry ON catalog_jobs(industry_slug);
CREATE INDEX IF NOT EXISTS idx_catalog_jobs_dept_level ON catalog_jobs(department, level);
CREATE INDEX IF NOT EXISTS idx_catalog_jobs_name ON catalog_jobs(name);

CREATE TABLE IF NOT EXISTS catalog_sops (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  version TEXT NOT NULL,
  objective TEXT,
  scope TEXT,
  owner_role TEXT,
  steps_json TEXT NOT NULL,
  raci_json TEXT,
  legal_refs_json TEXT,
  payload_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_catalog_sops_category ON catalog_sops(category);

CREATE TABLE IF NOT EXISTS catalog_regulations (
  id TEXT PRIMARY KEY,
  reg_type TEXT NOT NULL, -- UU | PP | ISO
  code TEXT,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  year INTEGER,
  status TEXT,
  summary TEXT,
  content_json TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_catalog_regulations_type_cat ON catalog_regulations(reg_type, category, sort_order);

CREATE TABLE IF NOT EXISTS catalog_pp_kemnaker_checklist (
  id TEXT PRIMARY KEY,
  category TEXT,
  title TEXT NOT NULL,
  description TEXT,
  legal_basis TEXT,
  is_mandatory INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  payload_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS catalog_ebook_chapters (
  id TEXT PRIMARY KEY,
  chapter_number INTEGER NOT NULL UNIQUE,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  icon_name TEXT,
  reading_time TEXT,
  summary TEXT,
  primary_path TEXT,
  subsection_count INTEGER NOT NULL DEFAULT 0,
  subsections_json TEXT NOT NULL, -- Ambil hanya saat detail bab dibuka (hemat rows/bytes read)
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_catalog_ebook_chapters_cat ON catalog_ebook_chapters(category, chapter_number);

CREATE TABLE IF NOT EXISTS catalog_ebook_formulas (
  id TEXT PRIMARY KEY,
  chapter_id TEXT,
  category TEXT,
  title TEXT NOT NULL,
  expression TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (chapter_id) REFERENCES catalog_ebook_chapters(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS catalog_ebook_glossary (
  id TEXT PRIMARY KEY,
  term TEXT NOT NULL,
  category TEXT,
  definition TEXT NOT NULL,
  payload_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS catalog_ebook_faqs (
  id TEXT PRIMARY KEY,
  category TEXT,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS catalog_assessment_packages (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE,
  title TEXT NOT NULL,
  short_description TEXT,
  full_description TEXT,
  category TEXT,
  duration_minutes INTEGER NOT NULL DEFAULT 30,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS catalog_assessment_questions (
  id TEXT PRIMARY KEY,
  bank_slug TEXT NOT NULL, -- disc | cognitive | sjt | english | leadership
  category TEXT NOT NULL,
  difficulty TEXT,
  question_text TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_catalog_assessment_q_bank ON catalog_assessment_questions(bank_slug, category);

CREATE TABLE IF NOT EXISTS catalog_document_templates (
  id TEXT PRIMARY KEY,
  doc_type TEXT NOT NULL, -- ALLOWANCE | CONTRACT | LETTER
  category TEXT,
  title TEXT NOT NULL,
  subtitle TEXT,
  icon_key TEXT,
  badge TEXT,
  payload_json TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_catalog_doc_templates_type ON catalog_document_templates(doc_type, category, sort_order);

CREATE TABLE IF NOT EXISTS catalog_prompts (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  page_name TEXT NOT NULL,
  route_path TEXT NOT NULL,
  core_visual_id TEXT NOT NULL,
  core_visual_en TEXT NOT NULL,
  screenshot_recommendations_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_catalog_prompts_category ON catalog_prompts(category);

CREATE TABLE IF NOT EXISTS catalog_promo_tiers (
  id TEXT PRIMARY KEY,
  section_type TEXT NOT NULL, -- tier | module | comparison | training | faq | tab
  sort_order INTEGER NOT NULL DEFAULT 0,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_catalog_promo_section ON catalog_promo_tiers(section_type, sort_order);

-- -----------------------------------------------------------------------------
-- 3. HRIS CORE TENANT TABLES (eks Dexie IndexedDB — wajib company_id)
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS departments (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  name TEXT NOT NULL,
  code TEXT,
  description TEXT,
  parent_id TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_departments_company ON departments(company_id, deleted_at);

CREATE TABLE IF NOT EXISTS positions (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  department_id TEXT,
  name TEXT NOT NULL,
  level TEXT,
  grade_id TEXT,
  base_salary_min INTEGER,
  base_salary_max INTEGER,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_positions_company_dept ON positions(company_id, department_id, deleted_at);

CREATE TABLE IF NOT EXISTS employees (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  employee_code TEXT NOT NULL, -- NIK internal (employeeId di UI)
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  department_id TEXT,
  position_id TEXT,
  employment_type TEXT, -- PKWTT | PKWT | Freelance | Magang | dll.
  status TEXT NOT NULL DEFAULT 'Active', -- Active | Inactive | Resigned | Probation
  join_date TEXT,
  end_date TEXT,
  birth_date TEXT,
  gender TEXT,
  ptkp_status TEXT,
  npwp TEXT,
  base_salary REAL NOT NULL DEFAULT 0,
  bank_name TEXT,
  bank_account_number TEXT,
  bank_account_holder TEXT,
  avatar_url TEXT,
  address_json TEXT,
  tax_profile_json TEXT,
  bpjs_kesehatan_json TEXT,
  bpjs_ketenagakerjaan_json TEXT,
  allowances_json TEXT,
  documents_json TEXT,
  emergency_contact_json TEXT,
  extra_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
  FOREIGN KEY (position_id) REFERENCES positions(id) ON DELETE SET NULL,
  UNIQUE (company_id, employee_code)
);

CREATE INDEX IF NOT EXISTS idx_employees_company_status ON employees(company_id, status, deleted_at);
CREATE INDEX IF NOT EXISTS idx_employees_company_dept ON employees(company_id, department_id);
CREATE INDEX IF NOT EXISTS idx_employees_company_pos ON employees(company_id, position_id);

CREATE TABLE IF NOT EXISTS salary_history (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  employee_id TEXT NOT NULL,
  effective_date TEXT NOT NULL,
  previous_salary REAL,
  new_salary REAL NOT NULL,
  reason TEXT,
  approved_by TEXT,
  payload_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_salary_history_emp ON salary_history(company_id, employee_id, effective_date);

CREATE TABLE IF NOT EXISTS attendance (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  employee_id TEXT NOT NULL,
  date TEXT NOT NULL, -- YYYY-MM-DD
  status TEXT NOT NULL, -- Present | Late | Absent | Leave | Sick | Permission | WFH | Holiday | Off
  check_in TEXT,
  check_out TEXT,
  shift_id TEXT,
  late_minutes INTEGER NOT NULL DEFAULT 0,
  early_leave_minutes INTEGER NOT NULL DEFAULT 0,
  overtime_minutes INTEGER NOT NULL DEFAULT 0,
  work_duration_minutes INTEGER NOT NULL DEFAULT 0,
  source TEXT, -- manual | qr_scan | self_gps | import
  verification_status TEXT,
  location_json TEXT,
  notes TEXT,
  payload_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  UNIQUE (company_id, employee_id, date)
);

CREATE INDEX IF NOT EXISTS idx_attendance_company_date ON attendance(company_id, date, status);
CREATE INDEX IF NOT EXISTS idx_attendance_emp_date ON attendance(company_id, employee_id, date);

CREATE TABLE IF NOT EXISTS shift_schedules (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  employee_id TEXT NOT NULL,
  date TEXT NOT NULL, -- YYYY-MM-DD
  shift_id TEXT,
  shift_name TEXT,
  is_off INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  payload_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  UNIQUE (company_id, employee_id, date)
);

CREATE INDEX IF NOT EXISTS idx_shift_schedules_date ON shift_schedules(company_id, date);

CREATE TABLE IF NOT EXISTS shift_swaps (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  swap_type TEXT NOT NULL,
  requester_employee_id TEXT NOT NULL,
  target_employee_id TEXT,
  status TEXT NOT NULL DEFAULT 'Pending',
  requester_date TEXT,
  target_date TEXT,
  reason TEXT,
  payload_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (requester_employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_shift_swaps_company_status ON shift_swaps(company_id, status);

CREATE TABLE IF NOT EXISTS extra_shifts (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  employee_id TEXT NOT NULL,
  work_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Approved',
  shift_id TEXT,
  overtime_hours REAL NOT NULL DEFAULT 0,
  payload_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_extra_shifts_company_date ON extra_shifts(company_id, work_date, status);

CREATE TABLE IF NOT EXISTS leave_policies (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  code TEXT,
  name TEXT NOT NULL,
  category TEXT,
  default_quota INTEGER NOT NULL DEFAULT 0,
  is_paid INTEGER NOT NULL DEFAULT 1,
  is_active INTEGER NOT NULL DEFAULT 1,
  payload_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_leave_policies_company ON leave_policies(company_id, is_active);

CREATE TABLE IF NOT EXISTS employee_leave_quotas (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  employee_id TEXT NOT NULL,
  policy_id TEXT,
  year INTEGER NOT NULL,
  total_days REAL NOT NULL DEFAULT 0,
  used_days REAL NOT NULL DEFAULT 0,
  carry_over_days REAL NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (policy_id) REFERENCES leave_policies(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_leave_quotas_emp_year ON employee_leave_quotas(company_id, employee_id, year);

CREATE TABLE IF NOT EXISTS leaves (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  employee_id TEXT NOT NULL,
  leave_type TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  total_days REAL NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'Pending', -- Pending | Approved | Rejected | Cancelled
  reason TEXT,
  approved_by TEXT,
  approved_at TEXT,
  attachment_url TEXT,
  payload_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_leaves_company_status ON leaves(company_id, status, start_date);
CREATE INDEX IF NOT EXISTS idx_leaves_emp_dates ON leaves(company_id, employee_id, start_date, end_date);

CREATE TABLE IF NOT EXISTS payroll_periods (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  name TEXT NOT NULL,
  month INTEGER NOT NULL,
  year INTEGER NOT NULL,
  start_date TEXT,
  end_date TEXT,
  status TEXT NOT NULL DEFAULT 'Draft', -- Draft | Processed | Finalized | Paid
  total_gross REAL NOT NULL DEFAULT 0,
  total_deductions REAL NOT NULL DEFAULT 0,
  total_net REAL NOT NULL DEFAULT 0,
  employee_count INTEGER NOT NULL DEFAULT 0,
  payload_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  UNIQUE (company_id, year, month)
);

CREATE TABLE IF NOT EXISTS payroll_records (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  payroll_period_id TEXT NOT NULL,
  employee_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Draft',
  base_salary REAL NOT NULL DEFAULT 0,
  total_allowances REAL NOT NULL DEFAULT 0,
  overtime_pay REAL NOT NULL DEFAULT 0,
  gross_salary REAL NOT NULL DEFAULT 0,
  bpjs_employee REAL NOT NULL DEFAULT 0,
  bpjs_employer REAL NOT NULL DEFAULT 0,
  pph21_amount REAL NOT NULL DEFAULT 0,
  late_deduction REAL NOT NULL DEFAULT 0,
  other_deductions REAL NOT NULL DEFAULT 0,
  total_deductions REAL NOT NULL DEFAULT 0,
  net_salary REAL NOT NULL DEFAULT 0,
  breakdown_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (payroll_period_id) REFERENCES payroll_periods(id) ON DELETE CASCADE,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  UNIQUE (payroll_period_id, employee_id)
);

CREATE INDEX IF NOT EXISTS idx_payroll_records_period ON payroll_records(company_id, payroll_period_id);
CREATE INDEX IF NOT EXISTS idx_payroll_records_emp ON payroll_records(company_id, employee_id);

CREATE TABLE IF NOT EXISTS payroll_rules (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  origin TEXT NOT NULL DEFAULT 'custom', -- master | custom
  status TEXT NOT NULL DEFAULT 'active',
  calculation_model TEXT,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_payroll_rules_company ON payroll_rules(company_id, category, status);

CREATE TABLE IF NOT EXISTS regulatory_sources (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS salary_grades (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  level_order INTEGER NOT NULL DEFAULT 1,
  min_salary INTEGER NOT NULL DEFAULT 0,
  mid_salary INTEGER NOT NULL DEFAULT 0,
  max_salary INTEGER NOT NULL DEFAULT 0,
  payload_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_salary_grades_company ON salary_grades(company_id, level_order);

CREATE TABLE IF NOT EXISTS kpi_templates (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT,
  is_general INTEGER NOT NULL DEFAULT 1,
  minimum_score REAL NOT NULL DEFAULT 0,
  weight REAL NOT NULL DEFAULT 0,
  measurement_base TEXT,
  description TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_kpi_templates_company ON kpi_templates(company_id, is_general);

CREATE TABLE IF NOT EXISTS kpi_periods (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  name TEXT NOT NULL,
  month INTEGER NOT NULL,
  year INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open',
  payload_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_kpi_periods_company ON kpi_periods(company_id, year, month);

CREATE TABLE IF NOT EXISTS kpi_results (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  period_id TEXT NOT NULL,
  employee_id TEXT NOT NULL,
  template_id TEXT,
  final_score REAL NOT NULL DEFAULT 0,
  grade TEXT,
  items_json TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (period_id) REFERENCES kpi_periods(id) ON DELETE CASCADE,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_kpi_results_period_emp ON kpi_results(company_id, period_id, employee_id);

CREATE TABLE IF NOT EXISTS company_settings (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  setting_key TEXT NOT NULL, -- attendanceConfig | moduleConfig | salaryGradingConfig | kpiConfig | general
  value_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  UNIQUE (company_id, setting_key)
);

-- -----------------------------------------------------------------------------
-- 4. REKRUTMEN & LEGAL USER TABLES (eks localStorage — wajib company_id)
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS vacancies (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  job_title TEXT NOT NULL,
  department TEXT,
  location TEXT,
  employment_type TEXT,
  status TEXT NOT NULL DEFAULT 'Open',
  deadline_date TEXT,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_vacancies_company_status ON vacancies(company_id, status, deleted_at);

CREATE TABLE IF NOT EXISTS candidates (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  vacancy_id TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  status TEXT NOT NULL DEFAULT 'New',
  ats_score REAL,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (vacancy_id) REFERENCES vacancies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_candidates_vacancy ON candidates(company_id, vacancy_id, status);

CREATE TABLE IF NOT EXISTS candidate_evaluations (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  candidate_id TEXT NOT NULL,
  vacancy_id TEXT,
  decision_status TEXT NOT NULL DEFAULT 'Dalam Evaluasi',
  screening_score REAL,
  assessment_score REAL,
  interview_score REAL,
  weighted_score REAL,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_candidate_eval_company ON candidate_evaluations(company_id, candidate_id);

CREATE TABLE IF NOT EXISTS interview_records (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  candidate_id TEXT NOT NULL,
  interview_stage TEXT,
  interviewer_name TEXT,
  interview_date TEXT,
  recommendation TEXT,
  calculated_score REAL,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_interview_records_company ON interview_records(company_id, candidate_id);

CREATE TABLE IF NOT EXISTS custom_assessment_packages (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  slug TEXT,
  title TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 30,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS custom_assessment_questions (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  category TEXT NOT NULL,
  question_text TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS saved_contracts (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  contract_number TEXT,
  contract_type TEXT NOT NULL,
  employee_name TEXT,
  status TEXT DEFAULT 'Draft',
  signing_date TEXT,
  start_date TEXT,
  end_date TEXT,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_saved_contracts_company ON saved_contracts(company_id, contract_type, deleted_at);

CREATE TABLE IF NOT EXISTS saved_letters (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  letter_number TEXT,
  letter_type TEXT NOT NULL,
  title TEXT NOT NULL,
  employee_name TEXT,
  issue_date TEXT,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_saved_letters_company ON saved_letters(company_id, letter_type, deleted_at);

CREATE TABLE IF NOT EXISTS custom_job_desks (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT,
  department TEXT,
  level TEXT,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_custom_job_desks_company ON custom_job_desks(company_id, deleted_at);

CREATE TABLE IF NOT EXISTS custom_sops (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  code TEXT NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  version TEXT,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_custom_sops_company ON custom_sops(company_id, category, deleted_at);

CREATE TABLE IF NOT EXISTS sop_checklist_progress (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  sop_id TEXT NOT NULL,
  progress_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  UNIQUE (company_id, sop_id)
);

-- -----------------------------------------------------------------------------
-- 5. GENERAL AFFAIRS (GA) TENANT TABLES + NORMALIZED HISTORY TABLES
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS ga_assets (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  asset_code TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  brand_model TEXT,
  serial_number TEXT,
  purchase_date TEXT,
  purchase_cost INTEGER NOT NULL DEFAULT 0,
  current_value INTEGER NOT NULL DEFAULT 0,
  condition TEXT NOT NULL DEFAULT 'BAIK',
  status TEXT NOT NULL DEFAULT 'TERSEDIA',
  location TEXT,
  assigned_employee_name TEXT,
  assigned_department TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  UNIQUE (company_id, asset_code)
);

CREATE INDEX IF NOT EXISTS idx_ga_assets_company_status ON ga_assets(company_id, category, status, deleted_at);

CREATE TABLE IF NOT EXISTS ga_supplies (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  unit TEXT NOT NULL,
  current_stock INTEGER NOT NULL DEFAULT 0,
  min_stock_level INTEGER NOT NULL DEFAULT 0,
  unit_price INTEGER NOT NULL DEFAULT 0,
  location TEXT,
  last_restock_date TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ga_supplies_company ON ga_supplies(company_id, category, deleted_at);

CREATE TABLE IF NOT EXISTS ga_purchase_requests (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  pr_number TEXT NOT NULL,
  title TEXT NOT NULL,
  requester_name TEXT NOT NULL,
  department TEXT,
  request_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'MENUNGGU_APPROVAL',
  estimated_total INTEGER NOT NULL DEFAULT 0,
  approved_by TEXT,
  approved_date TEXT,
  items_json TEXT NOT NULL,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ga_pr_company_status ON ga_purchase_requests(company_id, status, deleted_at);

CREATE TABLE IF NOT EXISTS ga_maintenance_schedules (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  title TEXT NOT NULL,
  facility_type TEXT NOT NULL,
  location TEXT,
  asset_code_or_unit TEXT,
  scheduled_date TEXT NOT NULL,
  next_due_date TEXT,
  last_done_date TEXT,
  frequency TEXT NOT NULL,
  technician_vendor TEXT,
  pic_name TEXT,
  estimated_cost INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'TERJADWAL',
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ga_maint_sched_company ON ga_maintenance_schedules(company_id, status, next_due_date);

CREATE TABLE IF NOT EXISTS ga_service_records (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  schedule_id TEXT NOT NULL,
  service_date TEXT NOT NULL,
  action_type TEXT NOT NULL,
  title TEXT NOT NULL,
  technician_vendor TEXT,
  actual_cost INTEGER,
  next_scheduled_date TEXT,
  parts_replaced TEXT,
  findings TEXT,
  pic_name TEXT,
  status_after TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (schedule_id) REFERENCES ga_maintenance_schedules(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ga_service_records_sched ON ga_service_records(schedule_id, service_date);

CREATE TABLE IF NOT EXISTS ga_room_bookings (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  room_name TEXT NOT NULL,
  purpose TEXT NOT NULL,
  booked_by TEXT NOT NULL,
  department TEXT,
  booking_date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  participants_count INTEGER,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ga_room_bookings_date ON ga_room_bookings(company_id, booking_date);

CREATE TABLE IF NOT EXISTS ga_maintenance_tickets (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  ticket_number TEXT NOT NULL,
  title TEXT NOT NULL,
  reporter_name TEXT NOT NULL,
  department TEXT,
  location TEXT,
  priority TEXT NOT NULL DEFAULT 'MEDIUM',
  status TEXT NOT NULL DEFAULT 'OPEN',
  assigned_staff TEXT,
  cost INTEGER,
  description TEXT,
  resolution_notes TEXT,
  resolved_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ga_tickets_company_status ON ga_maintenance_tickets(company_id, status, priority);

CREATE TABLE IF NOT EXISTS ga_ticket_records (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  ticket_id TEXT NOT NULL,
  recorded_at TEXT NOT NULL,
  action_type TEXT NOT NULL,
  title TEXT NOT NULL,
  actor_name TEXT,
  cost INTEGER,
  notes TEXT,
  status_after TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (ticket_id) REFERENCES ga_maintenance_tickets(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ga_ticket_records_ticket ON ga_ticket_records(ticket_id, recorded_at);

CREATE TABLE IF NOT EXISTS ga_vendors (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  company_name TEXT NOT NULL,
  category TEXT NOT NULL,
  contact_person TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  payment_terms TEXT,
  contract_start_date TEXT,
  contract_end_date TEXT,
  contract_status TEXT NOT NULL DEFAULT 'AKTIF',
  rating INTEGER NOT NULL DEFAULT 5,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ga_vendors_company ON ga_vendors(company_id, contract_status, deleted_at);

CREATE TABLE IF NOT EXISTS ga_permits (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  permit_number TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  issuer TEXT,
  issued_date TEXT,
  expiry_date TEXT NOT NULL,
  five_year_plate_expiry TEXT,
  stnk_tax_type TEXT, -- TAHUNAN | LIMA_TAHUNAN
  vehicle_asset_id TEXT,
  vehicle_plate TEXT,
  vehicle_name TEXT,
  pic_name TEXT,
  annual_cost INTEGER,
  status TEXT NOT NULL DEFAULT 'AKTIF',
  document_file_url TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (vehicle_asset_id) REFERENCES ga_assets(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_ga_permits_company_expiry ON ga_permits(company_id, expiry_date, category);

CREATE TABLE IF NOT EXISTS ga_permit_records (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  permit_id TEXT NOT NULL,
  recorded_at TEXT NOT NULL,
  action_type TEXT NOT NULL,
  title TEXT NOT NULL,
  previous_expiry_date TEXT,
  new_expiry_date TEXT,
  cost INTEGER,
  pic_name TEXT,
  vendor_or_agency TEXT,
  receipt_or_sk_number TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (permit_id) REFERENCES ga_permits(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ga_permit_records_permit ON ga_permit_records(permit_id, recorded_at);

CREATE TABLE IF NOT EXISTS ga_guests (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  visitor_name TEXT NOT NULL,
  origin_company TEXT,
  phone TEXT,
  purpose TEXT,
  host_employee_name TEXT,
  visitor_pass_number TEXT,
  check_in_time TEXT NOT NULL,
  check_out_time TEXT,
  status TEXT NOT NULL DEFAULT 'CHECKED_IN',
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ga_guests_company_status ON ga_guests(company_id, status, check_in_time);

CREATE TABLE IF NOT EXISTS ga_mails (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  mail_type TEXT NOT NULL, -- SURAT_MASUK | SURAT_KELUAR | PAKET_EKSPEDISI
  reference_number TEXT,
  subject TEXT NOT NULL,
  sender TEXT,
  recipient TEXT,
  courier TEXT,
  logged_date TEXT NOT NULL,
  received_status TEXT NOT NULL DEFAULT 'DITERIMA_RESEPSIONIS',
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  deleted_at TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ga_mails_company_date ON ga_mails(company_id, logged_date, mail_type);

-- -----------------------------------------------------------------------------
-- 6. PREFERENCES, PROMO ORDERS & OFFLINE SYNC TOMBSTONES
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS user_preferences (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  pref_key TEXT NOT NULL,
  value_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE (user_id, pref_key)
);

CREATE TABLE IF NOT EXISTS promo_orders (
  id TEXT PRIMARY KEY,
  invoice_number TEXT NOT NULL UNIQUE,
  company_id TEXT,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  company_name TEXT NOT NULL,
  billing_mode TEXT NOT NULL,
  total_amount INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'PENDING',
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS deleted_entity_log (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  deleted_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_deleted_entity_company ON deleted_entity_log(company_id, entity_type, deleted_at);

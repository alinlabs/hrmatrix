# Rencana Migrasi Data HRMatrix ke Cloudflare D1

Dokumen ini adalah peta jalan bertahap (*phased roadmap*) untuk mempersiapkan seluruh data teks dan penyimpanan lokal **HRMatrix Indonesia** agar siap dimigrasikan ke **Cloudflare D1 (SQLite)** secara aman, terstruktur, dan tanpa merusak fitur yang sudah berjalan (*zero-downtime refactoring*).

> **Prinsip Utama:**
> 1. **Bertahap & selalu bisa di-build** — setiap fase selesai harus lolos `npm run build` dan `npm run lint`.
> 2. **Re-export sementara (*compatibility shim*)** — saat memindahkan file data dari `src/pages/` ke `src/data/`, pertahankan *re-export* sementara di file lama bila banyak konsumen, lalu hapus setelah seluruh import diperbarui.
> 3. **Murni *JSON-serializable*** — semua file di `src/data/` wajib bebas dari `react`, JSX, komponen `lucide-react`, atau fungsi *runtime* agar bisa langsung di-seed ke SQLite/D1 lewat Node/Wrangler.
> 4. **Abstraksi `async` sebelum backend** — seluruh akses `localStorage` yang sinkron dibungkus ke `Promise` melalui layer repository sebelum endpoint Cloudflare Workers dibuat.

---

## Ringkasan Audit Data Saat Ini

Total aset data teks & katalog di repositori saat ini mencapai **±4,1 MB** yang masih tercampur antara `src/data/` dan `src/pages/`.

### 1. Data Referensi & Katalog Statis (Read-Heavy)

| Domain | Lokasi Saat Ini | Perkiraan Ukuran | Target Lokasi Baru | Catatan Khusus |
| :--- | :--- | ---: | :--- | :--- |
| Katalog Pekerjaan (~50 industri) | `src/data/jobs/*` | ~1,9 MB | `src/data/catalogs/jobs/` | Kandidat utama *lazy/paginated query* di D1 |
| Master Referensi Global | `src/data/master/*` | ~177 KB | `src/data/master/` | Tetap di `src/data/master/` (UMP/UMK, pajak, BPJS, kota, dll.) |
| Pustaka Prompt HR | `src/pages/prompt/prompt-data.ts` | ~592 KB | `src/data/catalogs/prompt/` | File tunggal terbesar di `src/pages/` |
| E-Book HRMatrix (Bab 1–12 & Rumus) | `src/pages/ebook/bab-*.ts`, `ebook-data.ts`, `ebook-formulas.ts` | ~389 KB | `src/data/catalogs/ebook/` | Pisahkan dari file animasi `.tsx` |
| Regulasi, PP & Standar ISO | `src/pages/regulasi/{regulation,company-regulation,iso-standards}-data.ts` | ~106 KB | `src/data/catalogs/regulasi/` | Total folder `regulasi` ~216 KB termasuk komponen |
| SOP & Workflow | `src/pages/sop/data/*.ts`, `sop-data.ts` | ~141 KB | `src/data/catalogs/sop/` | 4 file kategori (`hr`, `finance-legal`, `it-ga-audit`, `ops-supply-sales`) |
| Template Kontrak Kerja | `src/pages/kontrak/contract-templates.ts` | ~111 KB | `src/data/catalogs/templates/contracts.ts` | Murni teks klausul |
| Template Surat Resmi | `src/pages/surat/letter-templates.ts` | ~15 KB | `src/data/catalogs/templates/letters.ts` | Murni teks template |
| Template Tunjangan | `src/pages/kompensasi/templates-tunjangan.ts` | ~22 KB | `src/data/catalogs/templates/allowances.ts` | **⚠️ Mengimpor `react` & `lucide-react` — wajib dibersihkan** |
| Katalog Job Desk | `src/pages/job-desk/compensation-catalog.ts`, `qualification-options.ts` | ~42 KB | `src/data/catalogs/job-desk/` | Referensi kualifikasi & kompensasi |
| Bank Soal & Paket Asesmen | `src/pages/assessment/banks/*`, `test-packages-data.ts` | ~56 KB | `src/data/catalogs/assessment/` | 5 bank soal (`tpa`, `disc`, `sjt`, `leadership`, `english`) |
| Data Paket & Harga Promo | `src/pages/promo/promo-data.ts` | ~43 KB | `src/data/catalogs/promo/` | Bisa dikelola dinamis dari D1 atau KV |

### 2. Data Demo / Seed

| Domain | Lokasi Saat Ini | Perkiraan Ukuran | Target Lokasi Baru |
| :--- | :--- | ---: | :--- |
| Sample DB HRIS & Generator | `src/data/sample-db/*` | ~405 KB | `src/data/seeds/hris/` |
| Sample Data General Affairs | `src/pages/ga/ga-data.ts` | ~30 KB | `src/data/seeds/ga-data.ts` |

### 3. Penyimpanan Data User Saat Ini (Terbelah Dua)

#### A. IndexedDB via Dexie (`src/db/database.ts` — 19 tabel, sudah `async`)
`company`, `employees`, `departments`, `positions`, `attendance`, `payrollPeriods`, `payrollRecords`, `settings`, `leaves`, `kpiTemplates`, `kpiResults`, `kpiPeriods`, `salaryHistory`, `regulatorySources`, `payrollRules`, `shiftSchedules`, `shiftSwaps`, `extraShifts`, `deletedEntityIds`.

#### B. `localStorage` (Tersebar di halaman & service — masih **sinkron**)
* `src/pages/ga/ga-storage.ts` (10 entitas: assets, supplies, purchase requests, maintenance schedules, room bookings, tickets, vendors, permits, guests, mails)
* `src/pages/assessment/assessment-storage.ts` (`hrmatrix_assessment_*`)
* `src/pages/evaluation/evaluation-storage.ts` (`hrmatrix_candidate_evaluations_v1`, `hrmatrix_evaluation_weights_v1`)
* `src/pages/interview/interview-storage.ts` (`hrmatrix_interview_records_v1`)
* `src/pages/job-desk/storage-helper.ts` (`job_desk_custom_templates_v2`, `job_desk_deleted_template_ids_v1`)
* `src/pages/kontrak/contract-storage.ts` (`hr_matrix_saved_contracts_v1`)
* `src/pages/lowongan/storage-helper.ts` (`hrmatrix_vacancies_records_v1`, prefix kandidat per lowongan)
* `src/pages/sop/sop-storage.ts` (custom SOP & progress checklist)
* `src/pages/surat/letter-storage.ts` (`hrmatrix_saved_official_letters`)
* `src/pages/promo/promo-order-helper.ts` (riwayat order promo)
* `src/services/module-config-service.ts` (`hrmatrix_app_modules_config_v1`)
* `src/services/salary-grade-service.ts` (`hrmatrix_salary_grading_config_v1`)
* **Preferensi/UI lokal (tetap boleh di `localStorage` browser):**
  * `hrmatrix_onboarding_completed`, `hrmatrix_ebook_read`, `hrmatrix_mypresensi_code`, `hrmatrix_mypresensi_village`, `kpi_scoring_mode`, `kpi_grade_strategy` *(opsional dipindah ke tabel `user_preferences` bila sudah ada autentikasi)*.

#### ⚠️ Temuan Inkonsistensi Akses Langsung `localStorage`
Saat audit ditemukan beberapa komponen yang membaca `localStorage` secara langsung tanpa lewat helper/storage-nya:
1. `src/pages/dashboard/index.tsx` membaca langsung `'hr_matrix_saved_contracts_v1'` dan `'hrmatrix_saved_official_letters'`.
2. `src/pages/dashboard/recent-employees.tsx` membaca `'hrmatrix_custom_job_templates'` (berbeda dengan key resmi `'job_desk_custom_templates_v2'`).
3. `src/pages/lowongan/modal-buat-lowongan.tsx` membaca langsung `'job_desk_custom_templates_v2'`.

---

## Target Arsitektur Folder

```text
src/
├── data/
│   ├── master/               # Referensi global (pajak, BPJS, UMP/UMK, kota, struktur)
│   ├── catalogs/             # Seluruh data teks statis & template (murni serializable)
│   │   ├── assessment/
│   │   ├── ebook/
│   │   ├── job-desk/
│   │   ├── jobs/
│   │   ├── promo/
│   │   ├── prompt/
│   │   ├── regulasi/
│   │   ├── sop/
│   │   └── templates/        # contracts, letters, allowances
│   ├── seeds/                # Data demo untuk /demo & seeding awal D1
│   │   ├── hris/             # (eks src/data/sample-db/)
│   │   └── ga-data.ts
│   └── seo-routes.ts         # Konfigurasi SEO rute (tetap di frontend/edge)
├── repositories/             # Interface & implementasi akses data ASYNC
│   ├── types.ts              # Kontrak interface repository & DataSourceMode ('local' | 'd1')
│   ├── local/                # Adapter Dexie + localStorage (mode offline/PWA/demo)
│   ├── remote/               # Adapter HTTP fetch('/api/...') ke Cloudflare Workers + D1
│   └── index.ts              # Factory selector berdasarkan environment / mode login
├── db/
│   └── database.ts           # Dexie schema (cache offline & local-first fallback)
└── pages/                    # Murni UI, hooks, dan interaksi tampilan

# Folder baru saat Fase D1 dimulai:
worker/ (atau functions/api/) # Cloudflare Workers / Pages Functions (Hono / router ringan)
db/
├── schema.ts                 # Skema Drizzle ORM untuk Cloudflare D1 (SQLite)
├── migrations/               # File SQL migrasi (0001_init.sql, dst.)
└── seeds/                    # Script Node/TS generator SQL seed dari src/data/
```

---

## Rencana Eksekusi Bertahap

### Fase 0 — Standarisasi & Hygiene Awal (Persiapan Aman)
**Tujuan:** Menetapkan aturan tipe data, memperbaiki akses `localStorage` liar, dan membersihkan data non-serializable sebelum memindahkan file.

- [x] **0.1** Bersihkan `src/pages/kompensasi/templates-tunjangan.ts` dari import `react` dan `lucide-react` — ganti `icon: React.ElementType` menjadi `iconKey: AllowanceTemplateIconKey` (string serializable). *(Catatan: `modal-template-tunjangan.tsx` memilih ikon sendiri secara dinamis sehingga tampilan UI 100% identik.)*
- [x] **0.2** Audit ulang seluruh file `*-data.ts`, `*-templates.ts`, `bab-*.ts` untuk memastikan tidak ada fungsi/JSX/class instance tersembunyi — dilengkapi unit test otomatis `src/data/data-serializability.test.ts` (4/4 lolos).
- [x] **0.3** Rapikan akses `localStorage` langsung dengan menambahkan `src/data/storage-keys.ts` (`LOCAL_STORAGE_KEYS` + `readStorageArrayRaw` murni tanpa *auto-seeding* & tanpa menambah ukuran bundle):
  - `src/pages/dashboard/index.tsx` -> gunakan `readStorageArrayRaw` dengan key kanonis (`CONTRACTS`, `OFFICIAL_LETTERS`) dan sinkronkan key di `contract-storage.ts` & `letter-storage.ts`.
  - `src/pages/dashboard/recent-employees.tsx` -> gunakan `getStoredCustomTemplates()` (`job_desk_custom_templates_v2`) dengan fallback aman untuk key lama `hrmatrix_custom_job_templates`.
  - `src/pages/lowongan/modal-buat-lowongan.tsx` -> gunakan `getStoredCustomTemplates()` dari `src/pages/job-desk/storage-helper.ts`.
- [x] **0.4** Audit tipe data domain bersama (`src/types` & `types.ts` per modul data): seluruh file data statis terverifikasi bebas *import* `react`/`lucide-react`/`motion`/`dexie` dan bebas global `window`/`document`/`localStorage`. *(Pemindahan file tipe lanjutan dilakukan saat pemindahan masing-masing modul di Fase 1 agar tidak ada duplikasi.)*
- [x] **0.5** Verifikasi: unit test serializability, `npm run lint`, & `npm run build` hijau.

---

### Fase 1 — Konsolidasi Data Statis & Seed ke `src/data/`
**Tujuan:** Menyatukan seluruh sumber data teks ke satu pintu (`src/data/`) tanpa merusak import yang ada. Eksekusi **per kelompok kecil** (commit terpisah per modul agar mudah di-rollback).

- [x] **1.1 Prompt & Promo**
  - Pindahkan `src/pages/prompt/prompt-data.ts` -> `src/data/catalogs/prompt/index.ts`.
  - Pindahkan `src/pages/promo/promo-data.ts` -> `src/data/catalogs/promo/index.ts`.
- [x] **1.2 Template Dokumen & Tunjangan**
  - Pindahkan `contract-templates.ts` -> `src/data/catalogs/templates/contracts.ts`.
  - Pindahkan `letter-templates.ts` -> `src/data/catalogs/templates/letters.ts`.
  - Pindahkan `templates-tunjangan.ts` -> `src/data/catalogs/templates/allowances.ts`.
- [x] **1.3 SOP & Regulasi (Legal Affairs)**
  - Pindahkan `src/pages/sop/data/*` & `sop-data.ts` -> `src/data/catalogs/sop/` (`index.ts` + 4 file kategori).
  - Pindahkan `src/pages/regulasi/{regulation,company-regulation,iso-standards}-data.ts` -> `src/data/catalogs/regulasi/`.
- [x] **1.4 E-Book HRMatrix**
  - Pindahkan `bab-1` s/d `bab-12`, `ebook-data.ts`, `ebook-formulas.ts` -> `src/data/catalogs/ebook/`.
  - File `.tsx` (animasi & komponen cover) tetap di `src/pages/ebook/`.
- [x] **1.5 Rekrutmen (Asesmen & Job Desk)**
  - Pindahkan `src/pages/assessment/banks/*` & `test-packages-data.ts` -> `src/data/catalogs/assessment/`.
  - Pindahkan `src/pages/job-desk/compensation-catalog.ts` & `qualification-options.ts` -> `src/data/catalogs/job-desk/`.
- [x] **1.6 Rapikan `jobs/` & `seeds/`**
  - Pindahkan `src/data/jobs/` -> `src/data/catalogs/jobs/`.
  - Pindahkan `src/data/sample-db/` -> `src/data/seeds/hris/` dan `src/pages/ga/ga-data.ts` -> `src/data/seeds/ga-data.ts`.
- [x] **1.7 Hapus *re-export* sementara** — seluruh 213 import di 163 file diperbarui langsung ke path baru tanpa menyisakan shim/folder kosong.
- [x] **1.8 Verifikasi:** `vite.config.ts` (`manualChunks`), `phone-indonesia.test.ts`, & `data-serializability.test.ts` diperbarui; seluruh 39 unit test, `npm run lint`, dan `npm run build` hijau.

---

### Fase 2 — Abstraksi Repository Layer (`async`)
**Tujuan:** Memisahkan komponen UI dari detail penyimpanan (`localStorage` / Dexie / file statis) agar nanti cukup menukar adapter ke HTTP API D1.

- [x] **2.1** Buat kontrak interface dasar di `src/repositories/types.ts` (`AsyncCrudRepository`, `PaginatedResult`, `ListQueryOptions`, `EbookChapterSummary`, `paginateItems`) + `src/repositories/config.ts` (resolver `VITE_DATA_SOURCE` & override *feature flag* per modul) + `src/repositories/remote/http-client.ts` (`apiRequest`, `buildApiUrl`, `RepositoryApiError` siap Cloudflare Workers).
- [x] **2.2** Buat **Catalog Repositories** (read-only `async` + *dynamic import* agar tidak membengkakkan bundle awal) di `src/repositories/local/catalog-repositories.ts` untuk seluruh 9 domain:
  - `jobsCatalogRepository` (lite index, pencarian & pagination)
  - `masterCatalogRepository` (UMP/UMK, pajak, BPJS, kota, tunjangan)
  - `sopCatalogRepository` (list, filter kategori, search, getById)
  - `regulationCatalogRepository` (UU, PP + checklist Kemnaker, ISO)
  - `ebookCatalogRepository` (**`listChapterSummaries()` metadata-only terpisah dari `getChapterById()`** + rumus, glosarium, FAQ, referensi regulasi)
  - `assessmentCatalogRepository` (paket & bank soal terpadu)
  - `templateCatalogRepository` (tunjangan, kategori & preset kontrak)
  - `promptCatalogRepository` (kategori, aspect ratio, search & pagination) & `promoCatalogRepository`
- [x] **2.3** Konversi **9 modul `localStorage` sinkron** menjadi **Repository `async`** di `src/repositories/local/storage-repositories.ts` (tetap kompatibel dengan key lama & custom event `hrmatrix_ga_update`, lengkap dengan `listRaw()` non-seeding untuk kontrak & surat):
  - `gaRepository` (10 entitas lengkap)
  - `contractRepository` & `letterRepository`
  - `vacancyRepository` (lowongan & kandidat)
  - `evaluationRepository` & `interviewRepository`
  - `assessmentStorageRepository`
  - `jobDeskStorageRepository`
  - `customSopRepository`
- [x] **2.4** Bungkus seluruh **19 tabel Dexie (`src/db/database.ts`)** di balik `localHrisRepositories` (`src/repositories/local/hris-repositories.ts`) dengan kontrak seragam `AsyncCrudRepository` + helper query per domain (`listByDepartment`, `listByStatus`, `findByNik`, `listByDate`, `listByMonthPrefix`, `listByPeriod`, `listByEmployee`, `clearAllTables`).
- [x] **2.5** Ekspor *facade* terpadu di `src/repositories/index.ts` (`repositories.catalogs`, `repositories.storage`, `repositories.hris`) & dokumentasikan seluruh key kanonis di `src/data/storage-keys.ts`. *(Helper sinkron lama di `src/pages/` dipertahankan dulu agar 0% regresi UI; migrasi komponen ke `repositories` dilakukan bertahap per batch pada Fase 6 bersama cutover D1.)*
- [x] **2.6** Verifikasi: unit test `src/repositories/repositories.test.ts` (6/6 lolos), `data-serializability.test.ts` (4/4 lolos), `npm run lint`, dan `npm run build` hijau.

---

### Fase 3 — Desain Skema SQL Cloudflare D1 (SQLite)
**Tujuan:** Merancang skema relasional yang bersih, hemat *rows read*, dan siap multi-tenant.

#### Konvensi Kolom Wajib
* `id TEXT PRIMARY KEY` (UUID v4)
* `created_at TEXT NOT NULL` (ISO-8601 UTC)
* `updated_at TEXT NOT NULL` (ISO-8601 UTC)
* `deleted_at TEXT` (*soft delete*, menggantikan tabel `deletedEntityIds` di Dexie)
* `company_id TEXT NOT NULL` (**khusus tabel tenant/transaksional**, wajib di-index!)

#### Kelompok Tabel D1 yang Disarankan

1. **Tabel Auth & Multi-Tenant**
   * `users` (`id`, `email`, `password_hash`, `name`, `role`, `created_at`, ...)
   * `companies` (`id`, `name`, `industry`, `address_json`, `npwp`, ...)
   * `company_members` (`id`, `company_id`, `user_id`, `role`, `status`)
   * `sessions` (atau gunakan JWT + refresh token)

2. **Tabel Global / Katalog (tanpa `company_id`)**
   * `ref_regional_wages` (UMP/UMK 2026)
   * `ref_master_items` (atau dipisah: `ref_tax_rules`, `ref_bpjs_rules`, `ref_cities`, `ref_allowances`)
   * `catalog_jobs` (`id`, `industry_slug`, `title`, `level`, `department`, `payload_json`)
   * `catalog_sops` (`id`, `code`, `category`, `title`, `version`, `steps_json`, `raci_json`)
   * `catalog_regulations` (`id`, `type` [`UU`|`PP`|`ISO`], `code`, `title`, `summary`, `content_json`)
   * `catalog_ebook_chapters` (`id`, `slug`, `order_no`, `category`, `title`, `subtitle`, `summary`, `subsections_json`)
   * `catalog_ebook_formulas` (`id`, `chapter_id`, `title`, `expression`, `payload_json`)
   * `catalog_assessment_packages` & `catalog_assessment_questions`
   * `catalog_document_templates` (`id`, `doc_type` [`CONTRACT`|`LETTER`|`ALLOWANCE`], `title`, `body_json`)
   * `catalog_prompts` (`id`, `category`, `title`, `prompt_text`, `tags_json`)
   * `catalog_promo_tiers`

3. **Tabel HRIS Inti (dengan `company_id`)**
   * `departments`, `positions`, `employees`, `salary_history`
   * `attendance`, `shift_schedules`, `shift_swaps`, `extra_shifts`
   * `leaves`, `leave_policies`
   * `payroll_periods`, `payroll_records`, `payroll_rules`, `regulatory_sources`, `salary_grades`
   * `kpi_templates`, `kpi_periods`, `kpi_results`
   * `company_settings` (menggabungkan `settings`, `attendanceConfig`, `moduleConfig`)

4. **Tabel Rekrutmen & Legal User (dengan `company_id`)**
   * `vacancies`, `candidates`, `candidate_evaluations`, `interview_records`, `custom_assessment_packages`
   * `saved_contracts`, `saved_letters`, `custom_job_desks`, `custom_sops`, `sop_checklist_progress`

5. **Tabel General Affairs (dengan `company_id`)**
   * `ga_assets`, `ga_supplies`, `ga_purchase_requests`
   * `ga_maintenance_schedules` + **tabel anak** `ga_service_records` (`schedule_id`)
   * `ga_room_bookings`
   * `ga_maintenance_tickets` + **tabel anak** `ga_ticket_records` (`ticket_id`)
   * `ga_vendors`
   * `ga_permits` + **tabel anak** `ga_permit_records` (`permit_id`)
   * `ga_guests`, `ga_mails`

> **Catatan SQLite/D1 untuk data *nested*:**
> - Data riwayat yang terus bertambah (seperti `records[]` pada GA permits/service/tickets) **pisahkan menjadi tabel anak** agar query cepat dan tidak menulis ulang blob JSON besar.
> - Data dokumen semi-terstruktur yang selalu dibaca utuh (seperti klausul kontrak, sub-bagian bab e-book) **aman disimpan sebagai kolom `TEXT` berisi JSON**.
> - Pasang `INDEX` pada pasangan `(company_id, date)`, `(company_id, status)`, `(company_id, employee_id)`, dan gunakan **SQLite FTS5** bila nanti butuh pencarian teks penuh yang cepat di `catalog_jobs`, `catalog_prompts`, atau `catalog_sops`.

- [x] **3.1** Rancang skema relasional lengkap **Cloudflare D1 (SQLite)** tanpa menambah dependensi runtime & tanpa mengganggu mode lokal: **`db/migrations/0001_init.sql`** (66 tabel & 61 index mencakup Auth/Multi-Tenant, Katalog Global, HRIS Inti, Rekrutmen & Legal, GA + 3 tabel riwayat anak ternormalisasi `ON DELETE CASCADE`, serta Preferences/Orders/Tombstones).
- [x] **3.2** Sediakan template konfigurasi Wrangler tanpa secret (`db/wrangler.d1.example.toml`) dan panduan singkat aktivasi (`db/README.md`). *(Drizzle ORM bersifat opsional dan dapat ditambahkan nanti saat Fase 5 dimulai.)*
- [x] **3.3** Uji skema terhadap **SQLite asli** (`node:sqlite` in-memory) melalui `db/schema.test.ts` (3/3 lolos: sintaks & *idempotency*, kolom wajib `id`/`company_id`/`created_at`/`updated_at` di seluruh tabel tenant, *multi-tenant unique constraint*, dan *cascade delete*). *(Aktivasi ke akun Cloudflare via `wrangler d1 migrations apply` ditunda sampai Anda siap deploy.)*

---

### Fase 4 — Script Seeding Otomatis dari `src/data/`
**Tujuan:** Mengubah seluruh file TypeScript di `src/data/` menjadi file SQL seed yang *idempotent* (`INSERT OR REPLACE` / `ON CONFLICT DO UPDATE`).

- [x] **4.1** Buat script `db/seeds/generate-seed-sql.ts` (didukung utilitas murni `db/seeds/sql-utils.ts` dengan *upsert* `ON CONFLICT ... DO UPDATE SET` agar tidak memicu `ON DELETE CASCADE` saat *re-seed*) yang mengimpor langsung dari `src/data/master/` dan `src/data/catalogs/`. *(Sekaligus mengamankan ID komposit `industry_slug:id` pada `catalog_jobs` agar 110 template dengan kode duplikat `TPL-PER-*` antar industri tidak saling menimpa.)*
- [x] **4.2** Pecah output SQL per domain otomatis di bawah **380 KB/file** (tanpa `BEGIN TRANSACTION` manual agar kompatibel dengan `wrangler d1 execute`): menghasilkan **18 file katalog** (`01_master_wages.sql`, `01_master_items_part01..02.sql`, `02_jobs_part01..08.sql`, `03_prompts_part01..02.sql`, `04_ebook.sql`, `05_sop_regulasi.sql`, `06_templates.sql`, `07_assessment.sql`, `08_promo.sql` — total **2.089 baris / 4,94 MB**). Folder output `db/seeds/generated/` dimasukkan ke `.gitignore` agar dapat di-generate ulang kapan saja.
- [x] **4.3** Buat script seed terpisah untuk akun demo (`db/seeds/generate-demo-seed.ts`) dari `src/data/seeds/hris/` & `src/data/seeds/ga-data.ts` → **26 file SQL** (**8.693 baris / 8,23 MB**, mencakup 50 karyawan, 7.482 log presensi, KPI, payroll, cuti, shift, 10 entitas GA + 3 tabel riwayat anak ternormalisasi, dengan *placeholder* hash non-login tanpa secret).
- [x] **4.4** Uji eksekusi seluruh 44 batch SQL pada **SQLite asli** (`node:sqlite` in-memory via `db/seeds/seed.test.ts`, 3/3 lolos): jumlah baris seluruh **15 tabel katalog & 34 tabel demo** cocok 1:1 dengan `src/data/` dan `PRAGMA foreign_key_check` nol error. *(Eksekusi `wrangler d1 execute --local/--remote` siap dijalankan kapan saja lewat panduan `db/README.md`.)*
- [x] **4.5** Uji *idempotency*: seluruh batch katalog & demo dijalankan **2x berturut-turut** tanpa error duplikat, jumlah baris identik, dan seluruh tabel anak GA tetap utuh.

---

### Fase 5 — Backend API (Cloudflare Workers / Pages Functions) & Optimasi Read
**Tujuan:** Menyediakan REST API yang aman, tervalidasi, dan hemat kuota *rows read* D1.

- [ ] **5.1** Setup router API ringan (disarankan **Hono** di Cloudflare Workers / Pages Functions) dengan binding `env.DB` (D1Database).
- [ ] **5.2** Tambahkan middleware:
  - Autentikasi & otorisasi berbasis `company_id` (**jangan pernah percaya `company_id` dari body client**, ambil dari session/token).
  - Validasi input (Zod) & *parameterized queries* (Drizzle / `.bind()`).
  - Rate limiting & CORS sesuai domain produksi.
- [ ] **5.3** Implementasi **strategi hemat *rows read* D1** untuk endpoint katalog (`GET /api/catalogs/*`):
  - Selalu pisahkan endpoint **daftar ringkas** (hanya `id`, `title`, `category`, `summary` + pagination) dan endpoint **detail penuh** (`/:id`).
  - Pasang header `Cache-Control: public, max-age=3600, s-maxage=86400` + **Cloudflare Cache API** (atau mirror JSON ke Cloudflare KV/R2 untuk file jarang berubah seperti `ebook` & `jobs`).
- [ ] **5.4** Implementasi endpoint CRUD transaksional per modul (mulai dari yang paling sederhana).
- [ ] **5.5** Implementasi endpoint **Export / Import Migrasi User Lama** (`POST /api/migrate/import-local`) agar pengguna lama yang datanya masih di IndexedDB/localStorage browser bisa memindahkan datanya ke D1 dengan 1 klik.

---

### Fase 6 — Switch Bertahap Frontend (`local` -> `remote` D1)
**Tujuan:** Memindahkan satu modul demi satu modul dengan *feature flag* (`VITE_DATA_SOURCE` atau per-modul flag) sehingga selalu aman jika perlu *fallback*.

**Urutan cutover yang disarankan (risiko terendah -> tertinggi):**
1. [ ] **Batch 1 — Katalog Read-Only:** `prompt`, `promo`, `ebook`, `regulasi`, `sop` (standar).
2. [ ] **Batch 2 — Katalog Besar & Referensi:** `jobs` (~1,9 MB — dampak pengurangan bundle terbesar!), `assessment/banks`, `master`, `templates`.
3. [ ] **Batch 3 — Modul Eks-`localStorage`:** `ga`, `surat`, `kontrak`, `job-desk`, `lowongan`, `evaluation`, `interview`, `assessment`.
4. [ ] **Batch 4 — Modul HRIS Inti (Eks-Dexie):** `company`, `settings`, `departments`, `positions`, `employees`.
5. [ ] **Batch 5 — Modul Operasional Kritis:** `jadwal/shift`, `cuti`, `presensi`, `kpi`, `payroll`.

> **Mode Offline / PWA:** Jika ingin tetap mempertahankan keunggulan *offline-ready*, pertahankan Dexie sebagai *read-through cache* / *offline queue* di belakang `repositories/`.

---

### Fase 7 — Pembersihan Bundle & Go-Live Checklist
**Tujuan:** Menikmati hasil pengurangan ukuran bundle dan memastikan keandalan produksi.

- [ ] **7.1** Hapus import statis katalog besar (`jobs`, `prompt`, `ebook`, `regulasi`, `sop`, `templates`) dari bundle frontend setelah Batch 1–2 stabil di produksi *(simpan `src/data/` hanya untuk script seed / dev)*.
- [ ] **7.2** Audit ukuran bundle Vite (`dist/assets/*.js`) — target penurunan signifikan pada chunk JS awal & PWA precache.
- [ ] **7.3** Aktifkan *automated backup* / *Time Travel* Cloudflare D1 (`wrangler d1 time-travel`).
- [ ] **7.4** Pantau metrik Cloudflare Dashboard selama 7 hari pertama: *rows read*, *rows written*, latensi p95, dan error 4xx/5xx.
- [ ] **7.5** Verifikasi end-to-end (desktop & mobile) untuk alur: registrasi, import data lokal lama, mode `/demo`, CRUD karyawan/presensi/payroll, cetak PDF, dan seluruh modul GA.

---

## Log Progres Eksekusi

| Fase | Status | Tanggal Mulai | Tanggal Selesai | Catatan |
| :--- | :--- | :--- | :--- | :--- |
| Fase 0 — Standarisasi & Hygiene | ✅ Selesai | 2026-12-06 | 2026-12-06 | `templates-tunjangan.ts` bersih, `storage-keys.ts` & 3 akses `localStorage` dirapikan, `data-serializability.test.ts` lulus 4/4 |
| Fase 1 — Konsolidasi ke `src/data/` | ✅ Selesai | 2026-12-06 | 2026-12-06 | 115 file dipindah ke `src/data/catalogs/` & `src/data/seeds/`, 163 file import diperbarui langsung, 39/39 unit test lolos |
| Fase 2 — Repository Layer `async` | ✅ Selesai | 2026-12-06 | 2026-12-06 | `src/repositories/` lengkap: 9 katalog lazy `async`, 9 adapter `localStorage`, 19 adapter Dexie, HTTP client D1 & feature flag per modul; lulus 6/6 test baru |
| Fase 3 — Skema SQL D1 (Persiapan) | ✅ Selesai | 2026-12-06 | 2026-12-06 | `db/migrations/0001_init.sql` (66 tabel, 61 index), `db/wrangler.d1.example.toml`, `db/README.md`, tervalidasi di SQLite asli (`db/schema.test.ts` 3/3 lolos); app tetap 100% lokal |
| Fase 4 — Script Seeding D1 | ✅ Selesai | 2026-12-06 | 2026-12-06 | `db/seeds/` (`generate-seed-sql.ts`: 18 file / 2.089 baris; `generate-demo-seed.ts`: 26 file / 8.693 baris; maks ≤371 KB/file); uji SQLite asli + idempotency 2x lulus (`seed.test.ts` 3/3); app tetap 100% lokal |
| Fase 5 — API Workers + Cache | ⬜ Belum | - | - | Auth + validasi + caching katalog |
| Fase 6 — Switch Bertahap Modul | ⬜ Belum | - | - | Mulai dari katalog read-only -> payroll |
| Fase 7 — Cleanup & Go-Live | ⬜ Belum | - | - | Pangkas bundle frontend + aktifkan Time Travel D1 |

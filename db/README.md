# Persiapan Skema Cloudflare D1 (SQLite) — HRMatrix Indonesia

Folder ini berisi artefak **persiapan migrasi database** ke **Cloudflare D1**.
Saat ini aplikasi **tetap berjalan 100% *local-first*** (menggunakan data statis di `src/data/`, Dexie IndexedDB, dan `localStorage`) — folder `db/` tidak di-bundle ke frontend Vite.

## Isi Folder
- `migrations/0001_init.sql` — Skema awal lengkap (**66 tabel & 61 index**) mencakup:
  1. **Auth & Multi-Tenant** (`users`, `companies`, `company_members`, `sessions`)
  2. **Katalog Global / Referensi** (tanpa `company_id`: `ref_regional_wages`, `ref_master_items`, `catalog_jobs`, `catalog_sops`, `catalog_regulations`, `catalog_ebook_*`, `catalog_assessment_*`, `catalog_document_templates`, `catalog_prompts`, `catalog_promo_tiers`)
  3. **HRIS Inti** (seluruh 19 entitas Dexie dengan `company_id` + *soft delete* `deleted_at`)
  4. **Rekrutmen & Legal** (eks `localStorage` dengan `company_id`)
  5. **General Affairs (GA)** + 3 tabel riwayat anak ternormalisasi (`ga_service_records`, `ga_ticket_records`, `ga_permit_records`) dengan `ON DELETE CASCADE`
  6. **Preferences, Promo Orders & Sync Tombstones**
- `wrangler.d1.example.toml` — Template konfigurasi Wrangler (salin ke `wrangler.toml` saat siap deploy).
- `schema.test.ts` — Pengujian otomatis skema pada SQLite asli (`node:sqlite`).
- `seeds/sql-utils.ts` — Utilitas *escaping* SQLite, generator *upsert* idempoten (`ON CONFLICT ... DO UPDATE SET`, aman terhadap `ON DELETE CASCADE`), dan pemecah batch otomatis (`<= 380 KB/file`).
- `seeds/generate-seed-sql.ts` — Generator SQL katalog global & referensi (`src/data/master/` + `src/data/catalogs/`) → **18 file SQL (`2.089` baris, ~4,94 MB)** dengan proteksi ID komposit `industry_slug:id` untuk mencegah tabrakan kode `TPL-PER-*` antar industri.
- `seeds/generate-demo-seed.ts` — Generator SQL akun & perusahaan demo (`src/data/seeds/hris/` + `ga-data.ts`) → **26 file SQL (`8.693` baris, ~8,23 MB)** termasuk 3 tabel riwayat anak GA ternormalisasi.
- `seeds/seed.test.ts` — Pengujian eksekusi seluruh batch seed **2x berturut-turut** (*idempotency*), verifikasi jumlah baris 1:1, batas ukuran file D1, dan `PRAGMA foreign_key_check`.

## Cara Menggunakan Nanti Saat Siap Migrasi ke Cloudflare

```bash
# 1. Buat database D1 di akun Cloudflare Anda
npx wrangler d1 create hrmatrix-prod

# 2. Salin wrangler.d1.example.toml -> wrangler.toml dan isi database_id hasil langkah 1

# 3. Terapkan skema migrasi (uji --local dulu, lalu --remote)
npx wrangler d1 migrations apply hrmatrix-prod --local
npx wrangler d1 migrations apply hrmatrix-prod --remote

# 4. Generate file SQL seed secara offline (output ke db/seeds/generated/, di-ignore oleh git)
npx --yes tsx db/seeds/generate-seed-sql.ts
npx --yes tsx db/seeds/generate-demo-seed.ts   # opsional, khusus data demo

# 5. Eksekusi seluruh batch katalog ke D1 lokal (atau ganti --local menjadi --remote)
for f in db/seeds/generated/catalogs/*.sql; do
  npx wrangler d1 execute hrmatrix-prod --local --file="$f"
done

# 6. (Opsional) Eksekusi batch data demo
for f in db/seeds/generated/demo/*.sql; do
  npx wrangler d1 execute hrmatrix-prod --local --file="$f"
done

# 7. (Opsional) Cek status backup Time Travel D1
npx wrangler d1 time-travel info hrmatrix-prod
```

## Validasi Lokal Tanpa Akun Cloudflare
```bash
npx --yes tsx --test db/schema.test.ts db/seeds/seed.test.ts
```


# Standarisasi Halaman Full-View Form & Detail HRMatrix (`standarisasi-form.md`)

Dokumen ini menjadi acuan arsitektur tunggal untuk seluruh formulir pembuatan/pengubahan data (*create/edit*) dan halaman detail informasi (*view*) di ekosistem **HRMatrix Indonesia**. Seluruh form dan detail bisnis ditempatkan sebagai **halaman full view di area konten kanan** (`AppLayout` `<Outlet />`), bukan lagi berbentuk modal dialog.

---

## 1. Prinsip Arsitektur: View-First vs Direct-Edit

| Pola | Kapan Digunakan | Alur Interaksi |
| :--- | :--- | :--- |
| **Direct-Edit (Langsung Full Edit)** | Entitas operasional yang sifatnya ringkas dan langsung dikelola staf (Aset, Stok ATK, Pengajuan PR, Booking Ruang, Vendor, Tamu, Surat, Soal Asesmen, Periode KPI/Payroll, Katalog KPI, Pengaturan, Input Nilai). | Klik **Tambah** → `/<modul>/baru`. Klik item pada daftar → langsung buka `/<modul>/:id/edit` (mode edit full view). |
| **View-First → Edit Full View** | Entitas kaya informasi / multi-seksi / berstatus hukum / memiliki riwayat audit atau dokumen cetak (Karyawan, Peraturan Perusahaan, UU Ketenagakerjaan, Standar ISO, SOP, Kandidat/Pelamar, Detail Paket Tes, Job Desk, Aturan Kompensasi, Hasil KPI, Gaji Karyawan, Pengajuan/Kebijakan Cuti, Detail Shift/Pola/Jadwal Tambahan, Perizinan/Servis/Tiket GA). | Klik item pada daftar → `/<modul>/:id` (halaman detail full view). Tombol **Edit** di header membuka `/<modul>/:id/edit` (atau langsung tab terkait). |
| **Modal Ringan (Dipertahankan)** | Hanya untuk utilitas mikro non-form penuh: filter daftar (`modal-filter*.tsx`), time picker (`modal-time-picker.tsx`), kalkulator simulasi cepat, preview PDF terpadu (`UnifiedPdfPreviewViewer`), share link cepat (`modal-share-test.tsx`), onboarding sheet (`modal-daftar.tsx`), navigasi/rumus EBook, dan konfirmasi hapus inline/ringan. | Tidak pernah memuat form multi-seksi atau detail entitas utama. |

---

## 2. Standar Layout, Header, Tab & Aksi

1. **Top Header (`PageHeaderTitle`) — mengacu `SPEC_HEADER_PAGE.md`**:
   - **Title**: maksimal 20 karakter (1–3 kata kunci padat), misalnya `Tambah Aset`, `Edit Aset`, `Detail Karyawan`, `Edit PP`.
   - **Subtitle**: **strict maksimal 30 karakter**, 1 baris tanpa wrapping.
   - **`onBack`**: selalu kembali ke halaman induk/daftar modul (atau `location.state.backTo`).
   - **`hideHamburger={true}`** pada seluruh halaman form dan detail agar fokus penuh dengan tombol kembali di kiri.
2. **Sembunyikan Bottom Nav (`<HideBottomNav />`)**:
   - Wajib dipasang pada seluruh halaman form dan detail agar area kerja mobile lega dan tidak bertabrakan dengan tombol aksi simpan.
3. **Tab Navigasi Sticky (`PageHeaderSubbar`) — mengacu `SPEC_FORM_TABS_NAVIGATION.md`**:
   - Wajib untuk halaman multi-tab (Karyawan Detail, Kandidat Evaluasi, Pelamar ATS, Job Desk Detail, Payroll Karyawan, Pengaturan Presensi, dsb.).
   - Distribusi proporsional (`flex-1` / `justify-between w-full px-3.5 md:px-5 overflow-x-auto no-scrollbar`), indikator bawah `h-0.5 bg-blue-600 rounded-t-full`, tombol `type="button"`.
4. **Header Actions (`DesktopHeaderActions` & `MobileHeaderActions`)**:
   - Halaman **Form**: tombol `Batal` (secondary) + tombol `Simpan` / `Perbarui` (primary `bg-blue-600`). Pada form edit, sediakan tombol `Hapus` yang rapi (di footer form atau action area) dengan konfirmasi.
   - Halaman **Detail**: tombol aksi utama (`Edit` atau status approval) di `bg-blue-600`, aksi pendukung (`Salin`, `PDF/Cetak`, `Hapus`) di tombol putih border slate.
5. **Sticky / Footer Action Bar Form**:
   - Gunakan `FormSectionCard` untuk setiap seksi input.
   - Input latar `#f3f6fa` (`var(--input-bg)`), border `border-slate-200`, label `text-[11px] font-normal text-slate-600/75`, `rounded-xl`.
   - Footer bar di bawah form: ringkas, tombol Batal + Hapus (saat edit) + Simpan.
6. **Reset Scroll**:
   - Setiap halaman form/detail memanggil `scrollToTop()` saat mount atau pergantian `:id`.
7. **Empty / Not Found Guard**:
   - Jika `:id` tidak ditemukan di storage/IndexedDB, tampilkan kartu ramah dengan tombol kembali ke daftar modul (tidak pernah crash).

---

## 3. Peta Migrasi Lengkap & Daftar Rute Kanonis

### A. General Affairs (GA)
| Entitas | Pola | Rute Baru | Modal Dihapus |
| :--- | :--- | :--- | :--- |
| Inventaris Aset | Direct-Edit (+ tab QR & BAST di halaman edit) | `/ga/aset/baru`, `/ga/aset/:assetId/edit` | `modal-asset.tsx` |
| Stok ATK & Pantry | Direct-Edit | `/ga/atk/stok/baru`, `/ga/atk/stok/:supplyId/edit` | `modal-supply.tsx` |
| Pengajuan PR | Direct-Edit | `/ga/atk/pr/baru`, `/ga/atk/pr/:prId/edit` | `modal-pr.tsx` |
| Booking Ruang | Direct-Edit | `/ga/fasilitas/booking/baru`, `/ga/fasilitas/booking/:bookingId/edit` | `modal-ticket.tsx` |
| Vendor Rekanan | Direct-Edit | `/ga/vendor/baru`, `/ga/vendor/:vendorId/edit` | `modal-vendor.tsx` |
| Registrasi Tamu | Direct-Edit | `/ga/buku-tamu/tamu/baru`, `/ga/buku-tamu/tamu/:guestId/edit` | `modal-visitor.tsx` |
| Agenda / Log Surat | Direct-Edit | `/ga/buku-tamu/surat/baru`, `/ga/buku-tamu/surat/:mailId/edit` | *(bagian dari `modal-visitor.tsx`)* |
| Perizinan, Servis, Tiket | View-First → Edit *(sudah ada)* | `/ga/perizinan/...`, `/ga/fasilitas/servis/...`, `/ga/keluhan/...` | — |

### B. Legal, Regulasi & SOP
| Entitas | Pola | Rute Baru | Storage / Modal Dihapus |
| :--- | :--- | :--- | :--- |
| Peraturan Perusahaan (PP) | View-First → Edit / Buat | `/legal/peraturan-perusahaan/baru`, `/legal/peraturan-perusahaan/:ppId/edit` | `regulasi-storage.ts` (override & custom di `localStorage`) |
| Undang-Undang (UU) | View-First → Edit / Buat | `/legal/undang-undang/baru`, `/legal/undang-undang/:uuId/edit` | `regulasi-storage.ts` |
| Standar ISO | View-First → Edit / Buat | `/legal/standar-iso/baru`, `/legal/standar-iso/:isoId/edit` | `regulasi-storage.ts` |
| SOP & Workflow | View-First → Edit / Buat | `/legal/sop-workflow/baru`, `/legal/sop-workflow/:sopId/edit` (+ alias `/sop/...`) | `sop-editor-modal.tsx` |

### C. Karyawan
| Entitas | Pola | Rute Baru | Modal Dihapus |
| :--- | :--- | :--- | :--- |
| Detail Karyawan | View-First (tab `PageHeaderSubbar`) → Edit | `/karyawan/:employeeId` | `modal-employee-detail.tsx` |
| Struktur Organisasi | Full View | `/karyawan/struktur` | `modal-employee-structure.tsx` |
| Form Karyawan | Direct Form *(sudah ada)* | `/karyawan/baru`, `/karyawan/:employeeId/edit` (state/route) | — |

### D. Rekrutmen (Evaluasi Kandidat, Lowongan ATS, Assessment, Job Desk)
| Entitas | Pola | Rute Baru | Modal Dihapus |
| :--- | :--- | :--- | :--- |
| Evaluasi Kandidat | View-First (standarisasi tab `PageHeaderSubbar`) | `/candidate/:candidateId` (+ alias `/kandidat`, `/evaluation`, `/evaluasi`) | `modal-edit-candidate.tsx` |
| Lowongan / ATS Form | Direct-Edit | `/screening/baru`, `/screening/:vacancyId/edit` (+ alias `/lowongan`) | `modal-buat-lowongan.tsx` |
| Pelamar Lowongan | View-First (tab `PageHeaderSubbar`) | `/screening/:vacancyId/pelamar/:applicantId` (+ alias `/lowongan`) | `modal-candidate-detail.tsx` |
| Soal Asesmen | Direct-Edit | `/assessment/soal/baru`, `/assessment/soal/:questionId/edit` | `modal-create-question.tsx` |
| Paket Tes Asesmen | View-First | `/assessment/paket/:packageId` | `modal-package-info.tsx` |
| Detail Template Job Desk | View-First (tab `PageHeaderSubbar`) | `/job-desk/detail/:templateId` | `modal-template-detail.tsx` |

### E. Kompensasi, KPI & Payroll
| Entitas | Pola | Rute Baru | Modal Dihapus |
| :--- | :--- | :--- | :--- |
| Pilih Tambah Kompensasi | Full View | `/payroll/kompensasi/tambah` | `modal-add-kompensasi-menu.tsx` |
| Detail Aturan (Tunjangan/BPJS/Pajak) | View-First → Edit | `/payroll/kompensasi/detail/:ruleId` | `modal-rule-detail.tsx`, `modal-bpjs-detail.tsx`, `modal-tunjangan-detail.tsx`, `modal-pajak-detail.tsx` |
| Template Tunjangan | Inline / Full Panel | terintegrasi di `form-tunjangan.tsx` | `modal-template-tunjangan.tsx` |
| Periode KPI | Direct-Edit | `/kpi/periode/baru` | `modal-create-period.tsx` |
| Katalog KPI Umum | Direct-Edit | `/kpi/katalog-umum/baru`, `/kpi/katalog-umum/:templateId/edit` | `modal-kpi-catalog.tsx` |
| Hasil KPI Karyawan | View-First | `/kpi/periode/:periodId/hasil/:employeeId` | `modal-detail-kpi.tsx` |
| Input Nilai KPI | Direct-Edit | `/kpi/periode/:periodId/input/:employeeId` | `modal-input-kpi.tsx` |
| Periode Payroll | Direct-Edit | `/payroll/periode/baru` | `modal-create-period.tsx` |
| Pengaturan Periode Payroll | Direct-Edit | `/payroll/:periodId/pengaturan` | `modal-detail-setting.tsx` |
| Detail & Slip Gaji Karyawan | View-First + Tab Penyesuaian & Slip | `/payroll/:periodId/karyawan/:employeeId` | `modal-employee-detail.tsx`, `modal-payroll-adjustment.tsx`, `modal-payslip.tsx` |

### F. Cuti, Jadwal & Presensi
| Entitas | Pola | Rute Baru | Modal Dihapus |
| :--- | :--- | :--- | :--- |
| Pengajuan Cuti | Direct-Edit & View-First | `/cuti/pengajuan/baru`, `/cuti/pengajuan/:leaveId` | `modal-form-pengajuan.tsx`, `modal-leave-detail.tsx` |
| Saldo & Kuota Cuti | View-First + Edit Inline | `/cuti/kuota/baru`, `/cuti/kuota/:employeeId` | `modal-employee-balance.tsx`, `modal-form-kuota.tsx` |
| Kebijakan Cuti | View-First → Edit / Buat | `/cuti/kebijakan/baru`, `/cuti/kebijakan/:policyId`, `/cuti/kebijakan/:policyId/edit` | `modal-policy-detail.tsx`, `modal-kebijakan-cuti.tsx` |
| Pengaturan Cuti | Direct-Edit | `/cuti/pengaturan` | `modal-pengaturan-cuti.tsx` |
| Master Shift | View-First → Edit / Buat | `/jadwal/shift/baru`, `/jadwal/shift/:shiftId`, `/jadwal/shift/:shiftId/edit` | `modal-shift-detail.tsx`, `modal-shift-form.tsx` |
| Pola Rotasi Shift | View-First → Edit / Buat | `/jadwal/pola-rotasi/baru`, `/jadwal/pola-rotasi/:patternId`, `/jadwal/pola-rotasi/:patternId/edit` | `modal-pattern-detail.tsx`, `modal-pattern-form.tsx` |
| Grup Shift & Anggota | Direct-Edit | `/jadwal/grup/baru`, `/jadwal/grup/:groupId/edit` | `modal-shift-group.tsx`, `modal-member-selector.tsx` |
| Pola Jadwal Kerja (Non-Shift) | View-First → Edit / Buat | `/jadwal/pola-kerja/baru`, `/jadwal/pola-kerja/:patternId`, `/jadwal/pola-kerja/:patternId/edit` | `modal-schedule-pattern-detail.tsx`, `modal-schedule-pattern-form.tsx` |
| Pertukaran Shift / Off | Direct-Edit | `/jadwal/pertukaran/baru` | `modal-pertukaran-form.tsx`, `modal-pertukaran-tabel.tsx` |
| Jadwal Tambahan / Lembur | View-First → Edit / Buat | `/jadwal/tambahan/baru`, `/jadwal/tambahan/:itemId`, `/jadwal/tambahan/:itemId/edit`, `/jadwal/tambahan/konfigurasi` | `modal-tambahan-detail.tsx`, `modal-tambahan-konfigurasi.tsx`, `modal-tambahan-tabel.tsx` |
| Import Jadwal | Direct Form | `/jadwal/import` | `modal-import-schedule.tsx` |
| Presensi Manual | Direct-Edit | `/presensi/manual` | `modal-presensi-manual.tsx` |
| Pengaturan Presensi & Alasan | Direct-Edit (tab `PageHeaderSubbar`) | `/presensi/pengaturan` | `modal-pengaturan.tsx`, `modal-jenis-ketidakhadiran.tsx` |
| Sisa Modal Lama Presensi | Sudah diganti `rekap-detail-page` & `presensi-scan-page` | `/presensi/scan`, `/presensi/rekap/:employeeId` | `modal-rekap-detail-karyawan.tsx`, `modal-scan.tsx` |

---

## 4. Kriteria Lolos Verifikasi (Berbasis Kode & Script)
1. **Zero Orphan Imports**: tidak ada satu pun import ke file modal yang sudah dihapus.
2. **TypeScript & Build Bersih**: `npm run build` (`compile_applet`) dan `npm run lint` (`lint_applet`) lulus tanpa error.
3. **Unit Tests Lulus**: seluruh `*.test.ts` lulus via `npx --yes tsx --test`.
4. **Kepatuhan Header**: setiap `PageHeaderTitle` memakai `title <= 20 char` dan `subtitle <= 30 char` serta `hideHamburger={true}` + `<HideBottomNav />`.
5. **Persistensi Utuh**: create, edit, delete, dan back-navigation menyimpan perubahan ke `localStorage` / IndexedDB (Dexie) dan memicu refresh state secara real-time.

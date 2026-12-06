# STANDARISASI MENYELURUH UI/UX FORM HRMATRIX

Dokumen ini menjadi pedoman resmi dan acuan implementasi tunggal untuk standarisasi seluruh halaman form **full-width** (tambah, edit, input, konfigurasi, pengaturan) pada aplikasi HRMatrix, dengan **Form Tambah/Edit Karyawan** (`src/pages/employees/form.tsx`) sebagai referensi utama.

---

## 1. Referensi Utama (Form Tambah/Edit Karyawan)

- **Lokasi**: `src/pages/employees/form.tsx` + `src/pages/employees/section-*.tsx` + `src/pages/employees/container.tsx`
- **Pola Layout**:
  - Root `div.w-full.flex-1.flex.flex-col.space-y-5` (lebar penuh tanpa `max-w-*` / `mx-auto`).
  - Header melalui `PageHeaderTitle` (`onBack`, `hideHamburger={true}`) yang menampilkan tombol **Chevron Left** di sisi kiri judul.
  - Konten dibungkus `<form className="space-y-5 w-full">` berisi kartu-kartu `FormSectionCard`.
  - Aksi simpan menggunakan `MobileBottomBar` (komponen bersama `FormSaveBar`) yang di-dock tetap di bawah `<main>` scroll container pada **mobile maupun desktop**, sehingga tidak menutupi isi form.
  - Aksi hapus (khusus mode edit data tersimpan) berada di sisi **paling kanan header** melalui `FormHeaderActions` (`FormHeaderDeleteButton`).
  - Input field menggunakan komponen standar (`Input`, `Textarea`, `Select`, `ComboboxInput`, `PhoneInput`, `CurrencyInput`, `BankAccountInput`, `DatePickerInput`, `TimePickerInput`, `NpwpInput`) dengan latar `#f3f6fa`, `rounded-xl`, `h-9`, `border-slate-200/90`, label `text-[11px] font-normal text-slate-600/75`, dan **tanpa placeholder/hint dekoratif** (`placeholder=""`).

---

## 2. Ketentuan Standar UI/UX (A – G)

### A. Input Field
- **Wajib hapus** placeholder, hint, dan helper text dekoratif pada seluruh input form (mis. `"Contoh: ..."`, `"Misal: ..."`, `"Masukkan ..."`, `"Ketik ..."`, `"Pilih ..."`, `"Opsional..."`).
- **Pertahankan** label, indikator wajib (`*`), validasi, pesan kesalahan (`error`), serta prefix/unit fungsional (`Rp.`, `+62`, `%`, `WIB`).
- Input pencarian/filter non-entity pada pemilih daftar internal (`Cari ...`) boleh dipertahankan secara minimal bila tanpa label, namun seluruh field entitas wajib bersih (`placeholder=""`).

### B. Tombol Kembali dan Batal
- **Hapus seluruh tombol `Batal`** pada header, footer kartu, maupun bottom action bar form.
- **Satu-satunya kontrol kembali/batal** adalah tombol **Chevron Left** di samping judul header (`PageHeaderTitle` dengan `onBack`).
- Hapus tombol teks `Kembali` yang redundan di area kanan header (`DesktopHeaderActions` / `MobileHeaderActions`).
- Untuk konfirmasi hapus inline (bukan pembatalan form), gunakan label `Ya, Hapus` dan `Tidak` (tanpa label `Batal`).

### C. Tombol Simpan (Sticky Bottom Action)
- Gunakan komponen bersama **`FormSaveBar`** (`src/components/ui/form-actions.tsx`), berbasis portal `MobileBottomBar` yang di-dock oleh `AppLayout` di bagian paling bawah untuk **mobile dan desktop**.
- Lebar bar **`w-full`** (tanpa pembatas `max-w-6xl mx-auto`).
- **Teks saja, TANPA icon** (`Save`, `Check`, `RefreshCw`, dsb. dilarang pada tombol Simpan).
- Gaya tombol biru standar referensi:
  `w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs sm:text-sm flex items-center justify-center shadow-md shadow-blue-500/20 active:scale-[0.99] transition-all cursor-pointer`
- Hapus duplikasi tombol Simpan di header atas dan di footer inline dalam `<form>`.
- `AppLayout` menempatkan portal `#mobile-bottom-action-portal` di luar container scroll `<main>`, sehingga tombol Simpan tidak pernah menutupi konten form.

### D. Standarisasi Tombol Header (Hapus, Tambahan, & Larangan Mutlak Refresh)
- Gunakan komponen bersama **`FormHeaderActions`** (`DesktopHeaderActions` + `MobileHeaderActions`):
  1. **Tombol Tambahan** (jika dibutuhkan modul: `Download`, `Export`, `Cetak / PDF`, `Cari Posisi`, `Reset Standar`, `Gunakan Template`, `Preview`, `Pilih Bahasa`, `Kunci Periode`, dsb.) ditempatkan **di sebelah kiri tombol Hapus**, rata kanan pada header. Fungsi, icon, dan perilaku asli dipertahankan.
  2. **Tombol Hapus** (**khusus form edit data yang sudah tersimpan**) ditempatkan **paling kanan** pada header menggunakan **`FormHeaderDeleteButton`**:
     - Icon `Trash2` + teks **`Hapus`** (terlihat di desktop dan mobile).
     - Teks putih (`text-white`) dengan pembungkus berlatar merah (`bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-xl`).
- **PENGECUALIAN MUTLAK — TOMBOL REFRESH**:
  - **Dilarang** menampilkan atau mempertahankan tombol `Refresh` / `Muat Ulang` / `Segarkan` / `Reload` dalam bentuk apa pun di seluruh halaman form.
  - Hapus icon/tombol refresh manual; pembaruan data mengandalkan reaktivitas otomatis / `useLiveQuery` / sinkronisasi saat simpan.
  - Fungsi pengambilan/sinkronisasi data internal yang dibutuhkan sistem tetap dipertahankan.

### E. Full-Width Layout
- Seluruh halaman form wajib memakai lebar penuh `w-full` dari kiri ke kanan di area konten kanan `AppLayout`.
- Hapus pembatas lebar container form (`max-w-2xl`, `max-w-3xl`, `max-w-4xl`, `max-w-5xl`, `max-w-6xl`, `mx-auto`).
- Pembatas lebar (`sm:max-w-md`) **hanya** diizinkan pada modal dialog konfirmasi kecil (`<Modal>`).

### F. Judul Section / Card
- Seluruh judul section/card pada `FormSectionCard` (dan card section manual di form) wajib:
  - **Rata tengah** (`text-center`), tetap simetris di tengah meski terdapat icon `rightAction` atau chevron `collapsible` di sisi kanan.
  - **Warna biru lebih gelap** (`text-blue-900`) agar tegas sebagai judul section dan tidak menyerupai tombol biru interaktif (`text-blue-600` / `bg-blue-600`).
  - **Huruf kapital (`uppercase tracking-wider`)**, `text-xs sm:text-[13px] font-bold`.
  - Tidak menggunakan hover warna biru terang seperti link/tombol.

### G. Distribusi Input Field
- Seluruh input memanfaatkan ruang horizontal card secara proporsional menggunakan grid responsif:
  - 2 kolom: `grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4` (atau `grid-cols-2` untuk pasangan ringkas seperti referensi Karyawan).
  - 3 kolom: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4`.
  - 4 kolom: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4`.
- Hilangkan `max-w-xs` / `max-w-sm` / `max-w-[260px]` yang menyempitkan input di dalam grid form.
- Input panjang (nama lengkap, judul, alamat, deskripsi, catatan) menggunakan `col-span-full` / `sm:col-span-2` agar tidak menyisakan ruang kosong janggal di akhir baris.

---

## 3. Komponen Bersama

| Komponen | Lokasi | Fungsi |
| :--- | :--- | :--- |
| `FormSectionCard` | `src/components/ui/form-section-card.tsx` | Kartu section standar dengan top accent bar, judul rata tengah, `uppercase`, `text-blue-900`, dukungan `collapsible` & `rightAction` simetris. |
| `FormSaveBar` | `src/components/ui/form-actions.tsx` | Sticky bottom action bar (`MobileBottomBar`) full-width dengan tombol Simpan biru teks saja (tanpa icon). |
| `FormHeaderDeleteButton` | `src/components/ui/form-actions.tsx` | Tombol Hapus standar header (icon `Trash2` + teks `Hapus`, teks putih, latar merah `bg-red-600`). |
| `FormHeaderActions` | `src/components/ui/form-actions.tsx` | Pembungkus portal header desktop & mobile yang menyusun tombol tambahan di kiri dan tombol Hapus di paling kanan. |

---

## 4. Inventaris Seluruh Halaman Form Full-Width (48 Halaman)

### Modul Karyawan (1 — Referensi Utama)
1. `src/pages/employees/form.tsx` (+ `container.tsx`, `section-*.tsx`) — Tambah/Edit Karyawan

### Modul General Affairs / GA (10)
2. `src/pages/ga/asset-form-page.tsx` — Tambah/Edit Aset
3. `src/pages/ga/supply-form-page.tsx` — Tambah/Edit Stok ATK
4. `src/pages/ga/pr-form-page.tsx` — Tambah/Edit Pengadaan (PR)
5. `src/pages/ga/booking-form-page.tsx` — Tambah/Edit Booking Ruang
6. `src/pages/ga/vendor-form-page.tsx` — Tambah/Edit Vendor
7. `src/pages/ga/visitor-form-page.tsx` — Registrasi/Edit Tamu
8. `src/pages/ga/mail-form-page.tsx` — Catat/Edit Surat & Paket
9. `src/pages/ga/permit-form-page.tsx` — Tambah/Edit Perizinan GA
10. `src/pages/ga/service-form-page.tsx` — Tambah/Edit Jadwal Service
11. `src/pages/ga/ticket-form-page.tsx` — Tambah/Edit Tiket Keluhan Kerusakan

### Modul Regulasi & SOP (4)
12. `src/pages/regulasi/pp-form-page.tsx` — Tambah/Edit Peraturan Perusahaan (tombol tambahan: `Reset Default`)
13. `src/pages/regulasi/uu-form-page.tsx` — Tambah/Edit Undang-Undang (tombol tambahan: `Reset Default`)
14. `src/pages/regulasi/iso-form-page.tsx` — Tambah/Edit Standar ISO (tombol tambahan: `Reset Default`)
15. `src/pages/sop/sop-form-page.tsx` — Tambah/Edit SOP

### Modul Rekrutmen, Evaluasi, Job Desk, & Asesmen (5)
16. `src/pages/lowongan/vacancy-form-page.tsx` — Tambah/Edit Lowongan (tombol tambahan: `Cari Posisi`)
17. `src/pages/evaluation/candidate-detail-page.tsx` — Evaluasi/Edit Kandidat (tombol tambahan: preview/aksi evaluasi yang ada)
18. `src/pages/job-desk/create-job-desk-view.tsx` — Buat/Edit Job Desk (tombol tambahan: toggle tabs / preview / export)
19. `src/pages/assessment/create-question-view.tsx` — Buat/Edit Paket Asesmen (tombol tambahan: `Cari`, `Reset Standar`, `Filter`)
20. `src/pages/assessment/question-form-page.tsx` — Tambah/Edit Soal Bank Soal

### Modul Kompensasi (3)
21. `src/pages/kompensasi/form-tunjangan.tsx` — Tambah/Edit Tunjangan
22. `src/pages/kompensasi/form-jaminan-sosial.tsx` — Tambah/Edit Jaminan Sosial (BPJS)
23. `src/pages/kompensasi/form-pajak.tsx` — Tambah/Edit Pajak PPh 21

### Modul KPI (4)
24. `src/pages/kpi/kpi-period-form-page.tsx` — Tambah/Edit Periode KPI
25. `src/pages/kpi/kpi-catalog-form-page.tsx` — Tambah/Edit Katalog KPI
26. `src/pages/kpi/kpi-input-page.tsx` — Input Penilaian KPI Karyawan
27. `src/pages/kpi/kpi-configuration.tsx` — Konfigurasi Bobot & Aturan KPI

### Modul Payroll (3)
28. `src/pages/payroll/payroll-period-form-page.tsx` — Tambah/Edit Periode Payroll
29. `src/pages/payroll/payroll-setting-page.tsx` — Pengaturan & Sinkronisasi Payroll (tombol tambahan: `Export CSV`; hapus icon `RefreshCw` pada tombol aksi)
30. `src/pages/payroll/payroll-employee-detail-page.tsx` — Detail & Edit Gaji Karyawan (tombol tambahan: `Cetak / PDF Slip Gaji`)

### Modul Cuti (4)
31. `src/pages/cuti/cuti-form-page.tsx` — Pengajuan/Edit Cuti
32. `src/pages/cuti/cuti-policy-form-page.tsx` — Tambah/Edit Kebijakan Cuti
33. `src/pages/cuti/cuti-balance-page.tsx` — Atur Saldo Cuti Karyawan
34. `src/pages/cuti/cuti-settings-page.tsx` — Pengaturan Cuti

### Modul Presensi (2)
35. `src/pages/presensi/presensi-manual-page.tsx` — Input/Edit Presensi Manual
36. `src/pages/presensi/presensi-settings-page.tsx` — Pengaturan Presensi

### Modul Jadwal (8)
37. `src/pages/jadwal/jadwal-shift-form-page.tsx` — Tambah/Edit Master Shift
38. `src/pages/jadwal/jadwal-pattern-form-page.tsx` — Tambah/Edit Pola Rotasi
39. `src/pages/jadwal/jadwal-group-form-page.tsx` — Tambah/Edit Group/Regu Shift
40. `src/pages/jadwal/jadwal-schedule-pattern-form-page.tsx` — Tambah/Edit Pola Jadwal Tersimpan
41. `src/pages/jadwal/jadwal-pertukaran-form-page.tsx` — Tambah/Edit Pertukaran Shift
42. `src/pages/jadwal/jadwal-tambahan-form-page.tsx` — Tambah/Edit Shift Tambahan/Lembur
43. `src/pages/jadwal/jadwal-overtime-config-page.tsx` — Konfigurasi Skema Lembur
44. `src/pages/jadwal/jadwal-import-page.tsx` — Import Jadwal

### Modul Lainnya (4)
45. `src/pages/settings/settings.tsx` — Pengaturan Profil Perusahaan
46. `src/pages/settings/module-navigation-settings.tsx` — Pengaturan Modul & Navigasi
47. `src/pages/kontrak/contract-editor-view.tsx` (+ `kontrak/index.tsx` & `section-contract-*.tsx`) — Editor Kontrak Kerja (tombol tambahan: pilihan bahasa, `Cetak / PDF`, dsb.)
48. `src/pages/surat/letter-editor-view.tsx` (+ `surat/index.tsx`) — Editor Surat Resmi (tombol tambahan: `Cetak / PDF`, dsb.)

*(Catatan: `src/pages/daftar/form-daftar.tsx` adalah form pendaftaran mandiri di dalam halaman/modal onboarding dan `src/pages/promo/promo-order-page.tsx` adalah halaman order promo — juga diaudit untuk keselarasan input/judul card tanpa merusak alur khususnya.)*

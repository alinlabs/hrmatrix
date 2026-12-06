export const CANONICAL_ORIGIN = 'https://hrmatrix.my.id';
export const INDEX_ROBOTS =
  'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';
export const NOINDEX_ROBOTS = 'noindex, nofollow';
export const NOINDEX_FOLLOW_ROBOTS = 'noindex, follow';

export interface RouteSEOItem {
  title: string;
  description: string;
  keywords?: string;
  canonicalPath?: string;
  heading?: string;
  summary?: string;
  robots?: string;
}

export interface ResolvedRouteSEO {
  title: string;
  description: string;
  keywords: string;
  cleanPath: string;
  canonicalPath: string;
  canonicalUrl: string;
  robots: string;
  isIndexable: boolean;
  isKnownRoute: boolean;
  heading: string;
  summary: string;
}

export const DEFAULT_KEYWORDS =
  'aplikasi hrd, aplikasi ga, tools ga, tools hr, aplikasi hrd gratis, software hrd, software hrd indonesia, tools hrd gratis, tools hr gratis, tools ga kantor, software ga, software general affair, aplikasi general affair indonesia, sistem general affair, manajemen ga, ga tools, software payroll, software payroll indonesia, aplikasi payroll, aplikasi penggajian, kalkulator gaji, hitung gaji online, pph 21 ter 2024, pph 21 ter 2025, kalkulator bpjs ketenagakerjaan, kalkulator bpjs kesehatan, aplikasi absensi online, aplikasi absensi gps, absensi qr code, jadwal shift kerja, roster shift karyawan, tukar shift online, manajemen cuti online, aplikasi cuti karyawan, manajemen aset kantor, inventaris aset perusahaan, pengadaan atk kantor, form purchase requisition pr, pemeliharaan fasilitas gedung, direktori vendor rekanan, buku tamu digital resepsionis, buku ekspedisi surat online, aplikasi ats indonesia, applicant tracking system, tes asesmen online disc tpa, template kpi karyawan, format surat pkwt pp 35, alvareza hilka pratama, dibuat oleh alvareza hilka pratama, karya alvareza hilka pratama, founder alvareza hilka pratama, hrmatrix';

export const GA_KEYWORDS =
  'aplikasi ga, tools ga, tools ga kantor, software ga, software general affair, aplikasi general affair indonesia, sistem general affair, manajemen ga, ga tools, aplikasi operasional kantor, manajemen aset kantor, inventaris aset perusahaan, aplikasi pengadaan atk, formulir purchase requisition pr, sistem kartu stok atk, pemeliharaan fasilitas kantor, maintenance request ga kantor, servis ac listrik gedung, direktori vendor rekanan, buku tamu digital resepsionis, buku ekspedisi surat keluar masuk, agenda surat kantor digital, alvareza hilka pratama, hrmatrix';

export const HR_PAYROLL_KEYWORDS =
  'software payroll, software payroll indonesia, aplikasi payroll, aplikasi payroll gratis, aplikasi penggajian karyawan, kalkulator gaji online, hitung gaji bersih, pph 21 ter 2024, pph 21 ter 2025, tarif efektif pph 21 pp 58 2023, kalkulator bpjs ketenagakerjaan, kalkulator bpjs kesehatan, aplikasi slip gaji, cetak slip gaji pdf, perhitungan lembur depnaker, upah lembur pp 35 2021, tools hr payroll, software hrd penggajian, alvareza hilka pratama, hrmatrix';

export const HR_ATTENDANCE_KEYWORDS =
  'aplikasi absensi online, aplikasi presensi gps, absensi barcode qr code, absensi online gratis, aplikasi absensi karyawan gratis, jadwal shift kerja, roster shift kerja, tukar shift kerja online, manajemen jadwal kerja, aplikasi cuti karyawan, manajemen cuti online, permohonan izin sakit cuti, tools hr, aplikasi hrd gratis, software hrd indonesia, alvareza hilka pratama, hrmatrix';

export const HR_RECRUITMENT_KEYWORDS =
  'aplikasi ats, applicant tracking system indonesia, software rekrutmen karyawan, portal lowongan kerja, asesmen tes online karyawan, psikotes online disc, tes penalaran kognitif tpa, situational judgement test sjt, tes bahasa inggris kerja, generator surat perjanjian kerja pkwt, offering letter, contoh kontrak pkwt pp 35, format kontrak magang, tools hr rekrutmen, alvareza hilka pratama, hrmatrix';

export const HR_KPI_KEYWORDS =
  'aplikasi kpi karyawan, software penilaian kinerja, template kpi gratis, indikator kpi perusahaan, review kinerja berkala, standarisasi job description, uraian jabatan hrd, kamus kompetensi kerja, tools hrd kpi, alvareza hilka pratama, hrmatrix';

export const ROUTE_CANONICAL_ALIASES: Record<string, string> = {
  '/index.html': '/',
  '/employees': '/karyawan',
  '/attendance': '/presensi',
  '/attendance/scan': '/presensi/scan',
  '/setup': '/daftar',
  '/lowongan': '/screening',
  '/ats': '/screening',
  '/kandidat': '/candidate',
  '/evaluation': '/candidate',
  '/evaluasi': '/candidate',
  '/about': '/tentang',
  '/pengaturan': '/settings',
  '/database': '/settings',
  '/settings/database': '/settings',
  '/navigasi': '/navigasi-cepat',
  '/bantuan': '/faq',
  '/promosi': '/promo',
  '/pricing': '/promo',
  '/prompts': '/prompt',
  '/poster': '/prompt',
  '/posters': '/prompt',
  '/prompt-poster': '/prompt',
  '/prompts-poster': '/prompt',
  '/kompensasi': '/payroll/tunjangan',
  '/regulation': '/payroll/tunjangan',
  '/settings/kpi-umum': '/kpi/katalog-umum',
  '/ga/dashboard': '/ga',
  '/ga/asset': '/ga/aset',
  '/ga/inventaris': '/ga/aset',
  '/ga/supplies': '/ga/atk',
  '/ga/pengadaan': '/ga/atk',
  '/ga/pr': '/ga/atk',
  '/ga/maintenance': '/ga/fasilitas',
  '/ga/booking': '/ga/fasilitas',
  '/ga/tiket': '/ga/keluhan',
  '/ga/complaints': '/ga/keluhan',
  '/ga/vendors': '/ga/vendor',
  '/ga/izin': '/ga/perizinan',
  '/ga/legalitas': '/ga/perizinan',
  '/ga/guestbook': '/ga/buku-tamu',
  '/ga/surat': '/ga/buku-tamu',
  '/ga/tamu': '/ga/buku-tamu',
  '/legal/kontrak': '/kontrak',
  '/legal/surat': '/surat',
  '/sk': '/surat',
  '/regulasi': '/legal',
  '/regulasi-hukum': '/legal',
  '/hukum': '/legal',
  '/regulasi/peraturan-perusahaan': '/legal/peraturan-perusahaan',
  '/regulasi/undang-undang': '/legal/undang-undang',
  '/regulasi/standar-iso': '/legal/standar-iso',
  '/legal/iso': '/legal/standar-iso',
  '/sop-workflow': '/legal/sop-workflow',
  '/sop': '/legal/sop-workflow',
  '/workflow': '/legal/sop-workflow',
  '/legal/sop': '/legal/sop-workflow',
  '/regulasi/sop-workflow': '/legal/sop-workflow',
};

export const ROUTE_SEO_DATA: Record<string, RouteSEOItem> = {
  '/': {
    title: 'Aplikasi HRIS, Software Payroll & General Affair (GA) Indonesia | HRMatrix',
    description:
      'Aplikasi HRIS, payroll & General Affair (GA) Indonesia terpadu. Hitung gaji, PPh 21 TER, BPJS, absensi GPS, KPI, kelola aset kantor, ATK, fasilitas, & vendor resmi.',
    heading: 'HRMatrix Indonesia — Aplikasi HRIS, Software Payroll & General Affair (GA) Terpadu',
    summary:
      'Cockpit eksekutif HRD dan operasional kantor Indonesia berbasis Local-First PWA IndexedDB: manajemen karyawan, presensi GPS/QR, shift, cuti, KPI, payroll PPh 21 TER, ATS, kontrak kerja, Peraturan Perusahaan Kemnaker, dan General Affairs.',
  },
  '/login': {
    title: 'Masuk & Daftar Workspace HRMatrix | Software HRIS, Payroll & GA Indonesia',
    description:
      'Masuk ke workspace HRMatrix atau daftarkan perusahaan baru secara gratis untuk mengelola database karyawan, presensi GPS/QR, KPI, PPh 21 TER, dan General Affairs.',
    heading: 'Masuk atau Daftar Workspace HRMatrix Indonesia',
    summary:
      'Portal autentikasi dan inisialisasi workspace HRIS, Payroll PPh 21 TER, serta General Affairs berbasis penyimpanan lokal terenkripsi di perangkat Anda.',
  },
  '/daftar': {
    title: 'Daftar HRMatrix - Form Pendaftaran Software HRIS & Payroll',
    description:
      'Daftarkan perusahaan Anda secara gratis di HRMatrix Indonesia. Nikmati kemudahan mengelola absensi karyawan, database HRD, dan proses payroll instan.',
    heading: 'Pendaftaran Profil Perusahaan HRMatrix Indonesia',
    summary:
      'Formulir inisialisasi identitas perusahaan, lokasi kantor GPS, dan aktivasi workspace HRIS, Payroll PPh 21 TER, serta General Affairs secara lokal dan privat di perangkat Anda.',
  },
  '/my-presensi': {
    title: 'My Presensi Karyawan - Absensi Online & GPS QR Code | HRMatrix',
    description:
      'Sistem presensi mandiri karyawan online. Lakukan absensi masuk/pulang, verifikasi lokasi GPS, scan QR Code, dan lihat riwayat kehadiran harian.',
    heading: 'My Presensi — Portal Absensi Mandiri GPS & QR Code',
    summary:
      'Portal absensi mandiri karyawan berbasis radius GPS kantor, pemindaian QR Code dinamis, dan riwayat kehadiran harian.',
  },
  '/karyawan': {
    title: 'Database Karyawan & Struktur Organisasi Perusahaan | HRMatrix',
    description:
      'Software HRD untuk mengelola database karyawan lengkap, struktur organisasi perusahaan, jabatan, dokumen kepegawaian, dan rekening bank.',
    heading: 'Database Induk Karyawan & Struktur Organisasi',
    summary:
      'Kelola profil induk SDM, NIK, departemen, jabatan, status PTKP, nomor BPJS Kesehatan & Ketenagakerjaan, rekening gaji, dan kartu QR presensi.',
  },
  '/presensi': {
    title: 'Presensi Harian & Rekapitulasi Kehadiran Karyawan | HRMatrix',
    description:
      'Aplikasi presensi online dan rekap absensi harian karyawan. Monitor absensi masuk/pulang, scan QR code, dan rekapitulasi kehadiran bulanan.',
    heading: 'Presensi Harian & Rekapitulasi Kehadiran Karyawan',
    summary:
      'Pemantauan jam masuk/pulang harian, rekap bulanan, status terlambat, cuti, izin, sakit, lembur, dan ekspor laporan kehadiran.',
  },
  '/presensi/scan': {
    title: 'Scan Presensi QR & Barcode Karyawan | HRMatrix',
    description:
      'Scan QR Code atau barcode ID karyawan untuk mencatat presensi masuk dan pulang secara cepat dengan verifikasi otomatis.',
    heading: 'Pemindai Presensi QR & Barcode Karyawan',
    summary:
      'Pencatatan kehadiran cepat melalui kamera QR Code maupun scanner barcode ID karyawan.',
  },
  '/jadwal': {
    title: 'Manajemen Jadwal Kerja, Shift & Tukar Shift | HRMatrix',
    description:
      'Kelola kalender jadwal kerja, matriks shift karyawan bergilir, permohonan tukar shift, dan jadwal lembur operasional secara otomatis.',
    heading: 'Jadwal Kerja, Matriks Roster Shift & Lembur',
    summary:
      'Pengelolaan pola kerja 5/6 hari, matriks multi-shift, tukar shift antar karyawan, dan pencatatan lembur sesuai UU No. 27 Tahun 2026 & PP 35/2021.',
  },
  '/cuti': {
    title: 'Manajemen Cuti Karyawan, Saldo & Kebijakan Izin | HRMatrix',
    description:
      'Aplikasi pengelolaan cuti karyawan. Cek saldo kuota cuti tahunan, form pengajuan cuti & sakit online, serta penetapan kebijakan cuti perusahaan.',
    heading: 'Manajemen Cuti, Saldo Kuota & Kebijakan Izin',
    summary:
      'Pemantauan hak cuti tahunan, pengajuan cuti/sakit/izin khusus, dan persetujuan berjenjang.',
  },
  '/payroll': {
    title: 'Sistem Penggajian & Aplikasi Payroll PPh 21 TER | HRMatrix',
    description:
      'Aplikasi payroll Indonesia gratis. Proses penggajian otomatis dengan potongan PPh 21 skema TER (PP 58/2023), kalkulator BPJS, dan cetak slip gaji PDF.',
    heading: 'Payroll & Penggajian Multi-Periode PPh 21 TER',
    summary:
      'Otomatisasi hitung gaji pokok, tunjangan, lembur, iuran BPJS Kesehatan/Ketenagakerjaan, PPh 21 TER PP 58/2023, dan cetak Slip Gaji PDF presisi.',
  },
  '/payroll_detail': {
    title: 'Detail Laporan Payroll & Ringkasan Gaji Karyawan | HRMatrix',
    description:
      'Rincian lengkap perhitungan payroll bulanan, komponen gaji pokok, tunjangan, lembur, potongan PPh 21 TER, BPJS, dan cetak slip gaji.',
  },
  '/payroll_employees': {
    title: 'Daftar Slip Gaji Karyawan & Export Slip Gaji PDF | HRMatrix',
    description:
      'Kelola dan cetak slip gaji karyawan untuk periode penggajian aktif secara massal atau individual dengan format resmi PDF.',
  },
  '/payroll/gaji': {
    title: 'Gaji Pokok, Struktur Grading & Referensi UMP/UMK 2026 | HRMatrix',
    description:
      'Kelola struktur skala upah Grade 1 dan seterusnya (Min, Mid, Maks) dengan preset wilayah UMP, UMR, dan UMK terbaru Indonesia.',
    heading: 'Struktur & Skala Upah + Referensi UMP/UMK 2026',
    summary:
      'Perencanaan struktur grading gaji pokok karyawan mengacu pada data UMP/UMK provinsi & kabupaten/kota di Indonesia.',
  },
  '/payroll/tunjangan': {
    title: 'Manajemen Komponen Tunjangan & Insentif Karyawan | HRMatrix',
    description:
      'Atur tunjangan tetap, tunjangan tidak tetap, bonus kinerja, dan insentif karyawan dalam sistem payroll HRMatrix.',
    heading: 'Komponen Tunjangan, Insentif, Bonus & Potongan Gaji',
    summary:
      'Konfigurasi komponen tunjangan tetap, tunjangan variabel, THR, lembur, dan potongan penggajian.',
  },
  '/payroll/bpjs': {
    title: 'Regulasi Iuran BPJS Kesehatan & Ketenagakerjaan | HRMatrix',
    description:
      'Konfigurasi tarif dan formula iuran BPJS Kesehatan dan BPJS Ketenagakerjaan (JKK, JKM, JHT, JP, JKP PP 6/2025) resmi pemerintah.',
    heading: 'Kalkulator & Regulasi Iuran BPJS Kesehatan & Ketenagakerjaan',
    summary:
      'Perhitungan otomatis kontribusi perusahaan & pekerja untuk BPJS Kesehatan, JKK, JKM, JHT, JP, dan JKP sesuai PP 6/2025.',
  },
  '/payroll/pajak': {
    title: 'Regulasi Pajak PPh 21, Tarif TER & PTKP | HRMatrix',
    description:
      'Kelola perhitungan pajak penghasilan PPh 21 dengan tarif efektif rata-rata (TER) bulanan, harian, dan Pasal 17.',
    heading: 'Kalkulator Pajak PPh 21 TER (PP 58/2023) & Pasal 17',
    summary:
      'Simulasi dan perhitungan otomatis tarif efektif rata-rata Kategori A, B, C sesuai PTKP karyawan.',
  },
  '/kompensasi_add': {
    title: 'Form Pengaturan Kompensasi & Kebijakan Tunjangan | HRMatrix',
    description:
      'Tambah dan sesuaikan aturan kompensasi karyawan, tunjangan jabatan, insentif kinerja, serta komponen pemotong gaji perusahaan.',
  },
  '/kpi': {
    title: 'Aplikasi Penilaian Kinerja & Evaluasi KPI Karyawan | HRMatrix',
    description:
      'Software penilaian kinerja karyawan. Pantau pencapaian KPI (Key Performance Indicator) bulanan, target departemen, dan evaluasi tim.',
    heading: 'KPI & Evaluasi Kinerja Karyawan',
    summary:
      'Penilaian Key Performance Indicator berbasis bobot sasaran kerja, realisasi pencapaian, dan skor kinerja periodik.',
  },
  '/kpi/katalog-umum': {
    title: 'Katalog Template Indikator KPI Nasional Gratis | HRMatrix',
    description:
      'Download ratusan template indikator KPI siap pakai gratis untuk berbagai industri, departemen, dan level jabatan di perusahaan Indonesia.',
    heading: 'Katalog Template Indikator KPI Lintas Divisi',
    summary:
      'Pustaka ratusan indikator KPI siap pakai untuk berbagai departemen dan industri di Indonesia.',
  },
  '/job-desk': {
    title: 'Contoh Job Description & Uraian Tugas Karyawan | HRMatrix',
    description:
      'Katalog standarisasi uraian jabatan (Job Description), kualifikasi kandidat, tugas utama, dan KPI posisi kerja untuk mempermudah HRD.',
    heading: 'Kamus Job Description & Standarisasi Uraian Jabatan',
    summary:
      'Referensi tanggung jawab jabatan, kualifikasi kompetensi, dan KPI posisi lintas puluhan sektor industri.',
  },
  '/lowongan_detail': {
    title: 'Detail Lowongan Kerja & Seleksi Pelamar ATS | HRMatrix',
    description:
      'Pantau progres pelamar kerja, kualifikasi kandidat, jadwalkan wawancara, dan proses penawaran kerja (offering letter) dalam satu sistem.',
  },
  '/demo': {
    title: 'Mode Demo Instan HRMatrix Indonesia | Aplikasi HRIS, Payroll & GA',
    description:
      'Jelajahi langsung HRMatrix Indonesia dengan data sampel terpadu: 6 periode payroll PPh 21 TER, KPI, presensi, jobdesk, dan General Affairs.',
    canonicalPath: '/',
    robots: NOINDEX_FOLLOW_ROBOTS,
  },
  '/screening': {
    title: 'Screening Lowongan & Applicant Tracking System (ATS) | HRMatrix',
    description:
      'Software ATS Indonesia. Publikasikan lowongan kerja, screening CV pelamar, dan kelola pipeline seleksi kandidat secara terstruktur.',
    heading: 'Screening & Portal Lowongan ATS Rekrutmen',
    summary:
      'Manajemen lowongan kerja, penyaringan CV pelamar, dan pipeline tahapan seleksi kandidat.',
  },
  '/assessment': {
    title: 'Assessment Hub & Tes Online Kandidat (DISC, TPA, SJT, English) | HRMatrix',
    description:
      'Platform asesmen psikotes online, penalaran kognitif TPA, etika kerja SJT, dan tes bahasa Inggris bisnis siap dibagikan ke kandidat dengan penskoran otomatis.',
    heading: 'Assessment Hub & Psikotes Online Kandidat',
    summary:
      'Paket tes psikotes DISC, Tes Penalaran Kognitif TPA, Situational Judgement Test (SJT), dan Business English.',
  },
  '/assessment/bank-soal': {
    title: 'Bank Soal Psikotes & Asesmen Kandidat (DISC, TPA, SJT, English) | HRMatrix',
    description:
      'Kelola dan sesuaikan bank soal tes online rekrutmen karyawan: Psikotes DISC, Tes TPA Kognitif, SJT, dan Business English.',
    heading: 'Bank Soal Psikotes & Asesmen Rekrutmen',
    summary:
      'Koleksi butir soal asesmen kompetensi, psikometri DISC, kognitif TPA, dan bahasa Inggris.',
  },
  '/kontrak': {
    title: 'Generator Dokumen Kontrak Kerja & Offering Letter (PKWT, PKWTT, SK) | HRMatrix',
    description:
      'Generator Offering Letter dan surat perjanjian kerja resmi sesuai UU No. 27 Tahun 2026 & PP 35/2021. Buat Offering, PKWT, PKWTT, magang, freelance & PDF Retina.',
    heading: 'Generator Offering Letter, Kontrak Kerja PKWT/PKWTT & SK Resmi',
    summary:
      'Pembuatan dan pratinjau PDF Retina untuk Offering Letter, kontrak kerja PKWT/PKWTT/Magang/Freelance dengan pencatatan Kemnaker, serta SK Promosi & Surat Peringatan.',
  },
  '/surat': {
    title: 'Generator Surat & SK Resmi HR (Promosi, Mutasi, SP, Paklaring) | HRMatrix',
    description:
      'Buat dan cetak PDF SK Pengangkatan, Promosi, Mutasi, Demosi, Surat Peringatan (SP1-SP3), Paklaring, dan Surat Tugas HR resmi.',
    heading: 'Generator Surat Keputusan & Korespondensi Resmi HR',
    summary:
      'Template surat resmi HRD berstandar PDF A4 Retina: SK Pengangkatan, Promosi, Mutasi, Demosi, SP1-SP3, Surat Tugas, dan Paklaring.',
  },
  '/legal': {
    title: 'Pusat Regulasi Ketenagakerjaan, PP Kemnaker, SOP & Standar ISO | HRMatrix',
    description:
      'Referensi Peraturan Perusahaan (PP) siap upload Kemnaker, UU No. 27/2026, PP 35/2021, PP 51/2023, PP 6/2025, Permenaker 28/2014, SOP Workflow, & Standar ISO HR.',
    heading: 'Pusat Regulasi Ketenagakerjaan, Peraturan Perusahaan & Standar ISO',
    summary:
      'Direktori terpadu Peraturan Perusahaan (Permenaker 28/2014 siap unggah pppkb.kemnaker.go.id), Undang-Undang Ketenagakerjaan RI, SOP & Workflow, dan Standar ISO.',
  },
  '/legal/peraturan-perusahaan': {
    title: 'Peraturan Perusahaan (PP) Siap Pengesahan Kemnaker RI | HRMatrix',
    description:
      'Penyusun naskah Peraturan Perusahaan lengkap Permenaker No. 28/2014 & UU No. 27/2026 beserta Lampiran Permohonan, Berita Acara Konsultasi Pekerja & PDF Retina.',
    heading: 'Peraturan Perusahaan (PP) — Format Pengesahan Kemnaker RI',
    summary:
      'Naskah lengkap Peraturan Perusahaan sesuai Permenaker 28/2014 dan UU No. 27/2026 lengkap dengan mode Naskah Bersih Kemnaker dan Bundel Pengesahan + Lampiran PDF Retina.',
  },
  '/legal/undang-undang': {
    title: 'Undang-Undang Ketenagakerjaan & Pengupahan RI | HRMatrix',
    description:
      'Rujukan pasal UU No. 27 Tahun 2026 tentang Pelindungan Ketenagakerjaan, PP 35/2021, PP 51/2023, PP 6/2025, Permenaker 7/2026, dan PP 58/2023 PPh 21 TER.',
    heading: 'Referensi Undang-Undang & Peraturan Ketenagakerjaan RI',
    summary:
      'Kumpulan regulasi resmi ketenagakerjaan Indonesia mulai dari UU No. 27 Tahun 2026 hingga peraturan pelaksanaan pengupahan dan jaminan sosial.',
  },
  '/legal/standar-iso': {
    title: 'Referensi Standar ISO HR, Mutu & K3 (9001, 27001, 45001, 30414) | HRMatrix',
    description:
      'Panduan klausul standar internasional ISO 9001, ISO 27001, ISO 45001 K3, dan ISO 30414 Human Capital Reporting untuk tata kelola perusahaan.',
    heading: 'Standar ISO Manajemen SDM, Mutu, Keamanan Informasi & K3',
    summary:
      'Panduan implementasi klausul ISO 9001, ISO 27001, ISO 45001 K3, dan ISO 30414 untuk audit dan tata kelola perusahaan.',
  },
  '/legal/sop-workflow': {
    title: 'SOP & Workflow Lintas 11 Departemen Perusahaan (Kemnaker & ISO) | HRMatrix',
    description:
      'Blueprint 37 SOP & Workflow lintas departemen (HR, Finance, GA & K3, Legal, IT, Operasional, Logistik, Sales, CS, R&D, Audit) dengan RACI, SLA, prosedur Kemnaker & PDF Retina.',
    heading: 'SOP & Workflow Lintas Departemen — Standar Kemnaker & ISO',
    summary:
      'Katalog 37 prosedur operasional standar (SOP) lengkap dengan matriks RACI, SLA, langkah kerja rekrutmen & PKWT Kemnaker, pengesahan PP, dan ekspor PDF A4 Retina.',
  },
  '/reports': {
    title: 'Laporan HR Analytics & Biaya Payroll Perusahaan | HRMatrix',
    description:
      'Dashboard analitik HR. Pantau headcount karyawan, turnover rate, distribusi gaji bulanan, dan akses 14 e-Portal pelaporan resmi pemerintah.',
    heading: 'Laporan HR Analytics & Direktori 14 e-Portal Pemerintah',
    summary:
      'Rekapitulasi analitik SDM, absensi, KPI, payroll, dan tautan pelaporan resmi Kemenaker WLKP, BPJS, DJP, OSS, KLHK, dan PUPR.',
  },
  '/settings': {
    title: 'Pengaturan Sistem (Akun, Modul & Database) | HRMatrix',
    description:
      'Konfigurasi akun pengelola, profil perusahaan, visibilitas modul sistem, serta pencadangan dan pemulihan database lokal IndexedDB.',
    heading: 'Pengaturan Sistem, Aktivasi Modul & Database Manager',
    summary:
      'Pengaturan profil perusahaan, aktivasi modul opsional, dan ekspor/impor cadangan database JSON penuh IndexedDB.',
  },
  '/ebook': {
    title: 'Download E-Book & Modul Panduan HRD Indonesia | HRMatrix',
    description:
      'Download e-book HRD gratis dan modul panduan manajemen SDM, penggajian (payroll), serta kepatuhan hukum tenaga kerja untuk UMKM.',
    heading: 'E-Book Panduan Praktis HRD & General Affairs Indonesia',
    summary:
      'Materi edukasi manajemen SDM, sistem penggajian PPh 21 TER, kepatuhan hukum ketenagakerjaan, dan tata kelola KPI.',
  },
  '/navigasi-cepat': {
    title: 'Navigasi Cepat & Peta Seluruh Fitur HRMatrix | HRMatrix',
    description:
      'Peta navigasi seluruh modul HRMatrix. Temukan fitur penggajian, absensi online, database karyawan, ATS, dan laporan HRD dengan cepat.',
    heading: 'Navigasi Cepat — Direktori Seluruh Modul HRMatrix',
    summary:
      'Peta akses cepat ke seluruh modul HRIS, Payroll, Rekrutmen ATS, Legal Kemnaker, General Affairs, dan Pelaporan.',
  },
  '/faq': {
    title: 'FAQ Aplikasi HRIS & Tanya Jawab Payroll | HRMatrix',
    description:
      'Kumpulan pertanyaan yang sering diajukan mengenai cara kerja software HRIS HRMatrix, rumus PPh 21 TER, kalkulator BPJS, dan akses PWA.',
    heading: 'FAQ — Tanya Jawab Seputar HRMatrix Indonesia',
    summary:
      'Jawaban lengkap mengenai arsitektur lokal IndexedDB, perhitungan PPh 21 TER, BPJS, presensi GPS/QR, kontrak Kemnaker, dan instalasi PWA.',
  },
  '/tentang': {
    title: 'Tentang HRMatrix Indonesia - Diciptakan oleh Alvareza Hilka Pratama | HRIS & Payroll',
    description:
      'Mengenal sistem HRMatrix Indonesia, platform HRIS, Payroll & GA ciptaan Alvareza Hilka Pratama yang didedikasikan untuk digitalisasi manajemen SDM di Indonesia.',
    heading: 'Tentang HRMatrix Indonesia — Pencipta & Arsitektur Sistem',
    summary:
      'Profil resmi Alvareza Hilka Pratama selaku pencipta dan arsitek HRMatrix Indonesia, filosofi arsitektur Local-First PWA IndexedDB, dan perlindungan privasi data perusahaan.',
  },
  '/prompt': {
    title: 'Direktori Prompt Poster Promosi & Mockup 3D | HRMatrix',
    description:
      'Katalog rincian seluruh halaman aplikasi HRMatrix beserta prompt pembuatan poster promosi rasio 4:5 portrait dengan visual mockup 3D.',
    heading: 'Direktori Prompt Poster & Presentasi Visual HRMatrix',
    summary:
      'Referensi aset materi promosi dan ringkasan deskripsi fitur setiap halaman aplikasi HRMatrix.',
  },
  '/promo': {
    title: 'Paket Promosi & Harga Lisensi Server HRMatrix Indonesia',
    description:
      'Daftar harga promo software HRIS & Payroll HRMatrix. Opsi sewa cloud tahunan minimal 12 bulan dan paket White Label beli putus server sendiri.',
    heading: 'Paket Lisensi Cloud & White Label On-Premise HRMatrix',
    summary:
      'Informasi opsi lisensi penggunaan cloud maupun kepemilikan server mandiri (White Label) untuk korporasi di Indonesia.',
  },
  '/ga': {
    title: 'Overview General Affair (GA) & Manajemen Operasional Kantor | HRMatrix',
    description:
      'Pusat manajemen operasional General Affair (GA) perusahaan: kontrol inventaris aset, pengadaan ATK & PR, servis fasilitas, vendor, dan buku tamu kantor.',
    heading: 'Overview General Affairs (GA) & Operasional Kantor',
    summary:
      'Dasbor terpadu General Affairs: aset perusahaan, stok ATK/pantry, jadwal ruang rapat & perawatan gedung, vendor/izin, serta buku tamu.',
  },
  '/ga/aset': {
    title: 'Manajemen Aset & Inventaris Perusahaan (General Affair) | HRMatrix',
    description:
      'Aplikasi pencatatan aset kantor, pelacakan inventaris, nomor barcode/SKU, kondisi aset, depresiasi, dan penanggung jawab inventaris perusahaan.',
    heading: 'Manajemen Aset & Inventaris Perusahaan (GA)',
    summary:
      'Registrasi aset kantor, pelacakan barcode/SKU, serah terima pemegang aset, dan perhitungan penyusutan nilai.',
  },
  '/ga/atk': {
    title: 'Pengadaan ATK, Purchase Requisition (PR) & Stok Kantor | HRMatrix',
    description:
      'Sistem pengadaan alat tulis kantor (ATK), formulir purchase requisition (PR), alur persetujuan, dan kontrol kartu stok perlengkapan operasional.',
    heading: 'Pengadaan ATK, Pantry & Purchase Requisition (PR)',
    summary:
      'Kontrol kartu stok perlengkapan kerja kantor dan formulir pengajuan pembelian Purchase Requisition.',
  },
  '/ga/fasilitas': {
    title: 'Jadwal Ruangan & Service Berkala Fasilitas GA | HRMatrix',
    description:
      'Kelola reservasi ruang meeting serta jadwal pemeliharaan preventif AC, listrik, genset, dan sarana gedung kantor.',
    heading: 'Manajemen Fasilitas, Booking Ruangan & Jadwal Service',
    summary:
      'Penjadwalan ruang rapat dan pemeliharaan preventif berkala sarana gedung.',
  },
  '/ga/keluhan': {
    title: 'Keluhan Kerusakan & Work Order Perbaikan Fasilitas GA | HRMatrix',
    description:
      'Laporkan keluhan kerusakan sarana kantor, pantau status tiket perbaikan, penugasan teknisi PIC, dan riwayat work order.',
    heading: 'Keluhan Kerusakan & Work Order Perbaikan Fasilitas',
    summary:
      'Pelaporan kerusakan sarana gedung, pemantauan work order teknisi PIC, dan riwayat log tindak lanjut perbaikan.',
  },
  '/ga/vendor': {
    title: 'Daftar Rekanan Vendor & Kontrak Supplier GA | HRMatrix',
    description:
      'Database vendor resmi perusahaan, kontak PIC supplier, dan pemantauan masa berlaku kontrak kerja sama operasional.',
    heading: 'Daftar Rekanan Vendor & Kontrak Supplier',
    summary:
      'Pengelolaan database vendor supplier resmi perusahaan serta pemantauan masa aktif kontrak kerja sama.',
  },
  '/ga/perizinan': {
    title: 'Perizinan GA, Pajak STNK, Uji KIR & Legalitas Gedung | HRMatrix',
    description:
      'Pantau masa berlaku pajak STNK 1/5 tahunan, Uji KIR kendaraan dinas, izin gedung SLF/PBG, K3, dan asuransi aset perusahaan.',
    heading: 'Perizinan GA, STNK, Uji KIR & Legalitas Operasional',
    summary:
      'Pengawasan masa berlaku STNK 1 & 5 tahunan, Uji KIR kendaraan operasional, SLF, PBG, dan izin K3.',
  },
  '/ga/buku-tamu': {
    title: 'Buku Tamu Digital & Ekspedisi Surat Masuk / Keluar | HRMatrix',
    description:
      'Pencatatan buku tamu resepsionis kantor digital, log kunjungan visitor, manifest penerimaan paket, dan buku ekspedisi surat keluar/masuk.',
    heading: 'Buku Tamu Digital & Log Ekspedisi Surat Kantor',
    summary:
      'Resepsionis visitor digital, pencatatan paket kurir, serta agenda ekspedisi surat masuk/keluar perusahaan.',
  },
  '/candidate': {
    title: 'Daftar Kandidat Rekrutmen & Matriks Evaluasi Skor | HRMatrix',
    description:
      'Daftar pelamar kerja terintegrasi hasil Screening ATS, Assessment Tes Online, dan Checklist Wawancara untuk penetapan hiring decision.',
    heading: 'Evaluasi Kandidat & Background Checking Tools',
    summary:
      'Matriks penilaian wawancara terstruktur, perbandingan skor asesmen kandidat, dan verifikasi ke 9 portal resmi pemerintah.',
  },
  '/sitemap': {
    title: 'Sitemap XML & Peta Situs Resmi | HRMatrix Indonesia',
    description:
      'Peta situs XML resmi sistem HRMatrix Indonesia untuk pengindeksan Googlebot, Bingbot, dan panduan seluruh rute fitur HRIS, Payroll, GA, dan Dokumen.',
    robots: NOINDEX_FOLLOW_ROBOTS,
  },
  '/sitemap.xml': {
    title: 'sitemap.xml — Peta Situs XML Terverifikasi | HRMatrix Indonesia',
    description:
      'Peta situs XML standar Sitemaps.org 0.9 HRMatrix Indonesia dengan metadata protokol penjelajahan mesin pencari.',
    robots: NOINDEX_FOLLOW_ROBOTS,
  },
  '/robots.txt': {
    title: 'robots.txt — Aturan Perayapan Mesin Pencari | HRMatrix Indonesia',
    description:
      'Direktif robots.txt resmi HRMatrix Indonesia yang mengizinkan perayapan halaman utama serta integrasi tautan sitemap.xml.',
    robots: NOINDEX_FOLLOW_ROBOTS,
  },
  '/403': {
    title: 'Akses Dibatasi (403) | HRMatrix Indonesia',
    description: 'Halaman akses terbatas HRMatrix Indonesia.',
    robots: NOINDEX_ROBOTS,
  },
  '/500': {
    title: 'Gangguan Sistem (500) | HRMatrix Indonesia',
    description: 'Terjadi kesalahan sementara saat memproses halaman HRMatrix Indonesia.',
    robots: NOINDEX_ROBOTS,
  },
  '/404': {
    title: 'Halaman Tidak Ditemukan (404) | HRMatrix Indonesia',
    description:
      'Halaman yang Anda tuju tidak ditemukan atau telah dipindahkan. Kembali ke beranda HRMatrix Indonesia untuk mengakses sistem HRIS & GA.',
    robots: NOINDEX_ROBOTS,
  },
};

export function normalizeRawPathname(rawPathname: string): string {
  const withoutQuery = (rawPathname || '/').split('?')[0].split('#')[0];
  let collapsed = withoutQuery.replace(/\/{2,}/g, '/');
  if (!collapsed.startsWith('/')) {
    collapsed = `/${collapsed}`;
  }
  if (collapsed.endsWith('/index.html')) {
    collapsed = collapsed.slice(0, -'/index.html'.length) || '/';
  }
  if (collapsed.length > 1) {
    collapsed = collapsed.replace(/\/+$/, '') || '/';
  }
  return collapsed;
}

export function normalizeCanonicalPath(rawPathname: string): string {
  const clean = normalizeRawPathname(rawPathname);
  const lower = clean.toLowerCase();
  if (ROUTE_CANONICAL_ALIASES[lower]) {
    return ROUTE_CANONICAL_ALIASES[lower];
  }
  if (lower.startsWith('/regulasi/peraturan-perusahaan/')) {
    return clean.replace(/^\/regulasi/i, '/legal');
  }
  if (lower.startsWith('/regulasi/undang-undang/')) {
    return clean.replace(/^\/regulasi/i, '/legal');
  }
  if (lower.startsWith('/regulasi/standar-iso/')) {
    return clean.replace(/^\/regulasi/i, '/legal');
  }
  if (lower.startsWith('/legal/iso/')) {
    return clean.replace(/^\/legal\/iso/i, '/legal/standar-iso');
  }
  if (lower.startsWith('/legal/sop/')) {
    return clean.replace(/^\/legal\/sop/i, '/legal/sop-workflow');
  }
  if (lower.startsWith('/regulasi/sop-workflow/')) {
    return clean.replace(/^\/regulasi/i, '/legal');
  }
  if (lower.startsWith('/sop-workflow/')) {
    return `/legal${clean}`;
  }
  if (lower.startsWith('/sop/')) {
    return clean.replace(/^\/sop/i, '/legal/sop-workflow');
  }
  if (lower.startsWith('/workflow/')) {
    return clean.replace(/^\/workflow/i, '/legal/sop-workflow');
  }
  if (lower.startsWith('/kandidat/')) {
    return clean.replace(/^\/kandidat/i, '/candidate');
  }
  if (lower.startsWith('/evaluation/')) {
    return clean.replace(/^\/evaluation/i, '/candidate');
  }
  if (lower.startsWith('/evaluasi/')) {
    return clean.replace(/^\/evaluasi/i, '/candidate');
  }
  if (lower.startsWith('/lowongan/')) {
    return clean.replace(/^\/lowongan/i, '/screening');
  }
  if (lower.startsWith('/kompensasi/add')) {
    return '/payroll/tunjangan';
  }
  if (lower.startsWith('/regulation/add') || lower.startsWith('/regulation/edit') || lower.startsWith('/kompensasi/edit')) {
    return '/payroll/tunjangan';
  }
  return clean;
}

export function getKeywordsForPath(cleanPath: string): string {
  if (cleanPath.startsWith('/ga')) return GA_KEYWORDS;
  if (
    cleanPath.startsWith('/payroll') ||
    cleanPath.startsWith('/kompensasi') ||
    cleanPath.startsWith('/regulation') ||
    cleanPath === '/reports'
  ) {
    return HR_PAYROLL_KEYWORDS;
  }
  if (
    cleanPath.startsWith('/presensi') ||
    cleanPath.startsWith('/attendance') ||
    cleanPath.startsWith('/jadwal') ||
    cleanPath.startsWith('/cuti') ||
    cleanPath.startsWith('/my-presensi')
  ) {
    return HR_ATTENDANCE_KEYWORDS;
  }
  if (
    cleanPath.startsWith('/screening') ||
    cleanPath.startsWith('/lowongan') ||
    cleanPath.startsWith('/ats') ||
    cleanPath.startsWith('/candidate') ||
    cleanPath.startsWith('/kandidat') ||
    cleanPath.startsWith('/assessment') ||
    cleanPath.startsWith('/kontrak') ||
    cleanPath.startsWith('/surat')
  ) {
    return HR_RECRUITMENT_KEYWORDS;
  }
  if (cleanPath.startsWith('/kpi') || cleanPath.startsWith('/job-desk')) {
    return HR_KPI_KEYWORDS;
  }
  return DEFAULT_KEYWORDS;
}

export function resolveRouteSeo(rawPathname: string, rawSearch = ''): ResolvedRouteSEO {
  const cleanPath = normalizeRawPathname(rawPathname);
  const canonicalPath = normalizeCanonicalPath(cleanPath);
  const searchLower = (rawSearch || '').toLowerCase();

  let item: RouteSEOItem | undefined = ROUTE_SEO_DATA[canonicalPath];
  let isKnownRoute = Boolean(item);

  if (!item) {
    if (canonicalPath.startsWith('/demo')) {
      item = ROUTE_SEO_DATA['/demo'];
      isKnownRoute = true;
    } else if (canonicalPath.startsWith('/presensi/rekap/')) {
      item = {
        title: 'Detail Rekap Presensi Karyawan | HRMatrix',
        description:
          'Rincian log kehadiran harian, hak cuti yang digunakan, keterlambatan, dan rekapitulasi absensi karyawan per periode.',
      };
      isKnownRoute = true;
    } else if (canonicalPath.startsWith('/payroll/')) {
      item = canonicalPath.endsWith('/employees')
        ? ROUTE_SEO_DATA['/payroll_employees']
        : ROUTE_SEO_DATA['/payroll_detail'];
      isKnownRoute = true;
    } else if (canonicalPath.startsWith('/screening/')) {
      item = ROUTE_SEO_DATA['/lowongan_detail'];
      isKnownRoute = true;
    } else if (canonicalPath.startsWith('/candidate/')) {
      item = {
        title: 'Detail Evaluasi & Profil Kandidat | HRMatrix',
        description:
          'Detail kualifikasi, riwayat berkas, hasil tes online, dan lembar kerja penilaian wawancara kandidat rekrutmen.',
      };
      isKnownRoute = true;
    } else if (canonicalPath.startsWith('/assessment/')) {
      item = ROUTE_SEO_DATA['/assessment/bank-soal'];
      isKnownRoute = true;
    } else if (canonicalPath.startsWith('/kontrak/')) {
      item = ROUTE_SEO_DATA['/kontrak'];
      isKnownRoute = true;
    } else if (canonicalPath.startsWith('/surat/')) {
      item = ROUTE_SEO_DATA['/surat'];
      isKnownRoute = true;
    } else if (canonicalPath.startsWith('/legal/peraturan-perusahaan/')) {
      item = ROUTE_SEO_DATA['/legal/peraturan-perusahaan'];
      isKnownRoute = true;
    } else if (canonicalPath.startsWith('/legal/undang-undang/')) {
      item = ROUTE_SEO_DATA['/legal/undang-undang'];
      isKnownRoute = true;
    } else if (canonicalPath.startsWith('/legal/standar-iso/')) {
      item = ROUTE_SEO_DATA['/legal/standar-iso'];
      isKnownRoute = true;
    } else if (canonicalPath.startsWith('/legal/sop-workflow/')) {
      item = ROUTE_SEO_DATA['/legal/sop-workflow'];
      isKnownRoute = true;
    } else if (
      canonicalPath.startsWith('/ga/vendor/izin/') ||
      canonicalPath.startsWith('/ga/izin/') ||
      canonicalPath.startsWith('/ga/perizinan/')
    ) {
      item = {
        title: canonicalPath.endsWith('/edit') || canonicalPath.endsWith('/baru')
          ? 'Formulir Dokumen Izin, STNK & Uji KIR | HRMatrix'
          : 'Detail & Riwayat Dokumen Izin, STNK & Uji KIR | HRMatrix',
        description:
          'Pencatatan data utama serta riwayat kronologis perpanjangan izin operasional, pajak STNK 1/5 tahunan, dan Uji KIR kendaraan dinas.',
        robots: NOINDEX_FOLLOW_ROBOTS,
      };
      isKnownRoute = true;
    } else if (
      canonicalPath.startsWith('/ga/fasilitas/servis/') ||
      canonicalPath.startsWith('/ga/maintenance/servis/')
    ) {
      item = {
        title: canonicalPath.endsWith('/edit') || canonicalPath.endsWith('/baru')
          ? 'Formulir Jadwal Service Fasilitas Kantor | HRMatrix'
          : 'Detail & Record Pemeliharaan Fasilitas Kantor | HRMatrix',
        description:
          'Pengelolaan data utama jadwal pemeliharaan sarana gedung, biaya perawatan, dan rekam jejak servis berkala.',
        robots: NOINDEX_FOLLOW_ROBOTS,
      };
      isKnownRoute = true;
    } else if (
      canonicalPath.startsWith('/ga/keluhan/') ||
      canonicalPath.startsWith('/ga/fasilitas/tiket/')
    ) {
      item = {
        title: canonicalPath.endsWith('/edit') || canonicalPath.endsWith('/baru')
          ? 'Formulir Tiket Keluhan & Perbaikan Fasilitas | HRMatrix'
          : 'Detail Work Order & Riwayat Perbaikan Fasilitas | HRMatrix',
        description:
          'Pelaporan kerusakan sarana gedung, penugasan teknisi PIC, dan catatan log tindak lanjut perbaikan.',
        robots: NOINDEX_FOLLOW_ROBOTS,
      };
      isKnownRoute = true;
    } else {
      item = ROUTE_SEO_DATA['/404'];
      isKnownRoute = false;
    }
  }

  const hasNonCanonicalQuery =
    searchLower.includes('redirect=') ||
    searchLower.includes('data=clear') ||
    searchLower.includes('user=new') ||
    searchLower.includes('code=') ||
    searchLower.includes('qr=');

  const effectiveCanonicalPath = isKnownRoute
    ? canonicalPath === '/demo'
      ? '/'
      : canonicalPath
    : '/404';

  const robots = !isKnownRoute
    ? NOINDEX_ROBOTS
    : hasNonCanonicalQuery
      ? NOINDEX_FOLLOW_ROBOTS
      : item.robots || INDEX_ROBOTS;

  const isIndexable = robots.startsWith('index');
  const keywords = item.keywords || getKeywordsForPath(effectiveCanonicalPath);
  const canonicalUrl = `${CANONICAL_ORIGIN}${effectiveCanonicalPath === '/' ? '/' : effectiveCanonicalPath}`;
  const heading = item.heading || item.title.split('|')[0].trim();
  const summary = item.summary || item.description;

  return {
    title: item.title,
    description: item.description,
    keywords,
    cleanPath,
    canonicalPath: effectiveCanonicalPath,
    canonicalUrl,
    robots,
    isIndexable,
    isKnownRoute,
    heading,
    summary,
  };
}

export function isSearchCrawlerUserAgent(userAgent = ''): boolean {
  if (!userAgent) return false;
  return /(googlebot|google-inspectiontool|adsbot-google|apis-google|mediapartners-google|bingbot|msnbot|duckduckbot|yandexbot|baiduspider|applebot|slurp|facebookexternalhit|twitterbot|linkedinbot|whatsapp|telegrambot|crawler|spider|lighthouse)/i.test(
    userAgent
  );
}

function escapeHtmlAttr(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function replaceMetaTag(html: string, attrName: 'name' | 'property', attrVal: string, content: string): string {
  const escapedContent = escapeHtmlAttr(content);
  const pattern = new RegExp(
    `(<meta\\s+[^>]*${attrName}=["']${attrVal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*\\bcontent=["'])[^"']*(["'][^>]*>)`,
    'i'
  );
  if (pattern.test(html)) {
    return html.replace(pattern, `$1${escapedContent}$2`);
  }
  return html;
}

function replaceLinkTag(html: string, selectorRegex: RegExp, href: string): string {
  const escapedHref = escapeHtmlAttr(href);
  if (selectorRegex.test(html)) {
    return html.replace(selectorRegex, `$1${escapedHref}$2`);
  }
  return html;
}

/**
 * Injects route-accurate canonical, hreflang, robots, title, OpenGraph, and semantic pre-render
 * HTML into index.html for Express / Vite SSR middleware so crawlers receive authoritative
 * per-URL metadata on the initial HTTP response before JavaScript boots.
 */
export function applySeoToHtml(html: string, rawPathname: string, rawSearch = ''): string {
  const seo = resolveRouteSeo(rawPathname, rawSearch);

  let out = html;
  out = out.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtmlText(seo.title)}</title>`);
  out = replaceMetaTag(out, 'name', 'title', seo.title);
  out = replaceMetaTag(out, 'name', 'description', seo.description);
  out = replaceMetaTag(out, 'name', 'keywords', seo.keywords);
  out = replaceMetaTag(out, 'name', 'robots', seo.robots);
  out = replaceMetaTag(out, 'name', 'googlebot', seo.robots);
  out = replaceMetaTag(out, 'name', 'bingbot', seo.robots);

  out = replaceLinkTag(
    out,
    /(<link\s+[^>]*rel=["']canonical["'][^>]*\bhref=["'])[^"']*(["'][^>]*>)/i,
    seo.canonicalUrl
  );
  out = replaceLinkTag(
    out,
    /(<link\s+[^>]*rel=["']alternate["'][^>]*hreflang=["']id["'][^>]*\bhref=["'])[^"']*(["'][^>]*>)/i,
    seo.canonicalUrl
  );
  out = replaceLinkTag(
    out,
    /(<link\s+[^>]*rel=["']alternate["'][^>]*hreflang=["']x-default["'][^>]*\bhref=["'])[^"']*(["'][^>]*>)/i,
    seo.canonicalUrl
  );

  out = replaceMetaTag(out, 'property', 'og:url', seo.canonicalUrl);
  out = replaceMetaTag(out, 'property', 'og:title', seo.title);
  out = replaceMetaTag(out, 'property', 'og:description', seo.description);
  out = replaceMetaTag(out, 'name', 'twitter:url', seo.canonicalUrl);
  out = replaceMetaTag(out, 'name', 'twitter:title', seo.title);
  out = replaceMetaTag(out, 'name', 'twitter:description', seo.description);

  // Provide unique semantic HTML inside #root before React mounts (cleanly replaced by createRoot)
  if (seo.canonicalPath !== '/') {
    const preRenderSnippet = `<div id="root"><main style="max-width:880px;margin:32px auto;padding:20px;font-family:system-ui,-apple-system,sans-serif;color:#0f172a"><p style="font-size:12px;color:#475569;margin-bottom:6px"><a href="${CANONICAL_ORIGIN}/" style="color:#2563eb;text-decoration:none">HRMatrix Indonesia</a> / ${escapeHtmlText(seo.canonicalPath.replace(/^\//, ''))}</p><h1 style="font-size:24px;font-weight:800;margin:0 0 10px 0">${escapeHtmlText(seo.heading)}</h1><p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 16px 0">${escapeHtmlText(seo.summary)}</p><nav aria-label="Navigasi Modul Utama" style="font-size:13px;color:#2563eb"><a href="${CANONICAL_ORIGIN}/">Beranda</a> &bull; <a href="${CANONICAL_ORIGIN}/daftar">Daftar Perusahaan</a> &bull; <a href="${CANONICAL_ORIGIN}/karyawan">Karyawan</a> &bull; <a href="${CANONICAL_ORIGIN}/payroll">Payroll</a> &bull; <a href="${CANONICAL_ORIGIN}/kontrak">Kontrak Kerja</a> &bull; <a href="${CANONICAL_ORIGIN}/legal/peraturan-perusahaan">Peraturan Perusahaan</a> &bull; <a href="${CANONICAL_ORIGIN}/tentang">Tentang</a></nav></main></div>`;
    out = out.replace(/<div\s+id=["']root["']\s*>\s*<\/div>/i, preRenderSnippet);
  }

  return out;
}

import { HR_FORMULA_DETAILS, HRFormulaDetail } from './ebook-formulas';

export { HR_FORMULA_DETAILS, type HRFormulaDetail };

import { Chapter, SubSection } from "../../../pages/ebook/ebook-types";
export type { Chapter, SubSection };

import { bab1Arsitektur } from "./bab-1-arsitektur";
import { bab2Karyawan } from "./bab-2-karyawan";
import { bab3Kehadiran } from "./bab-3-kehadiran";
import { bab4Penggajian } from "./bab-4-penggajian";
import { bab5Kpi } from "./bab-5-kpi";
import { bab6JobDesk } from "./bab-6-jobdesk";
import { bab7Laporan } from "./bab-7-laporan";
import { bab8Database } from "./bab-8-database";
import { bab9Rekrutmen } from "./bab-9-rekrutmen";
import { bab10HubunganIndustrial } from "./bab-10-hubungan-industrial";
import { bab11TalentCulture } from "./bab-11-talent-culture";
import { bab12HrStrategic } from "./bab-12-hr-strategic";

export const PANDUAN_CHAPTERS: Chapter[] = [
  bab1Arsitektur,
  bab2Karyawan,
  bab3Kehadiran,
  bab4Penggajian,
  bab5Kpi,
  bab6JobDesk,
  bab7Laporan,
  bab8Database,
  bab9Rekrutmen,
  bab10HubunganIndustrial,
  bab11TalentCulture,
  bab12HrStrategic
];


// Glosarium Istilah HR, Pajak, dan Ketenagakerjaan
export interface GlossaryTerm {
  term: string;
  fullName: string;
  category: 'Ketenagakerjaan' | 'Pajak' | 'BPJS' | 'Sistem';
  definition: string;
  legalRef?: string;
}

export const HR_GLOSSARY: GlossaryTerm[] = [
  {
    term: 'STAR',
    fullName: 'Situation, Task, Action, Result',
    category: 'Ketenagakerjaan',
    definition: 'Teknik wawancara berbasis perilaku (*Behavioral Event Interview*) untuk menilai kompetensi nyata kandidat berdasarkan pengalaman kerja konkret di masa lalu.',
    legalRef: 'Standar Praktik Rekrutmen & Asesmen HR Modern'
  },
  {
    term: 'HRBP',
    fullName: 'Human Resource Business Partner',
    category: 'Sistem',
    definition: 'Peran strategis HR yang berfokus menyelaraskan manajemen sumber daya manusia dengan tujuan finansial dan pertumbuhan bisnis perusahaan.',
    legalRef: 'Kerangka Kerja Manajemen SDM Strategis'
  },
  {
    term: 'TNA',
    fullName: 'Training Needs Analysis',
    category: 'Ketenagakerjaan',
    definition: 'Proses analisis sistematis untuk mengidentifikasi celah kompetensi (*skill gap*) antara kinerja aktual karyawan (skor KPI) dengan standar yang dibutuhkan organisasi.',
    legalRef: 'Manajemen Pengembangan Karyawan & Diklat'
  },
  {
    term: 'eNPS',
    fullName: 'Employee Net Promoter Score',
    category: 'Ketenagakerjaan',
    definition: 'Metrik pengukuran kepuasan dan loyalitas karyawan terhadap perusahaan dengan mengajukan pertanyaan seberapa besar mereka merekomendasikan tempat kerja kepada orang lain.',
    legalRef: 'Metrik Keterikatan Karyawan (Employee Engagement)'
  },
  {
    term: 'PKWT',
    fullName: 'Perjanjian Kerja Waktu Tertentu',
    category: 'Ketenagakerjaan',
    definition: 'Perjanjian kerja antara pekerja/buruh dengan pengusaha untuk mengadakan hubungan kerja dalam waktu tertentu atau untuk pekerjaan tertentu yang selesai dalam jangka waktu tertentu maksimal 4 tahun akumulatif (maksimal 2 tahun awal + maksimal 2x perpanjangan masing-masing 1 tahun).',
    legalRef: 'Pasal 82, 85-89 UU No. 27 Tahun 2026 jo. PP No. 35/2021 (Transisional)'
  },
  {
    term: 'PKWTT',
    fullName: 'Perjanjian Kerja Waktu Tidak Tertentu',
    category: 'Ketenagakerjaan',
    definition: 'Perjanjian kerja antara pekerja/buruh dengan pengusaha untuk mengadakan hubungan kerja yang bersifat tetap sampai masa pensiun, meninggal dunia, atau terjadi pemutusan hubungan kerja.',
    legalRef: 'Pasal 90-92 UU No. 27 Tahun 2026 jo. PP No. 35/2021 (Transisional)'
  },
  {
    term: 'TER',
    fullName: 'Tarif Efektif Rata-Rata',
    category: 'Pajak',
    definition: 'Skema pemotongan pajak penghasilan Pasal 21 bulanan yang mempermudah penghitungan dengan mengalikan langsung penghasilan bruto bulanan dengan persentase tarif sesuai layer dan kategori PTKP.',
    legalRef: 'PP No. 58 Tahun 2023 & PMK No. 168 Tahun 2023'
  },
  {
    term: 'PTKP',
    fullName: 'Penghasilan Tidak Kena Pajak',
    category: 'Pajak',
    definition: 'Batasan nominal penghasilan wajib pajak orang pribadi yang dibebaskan dari pengenaan pajak penghasilan (PPh 21). Nilai dasar untuk wajib pajak lajang (TK/0) adalah Rp 54.000.000 per tahun.',
    legalRef: 'UU No. 7 Tahun 2021 tentang Harmonisasi Peraturan Perpajakan (UU HPP)'
  },
  {
    term: '1/173',
    fullName: 'Faktor Pembagi Upah Lembur Sejam',
    category: 'Ketenagakerjaan',
    definition: 'Standar pembagi resmi untuk menghitung upah lembur per jam dari upah bulanan (gaji pokok ditambah tunjangan tetap), yang didasarkan pada rata-rata jam kerja per bulan di Indonesia (`52 minggu ÷ 12 bulan × 40 jam = 173,33 jam`).',
    legalRef: 'Pasal 116 & 125 UU No. 27 Tahun 2026 jo. PP No. 35/2021 (Transisional) & Kepmenakertrans No. KEP.102/MEN/VI/2004'
  },
  {
    term: 'JHT',
    fullName: 'Jaminan Hari Tua',
    category: 'BPJS',
    definition: 'Program perlindungan jaminan sosial tenaga kerja berupa tabungan pensiun yang dibayarkan sekaligus saat pekerja mencapai usia pensiun, mengalami cacat total tetap, atau meninggal dunia. Total iuran 5.7% (3.7% perusahaan + 2% karyawan).',
    legalRef: 'PP No. 46 Tahun 2015'
  },
  {
    term: 'JP',
    fullName: 'Jaminan Pensiun',
    category: 'BPJS',
    definition: 'Program jaminan sosial tenaga kerja berupa penghasilan berkala setiap bulan setelah pekerja pensiun. Total iuran 3.0% (2.0% perusahaan + 1.0% karyawan) dengan batas maksimal upah tertinggi Rp 11.086.300/bulan (efektif Maret 2026).',
    legalRef: 'PP No. 45 Tahun 2015'
  },
  {
    term: 'JKK',
    fullName: 'Jaminan Kecelakaan Kerja',
    category: 'BPJS',
    definition: 'Perlindungan atas risiko kecelakaan kerja mulai dari perjalanan berangkat kerja, di tempat kerja, hingga perjalanan pulang. Iuran 100% ditanggung oleh perusahaan dengan persentase 0.24% s.d. 1.74% (dengan rekomposisi 0.14% ke JKP).',
    legalRef: 'PP No. 44 Tahun 2015 jo. PP No. 6 Tahun 2025'
  },
  {
    term: 'JKM',
    fullName: 'Jaminan Kematian',
    category: 'BPJS',
    definition: 'Santunan kematian yang diberikan kepada ahli waris pekerja yang meninggal dunia bukan akibat kecelakaan kerja. Iuran 100% ditanggung perusahaan sebesar 0.30% dari upah sebulan.',
    legalRef: 'PP No. 44 Tahun 2015'
  },
  {
    term: 'JKP',
    fullName: 'Jaminan Kehilangan Pekerjaan',
    category: 'BPJS',
    definition: 'Jaminan sosial bagi pekerja yang mengalami PHK berupa manfaat uang tunai 60% dari upah (plafon maks Rp 5.000.000) selama maksimal 6 bulan, akses informasi pasar kerja, dan pelatihan kerja. Total iuran 0.36% (0.22% APBN + 0.14% rekomposisi JKK, tanpa potongan tambahan gaji pekerja).',
    legalRef: 'PP No. 6 Tahun 2025 (Perubahan atas PP No. 37 Tahun 2021) & UU No. 27 Tahun 2026'
  },
  {
    term: 'IndexedDB',
    fullName: 'Indexed Database API (Client-Side Storage)',
    category: 'Sistem',
    definition: 'Teknologi basis data NoSQL transaksional bawaan peramban (*browser*) yang memungkinkan penyimpanan data berkapasitas besar secara lokal di perangkat pengguna dengan enkripsi sandbox sistem operasi.',
    legalRef: 'W3C Recommendation Indexed Database API 3.0'
  }
];

export interface FAQItem {
  question: string;
  answer: string;
  category: string;
  legalBasis?: string;
}

export const HR_FAQ: FAQItem[] = [
  {
    question: 'Bagaimana jika karyawan masuk di pertengahan bulan, berapa gaji yang wajib dibayarkan?',
    answer: 'Karyawan yang mulai bekerja di pertengahan siklus penggajian berhak menerima gaji pokok prorata yang dihitung berdasarkan jumlah hari kerja efektif aktual yang dijalaninya dibagi total hari kerja normal di bulan tersebut dikalikan upah pokok bulanan.',
    category: 'Penggajian',
    legalBasis: 'Pasal 137 UU No. 27 Tahun 2026 jo. PP No. 51 Tahun 2023 (Perubahan atas PP No. 36/2021)'
  },
  {
    question: 'Apakah karyawan berstatus PKWT (Kontrak) boleh diberikan masa percobaan (Probation)?',
    answer: 'TIDAK BOLEH. Berdasarkan Pasal 85 UU No. 27 Tahun 2026 jo. PP No. 35/2021 (Transisional), perjanjian kerja waktu tertentu (PKWT) tidak dapat mensyaratkan adanya masa percobaan kerja. Jika dalam PKWT disyaratkan masa percobaan, maka masa percobaan yang disyaratkan tersebut batal demi hukum dan status karyawan secara hukum otomatis berubah menjadi PKWTT (Karyawan Tetap).',
    category: 'Ketenagakerjaan',
    legalBasis: 'Pasal 85 UU No. 27/2026 & PP No. 35/2021 (Transisional)'
  },
  {
    question: 'Berapa lama masa berlaku Surat Peringatan (SP) dan apakah SP harus diberikan secara berurutan?',
    answer: 'Masing-masing Surat Peringatan (SP 1, SP 2, SP 3) berlaku selama 6 (enam) bulan. SP tidak harus diberikan berurutan; perusahaan dapat menerbitkan SP 3 atau SP Terakhir secara langsung apabila pekerja melakukan pelanggaran berat atau bersifat mendesak yang diatur dalam Peraturan Perusahaan (PP) atau Perjanjian Kerja Bersama (PKB).',
    category: 'Hubungan Industrial',
    legalBasis: 'Pasal 232-250 UU No. 27 Tahun 2026 jo. PP No. 35/2021 (Transisional)'
  },
  {
    question: 'Apakah pekerja kontrak (PKWT) yang mengundurkan diri (resign) berhak mendapat kompensasi PKWT?',
    answer: 'Berdasarkan Pasal 88-89 UU No. 27 Tahun 2026 jo. Pasal 17 PP No. 35 Tahun 2021 (Transisional), apabila salah satu pihak mengakhiri hubungan kerja sebelum berakhirnya jangka waktu yang ditetapkan dalam PKWT, pihak yang mengakhiri wajib membayar ganti rugi sebesar upah pekerja sampai batas waktu berakhirnya jangka waktu perjanjian kerja, namun pengusaha tetap membayarkan uang kompensasi yang besarannya dihitung proporsional sesuai masa kerja yang telah diselesaikan.',
    category: 'Ketenagakerjaan',
    legalBasis: 'Pasal 88-89 UU No. 27/2026 jo. Pasal 17 PP No. 35/2021'
  },
  {
    question: 'Berapa batas maksimal pemotongan denda keterlambatan dari gaji karyawan?',
    answer: 'Berdasarkan regulasi pengupahan ketenagakerjaan, total seluruh pemotongan upah (termasuk denda disiplin, cicilan pinjaman, dan ganti rugi) dalam 1 periode pembayaran upah tidak boleh melebihi 50% dari total upah bulanan yang seharusnya diterima karyawan agar tidak mengganggu kelangsungan hidup pekerja.',
    category: 'Kompensasi',
    legalBasis: 'Pasal 65 PP No. 36 Tahun 2021 jo. PP No. 51 Tahun 2023'
  },
  {
    question: 'Bagaimana cara memindahkan seluruh data HRMatrix ke laptop/komputer lain?',
    answer: 'Buka menu Database Manager pada laptop lama, klik tombol "Download Backup JSON" untuk mengunduh berkas cadangan. Kemudian buka HRMatrix di browser laptop baru, masuk ke Database Manager, dan unggah berkas *.json* tersebut melalui fitur "Restore Backup". Seluruh data karyawan, gaji, dan riwayat presensi akan langsung pulih seketika.',
    category: 'Sistem & Teknis'
  },
  {
    question: 'Apakah perhitungan PPh 21 TER berlaku juga untuk THR dan bonus tahunan?',
    answer: 'Ya. Berdasarkan PMK No. 168 Tahun 2023, pada bulan di mana karyawan menerima THR atau bonus, nominal THR/bonus tersebut ditambahkan ke dalam Penghasilan Bruto bulan bersangkutan, lalu total penghasilan bruto tersebut dikalikan dengan persentase tarif TER sesuai kategori PTKP karyawan.',
    category: 'Pajak',
    legalBasis: 'PMK No. 168 Tahun 2023 Pasal 5 & Lampiran PP No. 58 Tahun 2023'
  }
];

export const HR_FAQS = HR_FAQ;

export interface RegulatoryReference {
  nomor: string;
  tentang: string;
  keterangan: string;
}

export const REGULATORY_REFERENCES: RegulatoryReference[] = [
  {
    nomor: 'UU No. 27 Tahun 2026',
    tentang: 'Pelindungan Ketenagakerjaan (23 Bab, 313 Pasal — Efektif 28 Oktober 2026)',
    keterangan: 'Undang-undang induk baru yang mencabut & menggantikan UU No. 13/2003 serta klaster ketenagakerjaan UU No. 6/2023. Mengatur batas PKWT maks 4 tahun (2+1+1), larangan penahanan ijazah/dokumen pribadi (Pasal 78), cuti melahirkan min 3 bulan, cuti tahunan tidak terpotong cuti bersama, penghapusan pengali pesangon 0.5x, Dana Cadangan Pesangon, alih daya, TKA, dan pekerja sektor informal.'
  },
  {
    nomor: 'PP No. 35 Tahun 2021 (Transisional)',
    tentang: 'PKWT, Alih Daya, Waktu Kerja dan Waktu Istirahat, serta PHK',
    keterangan: 'Tetap berlaku transisional sepanjang tidak bertentangan dengan UU No. 27/2026: mengatur formula wajib uang kompensasi PKWT (1 bulan gaji per 12 bulan kerja), skema lembur resmi, serta rincian tabel pesangon (dengan penyesuaian batas PKWT 4 tahun dan penghapusan pengali 0.5x sesuai UU No. 27/2026).'
  },
  {
    nomor: 'PP No. 51 Tahun 2023 (Perubahan PP 36/2021)',
    tentang: 'Pengupahan, Upah Minimum & Struktur Skala Upah',
    keterangan: 'Mengatur formula penghitungan upah minimum berbasis KHL dan pertumbuhan ekonomi, struktur dan skala upah (SUSU), proporsi gaji pokok min 75%, serta batas pemotongan denda maksimal 50%.'
  },
  {
    nomor: 'PP No. 6 Tahun 2025 & Permenaker No. 7 Tahun 2026',
    tentang: 'Jaminan Kehilangan Pekerjaan (JKP) & Pelaksanaan Pekerjaan Alih Daya',
    keterangan: 'PP 6/2025 menetapkan iuran JKP 0.36% (0.22% APBN + 0.14% rekomposisi JKK) dengan manfaat tunai 60% upah hingga 6 bulan. Permenaker 7/2026 mengatur teknis pembatasan & pelaksanaan pekerjaan alih daya (outsourcing).'
  },
  {
    nomor: 'PP No. 58 Tahun 2023 & PMK No. 168 Tahun 2023',
    tentang: 'Tarif Efektif Rata-Rata (TER) PPh Pasal 21 & Petunjuk Pelaksanaan',
    keterangan: 'Menetapkan standarisasi pemotongan PPh 21 bulanan masa Januari s.d. November menggunakan TER Kategori A, B, dan C berdasarkan status PTKP serta rekonsiliasi Pasal 17 UU HPP pada masa Desember.'
  },
  {
    nomor: 'Kepmenakertrans No. 102/2004',
    tentang: 'Waktu Kerja Lembur dan Upah Kerja Lembur',
    keterangan: 'Landasan hukum baku faktor pengali upah lembur 1/173 per jam dari upah bulanan, pengali 1.5x dan 2.0x hari kerja biasa, serta pengali 2.0x, 3.0x, 4.0x pada hari libur resmi.'
  },
  {
    nomor: 'PP No. 44, 45, 46 Tahun 2015 & Perpres No. 64 Tahun 2020',
    tentang: 'Penyelenggaraan Program BPJS Ketenagakerjaan & BPJS Kesehatan',
    keterangan: 'Mengatur tarif JKK (0.24%-1.74%), JKM (0.30%), JHT (5.7%), JP (3% dengan plafon upah 2026 Rp 11.086.300/bulan), serta BPJS Kesehatan 5% (4% perusahaan + 1% pekerja, plafon Rp 12.000.000).'
  },
  {
    nomor: 'Permenaker No. 6 Tahun 2016',
    tentang: 'Tunjangan Hari Raya (THR) Keagamaan Bagi Pekerja/Buruh',
    keterangan: 'Mewajibkan pembayaran THR keagamaan minimal 1 bulan upah untuk masa kerja 12 bulan dan proporsional untuk masa kerja 1 s.d. <12 bulan paling lambat H-7 hari raya.'
  },
  {
    nomor: 'UU No. 21/2000, UU No. 2/2004, UU No. 1/1970 & UU No. 24/2011',
    tentang: 'Serikat Pekerja, PPHI, Keselamatan Kerja (K3) & Badan Penyelenggara Jaminan Sosial',
    keterangan: 'Pilar regulasi sektoral ketenagakerjaan Indonesia untuk kebebasan berserikat, mekanisme Bipartit-Tripartit-PHI, standar K3 tempat kerja, dan penyelenggaraan jaminan sosial nasional.'
  }
];

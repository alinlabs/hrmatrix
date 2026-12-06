import {
  CompanyRegulationChapter,
  KemnakerChecklistItem,
  PpDocumentConfig,
} from '../../../pages/regulasi/types';

/**
 * Kompilasi Lengkap Standar Peraturan Perusahaan (PP) Indonesia
 * Sesuai UU No. 27 Tahun 2026 tentang Pelindungan Ketenagakerjaan,
 * Permenaker No. 28 Tahun 2014 tentang Tata Cara Pembuatan dan Pengesahan PP,
 * UU No. 21/2000, UU No. 2/2004, UU No. 1/1970, UU No. 24/2011,
 * PP No. 35/2021 (Transisional), PP No. 51/2023, PP No. 6/2025, & Permenaker No. 7/2026.
 */
export const COMPANY_REGULATION_DATA: CompanyRegulationChapter[] = [
  {
    id: 'bab-1',
    chapterNumber: 'BAB I',
    title: 'KETENTUAN UMUM & PENGERTIAN ISTILAH',
    description: 'Definisi formal istilah perusahaan, pengusaha, pekerja, atasan langsung, tempat kerja, serta maksud dan tujuan pembuatan Peraturan Perusahaan berdasarkan UU No. 27 Tahun 2026.',
    articles: [
      {
        number: 1,
        title: 'Pengertian dan Istilah',
        legalReference: 'Ketentuan Umum UU No. 27 Tahun 2026 tentang Pelindungan Ketenagakerjaan',
        hrImplementationNote: 'Pastikan nama PT dan representasi pimpinan disesuaikan dengan Akta Notaris terbaru.',
        content: `Dalam Peraturan Perusahaan ini yang dimaksud dengan:
1. Perusahaan adalah Badan Usaha yang berbadan hukum perseroan terbatas yang menjalankan kegiatan usaha secara sah di wilayah Republik Indonesia.
2. Pengusaha adalah Direksi atau orang perseorangan yang diberi kuasa penuh untuk memimpin dan mewakili jalannya Perusahaan.
3. Pekerja/Karyawan adalah setiap orang yang bekerja pada Perusahaan dengan menerima upah atau imbalan dalam bentuk lain berdasarkan Perjanjian Kerja.
4. Atasan Langsung adalah Pejabat/Pimpinan yang ditunjuk Perusahaan untuk membawahi, mengarahkan, dan mengawasi pelaksanaan tugas pekerjaan Pekerja.
5. Perjanjian Kerja adalah perjanjian antara Pekerja dan Pengusaha yang memuat syarat-syarat kerja, hak, dan kewajiban kedua belah pihak.
6. Tempat Kerja adalah setiap ruangan atau lapangan, tertutup atau terbuka, bergerak atau tetap, di darat, permukaan air, dalam air, maupun udara di mana Pekerja bekerja untuk kepentingan Perusahaan.`
      },
      {
        number: 2,
        title: 'Maksud dan Tujuan',
        legalReference: 'UU No. 27 Tahun 2026 tentang Pelindungan Ketenagakerjaan',
        hrImplementationNote: 'Dasar filosofis hubungan industrial yang harmonis, dinamis, dan berkeadilan (LKS Bipartit).',
        content: `1. Menetapkan hak, kewajiban, tata tertib, dan syarat kerja yang berlaku bagi seluruh Pekerja dan Perusahaan.
2. Menciptakan dan memelihara hubungan kerja yang harmonis, aman, dinamis, dan berkeadilan demi kemajuan bersama serta peningkatan kesejahteraan Pekerja.
3. Menjamin adanya kepastian hukum dalam pengelolaan personalia, tata disiplin, pembinaan karir, serta pelindungan tenaga kerja sesuai UU No. 27 Tahun 2026.`
      },
      {
        number: 3,
        title: 'Ruang Lingkup dan Keberlakuan',
        legalReference: 'UU No. 27 Tahun 2026 & UU No. 21 Tahun 2000',
        hrImplementationNote: 'Berlaku bagi seluruh pekerja kantor pusat, cabang, maupun penempatan remote/hybrid tanpa mengurangi hak berserikat.',
        content: `1. Peraturan Perusahaan ini mengikat dan berlaku bagi seluruh Pekerja di lingkungan Perusahaan, baik di kantor pusat, kantor cabang, proyek operasional, maupun pekerja dengan skema kerja jarak jauh (remote/hybrid).
2. Apabila terdapat perjanjian kerja perorangan yang memuat ketentuan kurang dari standar Peraturan Perusahaan ini atau bertentangan dengan peraturan perundang-undangan, maka ketentuan tersebut batal demi hukum dan yang berlaku adalah standar perlindungan yang lebih baik.
3. Perusahaan menghormati kebebasan Pekerja untuk membentuk atau menjadi anggota Serikat Pekerja/Serikat Buruh sesuai UU No. 21 Tahun 2000.`
      }
    ]
  },
  {
    id: 'bab-2',
    chapterNumber: 'BAB II',
    title: 'PENERIMAAN KARYAWAN, LARANGAN TAHAN IJAZAH & HUBUNGAN KERJA',
    description: 'Syarat penerimaan karyawan, larangan penahanan ijazah/dokumen pribadi (Pasal 78 UU 27/2026), batas PKWT 2+1+1 (maks 4 tahun), masa percobaan PKWTT, serta tata kelola alih daya dan pemagangan.',
    articles: [
      {
        number: 4,
        title: 'Syarat Penerimaan & Larangan Penahanan Ijazah/Dokumen Pribadi',
        legalReference: 'Pasal 78 UU No. 27 Tahun 2026 (Anti Diskriminasi & Larangan Penahanan Ijazah)',
        hrImplementationNote: 'Verifikasi keaslian ijazah cukup melalui salinan/PDDikti; dilarang keras menahan dokumen asli pekerja.',
        content: `1. Penerimaan Pekerja didasarkan pada kebutuhan formasi organisasi kerja dan kualifikasi kompetensi jabatan yang ditetapkan Perusahaan secara objektif tanpa diskriminasi suku, agama, ras, gender, status pernikahan, atau disabilitas (Equal Employment Opportunity).
2. Setiap pelamar wajib menunjukkan dokumen administratif yang sah (KTP/NIK, Ijazah resmi, NPWP, dan berkas pendukung lain) untuk keperluan verifikasi data.
3. Sesuai Pasal 78 UU No. 27 Tahun 2026, Perusahaan dilarang keras mensyaratkan, meminta, atau menahan ijazah asli, sertifikat kompetensi, KTP, akta kelahiran, atau dokumen pribadi lainnya milik Pekerja sebagai jaminan kerja dalam bentuk apa pun.`
      },
      {
        number: 5,
        title: 'Perjanjian Kerja Waktu Tertentu (PKWT)',
        legalReference: 'Pasal 82, 85, 86, 88–89 UU No. 27 Tahun 2026 jo. PP No. 35/2021 (Transisional)',
        hrImplementationNote: 'Maksimal 2 tahun awal + maks 2x perpanjangan @ 1 tahun (total maks 4 tahun). Dilarang probation pada PKWT.',
        content: `1. PKWT hanya dapat diadakan untuk pekerjaan yang menurut jenis dan sifat atau kegiatannya akan selesai dalam waktu tertentu atau bersifat sementara/musiman, dan bukan untuk pekerjaan yang bersifat tetap.
2. Sesuai Pasal 82 UU No. 27 Tahun 2026, PKWT berdasarkan jangka waktu dibuat paling lama 2 (dua) tahun dan hanya dapat diperpanjang paling banyak 2 (dua) kali dengan masing-masing perpanjangan paling lama 1 (satu) tahun (total maksimal 4 tahun).
3. PKWT wajib dibuat secara tertulis dalam Bahasa Indonesia (atau Bilingual dengan teks Bahasa Indonesia yang mengikat) dan dicatatkan secara daring ke instansi ketenagakerjaan paling lambat 3 (tiga) hari kerja sejak ditandatangani.
4. Pada PKWT dilarang mensyaratkan masa percobaan kerja (probation). Apabila dicantumkan, ketentuan masa percobaan tersebut batal demi hukum dan masa kerja tetap dihitung.`
      },
      {
        number: 6,
        title: 'Masa Percobaan Kerja (Probation) PKWTT, Alih Daya & Pemagangan',
        legalReference: 'UU No. 27 Tahun 2026 (Pasal 36 & Bab Alih Daya) jo. Permenaker No. 7 Tahun 2026',
        hrImplementationNote: 'Probation maks 3 bulan hanya sah pada PKWTT dengan upah minimal UMR; pemagangan bukan hubungan kerja.',
        content: `1. Untuk Perjanjian Kerja Waktu Tidak Tertentu (PKWTT / Karyawan Tetap), Perusahaan dapat mensyaratkan masa percobaan kerja paling lama 3 (tiga) bulan dengan upah sekurang-kurangnya sebesar Upah Minimum yang berlaku.
2. Pekerja yang lulus masa percobaan diangkat resmi sebagai Karyawan Tetap melalui Surat Keputusan (SK) Perusahaan.
3. Penyerahan sebagian pelaksanaan pekerjaan melalui perusahaan alih daya (outsourcing) tunduk pada pembatasan dan perlindungan hak pekerja sesuai UU No. 27 Tahun 2026 dan Permenaker No. 7 Tahun 2026.
4. Penyelenggaraan pemagangan mengacu pada Pasal 36 UU No. 27 Tahun 2026 berdasarkan perjanjian pemagangan tertulis dengan pembimbingan, uang saku, dan jaminan kecelakaan kerja serta bukan merupakan hubungan kerja.`
      }
    ]
  },
  {
    id: 'bab-3',
    chapterNumber: 'BAB III',
    title: 'HARI KERJA, JAM KERJA, ISTIRAHAT & KERJA LEMBUR',
    description: 'Skema waktu kerja formal 40 jam/minggu (Pasal 116 UU 27/2026), waktu istirahat harian/mingguan, serta aturan kerja lembur dan perhitungan upah lembur 1/173 (Pasal 125 UU 27/2026).',
    articles: [
      {
        number: 7,
        title: 'Waktu Kerja dan Jam Kerja',
        legalReference: 'Pasal 116 UU No. 27 Tahun 2026 jo. Pasal 21 PP No. 35 Tahun 2021 (Transisional)',
        hrImplementationNote: 'Pilih sistem 5 hari kerja (8 jam/hari) atau 6 hari kerja (7 jam/hari) dengan total 40 jam/minggu.',
        content: `1. Perusahaan menetapkan waktu kerja standar 40 (empat puluh) jam dalam 1 (satu) minggu dengan pilihan sistem:
   a. 5 (lima) hari kerja dalam seminggu: 8 (delapan) jam sehari (Senin s/d Jumat).
   b. 6 (enam) hari kerja dalam seminggu: 7 (tujuh) jam sehari (Senin s/d Sabtu).
2. Jam kerja operasional harian standar ditetapkan pukul 08.30 s/d 17.30 WIB dengan waktu istirahat minimal 1 (satu) jam yang tidak dihitung sebagai jam kerja.
3. Untuk unit kerja operasional khusus atau pelayanan, jam kerja dapat diatur dengan sistem giliran kerja (shift) dengan tetap mematuhi batas maksimal 40 jam seminggu dan hak istirahat mingguan.`
      },
      {
        number: 8,
        title: 'Kerja Lembur dan Upah Lembur',
        legalReference: 'Pasal 125 UU No. 27 Tahun 2026 jo. Pasal 26–34 PP No. 35 Tahun 2021 (Transisional)',
        hrImplementationNote: 'Wajib ada Surat Perintah Lembur (SPL) tertulis dan batas lembur maksimal 4 jam/hari atau 18 jam/minggu.',
        content: `1. Kerja lembur adalah pekerjaan yang dilakukan melebihi jam kerja reguler harian atau pekerjaan pada hari istirahat mingguan/hari libur resmi.
2. Kerja lembur hanya dapat dilakukan atas dasar Surat Perintah Lembur tertulis dari Atasan Langsung dan persetujuan dari Pekerja yang bersangkutan.
3. Waktu kerja lembur paling banyak 4 (empat) jam dalam 1 (satu) hari dan 18 (delapan belas) jam dalam 1 (satu) minggu (tidak termasuk lembur hari libur resmi).
4. Perhitungan upah sejam kerja lembur menggunakan rumus resmi: 1/173 x Upah Sebulan (Upah Pokok + Tunjangan Tetap).
5. Perusahaan wajib menyediakan makanan dan minuman bergizi minimal 1.400 kkal apabila kerja lembur berlangsung selama 4 (empat) jam atau lebih.`
      }
    ]
  },
  {
    id: 'bab-4',
    chapterNumber: 'BAB IV',
    title: 'SISTEM PENGUPAHAN, TUNJANGAN & BENEFIT',
    description: 'Prinsip pengupahan dan Upah Minimum berbasis KHL (Pasal 137 & 139 UU 27/2026), struktur skala upah (SUSU), komponen tunjangan, pajak PPh 21 TER, serta Tunjangan Hari Raya (THR).',
    articles: [
      {
        number: 9,
        title: 'Komponen Upah, Upah Minimum & Struktur Skala Upah',
        legalReference: 'Pasal 137 & 139 UU No. 27 Tahun 2026 jo. PP No. 51 Tahun 2023 (Perubahan PP 36/2021)',
        hrImplementationNote: 'Upah pokok minimal 75% dari total upah tetap dan tidak boleh di bawah UMP/UMK.',
        content: `1. Komposisi penghasilan Pekerja terdiri dari:
   a. Gaji Pokok (Basic Salary).
   b. Tunjangan Tetap (Fixed Allowance): Tunjangan Jabatan / Keahlian.
   c. Tunjangan Tidak Tetap (Variable Allowance): Tunjangan Kehadiran / Transport / Makan berdasarkan absensi.
2. Perusahaan dilarang membayar upah lebih rendah dari Upah Minimum yang ditetapkan pemerintah daerah setempat (UMP/UMK), dengan besaran Upah Pokok minimal 75% (tujuh puluh lima persen) dari jumlah Upah Pokok dan Tunjangan Tetap.
3. Perusahaan menyusun dan menerapkan Struktur dan Skala Upah (SUSU) yang adil berdasarkan golongan, jabatan, masa kerja, pendidikan, dan kompetensi.`
      },
      {
        number: 10,
        title: 'Tata Cara Pembayaran Upah dan Pajak PPh 21 TER',
        legalReference: 'UU No. 27 Tahun 2026, PP No. 51/2023 & PP No. 58/2023 jo. PMK 168/2023',
        hrImplementationNote: 'Gaji dibayarkan via transfer bank resmi disertai slip gaji dan pemotongan PPh 21 TER/Pasal 17.',
        content: `1. Pembayaran upah dilakukan secara teratur setiap 1 (satu) bulan sekali pada tanggal 25 (dua puluh lima) setiap bulannya melalui transfer rekening bank atas nama Pekerja.
2. Apabila tanggal pembayaran upah jatuh pada hari libur resmi atau hari libur perbankan, maka pembayaran dilakukan pada hari kerja sebelumnya.
3. Perusahaan memotong Pajak Penghasilan (PPh Pasal 21 sesuai skema TER PP No. 58/2023 & PMK 168/2023) serta iuran wajib Jaminan Sosial dari upah Pekerja sesuai peraturan perundang-undangan.`
      },
      {
        number: 11,
        title: 'Tunjangan Hari Raya (THR) Keagamaan',
        legalReference: 'Permenaker No. 6 Tahun 2016 jo. UU No. 27 Tahun 2026',
        hrImplementationNote: 'Wajib dibayarkan paling lambat H-7 hari raya penuh dalam mata uang Rupiah.',
        content: `1. Perusahaan wajib memberikan THR Keagamaan kepada Pekerja yang telah memiliki masa kerja minimal 1 (satu) bulan secara terus menerus.
2. Besaran THR Keagamaan:
   a. Masa kerja 12 bulan terus-menerus: 1 (satu) bulan upah (Upah Pokok + Tunjangan Tetap).
   b. Masa kerja 1 s/d kurang dari 12 bulan: Dihitung proporsional (Masa Kerja / 12) x 1 Bulan Upah.
3. THR Keagamaan dibayarkan paling lambat 7 (tujuh) hari sebelum Hari Raya Keagamaan yang bersangkutan dalam bentuk uang rupiah.`
      }
    ]
  },
  {
    id: 'bab-5',
    chapterNumber: 'BAB V',
    title: 'JAMINAN SOSIAL KETENAGAKERJAAN, KESEHATAN & K3',
    description: 'Kepesertaan BPJS Ketenagakerjaan (JKK, JKM, JHT, JP plafon 2026, & JKP PP 6/2025), BPJS Kesehatan, serta perlindungan Keselamatan dan Kesehatan Kerja (UU No. 1/1970).',
    articles: [
      {
        number: 12,
        title: 'Kepesertaan BPJS Kesehatan dan Ketenagakerjaan (Termasuk JKP)',
        legalReference: 'UU No. 24 Tahun 2011, Plafon JP 2026 & PP No. 6 Tahun 2025 (JKP)',
        hrImplementationNote: 'Iuran disetor paling lambat tanggal 10 (Kesehatan) dan tanggal 15 (TK); JKP 0,36% dibiayai APBN 0,22% + rekomposisi JKK 0,14%.',
        content: `1. Perusahaan wajib mendaftarkan seluruh Pekerja dalam program jaminan sosial nasional:
   a. BPJS Kesehatan untuk jaminan pemeliharaan kesehatan Pekerja beserta anggota keluarga yang sah (4% Perusahaan, 1% Pekerja, batas upah Rp 12.000.000).
   b. BPJS Ketenagakerjaan meliputi: Jaminan Kecelakaan Kerja (JKK), Jaminan Kematian (JKM), Jaminan Hari Tua (JHT), Jaminan Pensiun (JP dengan plafon upah 2026 Rp 11.086.300/bulan), serta Jaminan Kehilangan Pekerjaan (JKP sesuai PP No. 6 Tahun 2025).
2. Pembayaran iuran jaminan sosial dikelola dan disetorkan tepat waktu sesuai tarif resmi tanpa memungut iuran tambahan dari Pekerja di luar porsi pekerja yang sah.`
      },
      {
        number: 13,
        title: 'Keselamatan dan Kesehatan Kerja (K3)',
        legalReference: 'UU No. 1 Tahun 1970 tentang Keselamatan Kerja & UU No. 27 Tahun 2026',
        hrImplementationNote: 'Menyediakan APD standar, P3K, serta membentuk P2K3 bila memenuhi ambang batas pekerja/risiko.',
        content: `1. Perusahaan berkomitmen menyediakan lingkungan kerja yang aman, higienis, dan sehat bebas dari potensi bahaya kecelakaan maupun penyakit akibat kerja di seluruh lokasi kerja.
2. Pekerja wajib menaati prosedur K3, menggunakan Alat Pelindung Diri (APD) yang disediakan, serta segera melaporkan potensi bahaya atau insiden kepada tim K3/Atasan.
3. Perusahaan menyediakan fasilitas Pertolongan Pertama Pada Kecelakaan (P3K), jalur evakuasi, dan membentuk Panitia Pembina K3 (P2K3) sesuai UU No. 1 Tahun 1970.`
      }
    ]
  },
  {
    id: 'bab-6',
    chapterNumber: 'BAB VI',
    title: 'HAK CUTI, ISTIRAHAT & IZIN MENINGGALKAN PEKERJAAN',
    description: 'Cuti tahunan 12 hari kerja tanpa terpotong cuti bersama pemerintah (Pasal 118 UU 27/2026), cuti sakit, cuti melahirkan s/d 6 bulan (Pasal 121 & 123 UU 27/2026 jo. UU KIA), cuti haid, dan izin resmi berbayar.',
    articles: [
      {
        number: 14,
        title: 'Cuti Tahunan & Perlindungan dari Pemotongan Cuti Bersama',
        legalReference: 'Pasal 118 ayat (5) & (6) UU No. 27 Tahun 2026',
        hrImplementationNote: 'Sesuai Pasal 118 ayat (6) UU 27/2026, cuti bersama pemerintah TIDAK memotong hak cuti tahunan 12 hari pekerja.',
        content: `1. Pekerja berhak atas Cuti Tahunan paling sedikit 12 (dua belas) hari kerja setelah bekerja selama 12 (dua belas) bulan secara terus menerus pada Perusahaan.
2. Pengajuan cuti tahunan disampaikan melalui sistem HR minimal 3 (tiga) hari kerja sebelumnya dengan persetujuan Atasan Langsung, kecuali untuk kebutuhan mendesak.
3. Sesuai Pasal 118 ayat (6) UU No. 27 Tahun 2026, hari cuti bersama yang ditetapkan oleh Pemerintah tidak memotong hak cuti tahunan Pekerja sebagaimana dimaksud pada ayat (1).`
      },
      {
        number: 15,
        title: 'Cuti Sakit, Cuti Haid & Cuti Melahirkan',
        legalReference: 'Pasal 121, 123, 127 UU No. 27 Tahun 2026 jo. UU No. 4 Tahun 2024 (UU KIA)',
        hrImplementationNote: 'Cuti melahirkan min 3 bulan + perpanjangan maks 3 bulan atas indikasi medis (100% upah bln 1–4, 75% bln 5–6).',
        content: `1. Cuti Sakit: Pekerja yang tidak masuk kerja karena sakit berhak atas upah penuh sesuai ketentuan dengan menyerahkan Surat Keterangan Sakit resmi dari dokter.
2. Cuti Haid: Pekerja perempuan yang merasakan sakit pada hari pertama dan kedua masa haid berhak tidak bekerja dengan tetap menerima upah penuh setelah memberitahukan Perusahaan.
3. Cuti Melahirkan: Pekerja perempuan berhak atas istirahat melahirkan paling singkat 3 (tiga) bulan dan dapat diperpanjang paling lama 3 (tiga) bulan berikutnya apabila terdapat kondisi medis khusus ibu/anak berdasarkan surat keterangan dokter.
4. Selama cuti melahirkan, hak upah pekerja perempuan dibayar penuh 100% untuk bulan ke-1 s/d ke-4 serta 75% untuk bulan ke-5 dan ke-6, dan Perusahaan dilarang melakukan PHK terhadap pekerja karena hamil/melahirkan.`
      },
      {
        number: 16,
        title: 'Izin Khusus Resmi dengan Upah Penuh',
        legalReference: 'Pasal 127 UU No. 27 Tahun 2026 jo. UU No. 4 Tahun 2024 (UU KIA)',
        hrImplementationNote: 'Izin resmi ini wajib dibayar penuh dan tidak memotong kuota Cuti Tahunan karyawan.',
        content: `Pekerja berhak mendapatkan izin tidak bekerja dengan tetap menerima upah penuh dan tanpa mengurangi hak Cuti Tahunan untuk keperluan sebagai berikut:
a. Pernikahan Pekerja sendiri: 3 (tiga) hari kerja.
b. Pernikahan anak kandung Pekerja: 2 (dua) hari kerja.
c. Khitanan / Pembaptisan anak kandung: 2 (dua) hari kerja.
d. Istri sah melahirkan atau keguguran kandungan: 2 (dua) hari kerja (dan dapat diberikan tambahan hingga 3 hari pendampingan sesuai kesepakatan berdasarkan UU KIA).
e. Suami/Istri, Orang Tua/Mertua, atau Anak/Menantu meninggal dunia: 2 (dua) hari kerja.
f. Anggota keluarga dalam satu rumah meninggal dunia: 1 (satu) hari kerja.
g. Melaksanakan kewajiban ibadah keagamaan yang diwajibkan agama (misal: Ibadah Haji pertama kali): Sesuai jadwal resmi.`
      }
    ]
  },
  {
    id: 'bab-7',
    chapterNumber: 'BAB VII',
    title: 'TATA TERTIB, KODE ETIK & KEWAJIBAN KARYAWAN',
    description: 'Kewajiban disiplin kerja, presensi harian, kerahasiaan informasi (NDA), perlindungan data pribadi (UU PDP), serta kebijakan anti-pelecehan dan kekerasan di tempat kerja.',
    articles: [
      {
        number: 17,
        title: 'Kewajiban Pokok dan Disiplin Kerja',
        legalReference: 'UU No. 27 Tahun 2026 tentang Pelindungan Ketenagakerjaan',
        hrImplementationNote: 'Presensi wajib dilakukan mandiri tanpa titip absen (fraud).',
        content: `1. Setiap Pekerja wajib hadir tepat waktu dan melakukan pencatatan presensi kehadiran (clock-in & clock-out) secara mandiri.
2. Melaksanakan tugas dan tanggung jawab pekerjaan dengan penuh integritas, ketelitian, loyalitas, dan dedikasi terbaik bagi Perusahaan.
3. Menjaga dan memelihara seluruh inventaris aset milik Perusahaan (laptop, perangkat kerja, kendaraan, dokumen) serta dilarang menyalahgunakannya untuk kepentingan pribadi.`
      },
      {
        number: 18,
        title: 'Kerahasiaan Informasi dan Perlindungan Data (NDA)',
        legalReference: 'UU No. 27 Tahun 2022 tentang Perlindungan Data Pribadi (UU PDP)',
        hrImplementationNote: 'Pelanggaran data rahasia/source code dapat diproses pidana dan perdata.',
        content: `1. Pekerja dilarang membocorkan, menyebarluaskan, atau membagikan data rahasia perusahaan, source code, rahasia dagang, strategi bisnis, atau data pribadi klien/karyawan kepada pihak ketiga.
2. Kewajiban menjaga kerahasiaan informasi ini tetap berlaku mengikat secara hukum meskipun hubungan kerja Pekerja dengan Perusahaan telah berakhir.`
      },
      {
        number: 19,
        title: 'Kebijakan Anti-Pelecehan dan Tempat Kerja Inklusif',
        legalReference: 'UU No. 12 Tahun 2022 (TPKS), Kepmenaker No. 88 Tahun 2023 & UU No. 27/2026',
        hrImplementationNote: 'Zero tolerance terhadap pelecehan seksual, perundungan (bullying), dan kekerasan di tempat kerja.',
        content: `1. Perusahaan menerapkan kebijakan tanpa toleransi (zero tolerance) terhadap segala bentuk perundungan (bullying), intimidasi, pelecehan seksual, dan diskriminasi di tempat kerja.
2. Setiap laporan dugaan pelecehan akan diproses secara rahasia dan objektif melalui Tim Satgas Pencegahan & Penanganan Kekerasan dengan perlindungan penuh bagi pelapor, saksi, dan korban.`
      }
    ]
  },
  {
    id: 'bab-8',
    chapterNumber: 'BAB VIII',
    title: 'PELANGGARAN DISIPLIN, TATA CARA PEMERIKSAAN & SANKSI (SP)',
    description: 'Tingkatan sanksi disiplin (Teguran Lisan, SP 1, SP 2, SP 3), masa berlaku SP 6 bulan, hak pembelaan pekerja, dan berita acara klarifikasi (BAP).',
    articles: [
      {
        number: 20,
        title: 'Tingkatan dan Jenis Sanksi Disiplin',
        legalReference: 'UU No. 27 Tahun 2026 jo. PP No. 35 Tahun 2021 (Transisional)',
        hrImplementationNote: 'Masa berlaku masing-masing SP adalah 6 bulan dan gugur otomatis apabila tidak ada pelanggaran baru.',
        content: `1. Tindakan disiplin diberikan terhadap Pekerja yang melanggar Peraturan Perusahaan dengan tingkatan:
   a. Teguran Lisan / Surat Peringatan Lisan Tercatat.
   b. Surat Peringatan Pertama (SP 1).
   c. Surat Peringatan Kedua (SP 2).
   d. Surat Peringatan Ketiga / Terakhir (SP 3).
2. Masa berlaku masing-masing Surat Peringatan (SP 1, SP 2, SP 3) adalah paling lama 6 (enam) bulan terhitung sejak tanggal diterbitkan.
3. Apabila dalam kurun waktu 6 bulan masa berlaku SP pekerja kembali melakukan pelanggaran, Perusahaan berhak menerbitkan SP tingkat berikutnya secara berurutan.`
      },
      {
        number: 21,
        title: 'Klasifikasi Pelanggaran Ringan, Sedang dan Berat',
        legalReference: 'UU No. 27 Tahun 2026 jo. Pasal 52 PP No. 35 Tahun 2021 (Transisional)',
        hrImplementationNote: 'Pelanggaran bersifat mendesak/pidana harus disertai pembuktian sah dan berita acara pemeriksaan.',
        content: `1. Pelanggaran Ringan (Teguran / SP 1): Keterlambatan hadir berulang tanpa izin, tidak memakai tanda pengenal, meninggalkan pekerjaan tanpa izin atasan.
2. Pelanggaran Sedang (SP 2): Mengabaikan SOP kerja yang mengakibatkan kendala operasional, menolak perintah kerja wajar dari atasan, mangkir kerja berturut-turut tanpa keterangan sah.
3. Pelanggaran Bersifat Mendesak / Berat (SP 3 / PHK): Penipuan, pencurian, penggelapan barang/uang perusahaan, pemalsuan dokumen, mengonsumsi narkotika/mabuk di lingkungan kerja, tindak kekerasan atau pelecehan seksual.`
      },
      {
        number: 22,
        title: 'Tata Cara Klarifikasi dan Hak Pembelaan',
        legalReference: 'UU No. 27 Tahun 2026 & Prinsip Bipartit',
        hrImplementationNote: 'Selalu terbitkan Berita Acara Pemeriksaan (BAP) dan beri ruang pembelaan pekerja sebelum sanksi diterbitkan.',
        content: `1. Sebelum sanksi SP atau PHK diterbitkan, Departemen HR bersama Atasan Langsung wajib memanggil Pekerja untuk melakukan klarifikasi (Bipartit Internal).
2. Hasil klarifikasi dituangkan dalam Berita Acara Pemeriksaan (BAP) yang ditandatangani kedua belah pihak.
3. Pekerja berhak memberikan keterangan, bukti pendukung, dan pembelaan diri (serta didampingi Serikat Pekerja bila ada) atas dugaan pelanggaran yang disangkakan.`
      }
    ]
  },
  {
    id: 'bab-9',
    chapterNumber: 'BAB IX',
    title: 'PEMUTUSAN HUBUNGAN KERJA (PHK), PESANGON & DANA CADANGAN PESANGON',
    description: 'Alasan pengakhiran hubungan kerja, pemberitahuan tertulis, perhitungan Uang Pesangon (tanpa pengali 0.5x sesuai Bab XV UU 27/2026), UPMK, UPH, Kompensasi PKWT, dan Dana Cadangan Pesangon (Bab XVI).',
    articles: [
      {
        number: 23,
        title: 'Alasan Pengakhiran Hubungan Kerja & Prosedur Pemberitahuan',
        legalReference: 'Bab XV UU No. 27 Tahun 2026 (Pasal 228 & 232–250) jo. PP 35/2021 (Transisional)',
        hrImplementationNote: 'PHK wajib diberitahukan tertulis minimal 14 hari kerja sebelumnya dan dirundingkan bipartit jika pekerja menolak.',
        content: `Hubungan kerja antara Perusahaan dan Pekerja dapat berakhir karena alasan:
a. Berakhirnya jangka waktu Perjanjian Kerja Waktu Tertentu (PKWT).
b. Pengunduran diri sukarela (Resign) oleh Pekerja atas kemauan sendiri dengan pemberitahuan tertulis minimal 30 (tiga puluh) hari sebelumnya.
c. Pekerja mencapai usia pensiun yang ditetapkan Perusahaan (56 - 58 tahun).
d. Perusahaan melakukan efisiensi, restrukturisasi, penggabungan usaha, atau penutupan usaha sesuai ketentuan Bab XV UU No. 27 Tahun 2026.
e. Pekerja meninggal dunia.
f. Pekerja melakukan pelanggaran setelah memperoleh SP 1, SP 2, dan SP 3 berturut-turut atau melakukan pelanggaran bersifat mendesak.`
      },
      {
        number: 24,
        title: 'Penyelesaian Hak Finansial Pesangon, DCP & Kompensasi PKWT',
        legalReference: 'Bab XV (Pasal 228–250) & Bab XVI (Pasal 253–258 DCP) UU No. 27 Tahun 2026',
        hrImplementationNote: 'UU 27/2026 menghapus pengali 0.5x UP (minimal 1x UP) dan mewajibkan DCP bagi non-UMK dengan transisi 1 tahun.',
        content: `1. Pada saat berakhirnya hubungan kerja, Perusahaan membayarkan hak finansial sesuai Bab XV UU No. 27 Tahun 2026:
   a. Uang Pesangon (UP) sesuai tabel masa kerja (1–9 bulan upah) dengan penghapusan pengali 0.5x sehingga PHK efisiensi/SP3 memperoleh minimal 1x UP, pensiun 1.75x UP, dan meninggal dunia 2x UP.
   b. Uang Penghargaan Masa Kerja (UPMK) sesuai tabel masa kerja (2–10 bulan upah).
   c. Uang Penggantian Hak (UPH) atas cuti tahunan yang belum gugur dan biaya kepulangan.
   d. Uang Kompensasi PKWT secara proporsional sesuai Pasal 88–89 UU No. 27 Tahun 2026.
2. Untuk menjamin kepastian pembayaran hak PHK, Perusahaan (selain Usaha Mikro dan Kecil) menyiapkan pengelolaan Dana Cadangan Pesangon (DCP) sesuai Bab XVI UU No. 27 Tahun 2026.
3. Seluruh pembayaran hak finansial ditransfer ke rekening Pekerja sesuai tanggal kesepakatan dalam Perjanjian Bersama (PB).`
      },
      {
        number: 25,
        title: 'Surat Pengalaman Kerja (Paklaring), Pengembalian Dokumen & Serah Terima Aset',
        legalReference: 'Pasal 78 UU No. 27 Tahun 2026 & Pasal 1603t KUHPerdata',
        hrImplementationNote: 'Perusahaan dilarang menunda Paklaring maupun menahan dokumen pribadi pekerja sebagai syarat serah terima.',
        content: `1. Sebelum penyelesaian administrasi akhir, Pekerja wajib melaksanakan serah terima pekerjaan (handover) dan mengembalikan seluruh aset milik Perusahaan (perangkat kerja, kartu akses, dokumen operasional).
2. Perusahaan wajib menerbitkan Surat Keterangan / Pengalaman Kerja (Paklaring) resmi yang memuat nama, jabatan terakhir, dan masa kerja Pekerja serta dilarang menahan dokumen pribadi Pekerja dalam bentuk apa pun.`
      }
    ]
  },
  {
    id: 'bab-10',
    chapterNumber: 'BAB X',
    title: 'PENYELESAIAN KELUH KESAH & PERSELISIHAN HUBUNGAN INDUSTRIAL',
    description: 'Mekanisme penanganan keluh kesah pekerja, tahapan perundingan bipartit internal (maks 30 hari kerja), mediasi/konsiliasi dinas ketenagakerjaan (Tripartit), dan Pengadilan Hubungan Industrial (PHI).',
    articles: [
      {
        number: 26,
        title: 'Prosedur Penyampaian Keluh Kesah Karyawan',
        legalReference: 'UU No. 2 Tahun 2004 tentang PPHI & UU No. 27 Tahun 2026',
        hrImplementationNote: 'Selesaikan keluhan secara musyawarah di tingkat internal terlebih dahulu sebelum eskalasi eksternal.',
        content: `1. Pekerja yang memiliki keluhan mengenai kondisi kerja, perlakuan atasan, atau hak normatif dapat menyampaikan secara lisan atau tertulis kepada Atasan Langsung.
2. Apabila dalam waktu 7 (tujuh) hari kerja belum terselesaikan, Pekerja dapat meneruskan keluhan kepada Departemen Human Resources (HR) atau LKS Bipartit.
3. Departemen HR memfasilitasi pertemuan mediasi internal untuk mencapai solusi mufakat yang adil dan terdokumentasi.`
      },
      {
        number: 27,
        title: 'Penyelesaian Perselisihan Melalui Bipartit, Tripartit & PHI',
        legalReference: 'Pasal 3 s/d Pasal 14 UU No. 2 Tahun 2004 tentang PPHI',
        hrImplementationNote: 'Perundingan Bipartit wajib diselesaikan paling lama 30 hari kerja sebelum pencatatan ke Disnaker.',
        content: `1. Segala perselisihan hubungan industrial (perselisihan hak, perselisihan kepentingan, perselisihan PHK, atau antarserikat pekerja) wajib diselesaikan terlebih dahulu melalui musyawarah Bipartit antara Pengusaha dan Pekerja/Serikat Pekerja.
2. Perundingan Bipartit diselesaikan paling lama 30 (tiga puluh) hari kerja sejak tanggal dimulainya perundingan.
3. Apabila Bipartit mencapai kesepakatan, dibuat Perjanjian Bersama (PB) yang didaftarkan ke Pengadilan Hubungan Industrial (PHI) setempat.
4. Apabila Bipartit gagal, salah satu atau kedua pihak mencatatkan perselisihan kepada Dinas Ketenagakerjaan setempat untuk proses Mediasi/Konsiliasi/Arbitrase sebelum beracara di PHI.`
      }
    ]
  },
  {
    id: 'bab-11',
    chapterNumber: 'BAB XI',
    title: 'KETENTUAN PENUTUP, PENGESAHAN & MASA BERLAKU',
    description: 'Masa berlaku Peraturan Perusahaan selama 2 (dua) tahun, kewajiban sosialisasi dan pembagian salinan kepada seluruh pekerja, pengesahan Disnaker, serta ketentuan transisi regulasi.',
    articles: [
      {
        number: 28,
        title: 'Masa Berlaku Peraturan Perusahaan, Pengesahan Kemnaker & Penyesuaian Transisional',
        legalReference: 'UU No. 27 Tahun 2026 & Permenaker No. 28 Tahun 2014 tentang Tata Cara Pembuatan dan Pengesahan PP',
        hrImplementationNote: 'Ajukan pengesahan via portal resmi Kemnaker (pppkb.kemnaker.go.id) / Disnaker dan perbarui maksimal 30 hari sebelum masa berlaku 2 tahun berakhir.',
        content: `1. Peraturan Perusahaan ini disusun dengan memperhatikan saran dan pertimbangan dari wakil Pekerja dan/atau Serikat Pekerja sesuai ketentuan Permenaker No. 28 Tahun 2014 serta mulai berlaku untuk jangka waktu 2 (dua) tahun terhitung sejak tanggal disahkan oleh Kementerian Ketenagakerjaan Republik Indonesia / Dinas Ketenagakerjaan yang berwenang.
2. Paling lambat 30 (tiga puluh) hari kerja sebelum berakhirnya masa berlaku Peraturan Perusahaan ini, Perusahaan wajib mengajukan permohonan pembaruan pengesahan kepada instansi ketenagakerjaan melalui sistem daring resmi Kemnaker (pppkb.kemnaker.go.id).
3. Sepanjang peraturan pelaksana turunan UU No. 27 Tahun 2026 masih dalam masa penetapan transisional (paling lama 1 tahun sejak 28 Oktober 2026), ketentuan pelaksanaan lama tetap berlaku sepanjang tidak bertentangan dengan UU No. 27 Tahun 2026.`
      },
      {
        number: 29,
        title: 'Sosialisasi, Pembagian Naskah & Pengawasan Ketenagakerjaan',
        legalReference: 'UU No. 27 Tahun 2026 & Pasal 14 Permenaker No. 28 Tahun 2014',
        hrImplementationNote: 'Simpan tanda terima pembagian buku PP / akses digital sebagai bukti kepatuhan audit pengawas ketenagakerjaan dan lampiran pengesahan ulang.',
        content: `1. Perusahaan wajib memberitahukan, menjelaskan isi, serta membagikan naskah Peraturan Perusahaan yang telah disahkan (cetak maupun salinan digital resmi) kepada setiap Pekerja secara merata paling lambat 14 (empat belas) hari kerja setelah pengesahan diterima.
2. Setiap Pekerja wajib membaca, memahami, dan mematuhi seluruh ketentuan yang termuat dalam Peraturan Perusahaan ini dalam pelaksanaan tugas sehari-hari.
3. Hal-hal lain yang bersifat teknis dan belum diatur secara rinci dalam Peraturan Perusahaan ini akan diatur lebih lanjut melalui Standard Operating Procedure (SOP) dan Kebijakan Manajemen sepanjang tidak bertentangan dengan Peraturan Perusahaan ini serta peraturan perundang-undangan yang berlaku.`
      }
    ]
  }
];

export const PP_KEMNAKER_CHECKLIST: KemnakerChecklistItem[] = [
  {
    code: 'SYARAT-01',
    title: 'Surat Permohonan Pengesahan Peraturan Perusahaan',
    requirement: 'Ditandatangani pimpinan perusahaan di atas kop surat resmi perusahaan bermeterai cukup sesuai format Lampiran Permenaker No. 28/2014.',
    legalBasis: 'Pasal 7 ayat (1) huruf a Permenaker No. 28/2014',
  },
  {
    code: 'SYARAT-02',
    title: 'Naskah Peraturan Perusahaan Lengkap (PDF A4 Siap Upload)',
    requirement: 'Memuat ketentuan umum, syarat kerja, waktu kerja, pengupahan, BPJS, cuti, tata tertib, sanksi SP1–SP3, PHK, dan Lembar Pengesahan Direksi & Wakil Pekerja.',
    legalBasis: 'Pasal 2 & Pasal 7 Permenaker No. 28/2014 jo. UU No. 27/2026',
  },
  {
    code: 'SYARAT-03',
    title: 'Bukti Saran & Pertimbangan Wakil Pekerja / Serikat Pekerja',
    requirement: 'Berita Acara atau Surat Pernyataan hasil konsultasi dengan perwakilan pekerja (jika belum ada SP/SB) atau surat persetujuan dari pengurus Serikat Pekerja.',
    legalBasis: 'Pasal 4–5 & Pasal 7 ayat (1) huruf c Permenaker No. 28/2014',
  },
  {
    code: 'SYARAT-04',
    title: 'Fotokopi / Bukti Wajib Lapor Ketenagakerjaan di Perusahaan (WLKP)',
    requirement: 'Nomor dan bukti lapor WLKP Online yang masih aktif serta sesuai dengan jumlah pekerja terkini dan NIB OSS RBA.',
    legalBasis: 'UU No. 7/1981 & Permenaker No. 18/2017',
  },
  {
    code: 'SYARAT-05',
    title: 'Surat Pernyataan Struktur & Skala Upah (SUSU) & Kepesertaan BPJS',
    requirement: 'Pernyataan telah memiliki Struktur dan Skala Upah (minimal setingkat UMP/UMK) serta bukti kepesertaan aktif BPJS Kesehatan & BPJS Ketenagakerjaan.',
    legalBasis: 'Permenaker No. 1/2017, PP No. 51/2023 & UU No. 24/2011',
  },
];

export function createDefaultPpConfig(overrides?: Partial<PpDocumentConfig>): PpDocumentConfig {
  const today = new Date().toISOString().split('T')[0];
  return {
    companyName: 'PT INOVASI DIGITAL NUSANTARA',
    legalEntity: 'PT',
    nib: '9120001234567',
    wlkpNumber: 'WLKP-2026-317401-0042',
    businessField: 'Teknologi Informasi & Jasa Profesional',
    employeeCount: 45,
    address: 'Gedung Cyber 2 Tower Lantai 18, Jl. H.R. Rasuna Said Blok X-5',
    city: 'Jakarta Selatan',
    phone: '(021) 555-8900',
    email: 'hr@inovasidigital.co.id',
    directorName: 'Bambang Sudarmono, S.H., M.M.',
    directorPosition: 'Direktur Utama',
    workerRep1Name: 'Ahmad Rizki Pratama, S.Kom.',
    workerRep1Role: 'Perwakilan Pekerja Divisi Operasional & Teknologi',
    workerRep2Name: 'Siti Rahmawati, S.M.',
    workerRep2Role: 'Perwakilan Pekerja Divisi Administrasi & Pemasaran',
    hasLaborUnion: false,
    laborUnionName: '',
    establishmentDate: today,
    submissionAuthority: 'Kementerian Ketenagakerjaan RI / Dinas Ketenagakerjaan Setempat',
    exportMode: 'kemnaker_clean',
    ...overrides,
  };
}


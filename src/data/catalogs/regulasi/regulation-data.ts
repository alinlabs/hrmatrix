import { RegulationCategory, RegulationItem } from '../../../pages/regulasi/types';

export const REGULATION_CATEGORIES_META: { id: RegulationCategory; label: string; countBadge?: string }[] = [
  { id: 'ALL', label: 'Semua Regulasi' },
  { id: 'KONTRAK_PKWT_PKWTT', label: 'Kontrak Kerja (PKWT / PKWTT) & Ijazah' },
  { id: 'ALIH_DAYA_PEMAGANGAN', label: 'Alih Daya, Pemagangan & TKA' },
  { id: 'KOMPENSASI_PESANGON', label: 'Kompensasi PKWT, Pesangon PHK & DCP' },
  { id: 'SURAT_PERINGATAN_DISIPLIN', label: 'Surat Peringatan (SP) & Sanksi' },
  { id: 'JAM_KERJA_LEMBUR', label: 'Waktu Kerja & Upah Lembur' },
  { id: 'PENGUPAHAN_THR', label: 'Upah Minimum, KHL & THR Keagamaan' },
  { id: 'BPJS_JAMINAN_SOSIAL', label: 'BPJS & JKP (PP 6/2025)' },
  { id: 'CUTI_ISTIRAHAT_IZIN', label: 'Hak Cuti, Cuti Bersama & Izin Resmi' },
  { id: 'SERIKAT_PPHI_K3', label: 'Serikat Pekerja, PPHI, K3 & Pengawasan' },
];

export const REGULATION_DATA: RegulationItem[] = [
  // 1. KONTRAK KERJA PKWT & LARANGAN PENAHANAN IJAZAH (UU 27/2026)
  {
    id: 'reg-pkwt-rules',
    code: 'UU-27-2026-PKWT',
    title: 'Ketentuan Batas Waktu PKWT (2+1+1), Pencatatan & Larangan Tahan Ijazah',
    lawBasis: 'UU No. 27 Tahun 2026 tentang Pelindungan Ketenagakerjaan (Pasal 78, 82, 85, 86) & PP No. 35/2021 (Transisional)',
    category: 'KONTRAK_PKWT_PKWTT',
    categoryLabel: 'Kontrak Kerja (PKWT / PKWTT) & Ijazah',
    tags: ['UU 27/2026', 'PKWT Maks 4 Tahun', 'Larangan Tahan Ijazah', 'Pencatatan Disnaker', 'Probation'],
    lastUpdated: 'Berlaku Efektif 28 Oktober 2026',
    summary: 'Ketentuan terbaru UU No. 27 Tahun 2026 yang mencabut UU No. 13/2003: jangka waktu PKWT maksimal 2 tahun dan dapat diperpanjang maksimal 2 kali masing-masing 1 tahun (total maksimal 4 tahun), larangan masa percobaan PKWT, serta larangan tegas menahan ijazah atau dokumen pribadi pekerja.',
    keyPoints: [
      'Batas PKWT berdasarkan jangka waktu paling lama 2 (dua) tahun, dapat diperpanjang paling banyak 2 (dua) kali dengan masing-masing perpanjangan paling lama 1 (satu) tahun — total maksimal 4 (empat) tahun (Pasal 82 UU 27/2026).',
      'Perusahaan dilarang mensyaratkan penyerahan atau menahan ijazah asli, sertifikat kompetensi, KTP, akta kelahiran, atau dokumen pribadi milik pekerja sebagai jaminan kerja (Pasal 78 UU 27/2026).',
      'PKWT tidak dapat diadakan untuk pekerjaan yang bersifat tetap (core operational).',
      'PKWT tidak boleh mensyaratkan masa percobaan kerja (probation). Jika disyaratkan, klausul masa percobaan batal demi hukum dan masa kerja tetap dihitung.',
      'PKWT wajib dibuat secara tertulis dalam Bahasa Indonesia (atau Bilingual dengan teks Bahasa Indonesia yang mengikat) dan dicatatkan ke instansi ketenagakerjaan paling lama 3 (tiga) hari kerja sejak penandatanganan.'
    ],
    articles: [
      {
        number: 'Pasal 82 UU No. 27 Tahun 2026',
        title: 'Batas Jangka Waktu PKWT Maksimal 2 Tahun + 2x Perpanjangan @ 1 Tahun (Total 4 Tahun)',
        summary: 'UU No. 27 Tahun 2026 menggantikan batas 5 tahun PP 35/2021 menjadi skema 2 tahun awal + maks 2 kali perpanjangan masing-masing 1 tahun.',
        fullText: 'PKWT yang didasarkan atas jangka waktu tertentu dapat dibuat untuk paling lama 2 (dua) tahun dan hanya boleh diperpanjang paling banyak 2 (dua) kali dengan masing-masing perpanjangan paling lama 1 (satu) tahun (akumulasi maksimal 4 tahun). Apabila melampaui batas atau tidak memenuhi syarat jenis pekerjaan, demi hukum hubungan kerja berubah menjadi PKWTT.',
        importantNote: 'Peraturan pelaksana lama (PP 35/2021) tetap berlaku paling lama 1 tahun sejak 28 Oktober 2026 sepanjang tidak bertentangan dengan UU No. 27/2026; oleh karenanya batas 4 tahun (2+1+1) mengesampingkan batas 5 tahun.',
        practicalHRTip: 'Pantau masa kontrak pada modul Kontrak HRMatrix agar kontrak awal maks 24 bulan dan total kontrak + perpanjangan tidak melewati 48 bulan.'
      },
      {
        number: 'Pasal 78 UU No. 27 Tahun 2026',
        title: 'Larangan Menahan Ijazah atau Dokumen Pribadi Pekerja',
        summary: 'Pengusaha dilarang keras mensyaratkan atau menahan ijazah asli dan dokumen identitas pribadi pekerja sebagai jaminan kerja.',
        fullText: 'Pengusaha dilarang mensyaratkan, meminta, atau menahan ijazah asli, surat tanda tamat belajar, sertifikat kompetensi, atau dokumen pribadi milik Pekerja sebagai jaminan dalam hubungan kerja maupun pemutusan hubungan kerja.',
        importantNote: 'Verifikasi keaslian ijazah dilakukan dengan pengecekan fotokopi/dokumen digital terhadap portal resmi seperti PDDikti Kemdiktisaintek tanpa menyimpan dokumen fisik asli.',
        practicalHRTip: 'Gunakan fitur Checking Tools di menu Evaluasi Kandidat untuk validasi keaslian ijazah secara daring lalu kembalikan seluruh dokumen asli saat itu juga.'
      },
      {
        number: 'Pasal 12 & Pasal 14 PP 35/2021 (Transisional) jo. UU 27/2026',
        title: 'Larangan Masa Percobaan PKWT & Pencatatan Daring 3 Hari Kerja',
        summary: 'PKWT dilarang memuat masa percobaan (probation) dan wajib dicatatkan ke Kemenaker/Disnaker maksimal 3 hari kerja.',
        fullText: '(1) PKWT tidak dapat mensyaratkan adanya masa percobaan kerja; jika disyaratkan maka batal demi hukum.\n(2) Pengusaha wajib mencatatkan PKWT secara daring pada kementerian/dinas ketenagakerjaan paling lama 3 (tiga) hari kerja sejak penandatanganan PKWT.',
        importantNote: 'Jika perusahaan membutuhkan masa percobaan maksimal 3 bulan, gunakan perjanjian PKWTT (Karyawan Tetap).',
        practicalHRTip: 'Gunakan template PKWT dan PKWTT HRMatrix yang sudah memisahkan klausul masa percobaan secara ketat.'
      }
    ],
    penaltiesOrRisks: 'Pelanggaran ketentuan jenis/durasi PKWT mengakibatkan status pekerja demi hukum berubah menjadi PKWTT. Penahanan ijazah atau dokumen pribadi pekerja melanggar Pasal 78 UU No. 27/2026 dan dapat dikenai sanksi administratif hingga ketentuan pidana.'
  },

  // 2. ALIH DAYA (OUTSOURCING), PEMAGANGAN, TKA & PEKERJA INFORMAL (UU 27/2026 & PERMENAKER 7/2026)
  {
    id: 'reg-alih-daya-pemagangan',
    code: 'UU-27-2026-OUTSOURCING',
    title: 'Pembatasan Alih Daya (Outsourcing), Pemagangan, TKA & Sektor Informal',
    lawBasis: 'UU No. 27 Tahun 2026 (Pasal 36, Bab Alih Daya & TKA) jo. Permenaker No. 7 Tahun 2026 & Permenaker No. 6/2020',
    category: 'ALIH_DAYA_PEMAGANGAN',
    categoryLabel: 'Alih Daya, Pemagangan & TKA',
    tags: ['Alih Daya', 'Permenaker 7/2026', 'Pemagangan', 'TKA', 'Sektor Informal', 'UU 27/2026'],
    lastUpdated: 'UU 27/2026 & Permenaker No. 7 Tahun 2026',
    summary: 'Pengaturan teknis pekerjaan alih daya berdasarkan Permenaker No. 7 Tahun 2026 dan pembatasan alih daya dalam UU No. 27/2026, status pemagangan bukan sebagai hubungan kerja, perizinan Tenaga Kerja Asing (TKA), serta pelindungan imbalan pekerja sektor informal.',
    keyPoints: [
      'Pembatasan Alih Daya: UU No. 27/2026 membatasi penyerahan sebagian pelaksanaan pekerjaan kepada perusahaan alih daya serta mewajibkan perlindungan upah, jaminan sosial, dan kelangsungan kerja (TUPE) bagi pekerja alih daya, dengan masa transisi penyesuaian paling lama 1 tahun sejak 28 Oktober 2026.',
      'Permenaker No. 7 Tahun 2026 tentang Pekerjaan Alih Daya mengatur standar perjanjian tertulis alih daya, kewajiban pendaftaran perjanjian kerja alih daya, serta kepastian hak pekerja alih daya.',
      'Pemagangan (Pasal 36 UU 27/2026): Dilaksanakan berdasarkan perjanjian pemagangan tertulis untuk meningkatkan keterampilan/kompetensi kerja dengan pendampingan instruktur serta uang saku dan perlindungan JKK/JKM — pemagangan bukan merupakan hubungan kerja.',
      'Tenaga Kerja Asing (TKA): Wajib memiliki Rencana Penggunaan Tenaga Kerja Asing (RPTKA) yang disahkan Menteri, hanya untuk jabatan/waktu tertentu, wajib menunjuk Tenaga Kerja Pendamping WNI untuk alih teknologi, serta dilarang menduduki jabatan yang mengurusi personalia/HR.',
      'Sektor Informal: UU No. 27/2026 memperluas jangkauan hukum ketenagakerjaan untuk melindungi kepastian imbalan layak, keselamatan kerja, dan akses jaminan sosial bagi pekerja informal/kemitraan.'
    ],
    articles: [
      {
        number: 'Permenaker No. 7 Tahun 2026 & Bab Alih Daya UU 27/2026',
        title: 'Tata Kelola Penyerahan Sebagian Pelaksanaan Pekerjaan (Alih Daya)',
        summary: 'Perusahaan pemberi kerja dan perusahaan alih daya wajib memastikan kepatuhan jenis pekerjaan penunjang serta pengalihan perlindungan hak pekerja.',
        fullText: 'Perusahaan alih daya wajib berbentuk badan hukum, memiliki izin usaha sesuai ketentuan, serta bertanggung jawab penuh atas pemenuhan hak upah, lembur, cuti, jaminan sosial BPJS, dan uang kompensasi PKWT/pesangon pekerja alih daya. Dalam hal terjadi pergantian perusahaan alih daya sepanjang objek pekerjaan tetap ada, perlindungan hak pekerja wajib dijamin melalui perjanjian kerja tertulis.',
        importantNote: 'Aturan pelaksana UU No. 27/2026 terkait rincian pembatasan sektor alih daya wajib ditetapkan paling lama 1 tahun sejak 28 Oktober 2026.',
        practicalHRTip: 'Audit kontrak vendor alih daya melalui modul General Affairs (Vendor & Perizinan) untuk memastikan kepatuhan Permenaker No. 7/2026.'
      },
      {
        number: 'Pasal 36 UU No. 27 Tahun 2026 & Permenaker 6/2020',
        title: 'Status Hukum Pemagangan Bukan Hubungan Kerja',
        summary: 'Peserta pemagangan berhak atas uang saku, sertifikat kompetensi, dan jaminan kecelakaan kerja tanpa dikategorikan sebagai pekerja PKWT/PKWTT.',
        fullText: 'Pemagangan merupakan bagian dari sistem pelatihan kerja yang diselenggarakan secara terpadu antara pelatihan di lembaga pelatihan dengan bekerja secara langsung di bawah bimbingan dan pengawasan instruktur atau pekerja yang lebih berpengalaman dalam proses produksi barang dan/atau jasa di perusahaan, dengan perjanjian pemagangan tertulis.',
        importantNote: 'Jangan menggunakan perjanjian magang untuk mengisi posisi operasional penuh waktu tanpa kurikulum pembimbingan karena berisiko dikualifikasi sebagai hubungan kerja.',
        practicalHRTip: 'Gunakan template Perjanjian Pemagangan resmi di menu Kontrak Kerja yang mencantumkan durasi, pembimbing, uang saku, dan sertifikasi kompetensi.'
      }
    ],
    penaltiesOrRisks: 'Penggunaan tenaga kerja alih daya atau pemagangan yang menyimpang dari syarat UU No. 27/2026 dan Permenaker No. 7/2026 berisiko pengalihan tanggung jawab hukum hubungan kerja langsung kepada perusahaan pemberi kerja.'
  },

  // 3. UANG KOMPENSASI PKWT (UU 27/2026 & PP 35/2021)
  {
    id: 'reg-pkwt-compensation',
    code: 'UU-27-2026-KOMPENSASI',
    title: 'Kewajiban Pembayaran Uang Kompensasi PKWT',
    lawBasis: 'UU No. 27 Tahun 2026 (Pasal 88–89) & PP No. 35 Tahun 2021 (Pasal 15–17 Transisional)',
    category: 'KOMPENSASI_PESANGON',
    categoryLabel: 'Kompensasi PKWT, Pesangon PHK & DCP',
    tags: ['Uang Kompensasi', 'UU 27/2026', 'PP 35/2021', 'Rumus Kompensasi', 'Perhitungan Finansial'],
    lastUpdated: 'UU No. 27 Tahun 2026',
    calculatorType: 'pkwt_compensation',
    summary: 'Aturan wajib bagi perusahaan untuk membayarkan Uang Kompensasi kepada pekerja PKWT yang memiliki masa kerja minimal 1 (satu) bulan terus-menerus pada saat berakhirnya kontrak atau setiap kali perpanjangan dilakukan.',
    keyPoints: [
      'Wajib diberikan kepada pekerja PKWT yang memiliki masa kerja minimal 1 (satu) bulan secara terus menerus.',
      'Diberikan pada saat berakhirnya jangka waktu PKWT atau pada saat berakhirnya jangka waktu awal sebelum perpanjangan berjalan (maksimal 2+1+1 = 4 tahun per UU 27/2026).',
      'Rumus perhitungan standar: (Masa Kerja dalam Bulan / 12) x 1 Bulan Upah.',
      'Upah yang menjadi dasar perhitungan adalah Upah Pokok + Tunjangan Tetap.',
      'Jika salah satu pihak mengakhiri PKWT sebelum berakhirnya jangka waktu yang ditetapkan, pengusaha tetap wajib memberikan uang kompensasi yang besarannya dihitung berdasarkan jangka waktu PKWT yang telah dilaksanakan.'
    ],
    articles: [
      {
        number: 'Pasal 88–89 UU No. 27/2026 jo. Pasal 15 PP 35/2021',
        title: 'Kewajiban Pengusaha Memberikan Uang Kompensasi PKWT',
        summary: 'Pengusaha wajib memberikan uang kompensasi kepada pekerja yang hubungan kerjanya berdasarkan PKWT.',
        fullText: '(1) Pengusaha wajib memberikan uang kompensasi kepada Pekerja/Buruh yang hubungan kerjanya berdasarkan PKWT.\n(2) Pemberian uang kompensasi dilaksanakan pada saat berakhirnya PKWT atau setiap kali masa perpanjangan kontrak berakhir.\n(3) Uang kompensasi diberikan kepada Pekerja/Buruh yang telah mempunyai masa kerja paling sedikit 1 (satu) bulan secara terus menerus.',
        importantNote: 'Kewajiban uang kompensasi berlaku untuk pekerja lokal WNI; tidak berlaku bagi Tenaga Kerja Asing (TKA).',
        practicalHRTip: 'Buat pos anggaran cadangan (accrual) uang kompensasi setiap bulan sebesar 1/12 (8,33%) dari gaji bulanan pekerja PKWT.'
      },
      {
        number: 'Pasal 16 ayat (1) PP 35/2021 (Transisional)',
        title: 'Formula Resmi Perhitungan Uang Kompensasi PKWT',
        summary: 'Kompensasi dihitung proporsional masa kerja dibagi 12 dikali 1 bulan upah.',
        fullText: 'Besaran uang kompensasi diberikan sesuai ketentuan:\n• PKWT 12 bulan terus-menerus: sebesar 1 (satu) bulan Upah;\n• PKWT ≥ 1 bulan atau > 12 bulan: dihitung secara proporsional (Masa Kerja dalam bulan / 12) x 1 Bulan Upah.',
        importantNote: 'Jika dilakukan perpanjangan kontrak (maksimal 2 kali @ 1 tahun), uang kompensasi untuk periode sebelumnya wajib diselesaikan terlebih dahulu.',
        practicalHRTip: 'Gunakan Kalkulator Kompensasi PKWT di HRMatrix untuk menghitung nominal rupiah secara presisi.'
      }
    ],
    penaltiesOrRisks: 'Perusahaan yang tidak membayarkan uang kompensasi PKWT dapat dikenai sanksi administratif bertingkat hingga pembekuan kegiatan usaha sesuai ketentuan UU No. 27 Tahun 2026.'
  },

  // 4. PESANGON PHK & DANA CADANGAN PESANGON (UU 27/2026 BAB XV & XVI)
  {
    id: 'reg-severance-phk',
    code: 'UU-27-2026-PHK-DCP',
    title: 'Hak Pesangon PHK (Tanpa Pengali 0.5x) & Dana Cadangan Pesangon (DCP)',
    lawBasis: 'UU No. 27 Tahun 2026 (Bab XV Pasal 228, 232–250 & Bab XVI Pasal 253–258) jo. PP No. 35/2021 (Transisional)',
    category: 'KOMPENSASI_PESANGON',
    categoryLabel: 'Kompensasi PKWT, Pesangon PHK & DCP',
    tags: ['Pesangon UP', 'UPMK', 'UPH', 'Dana Cadangan Pesangon', 'UU 27/2026', 'PHK'],
    lastUpdated: 'Berlaku Efektif 28 Oktober 2026',
    calculatorType: 'severance',
    summary: 'Pengaturan terbaru PHK dan hak pesangon berdasarkan UU No. 27 Tahun 2026 yang menghapus faktor pengali 0.5x Uang Pesangon (minimal standar 1x UP untuk PHK efisiensi/pelanggaran SP3) serta mewajibkan pembentukan Dana Cadangan Pesangon (DCP) dengan pengecualian bagi Usaha Mikro & Kecil.',
    keyPoints: [
      'Uang Pesangon (UP) tetap mengacu rentang 1 bulan upah (< 1 tahun) hingga maksimal 9 bulan upah (masa kerja 8 tahun atau lebih).',
      'Uang Penghargaan Masa Kerja (UPMK) tetap 2 bulan upah (3 s/d <6 tahun) hingga maksimal 10 bulan upah (24 tahun atau lebih).',
      'Penghapusan Faktor Pengali 0.5x: UU No. 27 Tahun 2026 meningkatkan perlindungan hak pesangon sehingga kategori efisiensi/pelanggaran setelah SP3 menggunakan minimal 1x UP + 1x UPMK + UPH (bukan 0.5x UP), Pensiun 1.75x UP + 1x UPMK + UPH, dan Meninggal Dunia 2x UP + 1x UPMK + UPH.',
      'Dana Cadangan Pesangon (DCP) — Bab XVI Pasal 253–258 UU 27/2026: Perusahaan (selain Usaha Mikro dan Usaha Kecil) wajib menyisihkan dan mengelola Dana Cadangan Pesangon untuk menjamin kepastian pembayaran hak PHK, dengan masa transisi penyesuaian 1 tahun sejak UU berlaku.'
    ],
    articles: [
      {
        number: 'Bab XV Pasal 228 & 232–250 UU No. 27/2026',
        title: 'Struktur Uang Pesangon (UP), UPMK, UPH & Penghapusan Pengali 0.5x',
        summary: 'Tabel besaran UP (1–9 bulan upah) dan UPMK (2–10 bulan upah) serta peningkatan faktor pengali perlindungan pekerja pada kasus PHK.',
        fullText: 'Tabel Dasar Uang Pesangon (UP):\n• < 1 th: 1 bln | 1–<2 th: 2 bln | 2–<3 th: 3 bln | 3–<4 th: 4 bln | 4–<5 th: 5 bln | 5–<6 th: 6 bln | 6–<7 th: 7 bln | 7–<8 th: 8 bln | ≥ 8 th: 9 bln upah.\nTabel UPMK:\n• 3–<6 th: 2 bln | 6–<9 th: 3 bln | 9–<12 th: 4 bln | 12–<15 th: 5 bln | 15–<18 th: 6 bln | 18–<21 th: 7 bln | 21–<24 th: 8 bln | ≥ 24 th: 10 bln upah.\nUU No. 27/2026 menghapus pengali 0.5x UP agar pekerja yang di-PHK karena efisiensi maupun pelanggaran SP3 memperoleh sekurang-kurangnya 1x UP + 1x UPMK + UPH.',
        importantNote: 'Dasar perhitungan adalah Upah Pokok + Tunjangan Tetap terakhir yang diterima pekerja.',
        practicalHRTip: 'Gunakan Kalkulator Pesangon HRMatrix yang telah disesuaikan tanpa faktor pengali 0.5x dan sertakan rinciannya dalam Perjanjian Bersama.'
      },
      {
        number: 'Bab XVI Pasal 253–258 UU No. 27/2026',
        title: 'Kewajiban Pengelolaan Dana Cadangan Pesangon (DCP)',
        summary: 'Perusahaan skala menengah dan besar wajib membentuk Dana Cadangan Pesangon guna mencegah gagal bayar hak PHK.',
        fullText: 'Pengusaha wajib membentuk dan mengelola Dana Cadangan Pesangon (DCP) secara terpisah dan akuntabel untuk menjamin pemenuhan kewajiban pembayaran Uang Pesangon, UPMK, dan UPH apabila terjadi pemutusan hubungan kerja, kepailitan, atau penutupan usaha. Kewajiban ini dikecualikan bagi Usaha Mikro dan Usaha Kecil serta diberikan masa penyesuaian 1 (satu) tahun sejak 28 Oktober 2026.',
        importantNote: 'Aturan teknis tata cara penghimpunan dan penempatan DCP akan diatur lebih lanjut dalam Peraturan Pemerintah paling lambat Oktober 2027.',
        practicalHRTip: 'Mulai lakukan simulasi akrual kewajiban pesangon tahunan seluruh karyawan PKWTT pada laporan anggaran HR.'
      }
    ],
    penaltiesOrRisks: 'PHK tanpa perundingan bipartit, tanpa pemberitahuan tertulis sah, atau pembayaran pesangon di bawah standar UU No. 27/2026 berisiko dibatalkan oleh Pengadilan Hubungan Industrial (PHI) dan mewajibkan pembayaran upah proses serta sanksi administratif.'
  },

  // 5. SURAT PERINGATAN (SP) & DISIPLIN
  {
    id: 'reg-warning-letter-sp',
    code: 'UU-27-2026-SP',
    title: 'Masa Berlaku, Tingkatan & Prosedur Surat Peringatan (SP)',
    lawBasis: 'UU No. 27 Tahun 2026 tentang Pelindungan Ketenagakerjaan jo. PP No. 35/2021 (Pasal 52 Transisional)',
    category: 'SURAT_PERINGATAN_DISIPLIN',
    categoryLabel: 'Surat Peringatan (SP) & Sanksi',
    tags: ['Surat Peringatan', 'SP 1', 'SP 2', 'SP 3', 'Masa Berlaku 6 Bulan', 'Disiplin Kerja'],
    lastUpdated: 'UU No. 27 Tahun 2026',
    summary: 'Aturan hukum mengenai penerbitan Surat Peringatan Pertama (SP 1), Kedua (SP 2), dan Ketiga (SP 3), masa berlaku maksimal 6 bulan, hak klarifikasi pekerja, dan syarat sah sebelum PHK atas alasan pelanggaran.',
    keyPoints: [
      'Masing-masing surat peringatan (SP 1, SP 2, SP 3) berlaku untuk jangka waktu paling lama 6 (enam) bulan sejak tanggal diterbitkan, kecuali ditetapkan lain dalam PK/PP/PKB.',
      'Penerbitan SP wajib dilakukan secara bertahap dan berurutan berdasarkan hasil pemeriksaan (BAP) yang memberi ruang pembelaan pekerja.',
      'Apabila karyawan melakukan pelanggaran kembali dalam masa berlaku SP 1, perusahaan dapat menerbitkan SP 2 dengan masa berlaku baru maksimal 6 bulan.',
      'Jika masa berlaku SP 1 telah berakhir (> 6 bulan) dan terjadi pelanggaran lagi, perusahaan menerbitkan kembali SP 1 (bukan SP 2).',
      'Jika karyawan tetap melakukan pelanggaran setelah SP 3 diterbitkan, perusahaan dapat memproses PHK dengan tetap memenuhi hak pekerja sesuai UU No. 27/2026 (minimal 1x UP + 1x UPMK + UPH, tanpa pengali 0.5x).'
    ],
    articles: [
      {
        number: 'Ketentuan Disiplin UU 27/2026 jo. Pasal 52 PP 35/2021',
        title: 'Masa Berlaku 6 Bulan, Urutan Surat Peringatan & Klarifikasi Bipartit',
        summary: 'SP 1, SP 2, dan SP 3 masing-masing berlaku maksimal 6 bulan dan wajib didasari pelanggaran nyata yang tercantum dalam PK/PP/PKB.',
        fullText: 'Dalam hal Pekerja/Buruh melakukan pelanggaran ketentuan yang diatur dalam Perjanjian Kerja, Peraturan Perusahaan, atau Perjanjian Kerja Bersama, Pengusaha dapat melakukan pemutusan hubungan kerja setelah kepada Pekerja/Buruh yang bersangkutan diberikan surat peringatan pertama, kedua, dan ketiga secara berturut-turut, yang masing-masing berlaku paling lama 6 (enam) bulan. Pembayaran hak akibat PHK pelanggaran SP3 mengikuti ketentuan perlindungan UU No. 27/2026.',
        importantNote: 'Penerbitan SP wajib memuat tanggal kejadian, kronologi objektif, pasal yang dilanggar, tindakan korektif, dan bukti pemeriksaan (BAP).',
        practicalHRTip: 'Gunakan Generator Surat Peringatan HRMatrix pada menu Surat & SK untuk mencetak SP 1–3 dengan landasan hukum UU No. 27/2026.'
      }
    ],
    penaltiesOrRisks: 'Menerbitkan SP3 langsung tanpa dasar pelanggaran mendesak dalam PP/PKB atau tanpa BAP klarifikasi berisiko dianggap cacat prosedur dalam mediasi maupun sidang PHI.'
  },

  // 6. WAKTU KERJA & UPAH LEMBUR
  {
    id: 'reg-working-hours-overtime',
    code: 'UU-27-2026-LEMBUR',
    title: 'Ketentuan 40 Jam Kerja & Rumus Upah Lembur (1/173)',
    lawBasis: 'UU No. 27 Tahun 2026 (Pasal 116 & 125) jo. PP No. 35 Tahun 2021 (Pasal 21–34 Transisional)',
    category: 'JAM_KERJA_LEMBUR',
    categoryLabel: 'Waktu Kerja & Upah Lembur',
    tags: ['40 Jam Kerja', 'Upah Lembur', 'Rumus 1/173', 'Surat Perintah Lembur', 'UU 27/2026'],
    lastUpdated: 'UU No. 27 Tahun 2026',
    calculatorType: 'overtime',
    summary: 'Standar waktu kerja formal 40 jam/minggu sesuai Pasal 116 UU No. 27/2026 (7 jam/hari untuk 6 hari kerja atau 8 jam/hari untuk 5 hari kerja), batas maksimal lembur 4 jam/hari dan 18 jam/minggu, serta rumus upah kerja lembur 1/173.',
    keyPoints: [
      'Waktu kerja standar: a) 7 jam 1 hari dan 40 jam 1 minggu untuk 6 hari kerja; atau b) 8 jam 1 hari dan 40 jam 1 minggu untuk 5 hari kerja (Pasal 116 UU 27/2026).',
      'Waktu kerja lembur hanya dapat dilakukan paling banyak 4 (empat) jam dalam 1 hari dan 18 (delapan belas) jam dalam 1 minggu (tidak termasuk lembur hari istirahat mingguan/libur resmi).',
      'Kerja lembur wajib didasarkan pada Surat Perintah Lembur tertulis dan persetujuan pekerja yang bersangkutan.',
      'Upah sejam untuk menghitung upah lembur adalah 1/173 x Upah Sebulan (Upah Pokok + Tunjangan Tetap).',
      'Pengali lembur hari kerja biasa: Jam ke-1 = 1,5x upah sejam; Jam ke-2 dst = 2x upah sejam.',
      'Pengali lembur hari libur resmi/istirahat mingguan (5 hari kerja): Jam 1–8 = 2x, Jam ke-9 = 3x, Jam ke-10 s/d 12 = 4x upah sejam.'
    ],
    articles: [
      {
        number: 'Pasal 116 & Pasal 125 UU 27/2026 jo. Pasal 26 & 31 PP 35/2021',
        title: 'Standar 40 Jam Kerja, Batas Lembur & Formula Upah Sejam 1/173',
        summary: 'Pengaturan jam kerja 40 jam seminggu dan dasar perhitungan upah sejam lembur 1/173 dari upah sebulan.',
        fullText: 'Pengusaha wajib melaksanakan ketentuan waktu kerja 40 jam dalam 1 minggu. Cara menghitung upah sejam lembur adalah 1/173 kali Upah Sebulan (100% Upah Pokok + Tunjangan Tetap). Pengusaha wajib memberi waktu istirahat secukupnya serta menyediakan makanan dan minuman bergizi minimal 1.400 kkal apabila lembur dilakukan 4 jam atau lebih.',
        importantNote: 'Hak istirahat mingguan 1 hari untuk 6 hari kerja atau 2 hari untuk 5 hari kerja wajib dijamin tanpa memaksa lembur di luar batas.',
        practicalHRTip: 'Modul Payroll & Jadwal Kerja HRMatrix otomatis menghitung tarif lembur 1/173 beserta pengali hari kerja/libur.'
      }
    ],
    penaltiesOrRisks: 'Tidak membayar upah lembur atau mempekerjakan melebihi batas jam kerja/lembur merupakan pelanggaran norma kerja dengan sanksi administratif hingga pidana denda/kurungan sesuai UU No. 27/2026.'
  },

  // 7. PENGUPAHAN, UPAH MINIMUM, KHL & THR
  {
    id: 'reg-wages-thr',
    code: 'UU-27-2026-PENGUPAHAN',
    title: 'Upah Minimum (KHL), Struktur Skala Upah & THR Keagamaan',
    lawBasis: 'UU No. 27 Tahun 2026 (Pasal 137 & 139), PP No. 51/2023 (Perubahan PP 36/2021) & Permenaker No. 6/2016',
    category: 'PENGUPAHAN_THR',
    categoryLabel: 'Upah Minimum, KHL & THR Keagamaan',
    tags: ['Upah Minimum', 'UMP / UMK', 'KHL', 'PP 51/2023', 'Struktur Skala Upah', 'THR Keagamaan'],
    lastUpdated: 'UU 27/2026 & PP No. 51/2023',
    summary: 'Kebijakan pengupahan nasional sesuai Pasal 137 & 139 UU No. 27/2026 dan PP No. 51/2023 (perubahan atas PP 36/2021): penetapan Upah Minimum berlandaskan Kebutuhan Hidup Layak (KHL), komposisi upah pokok minimal 75%, wajib Struktur dan Skala Upah (SUSU), serta pembayaran THR maksimal H-7.',
    keyPoints: [
      'Pengusaha dilarang membayar upah lebih rendah dari Upah Minimum Provinsi/Kabupaten/Kota (UMP/UMK) yang berlaku (Pasal 137 UU 27/2026).',
      'Penetapan Upah Minimum memperhitungkan Kebutuhan Hidup Layak (KHL), inflasi, pertumbuhan ekonomi, dan indeks tertentu sesuai Pasal 139 UU 27/2026 & PP No. 51/2023.',
      'Komponen Upah Pokok minimal 75% dari jumlah Upah Pokok + Tunjangan Tetap.',
      'Setiap perusahaan wajib menyusun dan menerapkan Struktur dan Skala Upah (SUSU) berbasis golongan, jabatan, masa kerja, pendidikan, dan kompetensi.',
      'THR Keagamaan wajib dibayarkan paling lambat 7 (tujuh) hari sebelum hari raya keagamaan (Permenaker No. 6/2016): masa kerja ≥ 12 bulan mendapat 1 bulan upah; masa kerja 1–11 bulan dihitung proporsional (Masa Kerja/12 x 1 Bulan Upah).',
      'THR wajib dibayarkan penuh dalam bentuk uang rupiah dan tidak boleh dicicil atau diganti barang.'
    ],
    articles: [
      {
        number: 'Pasal 137 & 139 UU 27/2026 jo. PP No. 51 Tahun 2023',
        title: 'Larangan Membayar di Bawah Upah Minimum & Struktur Skala Upah',
        summary: 'Upah Minimum berfungsi sebagai jaring pengaman bagi pekerja dengan masa kerja kurang dari 1 tahun, sedangkan pekerja ≥ 1 tahun wajib berpedoman pada SUSU.',
        fullText: 'Pengusaha dilarang membayar upah lebih rendah dari upah minimum. Penetapan upah minimum dilakukan dengan mempertimbangkan pemenuhan Kebutuhan Hidup Layak (KHL), inflasi, dan kondisi ekonomi. Untuk pekerja dengan masa kerja 1 (satu) tahun atau lebih, upah ditentukan berdasarkan Struktur dan Skala Upah perusahaan.',
        importantNote: 'Pelanggaran ketentuan pembayaran upah di bawah upah minimum merupakan tindak pidana kejahatan ketenagakerjaan.',
        practicalHRTip: 'Pastikan seluruh komponen gaji pokok di modul Payroll HRMatrix memenuhi minimal 75% dari upah tetap dan di atas UMP/UMK daerah.'
      },
      {
        number: 'Permenaker No. 6 Tahun 2016',
        title: 'Kewajiban Pembayaran THR Keagamaan Tepat Waktu (H-7)',
        summary: 'Pekerja dengan masa kerja minimal 1 bulan berhak atas THR proporsional yang dibayar tunai/transfer selambatnya H-7.',
        fullText: '(1) Pengusaha wajib memberikan THR Keagamaan kepada Pekerja/Buruh yang telah mempunyai masa kerja 1 (satu) bulan secara terus menerus atau lebih.\n(2) THR Keagamaan wajib dibayarkan paling lambat 7 (tujuh) hari sebelum Hari Raya Keagamaan.',
        importantNote: 'Bagi pekerja PKWTT yang di-PHK dalam 30 hari sebelum hari raya tetap berhak memperoleh THR tahun berjalan.',
        practicalHRTip: 'Jalankan siklus Payroll THR di HRMatrix pada H-14 sebelum Hari Raya agar pembayaran rampung sebelum H-7.'
      }
    ],
    penaltiesOrRisks: 'Membayar upah di bawah upah minimum diancam sanksi pidana, sedangkan keterlambatan pembayaran THR dikenai denda 5% dari total THR yang wajib dibayarkan.'
  },

  // 8. JAMINAN SOSIAL BPJS & JKP (UU 24/2011 & PP 6/2025)
  {
    id: 'reg-bpjs-social-security',
    code: 'UU-24-2011-PP-6-2025',
    title: 'Tarif BPJS Kesehatan, Ketenagakerjaan (Plafon JP 2026) & JKP (PP No. 6/2025)',
    lawBasis: 'UU No. 24 Tahun 2011 tentang BPJS, Penyesuaian Plafon JP 2026, & PP No. 6 Tahun 2025 (Perubahan PP No. 37/2021 tentang JKP)',
    category: 'BPJS_JAMINAN_SOSIAL',
    categoryLabel: 'BPJS & JKP (PP 6/2025)',
    tags: ['BPJS Kesehatan', 'JHT', 'JKK', 'JKM', 'JP Rp 11.086.300', 'JKP PP 6/2025'],
    lastUpdated: 'Pembaruan Plafon JP 2026 & PP 6/2025',
    calculatorType: 'bpjs',
    summary: 'Kewajiban kepesertaan BPJS Kesehatan & BPJS Ketenagakerjaan (JKK, JKM, JHT, JP, JKP) dengan pembaruan batas upah Jaminan Pensiun (JP) 2026 sebesar Rp 11.086.300/bulan serta ketentuan baru iuran & manfaat JKP sesuai PP No. 6 Tahun 2025.',
    keyPoints: [
      'BPJS Kesehatan: Total 5% (4% Perusahaan, 1% Pekerja), dengan batas maksimal dasar upah Rp 12.000.000/bulan.',
      'JHT (Jaminan Hari Tua): Total 5,7% (3,7% Perusahaan, 2,0% Pekerja).',
      'JP (Jaminan Pensiun): Total 3,0% (2,0% Perusahaan, 1,0% Pekerja), dengan batas atas upah terbaru sejak Maret 2026 sebesar Rp 11.086.300/bulan.',
      'JKK (Jaminan Kecelakaan Kerja): 0,24% s/d 1,74% (100% ditanggung Perusahaan sesuai tingkat risiko industri).',
      'JKM (Jaminan Kematian): 0,30% (100% ditanggung Perusahaan).',
      'JKP (Jaminan Kehilangan Pekerjaan — PP No. 6 Tahun 2025): Total iuran 0,36% dari upah/bulan yang terdiri atas 0,22% subsidi APBN Pemerintah Pusat + 0,14% rekomposisi iuran JKK (rekomposisi JKM 0,10% dihapus). Manfaat uang tunai sebesar 60% upah (plafon Rp 5.000.000) selama paling lama 6 bulan.'
    ],
    articles: [
      {
        number: 'PP No. 6 Tahun 2025 (Perubahan PP No. 37/2021 tentang JKP)',
        title: 'Skema Baru Iuran 0,36% & Manfaat Tunai 60% Upah Program JKP',
        summary: 'PP No. 6 Tahun 2025 menurunkan iuran JKP menjadi 0,36% (tanpa rekomposisi JKM), menaikkan manfaat tunai menjadi rata-rata 60% selama 6 bulan, dan melindungi pekerja jika perusahaan pailit/menunggak iuran.',
        fullText: '• Iuran JKP total 0,36% per bulan: 0,22% dibayar Pemerintah Pusat (APBN) dan 0,14% berasal dari rekomposisi iuran JKK (rekomposisi JKM 0,10% dihapus) sehingga tidak menambah beban iuran baru bagi pengusaha maupun pekerja.\n• Manfaat uang tunai: 60% dari upah terakhir (batas atas Rp 5.000.000) selama maksimal 6 bulan.\n• Masa iur kepesertaan minimal 12 bulan dalam 24 bulan kalender, batas pengajuan klaim diperpanjang hingga 6 bulan sejak PHK, serta manfaat tetap dibayarkan BPJS Ketenagakerjaan meskipun perusahaan menunggak iuran paling lama 6 bulan atau dinyatakan pailit.',
        importantNote: 'Perusahaan tetap wajib melunasi tunggakan iuran serta denda apabila terjadi tunggakan kepada BPJS Ketenagakerjaan.',
        practicalHRTip: 'Gunakan Kalkulator BPJS HRMatrix untuk melihat rincian otomatis iuran dengan plafon JP 2026 (Rp 11.086.300) dan komposisi JKP PP 6/2025.'
      },
      {
        number: 'Pasal 15 UU 24/2011 & Penyesuaian Plafon JP 2026',
        title: 'Kewajiban Kepesertaan BPJS & Batas Upah JP Rp 11.086.300',
        summary: 'Pemberi kerja wajib mendaftarkan seluruh pekerja ke BPJS Kesehatan dan BPJS Ketenagakerjaan dengan batas atas upah JP Rp 11.086.300/bulan.',
        fullText: 'Pemberi kerja wajib mendaftarkan dirinya dan pekerjanya sebagai peserta BPJS sesuai program yang diikuti serta menyetorkan iuran paling lambat tanggal 10 (BPJS Kesehatan) dan tanggal 15 (BPJS Ketenagakerjaan) setiap bulan. Batas paling tinggi upah sebagai dasar perhitungan iuran Jaminan Pensiun (JP) tahun 2026 adalah Rp 11.086.300 per bulan.',
        importantNote: 'Keterlambatan penyetoran iuran dikenai denda administrasi 2% per bulan dan memengaruhi status kepesertaan aktif karyawan.',
        practicalHRTip: 'Modul Payroll & Master Jaminan Sosial HRMatrix telah diperbarui menggunakan plafon JP Rp 11.086.300.'
      }
    ],
    penaltiesOrRisks: 'Perusahaan yang lalai mendaftarkan pekerja ke BPJS dikenai sanksi administratif mulai dari teguran tertulis, denda, hingga tidak memperoleh pelayanan publik tertentu.'
  },

  // 9. HAK CUTI, CUTI BERSAMA & IZIN RESMI (UU 27/2026 & UU KIA 4/2024)
  {
    id: 'reg-leave-and-permit',
    code: 'UU-27-2026-CUTI',
    title: 'Hak Cuti Tahunan (Bebas Potong Cuti Bersama), Cuti Melahirkan & Izin Resmi',
    lawBasis: 'UU No. 27 Tahun 2026 (Pasal 118 ayat 5–6, Pasal 121, 123, 127) jo. UU No. 4 Tahun 2024 (UU KIA)',
    category: 'CUTI_ISTIRAHAT_IZIN',
    categoryLabel: 'Hak Cuti, Cuti Bersama & Izin Resmi',
    tags: ['Cuti Tahunan 12 Hari', 'Cuti Bersama Tidak Memotong', 'Cuti Melahirkan', 'UU 27/2026', 'UU KIA'],
    lastUpdated: 'UU 27/2026 & UU KIA No. 4/2024',
    summary: 'Perlindungan hak cuti tahunan minimal 12 hari kerja yang TIDAK BOLEH dipotong oleh cuti bersama pemerintah (Pasal 118 ayat 5–6 UU 27/2026), cuti melahirkan minimal 3 bulan + perpanjangan s/d 3 bulan berikutnya, serta izin resmi khusus tetap dibayar penuh.',
    keyPoints: [
      'Cuti Tahunan: Minimal 12 (dua belas) hari kerja setelah pekerja bekerja 12 bulan terus-menerus.',
      'Perlindungan Cuti Bersama (Pasal 118 ayat 5–6 UU 27/2026): Cuti bersama yang ditetapkan pemerintah TIDAK memotong hak cuti tahunan pekerja; pelaksanaan cuti bersama disesuaikan kesepakatan dengan menjaga hak penuh 12 hari cuti tahunan.',
      'Cuti Melahirkan (Pasal 121 & 123 UU 27/2026 jo. UU KIA No. 4/2024): Pekerja perempuan berhak atas istirahat melahirkan paling singkat 3 (tiga) bulan dan dapat diperpanjang paling lama 3 (tiga) bulan berikutnya apabila terdapat kondisi khusus yang dibuktikan surat dokter. Upah dibayar penuh 100% pada bulan ke-1 s/d ke-4, dan 75% pada bulan ke-5 & ke-6.',
      'Cuti Keguguran Kandungan: 1,5 bulan atau sesuai surat keterangan dokter kandungan/bidan dengan upah penuh.',
      'Izin Resmi Dibayar Penuh (tidak memotong cuti tahunan): Menikah (3 hari), menikahkan/mengkhitankan/membaptiskan anak (2 hari), istri melahirkan/keguguran (2 hari — pendampingan UU KIA hingga 3 hari tambahan sesuai kesepakatan), anggota keluarga inti meninggal (2 hari), anggota keluarga serumah meninggal (1 hari).'
    ],
    articles: [
      {
        number: 'Pasal 118 ayat (5) & (6) UU No. 27 Tahun 2026',
        title: 'Hak Cuti Tahunan 12 Hari Tidak Terpotong Cuti Bersama Pemerintah',
        summary: 'UU No. 27 Tahun 2026 menegaskan bahwa cuti bersama nasional tidak mengurangi kuota 12 hari kerja cuti tahunan pekerja.',
        fullText: '(5) Pekerja/Buruh berhak atas cuti tahunan paling sedikit 12 (dua belas) hari kerja setelah bekerja selama 12 (dua belas) bulan secara terus menerus.\n(6) Cuti bersama yang ditetapkan oleh Pemerintah tidak memotong hak cuti tahunan Pekerja/Buruh sebagaimana dimaksud pada ayat (5).',
        importantNote: 'Peraturan Perusahaan (PP) atau PKB yang masih memuat klausul pemotongan cuti tahunan karena cuti bersama pemerintah wajib disesuaikan dengan Pasal 118 ayat (6) UU 27/2026.',
        practicalHRTip: 'Pastikan kalender hari libur & cuti bersama di menu Jadwal Kerja HRMatrix tidak mengurangi saldo kuota Cuti Tahunan karyawan.'
      },
      {
        number: 'Pasal 121 & 123 UU 27/2026 jo. UU No. 4/2024 (KIA)',
        title: 'Cuti Melahirkan Minimal 3 Bulan, Perpanjangan Medis & Hak Upah Penuh',
        summary: 'Pekerja perempuan berhak istirahat melahirkan 3 bulan plus hingga 3 bulan tambahan dengan perlindungan upah bertingkat dan larangan PHK.',
        fullText: 'Pekerja perempuan berhak memperoleh istirahat melahirkan paling singkat 3 (tiga) bulan pertama dan paling lama 3 (tiga) bulan berikutnya jika terdapat kondisi khusus yang dibuktikan dengan surat keterangan dokter. Selama masa istirahat melahirkan tersebut, pengusaha wajib membayar upah: 100% untuk 3 bulan pertama dan bulan ke-4, serta 75% untuk bulan ke-5 dan bulan ke-6, dan dilarang melakukan PHK karena alasan kehamilan/melahirkan.',
        importantNote: 'Hak cuti haid dan kesempatan menyusui/memerah ASI di tempat kerja tetap wajib difasilitasi.',
        practicalHRTip: 'Gunakan jenis Cuti Melahirkan pada modul Manajemen Cuti HRMatrix yang tidak mengurangi saldo cuti tahunan.'
      }
    ],
    penaltiesOrRisks: 'Memotong hak cuti tahunan untuk cuti bersama pemerintah, memotong upah saat izin resmi sah, atau melakukan PHK terhadap pekerja yang sedang hamil/melahirkan melanggar UU No. 27/2026 dan UU KIA dengan ancaman sanksi pidana.'
  },

  // 10. SERIKAT PEKERJA, PPHI, K3 & KELEMBAGAAN PENGAWASAN (UU 21/2000, UU 2/2004, UU 1/1970, UU 27/2026)
  {
    id: 'reg-serikat-pphi-k3',
    code: 'UU-SP-PPHI-K3-2026',
    title: 'Serikat Pekerja, Penyelesaian Perselisihan (PPHI), K3 & Pengawasan',
    lawBasis: 'UU No. 21/2000 (Serikat Pekerja), UU No. 2/2004 (PPHI), UU No. 1/1970 (K3) & UU No. 27/2026 (Kelembagaan, BNSP & Sanksi)',
    category: 'SERIKAT_PPHI_K3',
    categoryLabel: 'Serikat Pekerja, PPHI, K3 & Pengawasan',
    tags: ['Serikat Pekerja', 'UU 21/2000', 'PPHI', 'UU 2/2004', 'K3 UU 1/1970', 'BNSP', 'Tripartit'],
    lastUpdated: 'Kerangka Hukum Hubungan Industrial 2026',
    summary: 'Pilar kelembagaan dan penyelesaian sengketa ketenagakerjaan di Indonesia: kebebasan berserikat (UU 21/2000), mekanisme penyelesaian perselisihan bipartit hingga PHI (UU 2/2004), syarat keselamatan kerja di segala tempat kerja (UU 1/1970), serta penguatan BNSP, LKS Tripartit, dan pengawasan ketenagakerjaan dalam UU No. 27/2026.',
    keyPoints: [
      'Serikat Pekerja/Buruh (UU No. 21 Tahun 2000): Pekerja berhak membentuk dan menjadi anggota serikat pekerja (minimal 10 pekerja) secara bebas tanpa intimidasi/anti-union discrimination dari pengusaha, serta berhak merundingkan Perjanjian Kerja Bersama (PKB).',
      'Penyelesaian Perselisihan Hubungan Industrial (UU No. 2 Tahun 2004): Mencakup perselisihan hak, perselisihan kepentingan, perselisihan PHK, dan perselisihan antarserikat pekerja — wajib didahului Perundingan Bipartit (maksimal 30 hari kerja), dilanjutkan Mediasi/Konsiliasi/Arbitrase Tripartit, hingga gugatan ke Pengadilan Hubungan Industrial (PHI).',
      'Keselamatan Kerja / K3 (UU No. 1 Tahun 1970): Mewajibkan penerapan syarat K3 di seluruh tempat kerja (darat, bawah tanah, permukaan air, dalam air, maupun udara), pembentukan P2K3, pemeriksaan kesehatan berkala, dan penyediaan APD standar.',
      'Kelembagaan & Pengawasan (UU No. 27 Tahun 2026): Memperkuat peran Badan Nasional Sertifikasi Profesi (BNSP) untuk standarisasi kompetensi tenaga kerja, Lembaga Kerja Sama (LKS) Bipartit & Tripartit, pengawas ketenagakerjaan, serta penegakan sanksi administratif dan ketentuan pidana.'
    ],
    articles: [
      {
        number: 'UU No. 21 Tahun 2000 & UU No. 2 Tahun 2004',
        title: 'Kebebasan Berserikat & Tahapan Wajib PPHI (Bipartit – Tripartit – PHI)',
        summary: 'Menjamin kebebasan berorganisasi pekerja serta jalur hukum berjenjang untuk menyelesaikan perselisihan ketenagakerjaan.',
        fullText: '• UU 21/2000: Pengusaha dilarang menghalang-halangi atau memaksa pekerja membentuk/tidak membentuk serikat pekerja, maupun melakukan PHK atau mutasi diskriminatif karena aktivitas serikat pekerja.\n• UU 2/2004: Setiap perselisihan hubungan industrial wajib diupayakan penyelesaiannya secara musyawarah Bipartit paling lama 30 hari kerja. Jika gagal, para pihak mencatatkan sengketa ke Disnaker untuk Mediasi/Konsiliasi sebelum beracara di PHI.',
        importantNote: 'Perusahaan dengan 50 pekerja atau lebih wajib membentuk Lembaga Kerja Sama (LKS) Bipartit.',
        practicalHRTip: 'Dokumentasikan setiap risalah perundingan Bipartit dan Perjanjian Bersama (PB) secara rapi di arsip surat resmi HRMatrix.'
      },
      {
        number: 'UU No. 1 Tahun 1970 & Bab Kelembagaan/Pengawasan UU 27/2026',
        title: 'Kewajiban K3 di Tempat Kerja, Sertifikasi BNSP & Pengawasan Ketenagakerjaan',
        summary: 'Perlindungan keselamatan kerja menyeluruh serta penguatan pengawasan ketenagakerjaan dan sertifikasi kompetensi nasional (BNSP).',
        fullText: 'Pengusaha wajib memenuhi syarat keselamatan dan kesehatan kerja di setiap lokasi kerja (termasuk pencegahan kecelakaan, kebakaran, bahaya ergonomi, dan penyakit akibat kerja), melaporkan ketenagakerjaan secara berkala (WLKP), mendukung sertifikasi kompetensi BNSP, dan mematuhi pemeriksaan Pengawas Ketenagakerjaan.',
        importantNote: 'Perusahaan dengan ≥ 100 pekerja atau tingkat bahaya tinggi wajib membentuk Panitia Pembina Keselamatan dan Kesehatan Kerja (P2K3).',
        practicalHRTip: 'Pantau kepatuhan fasilitas gedung dan sertifikasi K3 melalui modul General Affairs & e-Portal TemanK3 / WLKP di menu Laporan.'
      }
    ],
    penaltiesOrRisks: 'Tindakan menghalangi hak berserikat (union busting) dapat dipidana sesuai Pasal 43 UU 21/2000. Pelanggaran syarat K3 dan ketenagakerjaan dikenai sanksi administratif hingga pidana sesuai UU No. 1/1970 dan UU No. 27/2026.'
  }
];

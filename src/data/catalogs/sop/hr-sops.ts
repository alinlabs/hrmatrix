import { SopDocument } from '../../../pages/sop/types';

export const HR_SOPS: SopDocument[] = [
  {
    id: 'sop-hr-001',
    code: 'SOP-HR-001',
    version: 'Rev. 2.2',
    effectiveDate: '28 Oktober 2026',
    title: 'Rekrutmen, Seleksi Asesmen & Onboarding Karyawan Baru',
    category: 'HR_PERSONALIA',
    categoryLabel: 'HR & Personalia',
    ownerRole: 'HR Recruitment Lead',
    crossDepartments: ['Semua Divisi Pemohon', 'IT Support', 'General Affairs'],
    frequency: 'Sesuai Kebutuhan Headcount',
    slaTotal: '14 Hari Kerja',
    objective:
      'Menjamin pemenuhan kebutuhan tenaga kerja berlangsung objektif, bebas diskriminasi (ISO 30415), terverifikasi keabsahan identitasnya tanpa penahanan ijazah asli, serta memastikan kesiapan kerja karyawan baru sejak hari pertama.',
    scope:
      'Seluruh proses pengajuan tenaga kerja baru (manpower request), seleksi ATS, asesmen DISC/TPA/SJT, verifikasi latar belakang, offering letter, hingga orientasi masa percobaan.',
    legalBasis: [
      'UU No. 27 Tahun 2026 tentang Pelindungan Ketenagakerjaan (Non-diskriminasi & larangan penahanan ijazah Pasal 78)',
      'ISO 30415:2021 (Diversity & Inclusion) & ISO 30405:2016 (Guidelines on Recruitment)',
    ],
    rolesRaci: [
      { role: 'Hiring Manager / Kepala Divisi', responsibility: 'R', note: 'Menyusun kebutuhan posisi, melakukan wawancara teknis, dan menentukan kandidat final.' },
      { role: 'HR Recruitment', responsibility: 'R', note: 'Melakukan screening ATS, asesmen online, background checking, dan onboarding.' },
      { role: 'HR Manager / Direksi', responsibility: 'A', note: 'Menyetujui anggaran headcount dan menandatangani Offering Letter resmi.' },
      { role: 'IT & General Affairs', responsibility: 'I', note: 'Menyiapkan perangkat kerja, akun sistem, dan akses gedung sebelum Hari-1.' },
    ],
    steps: [
      {
        id: 'sop-001-s1',
        stepNumber: 1,
        title: 'Pengajuan Kebutuhan Tenaga Kerja & Standarisasi Jobdesc',
        actor: 'Hiring Manager',
        sla: '1–2 Hari Kerja',
        actionDetail:
          'Menyusun uraian jabatan, kompetensi wajib, rentang grade upah, dan justifikasi kebutuhan untuk ditinjau terhadap rencana anggaran tenaga kerja (MPP).',
        inputDocs: ['Standar Job Description', 'Rencana Anggaran Headcount (MPP)'],
        outputArtifact: 'Lowongan Kerja Terpublikasi & Kriteria ATS',
        decisionRule: 'Jika posisi berada di luar anggaran MPP tahunan, wajib persetujuan tertulis Direksi Keuangan.',
        linkedRoute: { label: 'Buka Jobdesk', href: '/job-desk' },
      },
      {
        id: 'sop-001-s2',
        stepNumber: 2,
        title: 'Screening ATS & Asesmen Kompetensi Online',
        actor: 'HR Recruitment',
        sla: '3–5 Hari Kerja',
        actionDetail:
          'Menyaring CV melalui ATS, lalu mengirimkan tautan tes psikotes DISC, penalaran kognitif TPA, etika kerja SJT, dan bahasa Inggris bisnis.',
        inputDocs: ['CV Pelamar', 'Paket Soal Asesmen'],
        outputArtifact: 'Daftar Shortlist & Laporan Skor Asesmen',
        linkedRoute: { label: 'Buka Screening ATS', href: '/screening' },
      },
      {
        id: 'sop-001-s3',
        stepNumber: 3,
        title: 'Wawancara Terstruktur & Verifikasi Digital Latar Belakang',
        actor: 'Hiring Manager & HR',
        sla: '3–4 Hari Kerja',
        actionDetail:
          'Wawancara berbasis rubrik kompetensi oleh HR dan User. Kandidat terpilih diverifikasi identitas Dukcapil, PDDIKTI, serta referensi kerja tanpa menahan dokumen asli.',
        inputDocs: ['Rubrik Evaluasi Kandidat', 'Data KTP, NPWP & Nomor Ijazah'],
        outputArtifact: 'Matriks Evaluasi Final & Persetujuan Hiring',
        decisionRule: 'Dilarang keras meminta atau menahan ijazah asli sebagai jaminan kerja (Pasal 78 UU No. 27/2026).',
        linkedRoute: { label: 'Buka Evaluasi Kandidat', href: '/candidate' },
      },
      {
        id: 'sop-001-s4',
        stepNumber: 4,
        title: 'Penerbitan Offering Letter Resmi & Registrasi Master Karyawan',
        actor: 'HR Manager',
        sla: '1–2 Hari Kerja',
        actionDetail:
          'Menerbitkan Surat Penawaran Kerja (Offering Letter) tertulis berisi rincian jabatan, status hubungan kerja, remunerasi, tanggal bergabung, serta batas konfirmasi kandidat tanpa menahan ijazah asli (Pasal 78 UU 27/2026). Setelah ditandatangani, data karyawan didaftarkan ke database HRIS, kepesertaan BPJS, dan status PTKP.',
        inputDocs: ['Persetujuan Gaji & Grade', 'Draf Offering Letter Resmi'],
        outputArtifact: 'Offering Letter Tertandatangani, Profil Karyawan Aktif (NIK) & Checklist Onboarding',
        linkedRoute: { label: 'Buat Offering Letter / Kontrak', href: '/kontrak' },
      },
      {
        id: 'sop-001-s5',
        stepNumber: 5,
        title: 'Orientasi Hari Pertama & Serah Terima Fasilitas Kerja',
        actor: 'HR, IT & General Affairs',
        sla: 'Hari-1 Masuk Kerja',
        actionDetail:
          'Penyerahan perangkat kerja/ID Card melalui BAST, aktivasi akun IT, sosialisasi Peraturan Perusahaan, dan induksi K3 dasar.',
        inputDocs: ['Form BAST Aset GA', 'Buku Peraturan Perusahaan'],
        outputArtifact: 'BAST Aset & Berita Acara Induksi Karyawan Baru',
        linkedRoute: { label: 'Buka Inventaris Aset GA', href: '/ga/aset' },
      },
    ],
    kpiMetrics: [
      'Time-to-Hire rata-rata maksimal 14 hari kerja sejak persetujuan MPP.',
      '100% verifikasi latar belakang tanpa penahanan dokumen asli pekerja.',
      '100% akun IT dan perangkat kerja siap sebelum jam kerja Hari-1.',
    ],
    exceptions:
      'Untuk posisi strategis level Manajer ke atas atau kebutuhan mendesak, SLA wawancara dapat dipercepat menjadi 5 hari kerja dengan persetujuan Direksi.',
  },
  {
    id: 'sop-hr-002',
    code: 'SOP-HR-002',
    version: 'Rev. 3.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Pembuatan, Perpanjangan & Kepatuhan Kontrak PKWT / PKWTT',
    category: 'HR_PERSONALIA',
    categoryLabel: 'HR & Personalia',
    ownerRole: 'HR Legal & Industrial Relations',
    crossDepartments: ['Legal', 'Semua Divisi', 'Finance & Payroll'],
    frequency: 'Setiap Perekrutan / H-30 Kontrak Berakhir',
    slaTotal: '5 Hari Kerja',
    objective:
      'Memastikan seluruh perjanjian kerja (PKWT, PKWTT, Addendum, Pemagangan, dan Mitra Lepas) memenuhi batas durasi, pencatatan Disnaker, larangan penahanan ijazah, serta pembayaran uang kompensasi.',
    scope:
      'Penyusunan kontrak baru, evaluasi perpanjangan PKWT, pengangkatan menjadi PKWTT, serta pengawasan kontrak tenaga alih daya.',
    legalBasis: [
      'UU No. 27 Tahun 2026 (PKWT maks. 2 tahun + perpanjangan 2× maks. 1 tahun; Larangan penahanan ijazah Pasal 78)',
      'PP No. 35 Tahun 2021 Pasal 13–17 (Pencatatan PKWT online ≤ 3 hari kerja / luring ≤ 7 hari kerja & Uang Kompensasi)',
      'Permenaker No. 7 Tahun 2026 tentang Pekerjaan Alih Daya',
    ],
    rolesRaci: [
      { role: 'HR Legal & IR', responsibility: 'R', note: 'Menyusun draf kontrak 15 pasal, memeriksa masa kontrak, dan mencatat PKWT ke Disnaker.' },
      { role: 'Atasan Langsung / Dept. Head', responsibility: 'C', note: 'Memberikan rekomendasi perpanjangan atau pengangkatan tetap H-30 sebelum akhir kontrak.' },
      { role: 'HR Manager / Direksi', responsibility: 'A', note: 'Menandatangani kontrak kerja dan menyetujui pencairan uang kompensasi.' },
      { role: 'Finance & Payroll', responsibility: 'I', note: 'Memproses pembayaran uang kompensasi berakhirnya PKWT.' },
    ],
    steps: [
      {
        id: 'sop-002-s1',
        stepNumber: 1,
        title: 'Evaluasi Status Hubungan Kerja & Batas Durasi Kontrak',
        actor: 'HR Legal',
        sla: '1 Hari Kerja',
        actionDetail:
          'Memastikan pekerjaan tetap menggunakan PKWTT (probation maks. 3 bulan), sedangkan PKWT hanya untuk pekerjaan sementara dengan masa awal maksimal 2 tahun.',
        inputDocs: ['Evaluasi Sifat Pekerjaan', 'Riwayat Masa Kontrak Sebelumnya'],
        outputArtifact: 'Penetapan Jenis Kontrak (PKWT / PKWTT / Addendum)',
        decisionRule: 'Total masa PKWT dan 2× perpanjangan (masing-masing maks. 1 tahun) tidak boleh melebihi 4 tahun.',
        linkedRoute: { label: 'Buka Referensi UU 27/2026', href: '/legal/undang-undang' },
      },
      {
        id: 'sop-002-s2',
        stepNumber: 2,
        title: 'Penyusunan Naskah Perjanjian Kerja 15 Pasal',
        actor: 'HR Legal',
        sla: '1–2 Hari Kerja',
        actionDetail:
          'Membuat perjanjian kerja tertulis Bahasa Indonesia mencakup jabatan, lokasi, rincian upah, jam kerja, hak cuti, dan klausul tanpa penahanan dokumen asli.',
        inputDocs: ['Data Karyawan', 'Struktur Upah & Benefit'],
        outputArtifact: 'Draf Kontrak Kerja Siap Tanda Tangan',
        linkedRoute: { label: 'Buka Generator Kontrak', href: '/kontrak' },
      },
      {
        id: 'sop-002-s3',
        stepNumber: 3,
        title: 'Penandatanganan & Penyerahan Rangkap Asli kepada Pekerja',
        actor: 'HR Manager & Karyawan',
        sla: 'Maks. Hari-1 Kerja',
        actionDetail:
          'Kontrak ditandatangani rangkap dua bermeterai cukup. Satu rangkap asli wajib langsung diserahkan kepada pekerja.',
        inputDocs: ['2 Rangkap Naskah Kontrak', 'Materai'],
        outputArtifact: 'Kontrak Kerja Sah & Arsip Digital',
      },
      {
        id: 'sop-002-s4',
        stepNumber: 4,
        title: 'Pencatatan PKWT ke Portal Kemnaker / Disnaker & Kompensasi Akhir Kontrak',
        actor: 'HR Legal & Payroll',
        sla: 'Maks. 3 Hari Kerja (Daring Kemnaker) / 7 Hari Kerja (Luring)',
        actionDetail:
          'Mencatatkan PKWT secara daring pada portal Kemnaker / Disnaker paling lambat 3 (tiga) hari kerja sejak penandatanganan (atau 7 hari kerja luring bila sistem daring tidak tersedia sesuai Pasal 13 PP No. 35/2021), serta menghitung uang kompensasi (Masa Kerja/12 × 1 bulan upah tetap) setiap PKWT atau perpanjangannya berakhir.',
        inputDocs: ['PDF Kontrak PKWT & Nomor WLKP', 'Kalkulasi Kompensasi PKWT'],
        outputArtifact: 'Bukti Pencatatan PKWT Kemnaker/Disnaker & Bukti Bayar Kompensasi',
        linkedRoute: { label: 'Buka Surat & SK Resmi', href: '/surat' },
      },
    ],
    kpiMetrics: [
      '0% kontrak PKWT yang kedaluwarsa tanpa keputusan perpanjangan/pengakhiran.',
      '100% pencatatan PKWT ke portal Kemnaker selesai ≤ 3 hari kerja (daring) atau ≤ 7 hari kerja (luring).',
    ],
    exceptions:
      'Tenaga kerja alih daya (outsourcing) harus terbatas pada pekerjaan penunjang sesuai Permenaker No. 7/2026.',
  },
  {
    id: 'sop-hr-003',
    code: 'SOP-HR-003',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Pengelolaan Presensi Harian, Jadwal Shift & Persetujuan Lembur',
    category: 'HR_PERSONALIA',
    categoryLabel: 'HR & Personalia',
    ownerRole: 'HR Operations & Timekeeper',
    crossDepartments: ['Operasional', 'Semua Divisi', 'Payroll'],
    frequency: 'Harian & Bulanan',
    slaTotal: 'Harian / H-5 Bulan Berjalan',
    objective:
      'Mengatur standar pencatatan jam masuk-pulang, rotasi jadwal shift, tukar shift antar pekerja, serta pengendalian pengajuan lembur sesuai batas 40 jam/minggu dan tarif lembur resmi.',
    scope:
      'Seluruh karyawan tetap, kontrak, dan tim shift operasional termasuk presensi GPS/QR dan Surat Perintah Lembur (SPL).',
    legalBasis: [
      'UU No. 27 Tahun 2026 (Waktu kerja 40 jam/minggu & waktu istirahat)',
      'PP No. 35 Tahun 2021 (Batas lembur maks. 4 jam/hari & 18 jam/minggu; koefisien 1,5x–4x)',
    ],
    rolesRaci: [
      { role: 'Karyawan', responsibility: 'R', note: 'Melakukan clock-in/out via My Presensi dan mengajukan koreksi/tukar shift.' },
      { role: 'Supervisor / Team Lead', responsibility: 'A', note: 'Menerbitkan SPL tertulis sebelum lembur dan menyetujui tukar shift tim.' },
      { role: 'HR Operations', responsibility: 'R', note: 'Mempublikasikan matriks shift dan memvalidasi rekap jam kerja sebelum cut-off payroll.' },
    ],
    steps: [
      {
        id: 'sop-003-s1',
        stepNumber: 1,
        title: 'Publikasi Roster Jadwal & Matriks Shift Bulanan',
        actor: 'HR Operations / Supervisor',
        sla: 'H-5 sebelum bulan baru',
        actionDetail:
          'Menyusun pembagian jadwal reguler (40 jam/minggu) dan shift bergilir dengan jeda istirahat antar shift memadai.',
        inputDocs: ['Kebutuhan Operasional', 'Kalender Libur Nasional'],
        outputArtifact: 'Jadwal Kerja Bulanan Terpublikasi',
        linkedRoute: { label: 'Buka Jadwal & Shift', href: '/jadwal' },
      },
      {
        id: 'sop-003-s2',
        stepNumber: 2,
        title: 'Pencatatan Presensi Harian & Mekanisme Tukar Shift',
        actor: 'Karyawan & Supervisor',
        sla: 'Harian / Maks. H-1 untuk Tukar Shift',
        actionDetail:
          'Karyawan melakukan presensi GPS/QR tepat waktu. Tukar shift wajib diajukan maksimal H-1 dengan persetujuan rekan pengganti dan atasan.',
        inputDocs: ['Log Presensi GPS/QR', 'Form Tukar Shift'],
        outputArtifact: 'Log Kehadiran Harian Tervalidasi',
        linkedRoute: { label: 'Buka Presensi Harian', href: '/presensi?tab=daily' },
      },
      {
        id: 'sop-003-s3',
        stepNumber: 3,
        title: 'Surat Perintah Lembur (SPL) & Verifikasi Realisasi Lembur',
        actor: 'Supervisor & HR Ops',
        sla: 'Sebelum Lembur Dimulai / Rekap H+1',
        actionDetail:
          'Lembur wajib memiliki SPL tertulis dan dibatasi maks. 4 jam/hari serta 18 jam/minggu. HR menghitung tarif 1/173 × upah sebulan × koefisien.',
        inputDocs: ['Surat Perintah Lembur (SPL)', 'Log Clock-Out Aktual'],
        outputArtifact: 'Rekap Jam Lembur Terverifikasi untuk Payroll',
        decisionRule: 'Lembur di hari libur resmi mengikuti tarif 2x–4x sesuai jam kerja aktual.',
        linkedRoute: { label: 'Buka Rekap Presensi', href: '/presensi?tab=rekap' },
      },
    ],
    kpiMetrics: [
      '100% verifikasi rekap absensi tuntas sebelum tanggal cut-off payroll.',
      '0% klaim lembur tanpa SPL tertulis yang disetujui atasan.',
    ],
    exceptions:
      'Dalam kondisi darurat operasional kritis, perintah lembur lisan Manajer wajib dicatat di sistem maksimal 1×24 jam berikutnya.',
  },
  {
    id: 'sop-hr-004',
    code: 'SOP-HR-004',
    version: 'Rev. 2.2',
    effectiveDate: '28 Oktober 2026',
    title: 'Pengajuan Cuti Tahunan, Cuti Melahirkan & Izin Khusus Karyawan',
    category: 'HR_PERSONALIA',
    categoryLabel: 'HR & Personalia',
    ownerRole: 'HR Operations Lead',
    crossDepartments: ['Semua Divisi', 'Payroll'],
    frequency: 'Sesuai Pengajuan Karyawan',
    slaTotal: '2 Hari Kerja',
    objective:
      'Menjamin hak cuti tahunan, cuti melahirkan, dan izin khusus terpenuhi secara transparan tanpa memotong kuota cuti tahunan oleh cuti bersama pemerintah.',
    scope:
      'Cuti Tahunan (12 hari), Cuti Melahirkan (minimal 3 bulan), Cuti Keguguran (1,5 bulan), Cuti Haid, Cuti Sakit, dan Izin Alasan Penting.',
    legalBasis: [
      'UU No. 27 Tahun 2026 (Perlindungan cuti tahunan tidak terpotong cuti bersama; cuti melahirkan minimal 3 bulan upah penuh)',
      'Peraturan Perusahaan Bab Waktu Kerja & Cuti Karyawan',
    ],
    rolesRaci: [
      { role: 'Karyawan Pemohon', responsibility: 'R', note: 'Mengajukan cuti dan menunjuk rekan backup tugas.' },
      { role: 'Atasan Langsung', responsibility: 'A', note: 'Menyetujui atau menjadwalkan ulang tanggal cuti sesuai beban kerja tim.' },
      { role: 'HR Operations', responsibility: 'C', note: 'Memverifikasi saldo cuti, surat dokter/dokumen sah, dan sinkronisasi payroll.' },
    ],
    steps: [
      {
        id: 'sop-004-s1',
        stepNumber: 1,
        title: 'Pengecekan Saldo Cuti & Penunjukan Rekan Backup',
        actor: 'Karyawan',
        sla: 'H-7 (Tahunan) / H-30 (Melahirkan)',
        actionDetail:
          'Memeriksa saldo cuti aktif dan memastikan serah terima tugas sementara selama periode cuti.',
        inputDocs: ['Saldo Kuota Cuti', 'Catatan Handover Tugas'],
        outputArtifact: 'Kesiapan Pengajuan Cuti',
        linkedRoute: { label: 'Buka Saldo & Pengajuan Cuti', href: '/cuti' },
      },
      {
        id: 'sop-004-s2',
        stepNumber: 2,
        title: 'Pengajuan Digital & Lampiran Dokumen Pendukung',
        actor: 'Karyawan',
        sla: 'Hari Pengajuan',
        actionDetail:
          'Mengisi formulir pengajuan. Cuti sakit > 1 hari wajib melampirkan surat keterangan dokter; cuti melahirkan melampirkan surat HPL dokter/bidan.',
        inputDocs: ['Form Cuti Digital', 'Surat Dokter / Pendukung'],
        outputArtifact: 'Tiket Pengajuan Cuti',
      },
      {
        id: 'sop-004-s3',
        stepNumber: 3,
        title: 'Persetujuan Atasan & Validasi Kepatuhan Cuti HR',
        actor: 'Atasan & HR Ops',
        sla: 'Maks. 2 Hari Kerja',
        actionDetail:
          'Atasan menyetujui jadwal cuti dan HR memastikan cuti bersama pemerintah tidak mengurangi kuota 12 hari cuti tahunan.',
        inputDocs: ['Jadwal Tim', 'Kebijakan Cuti UU 27/2026'],
        outputArtifact: 'Persetujuan Cuti Resmi',
        decisionRule: 'Cuti melahirkan minimal 3 bulan dengan upah penuh tidak dapat ditolak atau memotong cuti tahunan.',
        linkedRoute: { label: 'Buka Kebijakan Cuti', href: '/cuti?tab=kebijakan' },
      },
    ],
    kpiMetrics: [
      'SLA persetujuan pengajuan cuti tahunan ≤ 2 hari kerja.',
      '0% pemotongan hak cuti tahunan akibat cuti bersama nasional.',
    ],
    exceptions:
      'Izin mendesak (duka cita keluarga inti/sakit mendadak) dapat dilaporkan hari H dan dilengkapi di sistem maksimal H+2 masuk kerja.',
  },
  {
    id: 'sop-hr-005',
    code: 'SOP-HR-005',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Penetapan KPI, Evaluasi Kinerja Berkala & Program Perbaikan (PIP)',
    category: 'HR_PERSONALIA',
    categoryLabel: 'HR & Personalia',
    ownerRole: 'Performance & Talent Lead',
    crossDepartments: ['Semua Kepala Divisi', 'Finance & Payroll'],
    frequency: 'Bulanan / Kuartalan / Tahunan',
    slaTotal: '7 Hari Kerja Pasca Tutup Periode',
    objective:
      'Menyelaraskan target individu dengan target organisasi menggunakan metrik SMART berbobot 100%, serta membina karyawan berkinerja kurang melalui Performance Improvement Plan (PIP).',
    scope:
      'Seluruh karyawan aktif pasca-orientasi untuk evaluasi bulanan/tahunan, penentuan bonus kinerja, promosi, atau program PIP.',
    legalBasis: [
      'ISO 9001:2015 Klausul 7.2 & 9.1 (Kompetensi & Evaluasi Kinerja)',
      'Peraturan Perusahaan Bab Penilaian Kinerja & Pengembangan Karier',
    ],
    rolesRaci: [
      { role: 'HR Performance', responsibility: 'R', note: 'Menyediakan katalog KPI, membuka periode review, dan memfasilitasi kalibrasi skor.' },
      { role: 'Atasan Langsung', responsibility: 'A', note: 'Menetapkan bobot KPI 100%, memberikan coaching 1-on-1, dan memonitor PIP.' },
      { role: 'Karyawan', responsibility: 'R', note: 'Menginput realisasi aktual dan bukti pencapaian.' },
    ],
    steps: [
      {
        id: 'sop-005-s1',
        stepNumber: 1,
        title: 'Kesepakatan Indikator & Bobot KPI 100%',
        actor: 'Atasan & Karyawan',
        sla: 'Minggu ke-1 Periode',
        actionDetail:
          'Memilih 4–7 indikator KPI relevan dari katalog standar jabatan dengan total bobot tepat 100%.',
        inputDocs: ['Katalog KPI Umum', 'Target Bisnis Divisi'],
        outputArtifact: 'Target KPI Tersinkronisasi',
        linkedRoute: { label: 'Buka Katalog KPI', href: '/kpi/katalog-umum' },
      },
      {
        id: 'sop-005-s2',
        stepNumber: 2,
        title: 'Evaluasi Realisasi & Kalibrasi Penilaian Lintas Divisi',
        actor: 'Karyawan, Atasan & HR',
        sla: 'Hari 1–5 Pasca Periode',
        actionDetail:
          'Penilaian aktual disertai bukti kerja terukur, diikuti kalibrasi skor antar divisi untuk menjaga objektivitas.',
        inputDocs: ['Laporan Realisasi Kerja', 'Template Skor KPI'],
        outputArtifact: 'Nilai Akhir KPI Periode',
        linkedRoute: { label: 'Buka Manajemen KPI', href: '/kpi' },
      },
      {
        id: 'sop-005-s3',
        stepNumber: 3,
        title: 'Tindak Lanjut: Promosi/Insentif atau Program PIP (30–60 Hari)',
        actor: 'HR Manager & Atasan',
        sla: 'Maks. 7 Hari Kerja',
        actionDetail:
          'Skor unggul direkomendasikan untuk promosi/bonus; skor di bawah standar (< 65%) wajib masuk coaching PIP terstruktur 30–60 hari sebelum keputusan administratif.',
        inputDocs: ['Hasil Evaluasi KPI', 'Form Rencana PIP'],
        outputArtifact: 'Rekomendasi Promosi / Dokumen PIP Terjadwal',
        decisionRule: 'Keputusan mutasi atau ketenagakerjaan pasca PIP tetap tunduk pada UU No. 27/2026.',
      },
    ],
    kpiMetrics: [
      '100% karyawan memiliki KPI berbobot total 100% di awal periode.',
      'Tingkat penyelesaian review KPI ≥ 95% tepat waktu.',
    ],
    exceptions:
      'Karyawan yang menjalani cuti melahirkan atau sakit berkepanjangan dievaluasi secara proporsional terhadap hari kerja aktif.',
  },
  {
    id: 'sop-hr-006',
    code: 'SOP-HR-006',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Pelatihan Kompetensi, Upskilling & Sertifikasi Profesi BNSP',
    category: 'HR_PERSONALIA',
    categoryLabel: 'HR & Personalia',
    ownerRole: 'Learning & Development (L&D) Lead',
    crossDepartments: ['Semua Divisi', 'Finance', 'Operasional / K3'],
    frequency: 'Kuartalan / Sesuai Training Needs Analysis',
    slaTotal: '10 Hari Kerja',
    objective:
      'Meningkatkan kapabilitas teknis, manajerial, dan sertifikasi profesi wajib karyawan (K3, Akuntansi, IT, BNSP) untuk menutup kesenjangan kompetensi.',
    scope:
      'Training Needs Analysis (TNA), pelatihan internal/eksternal, sertifikasi profesi BNSP/Kemnaker, dan evaluasi efektivitas pasca-pelatihan.',
    legalBasis: [
      'UU No. 27 Tahun 2026 (Pengembangan kompetensi kerja, sertifikasi BNSP & pemagangan terstruktur)',
      'ISO 9001:2015 Klausul 7.2 (Competence) & ISO 10015 (Quality Management — Guidelines for Competence Management)',
    ],
    rolesRaci: [
      { role: 'HR L&D', responsibility: 'R', note: 'Menyusun TNA tahunan, menyeleksi lembaga pelatihan/LSP, dan mengukur evaluasi pasca-training.' },
      { role: 'Kepala Divisi', responsibility: 'C', note: 'Mengidentifikasi gap keterampilan tim dan memberi izin jadwal pelatihan.' },
      { role: 'HR Manager & Finance', responsibility: 'A', note: 'Menyetujui anggaran training dan perjanjian ikatan dinas bila berlaku.' },
    ],
    steps: [
      {
        id: 'sop-006-s1',
        stepNumber: 1,
        title: 'Identifikasi Kesenjangan Kompetensi (TNA) & Pengajuan Training',
        actor: 'Kepala Divisi & HR L&D',
        sla: '3 Hari Kerja',
        actionDetail:
          'Memetakan kesenjangan kompetensi hasil evaluasi KPI atau kebutuhan lisensi wajib regulasi (Ahli K3, sertifikasi profesi) ke dalam rencana anggaran training.',
        inputDocs: ['Hasil KPI / Matriks Kompetensi', 'Form Training Request'],
        outputArtifact: 'Rencana Pelatihan & Estimasi Biaya Disetujui',
      },
      {
        id: 'sop-006-s2',
        stepNumber: 2,
        title: 'Pelaksanaan Pelatihan / Uji Kompetensi BNSP',
        actor: 'HR L&D & Karyawan Peserta',
        sla: 'Sesuai Jadwal Pelatihan',
        actionDetail:
          'Menyelenggarakan pelatihan dengan vendor tersertifikasi atau Lembaga Sertifikasi Profesi (LSP) berlisensi BNSP, dengan pencatatan daftar hadir dan evaluasi materi.',
        inputDocs: ['Materi & Jadwal Training', 'Daftar Hadir Peserta'],
        outputArtifact: 'Sertifikat Pelatihan / Lisensi Kompetensi',
        decisionRule: 'Pelatihan berbiaya tinggi (> Rp 10 juta) dapat disertai perjanjian ikatan dinas yang proporsional tanpa menahan ijazah asli pekerja.',
      },
      {
        id: 'sop-006-s3',
        stepNumber: 3,
        title: 'Knowledge Sharing & Evaluasi Dampak Kinerja (H+30)',
        actor: 'Peserta & Atasan',
        sla: 'H+30 Pasca Pelatihan',
        actionDetail:
          'Peserta wajib melakukan sesi transfer ilmu kepada tim internal dan atasan menilai penerapan keterampilan baru terhadap target KPI kerja.',
        inputDocs: ['Ringkasan Materi Sharing', 'Form Evaluasi Pasca-Training'],
        outputArtifact: 'Laporan Efektivitas Pelatihan & Pembaruan Matriks Kompetensi',
      },
    ],
    kpiMetrics: [
      'Minimal 24 jam pelatihan/pengembangan per karyawan per tahun.',
      '100% lisensi wajib K3/profesi diperpanjang sebelum masa berlaku habis.',
    ],
    exceptions:
      'Sertifikasi wajib regulasi pemerintah tetap diprioritaskan meskipun kuota anggaran training reguler telah terpakai.',
  },
  {
    id: 'sop-hr-007',
    code: 'SOP-HR-007',
    version: 'Rev. 2.1',
    effectiveDate: '28 Oktober 2026',
    title: 'Pembinaan Disiplin Kerja & Penerbitan Surat Peringatan (SP 1–3)',
    category: 'HR_PERSONALIA',
    categoryLabel: 'HR & Personalia',
    ownerRole: 'HR Industrial Relations',
    crossDepartments: ['Semua Divisi', 'Legal'],
    frequency: 'Insidental / Per Kejadian',
    slaTotal: '3–5 Hari Kerja',
    objective:
      'Menegakkan ketertiban secara edukatif, objektif, dan sah hukum dengan memastikan hak pembelaan pekerja sebelum sanksi dijatuhkan.',
    scope:
      'Pelanggaran tata tertib, mangkir kerja, kelalaian prosedur, atau pelanggaran etika yang diatur dalam Peraturan Perusahaan.',
    legalBasis: [
      'UU No. 27 Tahun 2026 (Pembinaan berjenjang & masa berlaku SP paling lama 6 bulan)',
      'Peraturan Perusahaan Bab Tata Tertib & Sanksi Disiplin',
    ],
    rolesRaci: [
      { role: 'Atasan Langsung', responsibility: 'R', note: 'Melakukan konseling awal dan melaporkan bukti pelanggaran ke HR.' },
      { role: 'HR Industrial Relations', responsibility: 'R', note: 'Melakukan pemeriksaan fakta, Berita Acara Klarifikasi (BAP), dan draf SP.' },
      { role: 'HR Manager / Direksi', responsibility: 'A', note: 'Menyetujui dan menandatangani Surat Peringatan.' },
    ],
    steps: [
      {
        id: 'sop-007-s1',
        stepNumber: 1,
        title: 'Identifikasi Pelanggaran & Konseling Awal',
        actor: 'Atasan Langsung',
        sla: '1×24 Jam',
        actionDetail:
          'Melakukan pembinaan lisan 1-on-1 untuk pelanggaran ringan pertama dan mencatat komitmen perbaikan.',
        inputDocs: ['Catatan Kejadian / Log Presensi'],
        outputArtifact: 'Catatan Konseling Pembinaan',
      },
      {
        id: 'sop-007-s2',
        stepNumber: 2,
        title: 'Pemanggilan Klarifikasi & Berita Acara Pemeriksaan (BAP)',
        actor: 'HR Industrial Relations',
        sla: '1–2 Hari Kerja',
        actionDetail:
          'HR memeriksa bukti objektif dan mendengar pembelaan pekerja, dituangkan dalam BAP tertandatangani.',
        inputDocs: ['Bukti Pelanggaran', 'Riwayat SP Aktif'],
        outputArtifact: 'Berita Acara Klarifikasi (BAP)',
      },
      {
        id: 'sop-007-s3',
        stepNumber: 3,
        title: 'Penerbitan Surat Peringatan (SP 1 / SP 2 / SP 3)',
        actor: 'HR Manager',
        sla: '1–2 Hari Kerja',
        actionDetail:
          'Menerbitkan SP berjenjang dengan masa berlaku maksimal 6 bulan dan diserahkan dengan tanda terima pekerja.',
        inputDocs: ['BAP Klarifikasi', 'Pasal Peraturan Perusahaan'],
        outputArtifact: 'Surat Peringatan Resmi (SP 1–3)',
        decisionRule: 'Pengulangan pelanggaran dalam 6 bulan berlakunya SP dapat dinaikkan ke tingkat SP berikutnya.',
        linkedRoute: { label: 'Buka Generator Surat SP', href: '/surat' },
      },
    ],
    kpiMetrics: [
      '100% Surat Peringatan diterbitkan berdasarkan BAP & bukti tertulis.',
      '0 cacat prosedur terkait masa kedaluwarsa SP (> 6 bulan).',
    ],
    exceptions:
      'Pelanggaran bersifat mendesak (kecurangan berat, kekerasan, pencurian) diproses langsung sesuai pembuktian sah dan UU No. 27/2026.',
  },
  {
    id: 'sop-hr-008',
    code: 'SOP-HR-008',
    version: 'Rev. 3.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Prosedur PHK, Perundingan Bipartit, Dana Cadangan Pesangon & JKP',
    category: 'HR_PERSONALIA',
    categoryLabel: 'HR & Personalia',
    ownerRole: 'HR Industrial Relations & Legal',
    crossDepartments: ['Legal', 'Finance & Payroll', 'Serikat Pekerja'],
    frequency: 'Insidental',
    slaTotal: '14–30 Hari Kerja',
    objective:
      'Mengatur tata cara PHK sebagai upaya terakhir secara patuh hukum: pemberitahuan tertulis H-14, perundingan bipartit, pembayaran pesangon utuh (UP+UPMK+UPH) melalui Dana Cadangan Pesangon, serta aktivasi hak JKP.',
    scope:
      'Pengakhiran hubungan kerja inisiatif perusahaan (efisiensi, pensiun, pelanggaran pasca-SP3, sakit berkepanjangan) dan penyelesaian PPHI.',
    legalBasis: [
      'UU No. 27 Tahun 2026 (Tata cara PHK, Dana Cadangan Pesangon & hak JKP)',
      'UU No. 2 Tahun 2004 (Penyelesaian Perselisihan Hubungan Industrial)',
      'PP No. 6 Tahun 2025 tentang Jaminan Kehilangan Pekerjaan (JKP)',
    ],
    rolesRaci: [
      { role: 'HR Industrial Relations', responsibility: 'R', note: 'Menyampaikan pemberitahuan H-14, memimpin bipartit, dan menyusun Perjanjian Bersama.' },
      { role: 'Serikat / Perwakilan Pekerja', responsibility: 'C', note: 'Mendampingi pekerja dalam perundingan bipartit.' },
      { role: 'Direksi & Finance', responsibility: 'A', note: 'Menyetujui perhitungan pesangon dan pencairan Dana Cadangan Pesangon (DCP).' },
    ],
    steps: [
      {
        id: 'sop-008-s1',
        stepNumber: 1,
        title: 'Upaya Pencegahan PHK & Pemberitahuan Tertulis H-14',
        actor: 'HR & Direksi',
        sla: 'Minimal 14 Hari Kerja sebelum efektif',
        actionDetail:
          'Menyampaikan Surat Pemberitahuan Maksud dan Alasan PHK secara tertulis minimal 14 hari kerja sebelum tanggal efektif beserta rincian hak pekerja.',
        inputDocs: ['Riwayat Pembinaan / Alasan Bisnis', 'Simulasi Pesangon'],
        outputArtifact: 'Surat Pemberitahuan PHK & Rincian Hak',
        linkedRoute: { label: 'Buka Kalkulator Pesangon', href: '/legal/undang-undang' },
      },
      {
        id: 'sop-008-s2',
        stepNumber: 2,
        title: 'Perundingan Bipartit & Perjanjian Bersama / Mediasi PPHI',
        actor: 'HR IR & Pekerja / Serikat',
        sla: 'Maks. 30 Hari Kerja',
        actionDetail:
          'Jika disetujui, disusun Perjanjian Bersama (PB). Jika ditolak, dilakukan perundingan bipartit dengan risalah tertandatangani sebelum mediasi Disnaker bila belum sepakat.',
        inputDocs: ['Tanggapan Pekerja', 'Risalah Bipartit'],
        outputArtifact: 'Perjanjian Bersama (PB) atau Catatan Mediasi PPHI',
        decisionRule: 'Bipartit gagal > 30 hari kerja wajib didaftarkan ke Disnaker sesuai UU No. 2/2004.',
      },
      {
        id: 'sop-008-s3',
        stepNumber: 3,
        title: 'Pelunasan Pesangon (DCP) & Aktivasi Klaim JKP PP 6/2025',
        actor: 'Finance & HR Ops',
        sla: 'Sesuai Jatuh Tempo PB / Maks. H+7 untuk BPJS',
        actionDetail:
          'Membayarkan UP, UPMK, dan UPH dari Dana Cadangan Pesangon, menerbitkan SK PHK, dan melaporkan penonaktifan BPJS agar pekerja dapat mengklaim manfaat JKP.',
        inputDocs: ['Perjanjian Bersama / Putusan PHI', 'Bukti Lapor Disnaker'],
        outputArtifact: 'Bukti Pelunasan Pesangon, SK PHK & Status JKP',
        linkedRoute: { label: 'Buka Surat & SK Resmi', href: '/surat' },
      },
    ],
    kpiMetrics: [
      '100% pemberitahuan PHK disampaikan tertulis ≥ 14 hari kerja sebelumnya.',
      '≥ 85% penyelesaian perselisihan tuntas pada tahap Bipartit.',
    ],
    exceptions:
      'PHK karena pensiun atau meninggal dunia tetap wajib mencairkan hak penuh sesuai perhitungan peraturan berlaku kepada pekerja atau ahli waris.',
  },
  {
    id: 'sop-hr-009',
    code: 'SOP-HR-009',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Exit Clearance, Pengembalian Aset & Penerbitan Paklaring (Offboarding)',
    category: 'HR_PERSONALIA',
    categoryLabel: 'HR & Personalia',
    ownerRole: 'HR Operations Lead',
    crossDepartments: ['Semua Divisi', 'General Affairs', 'IT Security', 'Payroll'],
    frequency: 'Setiap Karyawan Berhenti / Habis Kontrak',
    slaTotal: '3 Hari Kerja Pasca Hari Terakhir',
    objective:
      'Memastikan proses resign atau habis kontrak berjalan tertib: serah terima pekerjaan tuntas, aset kembali lengkap, akses IT ditutup (ISO 27001), dan Paklaring serta gaji akhir terbit tepat waktu.',
    scope:
      'Karyawan mengundurkan diri (notice 30 hari), berakhir PKWT tanpa perpanjangan, maupun pensiun.',
    legalBasis: [
      'UU No. 27 Tahun 2026 (Pemberitahuan resign H-30 & hak surat keterangan pengalaman kerja)',
      'ISO 27001:2022 Klausul A.6.5 (Tanggung jawab pengakhiran kerja & pencabutan akses)',
    ],
    rolesRaci: [
      { role: 'Karyawan', responsibility: 'R', note: 'Mengajukan surat resign H-30 dan menyerahkan dokumen serta aset kantor.' },
      { role: 'Atasan Langsung', responsibility: 'C', note: 'Memverifikasi serah terima pekerjaan (knowledge transfer).' },
      { role: 'GA & IT Support', responsibility: 'R', note: 'Menerima pengembalian perangkat & mencabut akun email/VPN/ERP.' },
      { role: 'HR Operations', responsibility: 'A', note: 'Melakukan exit interview, mengunci clearance, dan menerbitkan Paklaring.' },
    ],
    steps: [
      {
        id: 'sop-009-s1',
        stepNumber: 1,
        title: 'Pengajuan Resign H-30 & Rencana Serah Terima Tugas',
        actor: 'Karyawan & Atasan',
        sla: 'H-30 sebelum hari terakhir',
        actionDetail:
          'Karyawan menyampaikan pengunduran diri tertulis minimal 30 hari sebelumnya dan atasan menunjuk penerima serah terima pekerjaan.',
        inputDocs: ['Surat Pengunduran Diri Tertulis'],
        outputArtifact: 'Persetujuan Tanggal Efektif & Daftar Handover',
      },
      {
        id: 'sop-009-s2',
        stepNumber: 2,
        title: 'Exit Interview, Clearance Aset GA & Pencabutan Akses IT',
        actor: 'HR, GA & IT',
        sla: 'Hari Terakhir Kerja',
        actionDetail:
          'HR melaksanakan exit interview, GA memverifikasi pengembalian laptop/ID badge via BAST, dan IT menonaktifkan seluruh akun akses perusahaan.',
        inputDocs: ['Checklist Exit Clearance', 'Daftar Inventaris GA'],
        outputArtifact: 'Form Exit Clearance Lunas',
        linkedRoute: { label: 'Buka Inventaris Aset GA', href: '/ga/aset' },
      },
      {
        id: 'sop-009-s3',
        stepNumber: 3,
        title: 'Pembayaran Hak Terakhir & Penerbitan Paklaring',
        actor: 'Payroll & HR Ops',
        sla: 'Maks. 3 Hari Kerja pasca Clearance',
        actionDetail:
          'Menyelesaikan pembayaran gaji prorata, kompensasi PKWT/penggantian sisa cuti, dan menyerahkan Paklaring resmi.',
        inputDocs: ['Clearance Lunas', 'Rekap Hak Keuangan Akhir'],
        outputArtifact: 'Paklaring Resmi & Slip Gaji Akhir',
        linkedRoute: { label: 'Buka Generator Paklaring', href: '/surat' },
      },
    ],
    kpiMetrics: [
      '100% akun IT dinonaktifkan pada hari terakhir kerja (0 risiko kebocoran data).',
      '100% Paklaring diterbitkan ≤ 3 hari kerja setelah clearance lengkap.',
    ],
    exceptions:
      'Apabila ada aset kantor yang hilang atau rusak karena kelalaian, penyelesaian ganti rugi dituangkan dalam berita acara tertulis sebelum Paklaring dirilis.',
  },
];

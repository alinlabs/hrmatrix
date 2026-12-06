import { SopDocument } from '../../../pages/sop/types';

export const IT_GA_AUDIT_SOPS: SopDocument[] = [
  // GENERAL AFFAIRS & K3 (3 SOPs)
  {
    id: 'sop-ga-001',
    code: 'SOP-GA-001',
    version: 'Rev. 2.1',
    effectiveDate: '28 Oktober 2026',
    title: 'Pengadaan Barang (Purchase Request), Kontrol Stok ATK & Pengelolaan Aset',
    category: 'GENERAL_AFFAIRS_K3',
    categoryLabel: 'General Affairs & K3 (HSE)',
    ownerRole: 'General Affairs Lead',
    crossDepartments: ['Semua Divisi', 'Finance', 'Procurement'],
    frequency: 'Mingguan / Per Pengajuan PR',
    slaTotal: '3–5 Hari Kerja',
    objective:
      'Menstandarkan alur pengajuan pengadaan perlengkapan kantor (PR), pengendalian stok minimal ATK/pantry, komparasi vendor, hingga pencatatan BAST kepemilikan aset tetap.',
    scope:
      'Seluruh permintaan ATK, pantry, perangkat laptop/furnitur kantor, dan kendaraan operasional.',
    legalBasis: [
      'ISO 9001:2015 Klausul 7.1.3 & 8.4 (Infrastruktur & Pengendalian Penyedia Eksternal)',
      'Kebijakan Pengadaan & Otorisasi Anggaran Internal',
    ],
    rolesRaci: [
      { role: 'Pemohon / Divisi', responsibility: 'R', note: 'Mengajukan Purchase Request (PR) dengan spesifikasi dan justifikasi kebutuhan.' },
      { role: 'GA Officer', responsibility: 'R', note: 'Memeriksa stok gudang internal, membandingkan penawaran vendor, dan mencatat BAST aset.' },
      { role: 'GA/HR Manager & Finance', responsibility: 'A', note: 'Menyetujui PO sesuai batas kewenangan anggaran.' },
    ],
    steps: [
      {
        id: 'sop-ga-001-s1',
        stepNumber: 1,
        title: 'Pengajuan Purchase Request (PR) & Cek Ketersediaan Stok',
        actor: 'Pemohon & GA Officer',
        sla: '1 Hari Kerja',
        actionDetail:
          'Memeriksa kartu stok gudang/pantry terlebih dahulu. Jika stok tidak mencukupi atau di bawah ambang minimum, GA memproses pengajuan PR.',
        inputDocs: ['Form Purchase Request', 'Kartu Stok ATK'],
        outputArtifact: 'PR Terverifikasi Stok',
        linkedRoute: { label: 'Buka Pengadaan & ATK GA', href: '/ga/atk?tab=pengadaan' },
      },
      {
        id: 'sop-ga-001-s2',
        stepNumber: 2,
        title: 'Komparasi Penawaran Vendor & Approval Berjenjang',
        actor: 'GA & Finance',
        sla: '2–3 Hari Kerja',
        actionDetail:
          'Meminta minimal 2 penawaran harga vendor terdaftar untuk nilai > Rp 2.000.000 lalu menerbitkan PO setelah persetujuan anggaran.',
        inputDocs: ['Penawaran Vendor', 'Direktori Rekanan'],
        outputArtifact: 'Purchase Order (PO) Disetujui',
        decisionRule: 'Nilai ≤ Rp 5 juta disetujui HR/GA Manager; > Rp 5 juta wajib otorisasi Finance & Direksi.',
        linkedRoute: { label: 'Buka Direktori Vendor', href: '/ga/vendor' },
      },
      {
        id: 'sop-ga-001-s3',
        stepNumber: 3,
        title: 'Penerimaan Barang, Pelabelan Barcode & Penandatanganan BAST Aset',
        actor: 'GA Officer & User Penerima',
        sla: '1 Hari Kerja saat Barang Tiba',
        actionDetail:
          'Memeriksa kondisi fisik barang, menempelkan nomor SKU/barcode pada aset tetap, mencatat di daftar inventaris GA, dan menandatangani BAST bersama pengguna.',
        inputDocs: ['Surat Jalan Vendor', 'Form BAST Aset'],
        outputArtifact: 'Aset Terdaftar & BAST Tersimpan',
        linkedRoute: { label: 'Buka Inventaris Aset GA', href: '/ga/aset' },
      },
    ],
    kpiMetrics: [
      '0% kekosongan stok barang operasional kritis (kertas, toner, P3K).',
      '100% aset kantor memiliki nomor tag inventaris dan BAST penanggung jawab.',
    ],
    exceptions:
      'Pembelian mendesak di bawah Rp 1.000.000 dapat menggunakan mekanisme Petty Cash dengan lampiran kuitansi asli.',
  },
  {
    id: 'sop-ga-002',
    code: 'SOP-GA-002',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Pemeliharaan Fasilitas Gedung, Perizinan SLF/Lingkungan & Frontdesk',
    category: 'GENERAL_AFFAIRS_K3',
    categoryLabel: 'General Affairs & K3 (HSE)',
    ownerRole: 'GA Facilities & Frontdesk Supervisor',
    crossDepartments: ['Legal', 'IT Infrastructure', 'Semua Divisi'],
    frequency: 'Harian (Tamu) / Bulanan (Servis)',
    slaTotal: 'Maks. 2×24 Jam Tiket Perbaikan',
    objective:
      'Menjaga keandalan sarana gedung (AC, genset, listrik, ruang rapat), memastikan izin bangunan/lingkungan (SLF, PBG, KLHK) selalu berlaku, serta menertibkan buku tamu dan ekspedisi surat.',
    scope:
      'Jadwal servis preventif fasilitas, tiket keluhan kerusakan, reservasi ruang rapat, kontrol izin gedung/SLF, dan resepsionis frontdesk.',
    legalBasis: [
      'UU Bangunan Gedung & Permen PUPR (Sertifikat Laik Fungsi / SLF & PBG via SIMBG)',
      'Regulasi Lingkungan Hidup (SIMPEL KLHK & Festronik Limbah B3)',
    ],
    rolesRaci: [
      { role: 'GA Facilities & Teknisi', responsibility: 'R', note: 'Menjalankan inspeksi rutin fasilitas dan menyelesaikan tiket kerusakan.' },
      { role: 'Frontdesk / Resepsionis', responsibility: 'R', note: 'Mencatat buku tamu digital, visitor pass, dan agenda surat/paket.' },
      { role: 'GA Manager', responsibility: 'A', note: 'Memantau kepatuhan masa berlaku perizinan gedung dan kualitas layanan vendor servis.' },
    ],
    steps: [
      {
        id: 'sop-ga-002-s1',
        stepNumber: 1,
        title: 'Penjadwalan Servis Preventif & Monitoring Masa Berlaku Izin (SLF)',
        actor: 'GA Facilities',
        sla: 'Sesuai Kalender Bulanan / H-60 Izin Expired',
        actionDetail:
          'Menjalankan perawatan rutin AC, genset, panel listrik, dan memantau masa berlaku SLF, izin genset Disnaker, serta pelaporan lingkungan.',
        inputDocs: ['Jadwal Servis Fasilitas', 'Register Perizinan GA'],
        outputArtifact: 'Log Maintenance & Izin Operasional Aktif',
        linkedRoute: { label: 'Buka Fasilitas & Servis GA', href: '/ga/fasilitas' },
      },
      {
        id: 'sop-ga-002-s2',
        stepNumber: 2,
        title: 'Penanganan Tiket Keluhan Kerusakan Sarana Kantor',
        actor: 'Karyawan & Teknisi GA',
        sla: 'Respons ≤ 2 Jam / Selesai ≤ 2×24 Jam',
        actionDetail:
          'Karyawan melaporkan kerusakan fasilitas. GA melakukan triase prioritas (keselamatan/listrik prioritas tinggi) lalu menugaskan teknisi internal atau vendor.',
        inputDocs: ['Tiket Keluhan Kerusakan'],
        outputArtifact: 'Work Order Selesai & Konfirmasi User',
      },
      {
        id: 'sop-ga-002-s3',
        stepNumber: 3,
        title: 'Prosedur Penerimaan Tamu Frontdesk & Ekspedisi Surat Resmi',
        actor: 'Frontdesk / Resepsionis',
        sla: 'Real-time saat Kunjungan / Pengiriman',
        actionDetail:
          'Memverifikasi identitas tamu, menerbitkan Visitor Badge, menginformasikan host terkait, serta mengagendakan surat/paket masuk dan keluar lengkap dengan resi.',
        inputDocs: ['Buku Tamu Digital', 'Agenda Surat & Resi Kurir'],
        outputArtifact: 'Visitor Pass Aktif & Tanda Terima Ekspedisi',
        linkedRoute: { label: 'Buka Buku Tamu & Surat', href: '/ga/buku-tamu' },
      },
    ],
    kpiMetrics: [
      'Penyelesaian tiket kerusakan prioritas tinggi ≤ 24 jam.',
      '0 keterlambatan perpanjangan SLF, izin genset, atau asuransi properti.',
    ],
    exceptions:
      'Tamu VIP/auditor pemerintah wajib didampingi oleh perwakilan HR/Legal sejak registrasi di frontdesk.',
  },
  {
    id: 'sop-ga-003',
    code: 'SOP-GA-003',
    version: 'Rev. 2.1',
    effectiveDate: '28 Oktober 2026',
    title: 'Keselamatan & Kesehatan Kerja (K3), Tanggap Darurat & Pelaporan JKK',
    category: 'GENERAL_AFFAIRS_K3',
    categoryLabel: 'General Affairs & K3 (HSE)',
    ownerRole: 'Ketua P2K3 / HSE & GA Lead',
    crossDepartments: ['HR Operations', 'Operasional / Produksi', 'Semua Divisi'],
    frequency: 'Berkala (Inspeksi & Drill) / Segera saat Insiden',
    slaTotal: 'Segera / Lapor JKK ≤ 2×24 Jam',
    objective:
      'Mencegah kecelakaan kerja dan penyakit akibat kerja (UU No. 1/1970 & ISO 45001), memastikan kesiapan alat pemadam (APAR) & jalur evakuasi, serta menjamin penanganan medis dan klaim JKK BPJS TK tepat waktu.',
    scope:
      'Inspeksi K3 tempat kerja, simulasi evakuasi kebakaran/gempa, ketersediaan P3K/APD, serta investigasi kecelakaan kerja dan pelaporan ke Teman K3 & BPJS TK.',
    legalBasis: [
      'UU No. 1 Tahun 1970 tentang Keselamatan Kerja & PP No. 50/2012 (SMK3)',
      'ISO 45001:2018 (Occupational Health and Safety Management Systems)',
      'UU No. 24 Tahun 2011 (Pelaporan Tahap I JKK BPJS Ketenagakerjaan ≤ 2×24 jam)',
    ],
    rolesRaci: [
      { role: 'Tim P2K3 / HSE Officer', responsibility: 'R', note: 'Melakukan inspeksi K3, memelihara APAR/P3K, memimpin evakuasi, dan menginvestigasi insiden.' },
      { role: 'HR Operations', responsibility: 'R', note: 'Melaporkan klaim JKK BPJS TK maksimal 2×24 jam dan memantau pemulihan pekerja.' },
      { role: 'Direksi & Manajemen', responsibility: 'A', note: 'Menyediakan APD, anggaran K3, dan menandatangani laporan triwulanan P2K3 ke Disnaker.' },
    ],
    steps: [
      {
        id: 'sop-ga-003-s1',
        stepNumber: 1,
        title: 'Inspeksi Berkala APAR, Jalur Evakuasi, Kotak P3K & APD',
        actor: 'HSE / Tim P2K3',
        sla: 'Bulanan & Simulasi Tahunan',
        actionDetail:
          'Memeriksa tekanan dan kedaluwarsa APAR, kelengkapan P3K, bebas hambatan pintu darurat, penggunaan APD di area berisiko, serta mengadakan drill evakuasi tahunan.',
        inputDocs: ['Checklist Inspeksi K3 Bulanan', 'Daftar APD & APAR'],
        outputArtifact: 'Berita Acara Inspeksi K3 & Laporan Triwulan P2K3 (Teman K3)',
      },
      {
        id: 'sop-ga-003-s2',
        stepNumber: 2,
        title: 'Pertolongan Pertama, Evakuasi Medis & Pengamanan Lokasi Insiden',
        actor: 'Tim P3K & Atasan Area',
        sla: 'Segera (< 15 Menit saat kejadian)',
        actionDetail:
          'Memberikan pertolongan pertama, merujuk korban ke rumah sakit/klinik Pusat Layanan Kecelakaan Kerja (PLKK) BPJS TK, serta mengamankan area untuk mencegah bahaya lanjutan.',
        inputDocs: ['Kontak Darurat & Daftar RS PLKK'],
        outputArtifact: 'Penanganan Medis Awal Korban',
      },
      {
        id: 'sop-ga-003-s3',
        stepNumber: 3,
        title: 'Pelaporan JKK Tahap I (≤ 2×24 Jam) & Investigasi Akar Masalah',
        actor: 'HR Ops & Tim P2K3',
        sla: 'Maks. 2×24 Jam (BPJS) / 7 Hari (CAPA)',
        actionDetail:
          'Mengirimkan formulir KK1 laporan kecelakaan kerja ke BPJS TK dalam 2×24 jam agar seluruh biaya pengobatan ditanggung JKK, disertai investigasi akar penyebab (CAPA) agar kejadian tidak terulang.',
        inputDocs: ['Kronologi Kejadian & Saksi', 'Surat Keterangan Medis Awal'],
        outputArtifact: 'Laporan KK1 BPJS TK & Dokumen Tindakan Perbaikan (CAPA)',
        decisionRule: 'Kecelakaan kerja fatal atau mengakibatkan cacat tetap wajib segera dilaporkan pula ke Pengawas Ketenagakerjaan Disnaker setempat.',
      },
    ],
    kpiMetrics: [
      'Zero Lost-Time Injury (LTI) / tingkat kecelakaan berat nol.',
      '100% pelaporan tahap I JKK BPJS Ketenagakerjaan dalam waktu ≤ 2×24 jam.',
    ],
    exceptions:
      'Setiap karyawan berhak menghentikan pekerjaan sementara (Stop Work Authority) apabila menemukan kondisi kerja tidak aman yang mengancam keselamatan jiwa.',
  },

  // IT & KEAMANAN INFORMASI (3 SOPs)
  {
    id: 'sop-it-001',
    code: 'SOP-IT-001',
    version: 'Rev. 2.1',
    effectiveDate: '28 Oktober 2026',
    title: 'Provisioning Akun, Manajemen Akses (IAM) & Pencabutan Akses (ISO 27001)',
    category: 'IT_KEAMANAN',
    categoryLabel: 'IT & Keamanan Informasi',
    ownerRole: 'IT Security & Infrastructure Lead',
    crossDepartments: ['HR Operations', 'General Affairs', 'Semua Kepala Divisi'],
    frequency: 'Setiap Onboarding, Mutasi & Offboarding',
    slaTotal: '1 Hari Kerja (Onboarding) / Hari-H (Offboarding)',
    objective:
      'Menerapkan prinsip Least Privilege dalam pemberian hak akses sistem informasi perusahaan dan memastikan akses segera dicabut saat karyawan mutasi atau berhenti kerja guna mencegah kebocoran data.',
    scope:
      'Akun email korporat, SSO/VPN, akses aplikasi ERP/HRIS/CRM/Keuangan, lisensi software, dan perangkat laptop/mobile kerja.',
    legalBasis: [
      'ISO/IEC 27001:2022 Kontrol A.5.15, A.5.18 & A.6.5 (Access Control & Termination)',
      'UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi',
    ],
    rolesRaci: [
      { role: 'HR Operations', responsibility: 'R', note: 'Mengirim notifikasi tiket karyawan baru (H-3), mutasi, dan berhenti kerja.' },
      { role: 'IT Administrator', responsibility: 'R', note: 'Menyiapkan laptop, membuat akun berbasis peran (RBAC), dan mencabut akses.' },
      { role: 'Kepala Divisi & IT Security', responsibility: 'A', note: 'Menyetujui permintaan akses sistem sensitif/keuangan dan melakukan review akses kuartalan.' },
    ],
    steps: [
      {
        id: 'sop-it-001-s1',
        stepNumber: 1,
        title: 'Tiket Permintaan Akses Onboarding / Perubahan Jabatan',
        actor: 'HR Ops / Kepala Divisi',
        sla: 'H-3 Sebelum Karyawan Masuk / Mutasi',
        actionDetail:
          'HR mengirimkan detail nama, jabatan, departemen, dan tanggal efektif agar IT menyiapkan konfigurasi perangkat berenkripsi dan hak akses sesuai matriks peran.',
        inputDocs: ['Tiket Onboarding / SK Mutasi'],
        outputArtifact: 'Tiket Provisioning IT Terverifikasi',
      },
      {
        id: 'sop-it-001-s2',
        stepNumber: 2,
        title: 'Konfigurasi Akun MFA, Enkripsi Perangkat & Penyerahan',
        actor: 'IT Support',
        sla: 'Maks. H-1 Sebelum Hari-1',
        actionDetail:
          'Membuat akun email dengan Multi-Factor Authentication (MFA) wajib, menginstal antivirus/MDM, mengenkripsi disk laptop, dan menyerahkan kredensial sementara secara aman.',
        inputDocs: ['Standar Hardening Perangkat', 'Matriks RBAC Departemen'],
        outputArtifact: 'Perangkat & Akun Kerja Siap Pakai',
      },
      {
        id: 'sop-it-001-s3',
        stepNumber: 3,
        title: 'Pencabutan Akses (Deprovisioning) & Audit Hak Akses Kuartalan',
        actor: 'IT Security & HR',
        sla: 'Pada Hari Terakhir Kerja (≤ 2 Jam pasca Exit)',
        actionDetail:
          'Saat karyawan resign atau di-PHK, IT segera menonaktifkan login SSO, VPN, email, dan mengalihkan arsip kerja kepada atasan. Setiap kuartal, IT Security dan pemilik sistem mengaudit daftar user aktif.',
        inputDocs: ['Notifikasi Offboarding HR', 'Daftar User Aktif Sistem'],
        outputArtifact: 'Log Pencabutan Akses & Berita Acara Audit IAM Kuartalan',
        decisionRule: 'Dalam kasus PHK karena pelanggaran berat/fraud, pencabutan akses IT wajib dilakukan secara simultan sebelum pemberitahuan disampaikan.',
      },
    ],
    kpiMetrics: [
      '100% akun karyawan berhenti dinonaktifkan tepat pada hari terakhir kerja.',
      '100% akun email dan akses jarak jauh (VPN) dilindungi MFA.',
    ],
    exceptions:
      'Akses sementara untuk konsultan/auditor eksternal wajib memiliki tanggal kedaluwarsa otomatis (maksimal 30 hari) dan NDA tertandatangani.',
  },
  {
    id: 'sop-it-002',
    code: 'SOP-IT-002',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Backup Data Berkala, Pemulihan Bencana (DRP) & Penanganan Insiden Siber',
    category: 'IT_KEAMANAN',
    categoryLabel: 'IT & Keamanan Informasi',
    ownerRole: 'IT Infrastructure & Security Manager',
    crossDepartments: ['Legal (DPO)', 'Direksi', 'Semua Unit Pengguna Sistem'],
    frequency: 'Harian (Backup) / Segera saat Insiden',
    slaTotal: 'Respons Insiden Kritis ≤ 30 Menit',
    objective:
      'Menjamin ketersediaan dan integritas data bisnis melalui strategi backup 3-2-1 serta respons cepat terhadap serangan siber (ransomware, phishing, kebocoran data) guna meminimalkan downtime.',
    scope:
      'Server produksi, database keuangan/HRIS, layanan cloud, endpoint karyawan, uji coba pemulihan backup (restore drill), dan eskalasi insiden siber.',
    legalBasis: [
      'ISO/IEC 27001:2022 Kontrol A.8.13 (Information Backup) & A.5.24 (Incident Management)',
      'ISO 22301 (Business Continuity Management) & UU No. 27/2022 (UU PDP)',
    ],
    rolesRaci: [
      { role: 'IT SysAdmin / Security', responsibility: 'R', note: 'Menjalankan backup otomatis harian, isolasi insiden siber, dan uji restore berkala.' },
      { role: 'DPO / Corporate Legal', responsibility: 'C', note: 'Menilai dampak kebocoran data pribadi untuk kepatuhan notifikasi 3×24 jam.' },
      { role: 'CTO / IT Manager / Direksi', responsibility: 'A', note: 'Mengaktifkan Disaster Recovery Plan (DRP) dan komunikasi krisis.' },
    ],
    steps: [
      {
        id: 'sop-it-002-s1',
        stepNumber: 1,
        title: 'Otomasi Backup Harian (Aturan 3-2-1) & Uji Restore Triwulanan',
        actor: 'IT SysAdmin',
        sla: 'Otomatis Harian / Uji Restore Tiap 3 Bulan',
        actionDetail:
          'Memastikan 3 salinan data di 2 media berbeda dengan 1 salinan immutable/off-site terenkripsi, serta menguji pemulihan data secara berkala untuk memverifikasi RTO/RPO.',
        inputDocs: ['Log Backup Harian', 'Jadwal Uji Restore'],
        outputArtifact: 'Laporan Keberhasilan Backup & Hasil Uji Restore',
      },
      {
        id: 'sop-it-002-s2',
        stepNumber: 2,
        title: 'Deteksi, Isolasi & Penanganan Insiden Keamanan Siber',
        actor: 'IT Security Response Team',
        sla: 'Triase ≤ 30 Menit / Isolasi ≤ 1 Jam',
        actionDetail:
          'Mengidentifikasi indikasi ransomware, login mencurigakan, atau malware; segera memutus koneksi jaringan perangkat/server terdampak tanpa menghapus bukti forensik log.',
        inputDocs: ['Alert Keamanan / Laporan User', 'Log Sistem & Firewall'],
        outputArtifact: 'Status Containment & Log Forensik Insiden',
        decisionRule: 'Jika insiden berpotensi membocorkan data pribadi pelanggan atau karyawan, DPO wajib segera dilibatkan untuk persiapan notifikasi UU PDP (≤ 3×24 jam).',
      },
      {
        id: 'sop-it-002-s3',
        stepNumber: 3,
        title: 'Pemulihan Layanan (Recovery) & Post-Incident Review',
        actor: 'IT Security & Pemilik Proses',
        sla: 'Sesuai RTO Sistem / Review H+3',
        actionDetail:
          'Memulihkan sistem dari backup bersih terverifikasi, memaksa reset kredensial terdampak, lalu menyusun laporan Post-Incident Review berisi langkah pencegahan.',
        inputDocs: ['Backup Bersih Terverifikasi', 'Timeline Insiden'],
        outputArtifact: 'Layanan Pulih Normal & Laporan Post-Incident CAPA',
      },
    ],
    kpiMetrics: [
      '100% backup database inti sukses harian dan teruji restore minimal 4× setahun.',
      'Mean Time to Contain (MTTC) insiden siber kritis ≤ 60 menit.',
    ],
    exceptions:
      'Dalam kondisi serangan siber aktif skala luas, IT Security berwenang memutus akses internet/VPN perusahaan sementara secara sepihak dan melapor ke Direksi.',
  },
  {
    id: 'sop-it-003',
    code: 'SOP-IT-003',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Layanan Helpdesk IT, Perubahan Sistem (Change Management) & SDLC',
    category: 'IT_KEAMANAN',
    categoryLabel: 'IT & Keamanan Informasi',
    ownerRole: 'IT Service & Engineering Lead',
    crossDepartments: ['Semua Divisi Pengguna', 'R&D / Product'],
    frequency: 'Harian (Helpdesk) / Per Rilis Perubahan',
    slaTotal: '4 Jam – 3 Hari Kerja sesuai Prioritas',
    objective:
      'Memberikan layanan dukungan teknis IT yang terukur SLA-nya bagi seluruh karyawan serta mencegah gangguan sistem produksi akibat perubahan kode atau konfigurasi tanpa pengujian (UAT).',
    scope:
      'Tiket gangguan hardware/software/jaringan karyawan serta alur pengembangan fitur, User Acceptance Testing (UAT), dan rilis ke lingkungan produksi.',
    legalBasis: [
      'Kerangka Kerja ITIL v4 (Incident & Change Enablement)',
      'ISO/IEC 27001:2022 Kontrol A.8.25 & A.8.32 (Secure Development & Change Management)',
    ],
    rolesRaci: [
      { role: 'IT Helpdesk', responsibility: 'R', note: 'Mencatat tiket, melakukan troubleshooting Level 1, dan memonitor kepatuhan SLA.' },
      { role: 'Software Engineer / Infra', responsibility: 'R', note: 'Mengembangkan perubahan di staging, menyusun rencana rollback, dan mengeksekusi rilis.' },
      { role: 'Business User / QA & IT Lead', responsibility: 'A', note: 'Menandatangani UAT dan menyetujui rilis ke produksi.' },
    ],
    steps: [
      {
        id: 'sop-it-003-s1',
        stepNumber: 1,
        title: 'Pencatatan Tiket Helpdesk & Klasifikasi Prioritas SLA',
        actor: 'Karyawan & IT Helpdesk',
        sla: 'Respons Awal ≤ 30 Menit',
        actionDetail:
          'Seluruh keluhan IT dicatat dalam sistem tiket dengan tingkat prioritas P1 (gangguan operasional massal, SLA 4 jam), P2 (individu terhambat, 1 hari), atau P3 (permintaan standar, 3 hari).',
        inputDocs: ['Tiket Gangguan / Request User'],
        outputArtifact: 'Tiket Terklasifikasi SLA',
      },
      {
        id: 'sop-it-003-s2',
        stepNumber: 2,
        title: 'Pengembangan, Code Review & Pengujian UAT di Lingkungan Staging',
        actor: 'Engineer, QA & Pemilik Fitur',
        sla: 'Sesuai Jadwal Sprint / Permintaan Perubahan',
        actionDetail:
          'Setiap perubahan aplikasi atau konfigurasi server wajib diuji di lingkungan staging oleh QA dan User Pemohon hingga dinyatakan lulus UAT.',
        inputDocs: ['Spesifikasi Perubahan', 'Skenario Uji UAT'],
        outputArtifact: 'Dokumen Persetujuan UAT & Rencana Rollback',
      },
      {
        id: 'sop-it-003-s3',
        stepNumber: 3,
        title: 'Deployment Terjadwal & Pemantauan Pasca-Rilis',
        actor: 'IT Infra & Engineering',
        sla: 'Di Luar Jam Sibuk Operasional',
        actionDetail:
          'Menjalankan deployment sesuai jendela perubahan dengan rencana rollback siap pakai, memantau metrik error selama 24 jam pasca-rilis, lalu menutup tiket.',
        inputDocs: ['Persetujuan Change Advisory', 'Checklist Deployment'],
        outputArtifact: 'Rilis Stabil di Produksi & Release Notes',
      },
    ],
    kpiMetrics: [
      'SLA penyelesaian tiket helpdesk tercapai ≥ 92% per bulan.',
      'Change Failure Rate (rilis gagal yang memicu rollback) < 5%.',
    ],
    exceptions:
      'Emergency hotfix untuk memperbaiki bug kritis produksi dapat dirilis segera dengan persetujuan IT Lead dan dokumentasi susulan dalam 1×24 jam.',
  },

  // INTERNAL AUDIT, RISK & GCG (2 SOPs)
  {
    id: 'sop-aud-001',
    code: 'SOP-AUD-001',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Audit Internal Kepatuhan Operasional, SDM & Keuangan serta Tindak Lanjut (CAPA)',
    category: 'AUDIT_GOVERNANCE',
    categoryLabel: 'Internal Audit, Risk & GCG',
    ownerRole: 'Internal Audit & Risk Manager',
    crossDepartments: ['Semua Departemen', 'Direksi / Komite Audit'],
    frequency: 'Semesteran / Tahunan',
    slaTotal: '14 Hari Kerja per Siklus Audit',
    objective:
      'Mengevaluasi efektivitas pengendalian internal, kepatuhan pelaksanaan SOP di seluruh departemen, serta memantau penyelesaian tindakan perbaikan (CAPA) secara objektif.',
    scope:
      'Audit rutin maupun audit khusus terhadap proses HR/Payroll, Finance/Kas, Gudang/Stok, IT Access, Legalitas, dan Operasional.',
    legalBasis: [
      'Standar Profesi Audit Internal (IIA IPPF)',
      'ISO 19011:2018 (Guidelines for Auditing Management Systems)',
    ],
    rolesRaci: [
      { role: 'Internal Auditor', responsibility: 'R', note: 'Menyusun rencana audit berbasis risiko, memeriksa sampel bukti, dan menerbitkan Laporan Hasil Audit.' },
      { role: 'Kepala Departemen Auditee', responsibility: 'R', note: 'Menyediakan data bukti audit dan mengeksekusi rencana perbaikan (CAPA) sesuai tenggat.' },
      { role: 'Direktur Utama / Komite', responsibility: 'A', note: 'Menyetujui piagam/rencana audit tahunan dan memantau temuan risiko tinggi.' },
    ],
    steps: [
      {
        id: 'sop-aud-001-s1',
        stepNumber: 1,
        title: 'Pemberitahuan Audit & Pengumpulan Dokumen Bukti Awal',
        actor: 'Internal Audit',
        sla: 'H-7 Sebelum Audit Lapangan',
        actionDetail:
          'Mengirimkan Audit Notification berisi ruang lingkup, daftar dokumen yang dibutuhkan (sampling kontrak, slip payroll, stock opname, user access log), dan jadwal wawancara.',
        inputDocs: ['Rencana Audit Tahunan', 'Audit Checklist Departemen'],
        outputArtifact: 'Surat Pemberitahuan & Kesiapan Sampel Data',
      },
      {
        id: 'sop-aud-001-s2',
        stepNumber: 2,
        title: 'Pengujian Lapangan, Wawancara & Konfirmasi Temuan',
        actor: 'Internal Audit & Auditee',
        sla: '5–7 Hari Kerja',
        actionDetail:
          'Melakukan uji petik kesesuaian transaksi aktual terhadap SOP berlaku (misal 3-Way Matching, kepatuhan PKWT, hak akses eks-karyawan) dan mengonfirmasi setiap temuan dalam Closing Meeting.',
        inputDocs: ['Bukti Transaksi & Log Sistem', 'SOP Departemen Terkait'],
        outputArtifact: 'Berita Acara Closing Meeting & Daftar Temuan (Major/Minor)',
      },
      {
        id: 'sop-aud-001-s3',
        stepNumber: 3,
        title: 'Penerbitan Laporan Audit & Pemantauan Penyelesaian CAPA',
        actor: 'Internal Audit & Kepala Departemen',
        sla: 'Laporan H+5 / Monitoring CAPA 30–60 Hari',
        actionDetail:
          'Menerbitkan Laporan Hasil Audit beserta peringkat risiko. Auditee wajib menetapkan PIC dan batas waktu Corrective & Preventive Action (CAPA) yang diverifikasi penutupannya oleh Audit.',
        inputDocs: ['Laporan Hasil Audit', 'Rencana Aksi CAPA Auditee'],
        outputArtifact: 'Status Temuan Audit Ditutup (Closed & Verified)',
        decisionRule: 'Temuan berisiko kritis (indikasi fraud atau pelanggaran hukum berat) wajib dilaporkan langsung ke Direktur Utama dalam 1×24 jam.',
      },
    ],
    kpiMetrics: [
      '100% rencana audit departemen tahunan terlaksana sesuai jadwal.',
      '≥ 90% temuan CAPA diselesaikan sebelum tanggal jatuh tempo yang disepakati.',
    ],
    exceptions:
      'Audit investigatif khusus (fraud audit) dilakukan secara mendadak tanpa pemberitahuan H-7 atas mandat tertulis Direksi.',
  },
  {
    id: 'sop-aud-002',
    code: 'SOP-AUD-002',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Sistem Pelaporan Pelanggaran (Whistleblowing), Anti-Penyuapan & Benturan Kepentingan',
    category: 'AUDIT_GOVERNANCE',
    categoryLabel: 'Internal Audit, Risk & GCG',
    ownerRole: 'Komite Etik / Compliance & Audit',
    crossDepartments: ['HR Industrial Relations', 'Legal', 'Direksi'],
    frequency: 'Berkala (Deklarasi Tahunan) / Setiap Laporan Masuk',
    slaTotal: 'Triase ≤ 3 Hari Kerja / Investigasi ≤ 21 Hari',
    objective:
      'Menyediakan saluran aman dan rahasia bagi karyawan maupun mitra untuk melaporkan dugaan kecurangan, suap/gratifikasi, pelecehan, atau pelanggaran etika tanpa rasa takut akan pembalasan (retaliasi).',
    scope:
      'Seluruh insan perusahaan (Direksi hingga staf pelaksana), vendor, dan mitra bisnis terkait deklarasi benturan kepentingan, pengendalian gratifikasi, serta investigasi laporan WBS.',
    legalBasis: [
      'ISO 37001:2016 (Anti-Bribery Management Systems / SMAP)',
      'UU No. 27 Tahun 2026 & Kebijakan Anti-Kekerasan/Pelecehan di Tempat Kerja',
    ],
    rolesRaci: [
      { role: 'Pelapor (Whistleblower)', responsibility: 'I', note: 'Menyampaikan laporan faktual beritikad baik dan dilindungi kerahasiaan identitasnya.' },
      { role: 'Tim Investigasi Independen (Audit/Legal/HR)', responsibility: 'R', note: 'Menelaah bukti awal, menjaga kerahasiaan, dan menyusun laporan hasil investigasi.' },
      { role: 'Komite Etik / Direksi', responsibility: 'A', note: 'Menetapkan sanksi disiplin, pemutusan kontrak vendor, atau pelaporan hukum.' },
    ],
    steps: [
      {
        id: 'sop-aud-002-s1',
        stepNumber: 1,
        title: 'Deklarasi Benturan Kepentingan & Penerimaan Laporan WBS Rahasia',
        actor: 'Seluruh Karyawan / Tim WBS',
        sla: 'Tahunan (Deklarasi) / Triase ≤ 3 Hari Kerja',
        actionDetail:
          'Setiap karyawan dan pengambil keputusan mengisi deklarasi tahunan bebas benturan kepentingan. Laporan WBS yang masuk melalui kanal terenkripsi ditelaah kecukupan informasi awalnya (4W+1H).',
        inputDocs: ['Form Deklarasi Benturan Kepentingan', 'Laporan Aduan WBS'],
        outputArtifact: 'Register Aduan Terenkripsi & Penetapan Kelayakan Investigasi',
      },
      {
        id: 'sop-aud-002-s2',
        stepNumber: 2,
        title: 'Investigasi Independen, Perlindungan Pelapor & Pengumpulan Bukti',
        actor: 'Tim Investigasi (Audit, Legal & HR)',
        sla: 'Maks. 21 Hari Kerja',
        actionDetail:
          'Mengumpulkan bukti dokumen, log sistem, dan keterangan saksi secara tertutup serta memastikan tidak ada tindakan mutasi, intimidasi, atau sanksi balasan terhadap pelapor.',
        inputDocs: ['Bukti Transaksi / Komunikasi', 'BAP Wawancara Saksi'],
        outputArtifact: 'Laporan Hasil Investigasi Faktual',
        decisionRule: 'Anggota Tim Investigasi yang memiliki konflik kepentingan atau terlapor wajib langsung mengundurkan diri dari tim kasus tersebut.',
      },
      {
        id: 'sop-aud-002-s3',
        stepNumber: 3,
        title: 'Keputusan Sanksi Etik/Disiplin & Pemulihan Tata Kelola',
        actor: 'Komite Etik & HR',
        sla: '5 Hari Kerja pasca Laporan Investigasi',
        actionDetail:
          'Apabila terbukti, menetapkan sanksi disiplin (SP 3 / PHK sesuai UU 27/2026), pencabutan rekanan vendor, atau langkah hukum perdata/pidana serta memperbaiki celah SOP terkait.',
        inputDocs: ['Laporan Investigasi Final', 'Peraturan Perusahaan'],
        outputArtifact: 'SK Sanksi / Pemutusan Rekanan & Laporan Penutupan WBS',
      },
    ],
    kpiMetrics: [
      '100% karyawan & pimpinan mengisi deklarasi benturan kepentingan setiap tahun.',
      '0 kasus tindakan pembalasan (retaliasi) terhadap pelapor beritikad baik.',
    ],
    exceptions:
      'Laporan anonim tetap diproses sepanjang memuat bukti awal atau petunjuk spesifik yang dapat diverifikasi secara objektif.',
  },
];

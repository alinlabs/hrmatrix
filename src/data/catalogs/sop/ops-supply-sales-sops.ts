import { SopDocument } from '../../../pages/sop/types';

export const OPS_SUPPLY_SALES_SOPS: SopDocument[] = [
  // OPERASIONAL & PRODUKSI (3 SOPs)
  {
    id: 'sop-ops-001',
    code: 'SOP-OPS-001',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Perencanaan Jadwal Produksi / Layanan & Serah Terima Shift Operasional',
    category: 'OPERASIONAL_PRODUKSI',
    categoryLabel: 'Operasional & Produksi',
    ownerRole: 'Operations & Production Manager',
    crossDepartments: ['PPIC / Logistik', 'HR Scheduling', 'Quality Control'],
    frequency: 'Harian & Mingguan',
    slaTotal: 'Harian per Shift / Mingguan MPS',
    objective:
      'Memastikan target output harian/mingguan tercapai tepat waktu dengan ketersediaan bahan baku, kesiapan operator shift, serta transisi informasi kendala yang akurat saat pergantian shift.',
    scope:
      'Penyusunan rencana kerja harian/mingguan (Work Order / MPS), briefing pra-shift, pemantauan target line, dan serah terima logbook antar shift.',
    legalBasis: [
      'ISO 9001:2015 Klausul 8.1 & 8.5 (Perencanaan & Pengendalian Produksi/Penyediaan Layanan)',
      'UU No. 27 Tahun 2026 (Keselamatan kerja & jeda istirahat antar shift)',
    ],
    rolesRaci: [
      { role: 'PPIC / Planner', responsibility: 'R', note: 'Menyusun jadwal produksi/layanan berdasarkan forecast Sales dan kesiapan material.' },
      { role: 'Shift Leader / Supervisor', responsibility: 'R', note: 'Memimpin briefing 10 menit awal shift dan mengisi berita acara serah terima shift.' },
      { role: 'Operations Manager', responsibility: 'A', note: 'Menyetujui kapasitas kerja mingguan dan eskalasi kendala produksi.' },
    ],
    steps: [
      {
        id: 'sop-ops-001-s1',
        stepNumber: 1,
        title: 'Penerbitan Rencana Produksi / Work Order & Kesiapan Bahan',
        actor: 'PPIC & Gudang',
        sla: 'Mingguan (Setiap Hari Jumat untuk Pekan Depan)',
        actionDetail:
          'Mencocokkan permintaan Sales dengan kapasitas mesin, jumlah personel shift dari jadwal HR, dan ketersediaan bahan baku di gudang sebelum menerbitkan Work Order.',
        inputDocs: ['Forecast Order Sales', 'Jadwal Shift HR', 'Stok Material'],
        outputArtifact: 'Work Order (WO) Mingguan Disetujui',
        linkedRoute: { label: 'Buka Jadwal Shift HR', href: '/jadwal' },
      },
      {
        id: 'sop-ops-001-s2',
        stepNumber: 2,
        title: 'Briefing Awal Shift (Safety & Target) serta Eksekusi Operasional',
        actor: 'Shift Leader & Operator',
        sla: '10 Menit Awal Shift / Selama Shift',
        actionDetail:
          'Memastikan seluruh personel hadir sehat, mengenakan APD lengkap, memahami target output per jam, dan mencatat setiap downtime atau penyimpangan secara real-time.',
        inputDocs: ['Work Order Harian', 'Checklist Kesiapan Area'],
        outputArtifact: 'Catatan Output & Downtime Shift',
      },
      {
        id: 'sop-ops-001-s3',
        stepNumber: 3,
        title: 'Serah Terima Shift (Handover Logbook) & Rekonsiliasi Output',
        actor: 'Shift Leader Keluar & Masuk',
        sla: '15 Menit Sebelum Pergantian Shift',
        actionDetail:
          'Melakukan inspeksi bersama di lini kerja untuk menyerahkan status progres WIP, kondisi mesin, bahan sisa, dan isu kualitas kepada shift berikutnya secara tertulis.',
        inputDocs: ['Logbook Serah Terima Shift'],
        outputArtifact: 'Berita Acara Handover Shift Tertandatangani',
      },
    ],
    kpiMetrics: [
      'On-Time Production / Delivery Achievement ≥ 95%.',
      '100% pergantian shift memiliki logbook serah terima lengkap.',
    ],
    exceptions:
      'Perubahan prioritas Work Order mendadak dari Sales (rush order) wajib disetujui Operations Manager setelah memastikan tidak memicu lembur melampaui batas regulasi.',
  },
  {
    id: 'sop-ops-002',
    code: 'SOP-OPS-002',
    version: 'Rev. 2.1',
    effectiveDate: '28 Oktober 2026',
    title: 'Quality Control (QC), Penanganan Produk Gagal (NG) & CAPA Mutu',
    category: 'OPERASIONAL_PRODUKSI',
    categoryLabel: 'Operasional & Produksi',
    ownerRole: 'QA / Quality Control Lead',
    crossDepartments: ['Produksi / Operasional', 'Gudang', 'Procurement'],
    frequency: 'Setiap Batch / Kedatangan & Pengiriman',
    slaTotal: 'Maks. 24 Jam Keputusan Karantina NG',
    objective:
      'Menjamin hanya produk/layanan yang memenuhi standar spesifikasi mutu (ISO 9001) yang lolos ke tahap berikutnya atau dikirim ke pelanggan, serta mengisolasi dan menganalisis akar penyebab cacat.',
    scope:
      'Incoming QC (bahan masuk), In-Process QC (selama proses), Final QC (barang jadi), karantina barang Non-Conforming (NG), dan tindakan perbaikan CAPA.',
    legalBasis: [
      'ISO 9001:2015 Klausul 8.6, 8.7 & 10.2 (Rilis Produk, Pengendalian Ketidaksesuaian & Tindakan Korektif)',
      'UU Perlindungan Konsumen No. 8 Tahun 1999',
    ],
    rolesRaci: [
      { role: 'QC Inspector', responsibility: 'R', note: 'Melakukan inspeksi sampel AQL, memberi label PASS/HOLD/REJECT, dan mencatat laporan cacat.' },
      { role: 'Production / Ops Lead', responsibility: 'C', note: 'Menghentikan proses bila rasio cacat melewati batas dan mengeksekusi rework/perbaikan.' },
      { role: 'QA Manager', responsibility: 'A', note: 'Menetapkan disposisi barang NG (Rework, Scrap, Return to Vendor) dan menyetujui CAPA.' },
    ],
    steps: [
      {
        id: 'sop-ops-002-s1',
        stepNumber: 1,
        title: 'Inspeksi Mutu (Incoming, In-Process & Final QC)',
        actor: 'QC Inspector',
        sla: 'Sesuai Titik Kontrol Batch',
        actionDetail:
          'Memeriksa kesesuaian dimensi, fungsi, visual, atau kelengkapan dokumen terhadap standar spesifikasi kerja menggunakan alat ukur terkalibrasi.',
        inputDocs: ['Standar Spesifikasi Mutu / AQL', 'Sampel Produk Batch'],
        outputArtifact: 'Laporan Inspeksi QC & Stiker Status (PASS / HOLD)',
      },
      {
        id: 'sop-ops-002-s2',
        stepNumber: 2,
        title: 'Isolasi Area Karantina & Penetapan Disposisi Barang NG',
        actor: 'QC & QA Manager',
        sla: 'Maks. 24 Jam sejak Temuan',
        actionDetail:
          'Produk atau material tidak sesuai spesifikasi wajib dipisahkan ke area karantina berlabel merah agar tidak tercampur, lalu diputuskan disposisinya (Rework, Return to Vendor, atau Scrap).',
        inputDocs: ['Non-Conformance Report (NCR)', 'Data Batch Terdampak'],
        outputArtifact: 'Keputusan Disposisi NCR Terotorisasi',
        decisionRule: 'Jika tingkat cacat dalam satu batch melebihi 3% (atau cacat keselamatan kritis = 1 unit), lini produksi wajib dihentikan sementara untuk root cause check.',
      },
      {
        id: 'sop-ops-002-s3',
        stepNumber: 3,
        title: 'Analisis Akar Masalah (5-Why / Fishbone) & Verifikasi CAPA',
        actor: 'QA & Tim Terkait',
        sla: 'Maks. 5 Hari Kerja',
        actionDetail:
          'Menelusuri penyebab utama cacat (Man, Machine, Material, Method) dan memverifikasi efektivitas perbaikan pada 3 batch produksi berikutnya.',
        inputDocs: ['NCR Berulang / Kritis', 'Catatan Proses'],
        outputArtifact: 'Dokumen CAPA Tertutup & Pembaruan Instruksi Kerja',
      },
    ],
    kpiMetrics: [
      'First Pass Yield (FPY) ≥ 97% dan tingkat retur pelanggan akibat mutu < 0,5%.',
      '0% pengiriman barang berstatus HOLD atau REJECT ke pelanggan.',
    ],
    exceptions:
      'Pelepasan produk dengan penyimpangan minor non-fungsional (concession) hanya sah apabila ada persetujuan tertulis dari QA Manager dan pelanggan.',
  },
  {
    id: 'sop-ops-003',
    code: 'SOP-OPS-003',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Pemeliharaan Mesin Preventif, Lockout/Tagout (LOTO) & Kalibrasi Alat',
    category: 'OPERASIONAL_PRODUKSI',
    categoryLabel: 'Operasional & Produksi',
    ownerRole: 'Maintenance & Engineering Lead',
    crossDepartments: ['Produksi', 'HSE / K3', 'Procurement'],
    frequency: 'Mingguan / Bulanan / Tahunan (Kalibrasi)',
    slaTotal: 'Respons Breakdown ≤ 1 Jam',
    objective:
      'Meminimalkan kerusakan mesin mendadak (unplanned downtime), menjamin keselamatan teknisi saat perbaikan via prosedur LOTO, dan menjaga akurasi alat ukur melalui kalibrasi terakreditasi.',
    scope:
      'Jadwal Preventive Maintenance (PM), perbaikan breakdown darurat, prosedur Lockout/Tagout energi berbahaya, dan kalibrasi instrumen ukur.',
    legalBasis: [
      'UU No. 1 Tahun 1970 & Permenaker Keselamatan Pesawat Tenaga & Produksi',
      'ISO 9001:2015 Klausul 7.1.5 (Monitoring and Measuring Resources) & ISO 45001',
    ],
    rolesRaci: [
      { role: 'Teknisi Maintenance', responsibility: 'R', note: 'Menjalankan PM harian/bulanan, menerapkan gembok LOTO saat servis, dan mencatat riwayat suku cadang.' },
      { role: 'Operator Mesin', responsibility: 'C', note: 'Melakukan pembersihan/pengecekan awal (Autonomous Maintenance) dan melapor gejala abnormal.' },
      { role: 'Maintenance & HSE Lead', responsibility: 'A', note: 'Menyetujui jadwal shutdown PM, izin kerja berbahaya, dan sertifikat kalibrasi.' },
    ],
    steps: [
      {
        id: 'sop-ops-003-s1',
        stepNumber: 1,
        title: 'Pelaksanaan Jadwal Preventive Maintenance (PM) & Kontrol Suku Cadang',
        actor: 'Teknisi Maintenance',
        sla: 'Sesuai Kalender PM Mesin',
        actionDetail:
          'Melakukan pelumasan, pembersihan, pengecekan kelistrikan/bearing, dan penggantian komponen aus sesuai jam operasional mesin sebelum terjadi kerusakan.',
        inputDocs: ['Kartu Riwayat Mesin', 'Checklist PM & Stok Sparepart'],
        outputArtifact: 'Log PM Selesai & Pembaruan Stok Suku Cadang',
      },
      {
        id: 'sop-ops-003-s2',
        stepNumber: 2,
        title: 'Penerapan Lockout/Tagout (LOTO) & Perbaikan Breakdown',
        actor: 'Teknisi & HSE',
        sla: 'Respons ≤ 1 Jam saat Breakdown',
        actionDetail:
          'Sebelum membuka panel atau bagian bergerak mesin, teknisi wajib memutus sumber listrik/pneumatik, memasang gembok + label LOTO pribadi, melakukan tes nol energi, baru memulai perbaikan.',
        inputDocs: ['Work Order Perbaikan', 'Perangkat LOTO'],
        outputArtifact: 'Mesin Kembali Siap Operasi (Handover ke Produksi)',
        decisionRule: 'Dilarang keras melepas gembok LOTO milik teknisi lain tanpa prosedur verifikasi tertulis oleh Maintenance & HSE Lead.',
      },
      {
        id: 'sop-ops-003-s3',
        stepNumber: 3,
        title: 'Kalibrasi Berkala Alat Ukur ke Lembaga Terakreditasi KAN',
        actor: 'Maintenance & QA',
        sla: 'H-30 Sebelum Sertifikat Kalibrasi Kedaluwarsa',
        actionDetail:
          'Mengirimkan atau mengundang vendor kalibrasi terakreditasi KAN untuk timbangan, termometer, kaliper, dan sensor kritis, lalu menempelkan stiker tanggal kalibrasi berikutnya.',
        inputDocs: ['Master Daftar Alat Ukur', 'Sertifikat Kalibrasi Sebelumnya'],
        outputArtifact: 'Sertifikat Kalibrasi Sah & Stiker Status Terkalibrasi',
      },
    ],
    kpiMetrics: [
      'Kepatuhan jadwal Preventive Maintenance (PM Compliance) ≥ 95%.',
      '0 kecelakaan kerja pemeliharaan akibat pelanggaran LOTO.',
    ],
    exceptions:
      'Apabila alat ukur ditemukan di luar batas toleransi saat kalibrasi, QA wajib menelusuri ulang hasil produk yang pernah diukur dengan alat tersebut.',
  },

  // PROCUREMENT, GUDANG & LOGISTIK (3 SOPs)
  {
    id: 'sop-log-001',
    code: 'SOP-LOG-001',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Seleksi, Kualifikasi & Evaluasi Kinerja Supplier / Vendor Rekanan',
    category: 'LOGISTIK_SUPPLY_CHAIN',
    categoryLabel: 'Procurement, Gudang & Logistik',
    ownerRole: 'Procurement Manager',
    crossDepartments: ['Finance', 'Legal', 'Quality Control', 'General Affairs'],
    frequency: 'Setiap Vendor Baru & Evaluasi Semesteran',
    slaTotal: '5 Hari Kerja (Registrasi Vendor)',
    objective:
      'Memastikan perusahaan hanya bekerja sama dengan vendor yang sah secara hukum/pajak, kompetitif harganya, handal pengiriman serta mutunya, dan bebas dari praktik gratifikasi/kolusi.',
    scope:
      'Registrasi vendor baru (Vendor Onboarding), proses tender/RFQ komparasi harga, penerbitan PO, serta penilaian rapor kinerja vendor berkala.',
    legalBasis: [
      'ISO 9001:2015 Klausul 8.4 (Control of Externally Provided Processes, Products and Services)',
      'ISO 37001 (Anti-Penyuapan Pengadaan)',
    ],
    rolesRaci: [
      { role: 'Procurement Officer', responsibility: 'R', note: 'Melakukan verifikasi legalitas vendor, meminta minimal 3 penawaran (RFQ), dan menerbitkan PO.' },
      { role: 'User / QC / Legal', responsibility: 'C', note: 'Memvalidasi kualitas sampel teknis dan meninjau kontrak kerjasama.' },
      { role: 'Procurement & Finance Manager', responsibility: 'A', note: 'Menyetujui daftar Approved Vendor List (AVL) dan PO bernilai besar.' },
    ],
    steps: [
      {
        id: 'sop-log-001-s1',
        stepNumber: 1,
        title: 'Due Diligence Legalitas, Pajak & Pakta Integritas Vendor',
        actor: 'Procurement & Legal',
        sla: '2–3 Hari Kerja',
        actionDetail:
          'Memverifikasi NIB, Akta, NPWP/PKP, rekening bank atas nama badan usaha/pemilik sah, serta mewajibkan penandatanganan Pakta Integritas Anti-Suap sebelum masuk Approved Vendor List (AVL).',
        inputDocs: ['Profil Legalitas Vendor', 'Pakta Integritas Anti-Suap'],
        outputArtifact: 'Vendor Terdaftar di Approved Vendor List (AVL)',
        linkedRoute: { label: 'Buka Daftar Rekanan Vendor', href: '/ga/vendor' },
      },
      {
        id: 'sop-log-001-s2',
        stepNumber: 2,
        title: 'Request for Quotation (RFQ) Minimal 3 Vendor & Negosiasi',
        actor: 'Procurement Officer',
        sla: '2 Hari Kerja',
        actionDetail:
          'Mengundang minimal 3 vendor AVL untuk pembelian material/jasa komersial agar tercapai harga, Term of Payment (TOP), dan garansi terbaik.',
        inputDocs: ['PR Disetujui', 'Spesifikasi Teknis User'],
        outputArtifact: 'Matriks Perbandingan Harga & PO Terpilih',
        decisionRule: 'Pengadaan penunjukan langsung (sole source) wajib disertai berita acara justifikasi teknis eksklusif yang disetujui Direksi.',
      },
      {
        id: 'sop-log-001-s3',
        stepNumber: 3,
        title: 'Evaluasi Kinerja Vendor Semesteran (Mutu, Ketepatan Waktu, Harga)',
        actor: 'Procurement, QC & Gudang',
        sla: 'Setiap 6 Bulan',
        actionDetail:
          'Menilai ketepatan pengiriman (OTD), tingkat cacat barang, dan responsivitas layanan. Vendor bernilai di bawah ambang (< 70) masuk daftar pembinaan atau dicabut dari AVL.',
        inputDocs: ['Data Keterlambatan & NCR Vendor'],
        outputArtifact: 'Rapor Evaluasi Vendor & Pembaruan Status AVL',
      },
    ],
    kpiMetrics: [
      '100% pengadaan > Rp 10 juta melalui minimal 3 perbandingan penawaran tertulis.',
      'On-Time Delivery (OTD) rata-rata supplier utama ≥ 92%.',
    ],
    exceptions:
      'Pada kondisi kelangkaan pasokan kritis, Procurement Manager dapat mengaktifkan vendor cadangan darurat dengan persetujuan Finance.',
  },
  {
    id: 'sop-log-002',
    code: 'SOP-LOG-002',
    version: 'Rev. 2.1',
    effectiveDate: '28 Oktober 2026',
    title: 'Penerimaan Barang Gudang (GRN), Penyimpanan FIFO/FEFO & Stock Opname',
    category: 'LOGISTIK_SUPPLY_CHAIN',
    categoryLabel: 'Procurement, Gudang & Logistik',
    ownerRole: 'Warehouse & Inventory Supervisor',
    crossDepartments: ['Procurement', 'Quality Control', 'Finance Accounting'],
    frequency: 'Harian (Inbound/Outbound) & Bulanan (Opname)',
    slaTotal: 'GRN ≤ 4 Jam Pasca Bongkar / Opname H+2 Akhir Bulan',
    objective:
      'Menjamin akurasi catatan stok fisik vs sistem (Inventory Accuracy), mencegah barang kedaluwarsa/rusak melalui rotasi FIFO/FEFO, dan memastikan seluruh barang masuk tercatat resmi sebagai dasar tagihan AP.',
    scope:
      'Penerimaan barang dari vendor, pencocokan PO, pelabelan lokasi rak, pengambilan stok, dan penghitungan fisik berkala (Cycle Count & Stock Opname).',
    legalBasis: [
      'Standar Pengendalian Internal Persediaan & PSAK 14 (Persediaan)',
      'Pedoman K3 Pergudangan (Batas Tumpukan & Jalur Forklift)',
    ],
    rolesRaci: [
      { role: 'Admin & Staf Gudang', responsibility: 'R', note: 'Menghitung fisik barang masuk, menempatkan ke rak FIFO/FEFO, dan memperbarui kartu stok.' },
      { role: 'QC Incoming', responsibility: 'C', note: 'Memeriksa kondisi kualitas barang sebelum status stok berubah menjadi Available.' },
      { role: 'Warehouse Supervisor & Finance', responsibility: 'A', note: 'Memverifikasi berita acara Stock Opname dan menyetujui penyesuaian selisih stok.' },
    ],
    steps: [
      {
        id: 'sop-log-002-s1',
        stepNumber: 1,
        title: 'Bongkar Muat, Pencocokan Fisik PO & Penerbitan GRN',
        actor: 'Staf Gudang & QC',
        sla: 'Maks. 4 Jam sejak Truk Tiba',
        actionDetail:
          'Mencocokkan jenis, jumlah, nomor batch/kedaluwarsa pada Surat Jalan vendor terhadap salinan PO tanpa harga, lalu menerbitkan Goods Receipt Note (GRN) bila lolos QC.',
        inputDocs: ['Surat Jalan Vendor', 'Salinan PO (Blind Receiving)'],
        outputArtifact: 'Goods Receipt Note (GRN) & Label Identitas Rak',
      },
      {
        id: 'sop-log-002-s2',
        stepNumber: 2,
        title: 'Penyimpanan Terstruktur FIFO / FEFO & Pengeluaran Barang',
        actor: 'Staf Gudang',
        sla: 'Harian',
        actionDetail:
          'Menata barang sesuai zona rak dengan prinsip First-In First-Out (atau First-Expired First-Out untuk barang bertanggal kedaluwarsa) dan hanya mengeluarkan barang berdasarkan Picking List resmi.',
        inputDocs: ['Material Request / Picking List'],
        outputArtifact: 'Kartu Stok Diperbarui Real-Time',
      },
      {
        id: 'sop-log-002-s3',
        stepNumber: 3,
        title: 'Cycle Count Mingguan & Stock Opname Akhir Bulan Bersama Finance',
        actor: 'Gudang & Tim Finance Accounting',
        sla: 'Akhir Bulan / H+2',
        actionDetail:
          'Melakukan hitung fisik menyeluruh (blind count) bersama tim Finance, menginvestigasi selisih > 0,5%, dan menerbitkan Berita Acara Stock Opname untuk jurnal tutup buku.',
        inputDocs: ['Lembar Hitung Fisik (Blind Sheet)', 'Laporan Stok Sistem'],
        outputArtifact: 'Berita Acara Stock Opname Sah',
        decisionRule: 'Setiap penyesuaian stok (adjustment) karena selisih/hilang > Rp 1.000.000 wajib disertai berita acara investigasi dan persetujuan Finance Manager.',
      },
    ],
    kpiMetrics: [
      'Tingkat akurasi catatan stok fisik vs sistem (Inventory Accuracy) ≥ 99,5%.',
      '0% kerugian barang kedaluwarsa akibat kegagalan rotasi FEFO.',
    ],
    exceptions:
      'Barang berbahaya atau mudah terbakar (B3/kimia) wajib disimpan di ruang khusus berventilasi lengkap dengan dokumen Lembar Data Keselamatan (MSDS).',
  },
  {
    id: 'sop-log-003',
    code: 'SOP-LOG-003',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Pengiriman Barang (Outbound), Penerbitan Surat Jalan & Klaim Ekspedisi',
    category: 'LOGISTIK_SUPPLY_CHAIN',
    categoryLabel: 'Procurement, Gudang & Logistik',
    ownerRole: 'Logistics & Distribution Lead',
    crossDepartments: ['Sales', 'Gudang', 'Finance AR', 'Customer Service'],
    frequency: 'Harian sesuai Jadwal Kirim',
    slaTotal: 'Dispatch ≤ H+1 Setelah DO Disetujui',
    objective:
      'Memastikan barang dikirim ke pelanggan dengan kemasan aman, rute efisien, dokumen Surat Jalan sah, dan bukti serah terima (POD) kembali tepat waktu sebagai syarat penagihan invoice.',
    scope:
      'Pemrosesan Delivery Order (DO), pengemasan, serah terima kepada kurir/driver internal maupun pihak ketiga (3PL), pelacakan POD, serta klaim barang rusak/hilang di perjalanan.',
    legalBasis: [
      'Standar Pengiriman & Pengangkutan Darat/Laut',
      'Ketentuan Dokumen Penagihan Piutang (POD Sah)',
    ],
    rolesRaci: [
      { role: 'Admin Logistik', responsibility: 'R', note: 'Mencetak DO & Surat Jalan bernomor urut, mengatur rute armada/3PL, dan mengarsipkan POD.' },
      { role: 'Driver / Ekspedisi 3PL', responsibility: 'R', note: 'Menjaga keamanan muatan dan mendapatkan tanda tangan + cap penerima pada Surat Jalan.' },
      { role: 'Logistics & Sales Lead', responsibility: 'A', note: 'Menyetujui pengiriman prioritas dan menindaklanjuti klaim asuransi/ekspedisi.' },
    ],
    steps: [
      {
        id: 'sop-log-003-s1',
        stepNumber: 1,
        title: 'Verifikasi Delivery Order (DO), Packing List & Uji Kelayakan Kemasan',
        actor: 'Admin Logistik & Staf Packing',
        sla: '4 Jam Kerja',
        actionDetail:
          'Memastikan status kredit Sales/Finance sudah Clear, mengepak barang sesuai standar proteksi benturan/cuaca, dan mencetak Surat Jalan rangkap tiga.',
        inputDocs: ['Delivery Order (DO) Cleared', 'Hasil Final QC'],
        outputArtifact: 'Barang Siap Muat & Surat Jalan Bernomor',
      },
      {
        id: 'sop-log-003-s2',
        stepNumber: 2,
        title: 'Serah Terima Muatan, Pengiriman & Pelacakan Real-Time',
        actor: 'Logistik & Driver / 3PL',
        sla: 'Sesuai SLA Rute Pengiriman',
        actionDetail:
          'Driver/kurir memeriksa kelengkapan jumlah koli sebelum berangkat dan menandatangani manifest serah terima. Status pengiriman dipantau hingga tiba di lokasi pelanggan.',
        inputDocs: ['Manifest Muatan', 'Surat Jalan'],
        outputArtifact: 'Status Pengiriman Dalam Perjalanan / Tiba',
      },
      {
        id: 'sop-log-003-s3',
        stepNumber: 3,
        title: 'Pengembalian Proof of Delivery (POD) & Penanganan Klaim Transit',
        actor: 'Admin Logistik & Finance AR',
        sla: 'Foto POD Hari-H / Fisik Maks. H+3',
        actionDetail:
          'Mengunggah foto Surat Jalan tertandatangani & berstempel penerima (POD) di hari pengantaran agar Finance AR dapat menerbitkan invoice. Jika ada selisih/rusak, dibuat Berita Acara Klaim di tempat.',
        inputDocs: ['Surat Jalan Tertandatangani Penerima (POD)'],
        outputArtifact: 'Arsip POD Lengkap untuk Penagihan / Dokumen Klaim 3PL',
        decisionRule: 'Klaim kerusakan pengiriman wajib dicatat langsung pada Surat Jalan saat serah terima dan difoto bersama driver sebagai dasar klaim 3PL/asuransi.',
      },
    ],
    kpiMetrics: [
      'On-Time In-Full (OTIF) Delivery ≥ 95%.',
      '100% dokumen POD kembali dalam ≤ 3 hari kerja pasca pengiriman.',
    ],
    exceptions:
      'Pengiriman bernilai tinggi (> Rp 100 juta per muatan) wajib dilindungi asuransi kargo transit yang aktif sebelum armada meninggalkan gudang.',
  },

  // SALES & MARKETING (3 SOPs)
  {
    id: 'sop-sls-001',
    code: 'SOP-SLS-001',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Proses Penjualan B2B/B2C, Penawaran Harga (Quotation) & Serah Terima Order',
    category: 'SALES_MARKETING',
    categoryLabel: 'Sales & Marketing',
    ownerRole: 'Sales Manager',
    crossDepartments: ['Legal', 'Finance', 'Operasional / Logistik'],
    frequency: 'Harian / Per Peluang Penjualan',
    slaTotal: 'Quotation ≤ 2 Hari Kerja',
    objective:
      'Menstandarkan tahapan penjualan dari prospek hingga kesepakatan (Closed Won) serta memastikan seluruh komitmen harga, jadwal kirim, dan spesifikasi teknis tervalidasi sebelum order diproduksi.',
    scope:
      'Kualifikasi leads di CRM, survei kebutuhan klien, penerbitan Quotation resmi, negosiasi, penerimaan PO klien, dan Sales Order Handover.',
    legalBasis: [
      'Kode Etik Penjualan Anti-Suap & Larangan Janji Palsu (UU Perlindungan Konsumen)',
      'Kebijakan Harga & Margin Standar Perusahaan',
    ],
    rolesRaci: [
      { role: 'Account Executive / Sales', responsibility: 'R', note: 'Melakukan pendekatan klien, menyusun penawaran di CRM, dan mengawal PO masuk.' },
      { role: 'Operations / Technical Pre-Sales', responsibility: 'C', note: 'Memvalidasi kelayakan spesifikasi teknis dan lead time pengiriman.' },
      { role: 'Sales Manager', responsibility: 'A', note: 'Menyetujui penawaran resmi dan memastikan handover Sales Order ke Operasional lengkap.' },
    ],
    steps: [
      {
        id: 'sop-sls-001-s1',
        stepNumber: 1,
        title: 'Kualifikasi Prospek (Lead) & Analisis Kebutuhan Klien di CRM',
        actor: 'Account Executive',
        sla: '1×24 Jam sejak Lead Masuk',
        actionDetail:
          'Menghubungi prospek baru, memverifikasi anggaran, wewenang pengambil keputusan, kebutuhan spesifik, dan jadwal proyek, lalu memperbarui status di CRM.',
        inputDocs: ['Data Prospek Marketing / Inbound'],
        outputArtifact: 'Opportunity Terkualifikasi di CRM',
      },
      {
        id: 'sop-sls-001-s2',
        stepNumber: 2,
        title: 'Penerbitan Quotation Resmi & Verifikasi Kapasitas Tim Ops',
        actor: 'Sales & Technical / Ops',
        sla: 'Maks. 2 Hari Kerja',
        actionDetail:
          'Menyusun surat penawaran harga resmi mencantumkan rincian produk/jasa, PPN, masa berlaku penawaran (maks. 30 hari), Term of Payment, dan estimasi lead time terkonfirmasi tim Ops.',
        inputDocs: ['Daftar Harga Resmi', 'Konfirmasi Lead Time Ops'],
        outputArtifact: 'Surat Penawaran (Quotation) Bernomor Resmi',
      },
      {
        id: 'sop-sls-001-s3',
        stepNumber: 3,
        title: 'Penerimaan PO Klien & Sales Order Handover ke Logistik / Produksi',
        actor: 'Sales & Sales Admin',
        sla: 'Maks. 1 Hari Kerja pasca PO Diterima',
        actionDetail:
          'Memeriksa kesesuaian PO/Kontrak klien dengan Quotation akhir (review Legal bila kontrak khusus), lalu menerbitkan Sales Order internal agar Finance memeriksa kredit dan Ops mengeksekusi.',
        inputDocs: ['PO / Kontrak Klien Tertandatangani', 'Quotation Final'],
        outputArtifact: 'Sales Order (SO) Terverifikasi untuk Eksekusi',
      },
    ],
    kpiMetrics: [
      'Lead response time ≤ 24 jam dan pengiriman quotation standar ≤ 2 hari kerja.',
      '0% selisih spesifikasi antara janji Sales dan deliverable Operasional.',
    ],
    exceptions:
      'Penawaran untuk proyek kustom/tender pemerintah memiliki SLA penyusunan hingga 5–7 hari kerja dengan keterlibatan tim Legal dan Finance.',
  },
  {
    id: 'sop-sls-002',
    code: 'SOP-SLS-002',
    version: 'Rev. 2.1',
    effectiveDate: '28 Oktober 2026',
    title: 'Otorisasi Diskon Khusus, Limit Kredit Pelanggan & Penagihan Piutang (AR)',
    category: 'SALES_MARKETING',
    categoryLabel: 'Sales & Marketing',
    ownerRole: 'Sales Ops & Finance AR Lead',
    crossDepartments: ['Sales', 'Finance & Accounting', 'Legal'],
    frequency: 'Setiap Order Kredit & Mingguan (AR Aging)',
    slaTotal: 'Approval Kredit ≤ 1 Hari Kerja',
    objective:
      'Menjaga margin keuntungan perusahaan melalui pengendalian pemberian diskon berjenjang serta melindungi arus kas dari risiko piutang macet (bad debt).',
    scope:
      'Persetujuan diskon di luar standar, pengajuan fasilitas kredit/tempo pelanggan baru, pemblokiran order menunggak, dan alur penagihan piutang.',
    legalBasis: [
      'Kebijakan Otorisasi Diskon & Batas Kredit Pelanggan',
      'KUHPerdata mengenai Wanprestasi & Penagihan Piutang Dagang',
    ],
    rolesRaci: [
      { role: 'Sales Executive', responsibility: 'R', note: 'Mengajukan permohonan diskon/kredit pelanggan dan membantu komunikasi penagihan.' },
      { role: 'Finance AR & Credit Control', responsibility: 'R', note: 'Mengecek skor/riwayat bayar pelanggan, menerbitkan invoice, dan mengirim reminder jatuh tempo.' },
      { role: 'Sales Manager & Finance Director', responsibility: 'A', note: 'Menyetujui diskon khusus serta membuka/menutup blokir kredit pelanggan.' },
    ],
    steps: [
      {
        id: 'sop-sls-002-s1',
        stepNumber: 1,
        title: 'Pemeriksaan Limit Kredit & Otorisasi Diskon Berjenjang',
        actor: 'Finance Credit Control & Sales Lead',
        sla: '1 Hari Kerja',
        actionDetail:
          'Memeriksa apakah pelanggan tidak memiliki tunggakan lewat jatuh tempo dan total order masih dalam batas plafon kredit. Diskon di atas standar katalog wajib persetujuan berjenjang.',
        inputDocs: ['Sales Order', 'Laporan Aging Piutang Pelanggan'],
        outputArtifact: 'Status Credit Clear / Persetujuan Diskon',
        decisionRule: 'Diskon ≤ 5% oleh Sales Manager; 5%–15% wajib Finance & Sales Director; pelanggan dengan tunggakan > 14 hari otomatis Credit Hold.',
      },
      {
        id: 'sop-sls-002-s2',
        stepNumber: 2,
        title: 'Penerbitan Invoice Lengkap dengan Faktur Pajak & POD',
        actor: 'Finance AR',
        sla: 'Maks. H+2 Pasca POD Diterima',
        actionDetail:
          'Mengirimkan invoice bermeterai (sesuai ketentuan), e-Faktur Pajak, dan lampiran POD tertandatangani kepada bagian keuangan klien.',
        inputDocs: ['POD Sah', 'Sales Order & e-Faktur'],
        outputArtifact: 'Invoice Terkirim & Tanda Terima Penagihan Klien',
      },
      {
        id: 'sop-sls-002-s3',
        stepNumber: 3,
        title: 'Penagihan Berjenjang (H-3, Lewat Jatuh Tempo & Somasi Legal)',
        actor: 'Finance AR, Sales & Legal',
        sla: 'H-3 s.d. H+60 Overdue',
        actionDetail:
          'Mengirim pengingat sopan H-3 sebelum jatuh tempo, eskalasi telepon/kunjungan pada H+7 s.d. H+30 lewat jatuh tempo, dan menyerahkan ke Legal untuk Surat Peringatan/Somasi bila menunggak > 60 hari.',
        inputDocs: ['Daftar Aging AR Mingguan'],
        outputArtifact: 'Pembayaran Piutang Lunas / Berita Acara Restrukturisasi',
      },
    ],
    kpiMetrics: [
      'Days Sales Outstanding (DSO) terkendali sesuai target TOP perusahaan.',
      'Rasio piutang menunggak > 90 hari di bawah 2% dari total piutang.',
    ],
    exceptions:
      'Pelepasan order untuk pelanggan berstatus Credit Hold hanya boleh dilakukan setelah pembayaran minimal 50% tunggakan masuk atau izin tertulis Direktur Keuangan.',
  },
  {
    id: 'sop-sls-003',
    code: 'SOP-SLS-003',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Perencanaan Kampanye Marketing, Persetujuan Konten Brand & Pengelolaan Leads',
    category: 'SALES_MARKETING',
    categoryLabel: 'Sales & Marketing',
    ownerRole: 'Marketing & Brand Manager',
    crossDepartments: ['Sales', 'Legal (Brand & UU PDP)', 'Finance'],
    frequency: 'Bulanan / Per Kampanye',
    slaTotal: '3–5 Hari Kerja (Persiapan Kampanye)',
    objective:
      'Memastikan seluruh materi promosi dan iklan selaras dengan panduan identitas merek, bebas klaim menyesatkan/pelanggaran hak cipta, patuh UU PDP dalam pengumpulan leads, serta terukur ROI-nya.',
    scope:
      'Kampanye digital/offline, persetujuan desain & copywriting, pengelolaan anggaran iklan berbayar, serta distribusi leads ke tim Sales.',
    legalBasis: [
      'UU Hak Cipta No. 28/2014 (Lisensi aset visual/font/musik komersial)',
      'UU Pelindungan Data Pribadi No. 27/2022 (Persetujuan opt-in formulir leads) & Etika Pariwara Indonesia',
    ],
    rolesRaci: [
      { role: 'Marketing & Creative Team', responsibility: 'R', note: 'Menyusun brief kampanye, memproduksi konten dengan aset berlisensi, dan menjalankan iklan.' },
      { role: 'Legal / Brand Reviewer', responsibility: 'C', note: 'Memeriksa klaim promo, syarat & ketentuan, serta disclaimer privasi formulir.' },
      { role: 'Marketing Manager', responsibility: 'A', note: 'Menyetujui anggaran iklan, kalender rilis, dan mengevaluasi konversi CPL/ROAS.' },
    ],
    steps: [
      {
        id: 'sop-sls-003-s1',
        stepNumber: 1,
        title: 'Penyusunan Brief Kampanye, Target KPI & Persetujuan Anggaran',
        actor: 'Marketing Manager',
        sla: 'H-7 Sebelum Peluncuran',
        actionDetail:
          'Menetapkan objektif kampanye, segmen audiens, kanal distribusi, alokasi biaya iklan, dan target jumlah Marketing Qualified Leads (MQL).',
        inputDocs: ['Kalender Pemasaran', 'Anggaran Marketing'],
        outputArtifact: 'Campaign Brief Disetujui',
      },
      {
        id: 'sop-sls-003-s2',
        stepNumber: 2,
        title: 'Review Kepatuhan Konten, Hak Cipta Aset & Privacy Opt-In',
        actor: 'Creative, Brand & Legal',
        sla: '1–2 Hari Kerja',
        actionDetail:
          'Memastikan seluruh foto/font/video memiliki lisensi komersial sah, promo harga tidak menyesatkan, dan formulir pendaftaran leads mencantumkan persetujuan privasi UU PDP.',
        inputDocs: ['Materi Desain & Copywriting', 'Brand Guidelines'],
        outputArtifact: 'Materi Kampanye Siap Tayang (Approved)',
      },
      {
        id: 'sop-sls-003-s3',
        stepNumber: 3,
        title: 'Distribusi Leads ke CRM Sales & Evaluasi Laporan Pasca-Kampanye',
        actor: 'Marketing & Sales Ops',
        sla: 'Leads Real-Time / Laporan H+5 Akhir Kampanye',
        actionDetail:
          'Menyalurkan leads masuk secara otomatis ke CRM Sales agar ditindaklanjuti dalam 24 jam, lalu menyusun laporan biaya per leads (CPL), tingkat konversi, dan ROI.',
        inputDocs: ['Data Analytics Iklan', 'Status Konversi CRM Sales'],
        outputArtifact: 'Laporan Performa Kampanye & Rekomendasi Optimasi',
      },
    ],
    kpiMetrics: [
      '0 pelanggaran hak cipta atau komplain iklan menyesatkan.',
      '100% leads kampanye tersinkronisasi ke tim Sales dalam < 1 jam.',
    ],
    exceptions:
      'Konten respons cepat media sosial (real-time engagement) cukup disetujui Marketing Manager tanpa menunggu siklus review panjang selama tidak memuat klaim harga atau kerja sama resmi.',
  },

  // CUSTOMER SERVICE & AFTER-SALES (2 SOPs)
  {
    id: 'sop-cs-001',
    code: 'SOP-CS-001',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Penanganan Komplain Pelanggan, Tiket Support & Eskalasi SLA',
    category: 'CUSTOMER_SERVICE',
    categoryLabel: 'Customer Service & After-Sales',
    ownerRole: 'Customer Service Lead',
    crossDepartments: ['Operasional / QC', 'Logistik', 'IT / Product', 'Sales'],
    frequency: 'Harian / Real-Time',
    slaTotal: 'Respons ≤ 2 Jam / Penyelesaian 1–3 Hari Kerja',
    objective:
      'Memberikan penyelesaian keluhan pelanggan yang cepat, empatik, dan konsisten sesuai SLA bertingkat guna menjaga retensi dan reputasi perusahaan.',
    scope:
      'Semua saluran komunikasi pelanggan (WhatsApp resmi, email, telepon, media sosial, portal tiket) termasuk komplain keterlambatan, kesalahan tagihan, atau kendala produk/layanan.',
    legalBasis: [
      'UU No. 8 Tahun 1999 tentang Perlindungan Konsumen (Hak konsumen didengar keluhannya)',
      'ISO 10002:2018 (Quality Management — Customer Satisfaction — Guidelines for Complaints Handling)',
    ],
    rolesRaci: [
      { role: 'Customer Service Officer (Tier 1)', responsibility: 'R', note: 'Mencatat tiket, memberi respons awal empatik, dan menyelesaikan kendala standar.' },
      { role: 'Tim Teknis / Ops / Finance (Tier 2)', responsibility: 'R', note: 'Menginvestigasi dan mengeksekusi perbaikan kendala kompleks sesuai eskalasi.' },
      { role: 'CS Lead', responsibility: 'A', note: 'Memantau kepatuhan SLA tiket dan menangani komplain kritis / ancaman hukum/viral.' },
    ],
    steps: [
      {
        id: 'sop-cs-001-s1',
        stepNumber: 1,
        title: 'Pencatatan Tiket Terpusat & Respons Awal Sesuai SLA',
        actor: 'CS Officer (Tier 1)',
        sla: 'Maks. 2 Jam Kerja (Jam Operasional)',
        actionDetail:
          'Mencatat identitas pelanggan, nomor order/invoice, dan detail keluhan ke sistem tiket, lalu mengirim konfirmasi penerimaan dengan nomor tiket kepada pelanggan.',
        inputDocs: ['Pesan / Keluhan Pelanggan', 'Data Order Pelanggan'],
        outputArtifact: 'Nomor Tiket Aktif & Respons Awal Terkirim',
      },
      {
        id: 'sop-cs-001-s2',
        stepNumber: 2,
        title: 'Investigasi & Eskalasi Lintas Departemen (Tier 2 / Tier 3)',
        actor: 'CS & Ops / Logistik / Finance / IT',
        sla: '1–3 Hari Kerja sesuai Tingkat Keparahan',
        actionDetail:
          'Keluhan yang memerlukan pengecekan stok, rekaman QC, penyesuaian tagihan, atau perbaikan bug dieskalasikan ke departemen terkait dengan tenggat penyelesaian jelas.',
        inputDocs: ['Bukti Foto/Video Pelanggan', 'Riwayat Transaksi'],
        outputArtifact: 'Akar Masalah & Solusi Terkonfirmasi',
        decisionRule: 'Komplain berpotensi krisis media sosial, melibatkan otoritas konsumen (BPKN/YLKI), atau nilai klaim > Rp 10 juta wajib langsung dieskalasi ke CS Lead, Legal & Direksi dalam 2 jam.',
      },
      {
        id: 'sop-cs-001-s3',
        stepNumber: 3,
        title: 'Penyampaian Solusi, Konfirmasi Tutup Tiket & Umpan Balik CSAT',
        actor: 'CS Officer',
        sla: 'H+1 Pasca Solusi Selesai',
        actionDetail:
          'Mengomunikasikan solusi akhir beserta kompensasi (bila memenuhi syarat), memastikan pelanggan puas sebelum menutup tiket, lalu mengirimkan survei kepuasan singkat (CSAT).',
        inputDocs: ['Solusi Resmi', 'Link Survei CSAT'],
        outputArtifact: 'Tiket Closed & Skor Kepuasan Pelanggan',
      },
    ],
    kpiMetrics: [
      'First Response Time ≤ 2 jam kerja dan SLA Resolution Rate ≥ 90%.',
      'Skor kepuasan pasca-layanan (CSAT) ≥ 4,5 / 5,0.',
    ],
    exceptions:
      'Pemberian kompensasi di luar kebijakan standar (voucher/refund penuh) wajib disetujui CS Lead atau Sales Manager.',
  },
  {
    id: 'sop-cs-002',
    code: 'SOP-CS-002',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Prosedur Klaim Garansi, Retur Produk (RMA) & Penggantian / Refund',
    category: 'CUSTOMER_SERVICE',
    categoryLabel: 'Customer Service & After-Sales',
    ownerRole: 'After-Sales & Service Lead',
    crossDepartments: ['Quality Control', 'Gudang', 'Finance'],
    frequency: 'Sesuai Pengajuan Retur / Garansi',
    slaTotal: '5–7 Hari Kerja',
    objective:
      'Menjamin proses pengembalian barang rusak/salah kirim (Return Merchandise Authorization) dan klaim garansi berjalan transparan, terverifikasi fisik oleh QC, dan tepat jumlah dalam penggantian maupun pengembalian dana.',
    scope:
      'Klaim garansi resmi, retur barang salah kirim/rusak saat tiba, penerbitan nomor RMA, inspeksi teknis, pengiriman unit pengganti, atau proses Credit Note/Refund.',
    legalBasis: [
      'UU No. 8 Tahun 1999 tentang Perlindungan Konsumen (Kewajiban garansi & penggantian barang cacat)',
      'Ketentuan Retur Pajak (Nota Retur Faktur Pajak DJP)',
    ],
    rolesRaci: [
      { role: 'After-Sales / CS', responsibility: 'R', note: 'Memverifikasi masa garansi, menerbitkan nomor RMA, dan mengoordinasikan pengiriman kembali.' },
      { role: 'QC / Teknisi Servis', responsibility: 'R', note: 'Memeriksa kelayakan klaim garansi dan kerusakan unit retur.' },
      { role: 'Gudang & Finance', responsibility: 'A', note: 'Mengeluarkan stok pengganti atau memproses Credit Note / Refund beserta Nota Retur pajak.' },
    ],
    steps: [
      {
        id: 'sop-cs-002-s1',
        stepNumber: 1,
        title: 'Verifikasi Bukti Pembelian, Masa Garansi & Penerbitan Nomor RMA',
        actor: 'After-Sales Officer',
        sla: '1 Hari Kerja',
        actionDetail:
          'Memeriksa kesesuaian nomor seri, tanggal invoice, dan syarat garansi (tidak akibat kelalaian penggunaan ekstrem), lalu memberikan kode RMA agar barang retur teridentifikasi saat tiba di gudang.',
        inputDocs: ['Invoice / Kartu Garansi', 'Foto/Video Kendala Unit'],
        outputArtifact: 'Kode Return Merchandise Authorization (RMA)',
      },
      {
        id: 'sop-cs-002-s2',
        stepNumber: 2,
        title: 'Penerimaan Unit Retur di Gudang & Pemeriksaan Teknis QC',
        actor: 'Gudang & Teknisi QC',
        sla: '2 Hari Kerja pasca Barang Tiba',
        actionDetail:
          'Mencatat kedatangan unit berdasarkan kode RMA, kemudian tim QC/Teknisi memastikan cacat termasuk cakupan garansi/kesalahan kirim.',
        inputDocs: ['Unit Retur + Kode RMA', 'Checklist Pemeriksaan Garansi'],
        outputArtifact: 'Laporan Uji Teknis Retur (Disetujui / Ditolak)',
      },
      {
        id: 'sop-cs-002-s3',
        stepNumber: 3,
        title: 'Pengiriman Unit Pengganti / Servis atau Penerbitan Refund & Nota Retur',
        actor: 'Gudang / Finance',
        sla: '2–3 Hari Kerja',
        actionDetail:
          'Mengirimkan unit pengganti baru/hasil servis kepada pelanggan atau memproses transfer refund / Credit Note lengkap dengan Nota Retur PPN bila transaksi batal.',
        inputDocs: ['Laporan Uji QC Disetujui', 'DO Pengganti / Form Refund'],
        outputArtifact: 'Resi Pengganti atau Bukti Refund & Penutupan RMA',
      },
    ],
    kpiMetrics: [
      'Turnaround Time (TAT) penyelesaian klaim retur/garansi ≤ 7 hari kerja.',
      '100% barang retur tercatat fisik dengan kode RMA sebelum diproses penggantian.',
    ],
    exceptions:
      'Untuk pelanggan B2B strategis, pengiriman unit pengganti dapat dilakukan terlebih dahulu (Advance Replacement) sebelum unit rusak tiba di gudang atas persetujuan Sales & Finance Manager.',
  },

  // R&D, PRODUCT & INOVASI (2 SOPs)
  {
    id: 'sop-rnd-001',
    code: 'SOP-RND-001',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Pengembangan Produk Baru (NPD), Uji Prototipe & Kesiapan Rilis Pasar',
    category: 'RND_PRODUCT',
    categoryLabel: 'R&D, Product & Inovasi',
    ownerRole: 'Product & R&D Manager',
    crossDepartments: ['Marketing', 'Operasional / Produksi', 'Quality Control', 'Legal'],
    frequency: 'Per Siklus Peluncuran Produk / Fitur',
    slaTotal: 'Sesuai Stage-Gate Proyek',
    objective:
      'Memastikan inovasi produk atau layanan baru lahir melalui validasi riset pasar, uji kelayakan teknis/keamanan, kesiapan rantai pasok, serta persetujuan Stage-Gate sebelum diproduksi massal.',
    scope:
      'Tahap ideasi & business case, perancangan prototipe/MVP, uji laboratorium/UAT pengguna, uji coba pilot produksi, hingga serah terima ke tim Produksi & Marketing.',
    legalBasis: [
      'ISO 9001:2015 Klausul 8.3 (Design and Development of Products and Services)',
      'Ketentuan Perlindungan Hak Kekayaan Intelektual (Merek, Paten, Hak Cipta DJKI)',
    ],
    rolesRaci: [
      { role: 'Product / R&D Lead', responsibility: 'R', note: 'Memimpin riset kebutuhan pasar, desain spesifikasi, dan pengujian prototipe.' },
      { role: 'Ops / Procurement / QC', responsibility: 'C', note: 'Menilai kelayakan manufaktur/pasokan bahan baku dan merumuskan standar QC baru.' },
      { role: 'Komite Produk / Direksi', responsibility: 'A', note: 'Memberikan persetujuan Stage-Gate di setiap fase investasi & peluncuran.' },
    ],
    steps: [
      {
        id: 'sop-rnd-001-s1',
        stepNumber: 1,
        title: 'Riset Pasar, Business Case & Pengecekan HKI (Gate 1)',
        actor: 'R&D & Marketing & Legal',
        sla: '5–10 Hari Kerja',
        actionDetail:
          'Menyusun proposisi nilai produk, estimasi HPP dan margin, kelayakan regulasi (BPOM/SNI/Komdigi bila berlaku), serta penelusuran awal merek/paten agar tidak melanggar HKI pihak lain.',
        inputDocs: ['Hasil Riset Pasar', 'Estimasi Biaya & Margin'],
        outputArtifact: 'Dokumen Business Case & Persetujuan Gate 1',
      },
      {
        id: 'sop-rnd-001-s2',
        stepNumber: 2,
        title: 'Pembuatan Prototipe / MVP, Uji Lab & Validasi Pengguna (Gate 2)',
        actor: 'R&D, QA & Sampel Pengguna',
        sla: 'Sesuai Rencana Proyek',
        actionDetail:
          'Membangun prototipe, melakukan uji ketahanan/keamanan/usability, serta mengumpulkan umpan balik pengguna untuk menyempurnakan formula atau spesifikasi final.',
        inputDocs: ['Desain / Formula Awal', 'Protokol Pengujian'],
        outputArtifact: 'Laporan Uji Prototipe Lulus & Spesifikasi Final',
      },
      {
        id: 'sop-rnd-001-s3',
        stepNumber: 3,
        title: 'Pilot Run & Serah Terima Spesifikasi ke Produksi / Marketing (Gate 3)',
        actor: 'R&D, Produksi, QC & Marketing',
        sla: '7 Hari Kerja Sebelum Launch',
        actionDetail:
          'Menjalankan uji coba batch skala kecil (Pilot Run) untuk memastikan kesiapan mesin & instruksi kerja, lalu menyerahkan Bill of Materials (BOM) dan dokumen rilis ke Produksi serta Marketing.',
        inputDocs: ['BOM & Instruksi Kerja Final', 'Hasil Pilot Run'],
        outputArtifact: 'Product Release Sign-Off & Kesiapan Peluncuran Komersial',
      },
    ],
    kpiMetrics: [
      '100% produk baru melalui uji Pilot Run dan persetujuan QA sebelum rilis komersial.',
      '0 sengketa pelanggaran merek/paten pihak ketiga saat peluncuran.',
    ],
    exceptions:
      'Pembaruan minor kemasan atau perbaikan kosmetik tanpa mengubah spesifikasi fungsi/formula dapat melewati Gate 1 langsung ke persetujuan perubahan desain.',
  },
  {
    id: 'sop-rnd-002',
    code: 'SOP-RND-002',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Pengendalian Dokumen Teknis, Bill of Materials (BOM) & Perubahan Desain (ECN)',
    category: 'RND_PRODUCT',
    categoryLabel: 'R&D, Product & Inovasi',
    ownerRole: 'R&D Engineering & Document Control',
    crossDepartments: ['Produksi', 'Procurement', 'Quality Control'],
    frequency: 'Setiap Perubahan Spesifikasi / Material',
    slaTotal: '3–5 Hari Kerja',
    objective:
      'Mencegah kesalahan produksi akibat penggunaan gambar teknis, resep, atau daftar material (BOM) versi lama melalui mekanisme resmi Engineering Change Notice (ECN).',
    scope:
      'Pengajuan perubahan desain/material/komposisi (ECR), evaluasi dampak stok lama, persetujuan ECN, serta penarikan dokumen versi usang di lantai kerja.',
    legalBasis: [
      'ISO 9001:2015 Klausul 7.5 (Control of Documented Information) & 8.3.6 (Design Changes)',
    ],
    rolesRaci: [
      { role: 'Engineering / R&D', responsibility: 'R', note: 'Menyusun Engineering Change Request (ECR), menguji alternatif desain/bahan, dan memperbarui BOM.' },
      { role: 'Procurement & Gudang', responsibility: 'C', note: 'Menghitung dampak stok bahan lama agar tidak menjadi dead stock.' },
      { role: 'R&D Manager & QA Lead', responsibility: 'A', note: 'Menyetujui penerbitan ECN dan tanggal efektif pergantian versi.' },
    ],
    steps: [
      {
        id: 'sop-rnd-002-s1',
        stepNumber: 1,
        title: 'Pengajuan Engineering Change Request (ECR) & Analisis Dampak',
        actor: 'R&D / Produksi / Procurement',
        sla: '1–2 Hari Kerja',
        actionDetail:
          'Mengidentifikasi alasan perubahan (perbaikan mutu, substitusi bahan baku langka, efisiensi biaya), lalu menghitung dampak terhadap mutu, biaya, regulasi, dan sisa stok gudang.',
        inputDocs: ['Form ECR', 'Data Stok Bahan Terkait'],
        outputArtifact: 'Kajian Dampak Perubahan Terverifikasi',
      },
      {
        id: 'sop-rnd-002-s2',
        stepNumber: 2,
        title: 'Uji Validasi Perubahan & Penerbitan Engineering Change Notice (ECN)',
        actor: 'R&D Manager & QA',
        sla: '2 Hari Kerja',
        actionDetail:
          'Setelah uji sampel dinyatakan aman, R&D menerbitkan ECN berisi nomor revisi baru BOM/spesifikasi beserta tanggal berlaku (cut-in date).',
        inputDocs: ['Hasil Uji Sampel Baru', 'Draf Revisi BOM'],
        outputArtifact: 'ECN Disetujui & BOM Revisi Terbaru',
      },
      {
        id: 'sop-rnd-002-s3',
        stepNumber: 3,
        title: 'Distribusi Dokumen Revisi Terbaru & Penarikan Versi Usang',
        actor: 'Document Control & Produksi',
        sla: 'Pada Tanggal Cut-In ECN',
        actionDetail:
          'Mengunggah versi revisi terbaru ke repositori resmi, mendistribusikannya ke unit terkait, dan menandai/menarik seluruh salinan versi usang (OBSOLETE) agar tidak lagi dipakai.',
        inputDocs: ['ECN Final', 'Daftar Distribusi Dokumen Teknis'],
        outputArtifact: 'Implementasi Versi Baru & Arsip Dokumen Usang Terkendali',
      },
    ],
    kpiMetrics: [
      '0 kasus cacat produksi akibat penggunaan gambar/BOM revisi usang.',
      '100% perubahan material/spesifikasi memiliki jejak ECN terdokumentasi.',
    ],
    exceptions:
      'Substitusi material darurat sementara (deviasi sementara) maksimal berlaku untuk 1 batch produksi dengan persetujuan tertulis R&D dan QA Manager.',
  },
];

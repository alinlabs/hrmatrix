import { SopDocument } from '../../../pages/sop/types';

export const FINANCE_LEGAL_SOPS: SopDocument[] = [
  // FINANCE, ACCOUNTING & PAYROLL (4 SOPs)
  {
    id: 'sop-fin-001',
    code: 'SOP-FIN-001',
    version: 'Rev. 2.4',
    effectiveDate: '28 Oktober 2026',
    title: 'Siklus Penggajian Bulanan (Payroll), PPh 21 TER & Iuran BPJS',
    category: 'FINANCE_ACCOUNTING',
    categoryLabel: 'Finance, Accounting & Payroll',
    ownerRole: 'Payroll & Compensation Lead',
    crossDepartments: ['HR Operations', 'Finance & Accounting', 'Direksi'],
    frequency: 'Bulanan',
    slaTotal: '5 Hari Kerja (H-5 s.d. Hari Gajian)',
    objective:
      'Menjamin akurasi dan ketepatan waktu perhitungan gaji bulanan, lembur, tunjangan, iuran BPJS Kesehatan & Ketenagakerjaan (termasuk JKP PP 6/2025), serta pemotongan PPh 21 skema TER.',
    scope:
      'Seluruh karyawan tetap dan kontrak aktif pada periode penggajian bulanan serta pelaporan pajak dan BPJS pasca-pembayaran.',
    legalBasis: [
      'UU No. 27 Tahun 2026 & PP No. 51 Tahun 2023 tentang Pengupahan',
      'PP No. 58 Tahun 2023 & PMK 168/2023 (Tarif Efektif PPh 21 Kategori A, B, C)',
      'UU No. 24 Tahun 2011 & PP No. 6 Tahun 2025 (BPJS Kesehatan batas Rp 12 juta; BPJS JP batas Rp 11.086.300/bulan; JKK, JKM, JHT, JKP)',
    ],
    rolesRaci: [
      { role: 'Payroll Specialist', responsibility: 'R', note: 'Menarik cut-off presensi/lembur, menghitung gaji bruto, BPJS, PPh 21 TER, dan menerbitkan slip gaji.' },
      { role: 'HR Manager', responsibility: 'C', note: 'Memvalidasi mutasi masuk/keluar, promosi, SP, dan bonus.' },
      { role: 'Finance Manager & Direksi', responsibility: 'A', note: 'Melakukan audit rekonsiliasi payroll dan otorisasi transfer bank.' },
    ],
    steps: [
      {
        id: 'sop-fin-001-s1',
        stepNumber: 1,
        title: 'Cut-Off Rekap Presensi, Lembur, Cuti & Mutasi Karyawan',
        actor: 'HR Ops & Payroll',
        sla: 'H-5 Sebelum Tanggal Gajian',
        actionDetail:
          'Mengunci data kehadiran periode berjalan, jam lembur SPL, potongan mangkir, serta penyesuaian promosi atau karyawan baru/berhenti (prorata).',
        inputDocs: ['Rekap Presensi & Lembur', 'SK Promosi / Mutasi / Resign'],
        outputArtifact: 'Data Input Payroll Terkunci',
        linkedRoute: { label: 'Buka Rekap Presensi', href: '/presensi?tab=rekap' },
      },
      {
        id: 'sop-fin-001-s2',
        stepNumber: 2,
        title: 'Kalkulasi Gaji Bruto, Iuran BPJS & PPh 21 TER',
        actor: 'Payroll Specialist',
        sla: 'H-4 hingga H-3',
        actionDetail:
          'Menghitung gaji pokok, tunjangan, iuran BPJS Kesehatan (batas Rp 12 juta) & BPJS TK (JP batas Rp 11.086.300/bln & JKP PP 6/2025), serta PPh 21 TER sesuai PTKP.',
        inputDocs: ['Master Tunjangan & PTKP', 'Konfigurasi Tarif BPJS & TER'],
        outputArtifact: 'Draf Daftar Gaji & Rincian Potongan',
        decisionRule: 'Pada masa pajak Desember atau karyawan resign di tengah tahun, wajib dihitung ulang dengan tarif progresif Pasal 17.',
        linkedRoute: { label: 'Buka Periode Payroll', href: '/payroll' },
      },
      {
        id: 'sop-fin-001-s3',
        stepNumber: 3,
        title: 'Rekonsiliasi Finance & Otorisasi Transfer Bank',
        actor: 'Finance & Direksi',
        sla: 'H-2 hingga H-1',
        actionDetail:
          'Membandingkan varian payroll terhadap bulan sebelumnya (>5% perbedaan wajib penjelasan tertulis) lalu mengotorisasi batch transfer.',
        inputDocs: ['Laporan Ringkasan Payroll', 'Catatan Varian Mutasi'],
        outputArtifact: 'Persetujuan Pembayaran Payroll',
      },
      {
        id: 'sop-fin-001-s4',
        stepNumber: 4,
        title: 'Transfer Gaji, Rilis Slip PDF & Lapor BPJS / DJP CoreTax',
        actor: 'Payroll & Finance',
        sla: 'Hari Gajian s.d. Tanggal 15–20',
        actionDetail:
          'Mendistribusikan slip gaji PDF, membayar iuran BPJS sebelum tanggal 15, dan melaporkan SPT Masa PPh 21 sebelum tanggal 20.',
        inputDocs: ['Slip Gaji PDF', 'Kode Billing Pajak & BPJS'],
        outputArtifact: 'Bukti Transfer Gaji, Bupot PPh 21 & Bukti Bayar BPJS',
        linkedRoute: { label: 'Buka Laporan Payroll', href: '/reports' },
      },
    ],
    kpiMetrics: [
      '100% transfer gaji diterima karyawan tepat pada tanggal gajian.',
      '0 keterlambatan setor BPJS (< tgl 15) dan SPT PPh 21 (< tgl 20).',
    ],
    exceptions:
      'Selisih kurang bayar di bawah Rp 100.000 dirapel ke periode berikutnya, sedangkan selisih signifikan dibayar via transfer susulan maksimal H+2.',
  },
  {
    id: 'sop-fin-002',
    code: 'SOP-FIN-002',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Pengajuan Cash Advance, Perjalanan Dinas & Reimbursement Karyawan',
    category: 'FINANCE_ACCOUNTING',
    categoryLabel: 'Finance, Accounting & Payroll',
    ownerRole: 'Finance Controller',
    crossDepartments: ['Semua Divisi', 'HR Operations'],
    frequency: 'Mingguan / Per Perjalanan Dinas',
    slaTotal: '3–5 Hari Kerja',
    objective:
      'Mengontrol pengeluaran operasional karyawan (uang muka kerja/cash advance, biaya perjalanan dinas, dan klaim reimbursement) agar didukung bukti sah dan sesuai plafon jabatan.',
    scope:
      'Pengajuan uang muka kegiatan, Surat Perintah Perjalanan Dinas (SPPD), pertanggungjawaban realisasi (LPJ), serta klaim reimbursement.',
    legalBasis: [
      'Kebijakan Perjalanan Dinas & Plafon Uang Saku Perusahaan',
      'Ketentuan Perpajakan Bukti Pengeluaran Sah & Natuna/Natura (PMK 66/2023)',
    ],
    rolesRaci: [
      { role: 'Karyawan Pemohon', responsibility: 'R', note: 'Mengajukan estimasi biaya, melampirkan Surat Tugas, dan menyerahkan bukti asli maksimal H+3.' },
      { role: 'Atasan Langsung / Dept. Head', responsibility: 'A', note: 'Memverifikasi relevansi kegiatan bisnis dan menyetujui pengajuan.' },
      { role: 'Finance AP Officer', responsibility: 'R', note: 'Memeriksa kelengkapan kwitansi/invoice, kecocokan plafon, dan memproses transfer.' },
    ],
    steps: [
      {
        id: 'sop-fin-002-s1',
        stepNumber: 1,
        title: 'Pengajuan Form Reimbursement / Cash Advance & Persetujuan Atasan',
        actor: 'Karyawan & Atasan',
        sla: '1–2 Hari Kerja',
        actionDetail:
          'Pemohon melampirkan Surat Tugas (untuk dinas luar) atau rincian item klaim lengkap dengan bukti transaksi asli yang jelas terbaca.',
        inputDocs: ['Form Klaim / Cash Advance', 'Surat Tugas / Kwitansi Asli'],
        outputArtifact: 'Pengajuan Disetujui Kepala Divisi',
        linkedRoute: { label: 'Buka Surat Tugas HR', href: '/surat' },
      },
      {
        id: 'sop-fin-002-s2',
        stepNumber: 2,
        title: 'Verifikasi Kelayakan Bukti, Plafon & Aspek Pajak oleh Finance',
        actor: 'Finance AP Officer',
        sla: '1–2 Hari Kerja',
        actionDetail:
          'Memeriksa kesesuaian tanggal transaksi (maksimal klaim 30 hari kalender), batas plafon hotel/transportasi, dan keabsahan kuitansi/faktur.',
        inputDocs: ['Tabel Plafon Dinas', 'Bukti Pembayaran / Tiket'],
        outputArtifact: 'Voucher Pembayaran Terverifikasi',
        decisionRule: 'Klaim tanpa struk sah atau melebihi batas plafon tanpa persetujuan awal Direksi ditolak otomatis.',
      },
      {
        id: 'sop-fin-002-s3',
        stepNumber: 3,
        title: 'Pencairan Dana & Penyelesaian LPJ Uang Muka',
        actor: 'Finance Treasury & Karyawan',
        sla: 'Maks. 2 Hari Kerja (Batch Transfer) / H+5 LPJ',
        actionDetail:
          'Finance mentransfer dana pada jadwal batch mingguan. Untuk Cash Advance, karyawan wajib menyerahkan LPJ dan mengembalikan sisa uang muka maksimal 5 hari kerja setelah kegiatan selesai.',
        inputDocs: ['Batch Transfer', 'LPJ Realisasi & Bukti Pengembalian Sisa'],
        outputArtifact: 'Jurnal Pengeluaran & Status Settlement Lunas',
      },
    ],
    kpiMetrics: [
      '100% klaim terverifikasi dibayarkan maksimal dalam 5 hari kerja.',
      '0% uang muka kerja (cash advance) yang menggantung > 14 hari tanpa LPJ.',
    ],
    exceptions:
      'Pengeluaran transportasi lokal tanpa struk cetak (misal parkir/tol tunai) diperbolehkan maksimal Rp 100.000/hari menggunakan form deklarasi bermaterai/tanda tangan atasan.',
  },
  {
    id: 'sop-fin-003',
    code: 'SOP-FIN-003',
    version: 'Rev. 2.1',
    effectiveDate: '28 Oktober 2026',
    title: 'Verifikasi Tagihan Vendor (Accounts Payable) & Pengelolaan Kas Kecil',
    category: 'FINANCE_ACCOUNTING',
    categoryLabel: 'Finance, Accounting & Payroll',
    ownerRole: 'Finance AP & Treasury Lead',
    crossDepartments: ['Procurement & Logistik', 'General Affairs', 'Semua Divisi'],
    frequency: 'Mingguan (AP) & Harian (Petty Cash)',
    slaTotal: '3–7 Hari Kerja sesuai TOP',
    objective:
      'Memastikan seluruh pembayaran kepada vendor terhindar dari tagihan ganda atau fiktif melalui mekanisme 3-Way Matching (PO, BAST/GRN, dan Invoice) serta menjaga akuntabilitas dana kas kecil.',
    scope:
      'Penerimaan invoice supplier, verifikasi faktur pajak dan PPh 23/4(2), jadwal pembayaran mingguan, serta pengisian kembali petty cash (Imprest System).',
    legalBasis: [
      'UU HPP / Ketentuan PPN & Pemotongan PPh Pasal 23 / Pasal 4 Ayat (2)',
      'Standar Pengendalian Internal Keuangan (3-Way Matching)',
    ],
    rolesRaci: [
      { role: 'Finance AP Officer', responsibility: 'R', note: 'Melakukan 3-Way Matching, menghitung pemotongan PPh, dan menjadwalkan pembayaran.' },
      { role: 'Procurement / GA / User', responsibility: 'C', note: 'Menerbitkan Berita Acara Serah Terima (BAST) atau Goods Receipt Note (GRN).' },
      { role: 'Finance Manager / Direktur', responsibility: 'A', note: 'Menyetujui daftar pembayaran vendor dan top-up petty cash.' },
    ],
    steps: [
      {
        id: 'sop-fin-003-s1',
        stepNumber: 1,
        title: 'Penerimaan Invoice & Pencocokan 3 Dokumen (3-Way Matching)',
        actor: 'Finance AP Officer',
        sla: '2 Hari Kerja sejak Invoice diterima',
        actionDetail:
          'Mencocokkan Purchase Order (PO), Berita Acara Serah Terima / Bukti Terima Gudang (GRN), dan Invoice + Faktur Pajak e-Faktur vendor.',
        inputDocs: ['PO Disetujui', 'GRN / BAST User', 'Invoice & e-Faktur Vendor'],
        outputArtifact: 'Voucher Hutang Usaha (AP) Tervalidasi',
        decisionRule: 'Invoice tanpa BAST/GRN sah dari penerima barang/jasa dikembalikan ke vendor.',
      },
      {
        id: 'sop-fin-003-s2',
        stepNumber: 2,
        title: 'Perhitungan Pemotongan Pajak (PPh 23 / PPh Final) & Jadwal TOP',
        actor: 'Finance Tax & AP',
        sla: '1–2 Hari Kerja',
        actionDetail:
          'Menentukan objek pemotongan PPh 23 (jasa 2%) atau PPh 4(2) (sewa/konstruksi), menerbitkan bukti potong, dan memasukkan ke antrean jatuh tempo Term of Payment (TOP).',
        inputDocs: ['NPWP & SKB Pajak Vendor', 'Voucher AP'],
        outputArtifact: 'Daftar Pembayaran Mingguan & Bukti Potong Pajak',
      },
      {
        id: 'sop-fin-003-s3',
        stepNumber: 3,
        title: 'Otorisasi Dual-Approval Bank & Rekonsiliasi Kas Kecil (Imprest)',
        actor: 'Finance Manager & Direksi',
        sla: 'Setiap Hari Selasa / Jumat',
        actionDetail:
          'Otorisasi transfer perbankan dilakukan oleh minimal 2 penanda tangan (Maker-Checker-Approver). Dana kas kecil diisi ulang sesuai realisasi kuitansi (sistem Imprest) dan dihitung fisik mingguan.',
        inputDocs: ['Batch Pembayaran Bank', 'Rekap Kuitansi Petty Cash'],
        outputArtifact: 'Bukti Transfer Vendor & Berita Acara Opname Petty Cash',
      },
    ],
    kpiMetrics: [
      '100% pembayaran vendor telah melalui 3-Way Matching sebelum transfer.',
      '0% selisih fisik vs catatan buku kas kecil pada pemeriksaan mendadak.',
    ],
    exceptions:
      'Pembayaran uang muka vendor (DP) diperbolehkan maksimal 30%–50% sesuai kontrak sah dan jaminan bank/PO yang disetujui Direksi.',
  },
  {
    id: 'sop-fin-004',
    code: 'SOP-FIN-004',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Tutup Buku Bulanan (Monthly Closing), Rekonsiliasi & Pelaporan Pajak',
    category: 'FINANCE_ACCOUNTING',
    categoryLabel: 'Finance, Accounting & Payroll',
    ownerRole: 'Accounting & Tax Manager',
    crossDepartments: ['Gudang & Logistik', 'Sales', 'Payroll'],
    frequency: 'Bulanan (Tanggal 1–10)',
    slaTotal: '10 Hari Kerja Awal Bulan',
    objective:
      'Menghasilkan laporan keuangan bulanan (Laba Rugi, Neraca, Arus Kas) yang akurat dan tepat waktu sesuai SAK, serta memastikan seluruh kewajiban SPT Masa PPN dan PPh terpenuhi tanpa denda.',
    scope:
      'Cut-off transaksi akhir bulan, rekonsiliasi bank, rekonsiliasi persediaan & piutang, penyusunan laporan manajemen, dan pelaporan pajak CoreTax.',
    legalBasis: [
      'Standar Akuntansi Keuangan (SAK Indonesia / SAK ETAP)',
      'UU Ketentuan Umum dan Tata Cara Perpajakan (KUP) & Coretax DJP',
    ],
    rolesRaci: [
      { role: 'Senior Accountant', responsibility: 'R', note: 'Melakukan rekonsiliasi bank, jurnal penyesuaian (akrual/depresiasi), dan menyusun laporan keuangan.' },
      { role: 'Tax Specialist', responsibility: 'R', note: 'Menghitung ekualisasi PPN/PPh, menerbitkan e-Billing, dan melaporkan SPT Masa.' },
      { role: 'Finance Director / CFO', responsibility: 'A', note: 'Mereview varians laporan keuangan dan menyetujui tutup buku periode.' },
    ],
    steps: [
      {
        id: 'sop-fin-004-s1',
        stepNumber: 1,
        title: 'Cut-Off Transaksi & Rekonsiliasi Bank / Piutang / Persediaan',
        actor: 'Accounting & Gudang',
        sla: 'Tanggal 1–4 Bulan Berikutnya',
        actionDetail:
          'Menarik rekening koran seluruh bank, mencocokkan saldo kas, saldo piutang AR dengan Sales, serta nilai persediaan stok akhir bulan dengan Gudang.',
        inputDocs: ['Rekening Koran Bank', 'Laporan Stock Opname', 'Aging Piutang & Hutang'],
        outputArtifact: 'Kertas Kerja Rekonsiliasi Tervalidasi',
      },
      {
        id: 'sop-fin-004-s2',
        stepNumber: 2,
        title: 'Jurnal Penyesuaian, Depresiasi Aset & Kunci Periode Akuntansi',
        actor: 'Senior Accountant',
        sla: 'Tanggal 5–7',
        actionDetail:
          'Mencatat biaya dibayar di muka, akrual payroll/listrik, penyusutan aset tetap GA/IT, lalu mengunci periode buku agar tidak berubah.',
        inputDocs: ['Daftar Aset Tetap', 'Rekap Akrual & Payroll'],
        outputArtifact: 'Draf Laba Rugi, Neraca & Arus Kas',
      },
      {
        id: 'sop-fin-004-s3',
        stepNumber: 3,
        title: 'Review Manajemen & Pelaporan SPT Masa PPN / PPh',
        actor: 'Accounting Manager & Tax',
        sla: 'Maks. Tanggal 10 (Laporan) / Tanggal 20–Akhir Bulan (SPT)',
        actionDetail:
          'Menyajikan laporan keuangan final kepada Direksi beserta analisis rasio keuangan, lalu menuntaskan penyetoran dan pelaporan SPT Masa PPh 21/23/25 dan PPN.',
        inputDocs: ['Laporan Keuangan Final', 'Rekap Faktur Pajak & Bukti Potong'],
        outputArtifact: 'Laporan Keuangan Sah & Bukti Penerimaan Elektronik (BPE) Pajak',
      },
    ],
    kpiMetrics: [
      'Laporan keuangan bulanan final tersedia paling lambat tanggal 10 setiap bulan.',
      '0 keterlambatan atau denda administrasi pelaporan pajak bulanan.',
    ],
    exceptions:
      'Pembukaan kembali periode buku yang sudah terkunci (re-open period) wajib persetujuan tertulis Finance Director dengan jejak audit.',
  },

  // LEGAL & COMPLIANCE (3 SOPs)
  {
    id: 'sop-leg-001',
    code: 'SOP-LEG-001',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Review Kontrak Bisnis (Vendor/Klien), Perjanjian Kerahasiaan (NDA) & MoU',
    category: 'LEGAL_COMPLIANCE',
    categoryLabel: 'Legal & Kepatuhan',
    ownerRole: 'Corporate Legal Manager',
    crossDepartments: ['Sales & Marketing', 'Procurement', 'IT', 'Direksi'],
    frequency: 'Sesuai Kebutuhan Kerja Sama',
    slaTotal: '3–5 Hari Kerja',
    objective:
      'Melindungi kepentingan hukum perusahaan dalam setiap kerja sama komersial (klien, vendor, mitra strategis) dengan memitigasi risiko klausul wanprestasi, penalti, HKI, dan penyelesaian sengketa.',
    scope:
      'Seluruh draf kontrak komersial, SLA layanan, NDA (Non-Disclosure Agreement), MoU, dan Addendum perjanjian.',
    legalBasis: [
      'Kitab Undang-Undang Hukum Perdata (KUHPerdata Pasal 1320 & 1338)',
      'UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (Klausul Pemrosesan Data/DPA)',
    ],
    rolesRaci: [
      { role: 'Divisi Pemohon (Sales/Proc)', responsibility: 'R', note: 'Mengisi Legal Request Form berisi nilai kontrak, ruang lingkup komersial, dan jadwal.' },
      { role: 'Corporate Legal', responsibility: 'R', note: 'Meninjau klausul hukum, melakukan redlining negosiasi, dan menerbitkan Legal Clearance.' },
      { role: 'Direksi Berwenang', responsibility: 'A', note: 'Menandatangani perjanjian berdasarkan akta anggaran dasar perusahaan.' },
    ],
    steps: [
      {
        id: 'sop-leg-001-s1',
        stepNumber: 1,
        title: 'Pengajuan Request Review Kontrak & Penandatanganan NDA Awal',
        actor: 'Divisi Pemohon & Legal',
        sla: '1 Hari Kerja',
        actionDetail:
          'Sebelum bertukar data sensitif atau harga dengan calon mitra, pemohon mengajukan NDA standar perusahaan dan menyerahkan draf perjanjian beserta latar belakang bisnisnya.',
        inputDocs: ['Form Permintaan Legal', 'Profil Legalitas Mitra (NIB/NPWP/Akta)'],
        outputArtifact: 'NDA Aktif & Tiket Review Kontrak',
      },
      {
        id: 'sop-leg-001-s2',
        stepNumber: 2,
        title: 'Pemeriksaan Klausul Risiko, Pajak & Pelindungan Data (Redlining)',
        actor: 'Corporate Legal',
        sla: '2–3 Hari Kerja',
        actionDetail:
          'Memeriksa batas tanggung jawab (limitation of liability), force majeure, terminasi, HKI, klausul kerahasiaan data pribadi, serta pilihan forum hukum (PN / BANI).',
        inputDocs: ['Draf Kontrak Mitra', 'Checklist Risiko Kontrak'],
        outputArtifact: 'Draf Redline Final & Ringkasan Risiko Hukum',
        decisionRule: 'Klausul ganti rugi tak terbatas (unlimited liability) atau pembayaran penalti sepihak wajib ditolak/dinegosiasikan ulang.',
      },
      {
        id: 'sop-leg-001-s3',
        stepNumber: 3,
        title: 'Persetujuan Legal Clearance, Penandatanganan & Pengarsipan Register',
        actor: 'Legal & Direksi',
        sla: '1 Hari Kerja',
        actionDetail:
          'Setelah disepakati para pihak, Legal memberikan cap/persetujuan final untuk ditandatangani Direksi berwenang bermeterai, lalu mencatat tanggal berakhir di register kontrak.',
        inputDocs: ['Final Clean Draft', 'Materai & Akta Kewenangan Direksi'],
        outputArtifact: 'Kontrak Sah Tertandatangani & Pengingat H-60 Perpanjangan',
      },
    ],
    kpiMetrics: [
      '100% perjanjian bernilai > Rp 25 juta melalui review Legal sebelum ditandatangani.',
      'SLA review NDA standar ≤ 1 hari kerja; kontrak komersial ≤ 4 hari kerja.',
    ],
    exceptions:
      'Kontrak standar perusahaan tanpa perubahan klausul hukum sama sekali dapat langsung diproses oleh divisi terkait menggunakan template resmi yang telah disahkan Legal.',
  },
  {
    id: 'sop-leg-002',
    code: 'SOP-LEG-002',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Pengesahan Peraturan Perusahaan (e-PP/PKB) & Perizinan OSS RBA',
    category: 'LEGAL_COMPLIANCE',
    categoryLabel: 'Legal & Kepatuhan',
    ownerRole: 'Corporate Legal & Compliance',
    crossDepartments: ['HR Operations', 'General Affairs', 'Direksi'],
    frequency: 'Setiap 2 Tahun (PP) / Triwulanan (LKPM OSS)',
    slaTotal: '14–30 Hari Kerja',
    objective:
      'Memastikan legalitas operasional perusahaan selalu sah dan terkini: pengesahan/perpanjangan Peraturan Perusahaan (PP) di Disnaker setiap 2 tahun, NIB/izin usaha OSS RBA, serta laporan berkala LKPM & WLKP.',
    scope:
      'Penyusunan dan pembaruan PP/PKB, pelaporan Wajib Lapor Ketenagakerjaan (WLKP), serta pemenuhan perizinan berusaha berbasis risiko (OSS RBA).',
    legalBasis: [
      'UU No. 27 Tahun 2026 & Permenaker No. 28 Tahun 2014 (Tata Cara Pembuatan & Pengesahan PP/PKB via pppkb.kemnaker.go.id; Wajib bagi ≥ 10 pekerja)',
      'UU No. 7 Tahun 1981 & Permenaker No. 18/2017 (Wajib Lapor Ketenagakerjaan di Perusahaan / WLKP Online)',
      'Permenaker No. 1 Tahun 2017 (Struktur & Skala Upah / SUSU) & PP No. 5 Tahun 2021 (OSS RBA)',
    ],
    rolesRaci: [
      { role: 'Corporate Legal & HR Legal', responsibility: 'R', note: 'Memperbarui pasal Peraturan Perusahaan, menyiapkan lampiran Berita Acara Pekerja, dan mengajukan ke portal pppkb.kemnaker.go.id.' },
      { role: 'Perwakilan Karyawan / Serikat', responsibility: 'C', note: 'Memberikan saran dan pertimbangan tertulis terhadap draf Peraturan Perusahaan (Pasal 4–5 Permenaker 28/2014).' },
      { role: 'Direksi / Penanggung Jawab Usaha', responsibility: 'A', note: 'Menandatangani naskah PP, Surat Permohonan Pengesahan, serta pernyataan SUSU dan laporan LKPM.' },
    ],
    steps: [
      {
        id: 'sop-leg-002-s1',
        stepNumber: 1,
        title: 'Audit Regulasi, Penyusunan Naskah PP & Berita Acara Saran Pekerja',
        actor: 'HR Legal & Corporate Legal',
        sla: 'H-60 sebelum masa berlaku PP habis',
        actionDetail:
          'Menyelaraskan draf 11 Bab Peraturan Perusahaan (BAB I–XI) dengan UU No. 27/2026 dan Permenaker No. 28/2014, menyampaikan draf kepada wakil pekerja/serikat paling lambat 14 hari kerja, serta menuangkan hasilnya ke dalam Berita Acara Saran dan Pertimbangan Pekerja.',
        inputDocs: ['Naskah PP 11 Bab', 'Regulasi Ketenagakerjaan Terbaru', 'Daftar Wakil Pekerja'],
        outputArtifact: 'Naskah Final PP & Berita Acara Saran Pertimbangan Wakil Pekerja',
        linkedRoute: { label: 'Buka Draf & PDF Kemnaker PP', href: '/legal/peraturan-perusahaan' },
      },
      {
        id: 'sop-leg-002-s2',
        stepNumber: 2,
        title: 'Upload Pengesahan PP di pppkb.kemnaker.go.id & Pembaruan WLKP/SUSU',
        actor: 'HR Legal',
        sla: 'Maks. 30 Hari Kerja (proses verifikasi Kemnaker/Disnaker)',
        actionDetail:
          'Mengunggah Paket PDF Naskah PP, Surat Permohonan Pengesahan, Berita Acara Konsultasi Pekerja, Nomor WLKP Online aktif, serta Surat Pernyataan Struktur dan Skala Upah (SUSU) & bukti BPJS ke portal resmi pppkb.kemnaker.go.id.',
        inputDocs: ['Paket PDF Naskah PP Kemnaker', 'Bukti WLKP Online', 'Pernyataan SUSU & BPJS'],
        outputArtifact: 'SK Pengesahan Peraturan Perusahaan (Berlaku 2 Tahun)',
      },
      {
        id: 'sop-leg-002-s3',
        stepNumber: 3,
        title: 'Monitoring Izin OSS RBA, LKPM Triwulanan & Sosialisasi Internal',
        actor: 'Legal & GA Compliance',
        sla: 'H+14 Pasca SK Terbit / Triwulanan',
        actionDetail:
          'Membagikan salinan Peraturan Perusahaan yang telah disahkan kepada seluruh karyawan (hardcopy/intranet) serta melaporkan LKPM OSS RBA setiap triwulan.',
        inputDocs: ['SK Pengesahan PP', 'Data Realisasi Investasi Triwulanan'],
        outputArtifact: 'Bukti Sosialisasi PP & Tanda Terima LKPM',
      },
    ],
    kpiMetrics: [
      '0 keterlambatan perpanjangan SK Peraturan Perusahaan dan perizinan OSS RBA.',
      '100% karyawan baru menerima salinan atau akses digital PP pada Hari-1.',
    ],
    exceptions:
      'Apabila telah terbentuk Serikat Pekerja yang mewakili mayoritas pekerja, penyusunan Peraturan Perusahaan dialihkan menjadi perundingan Perjanjian Kerja Bersama (PKB).',
  },
  {
    id: 'sop-leg-003',
    code: 'SOP-LEG-003',
    version: 'Rev. 2.0',
    effectiveDate: '28 Oktober 2026',
    title: 'Kepatuhan Pelindungan Data Pribadi (UU PDP) & Permintaan Subjek Data',
    category: 'LEGAL_COMPLIANCE',
    categoryLabel: 'Legal & Kepatuhan',
    ownerRole: 'Data Protection Officer (DPO) / Legal',
    crossDepartments: ['IT Security', 'HR Operations', 'Customer Service', 'Marketing'],
    frequency: 'Berkala & Saat Ada Permintaan/Insiden Data',
    slaTotal: '3×24 Jam (Insiden) / 14 Hari Kerja (Permintaan Hak)',
    objective:
      'Memastikan pemrosesan data pribadi karyawan, pelamar, dan pelanggan mematuhi prinsip sah, transparan, minimal, serta memenuhi tenggat notifikasi UU No. 27 Tahun 2022 apabila terjadi kegagalan pelindungan data.',
    scope:
      'Pengumpulan data KTP/NPWP/rekening/kesehatan karyawan & kandidat, data pelanggan CRM, persetujuan (consent), retensi arsip, dan respons permintaan akses/penghapusan data.',
    legalBasis: [
      'UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (Pasal 16, Pasal 39, Pasal 46 Notifikasi 3×24 Jam)',
      'ISO/IEC 27701 (Privacy Information Management System)',
    ],
    rolesRaci: [
      { role: 'DPO / Corporate Legal', responsibility: 'A', note: 'Mengawasi kepatuhan UU PDP, memproses permintaan subjek data, dan melapor ke otoritas bila terjadi pelanggaran.' },
      { role: 'IT Security', responsibility: 'R', note: 'Menerapkan enkripsi, kontrol akses berbasis peran (RBAC), dan audit log data.' },
      { role: 'HR & Marketing', responsibility: 'R', note: 'Memastikan pemberitahuan privasi dan persetujuan eksplisit tercantum pada formulir rekrutmen/CRM.' },
    ],
    steps: [
      {
        id: 'sop-leg-003-s1',
        stepNumber: 1,
        title: 'Inventarisasi Pemrosesan Data (ROPA) & Persetujuan Eksplisit',
        actor: 'DPO, HR & Marketing',
        sla: 'Audit Setiap 6 Bulan',
        actionDetail:
          'Memetakan jenis data pribadi yang dikumpulkan (termasuk data sensitif seperti rekam medis/biometrik presensi), tujuan sah pemrosesan, dan masa retensi penyimpanan.',
        inputDocs: ['Record of Processing Activities (ROPA)', 'Formulir Privacy Notice'],
        outputArtifact: 'Register ROPA Terkini & Klausul Consent Sah',
      },
      {
        id: 'sop-leg-003-s2',
        stepNumber: 2,
        title: 'Penanganan Permintaan Hak Subjek Data (Akses, Koreksi, Hapus)',
        actor: 'DPO & Pemilik Sistem (HR/IT/CS)',
        sla: 'Maks. 3×24 Jam (Koreksi) / 14 Hari Kerja',
        actionDetail:
          'Memverifikasi identitas pemohon (karyawan, mantan pelamar, atau pelanggan), mengevaluasi kewajiban retensi hukum (misal arsip pajak/ketenagakerjaan), lalu mengeksekusi pembaruan atau penghapusan data.',
        inputDocs: ['Permintaan Subjek Data', 'Verifikasi Identitas Pemohon'],
        outputArtifact: 'Berita Acara Pemenuhan Hak Subjek Data',
        decisionRule: 'Data slip gaji atau bukti potong pajak tetap wajib disimpan sesuai jangka waktu retensi UU Perpajakan (minimal 10 tahun) meskipun karyawan telah berhenti.',
      },
      {
        id: 'sop-leg-003-s3',
        stepNumber: 3,
        title: 'Protokol Kegagalan Pelindungan Data Pribadi (Notifikasi 3×24 Jam)',
        actor: 'DPO & IT Security',
        sla: 'Maks. 3×24 Jam sejak diketahui',
        actionDetail:
          'Jika terjadi kebocoran data pribadi, DPO dan IT Security segera melakukan isolasi sistem dan menyampaikan pemberitahuan tertulis berisi data terdampak serta langkah mitigasi kepada Subjek Data dan Lembaga PDP paling lambat 3×24 jam.',
        inputDocs: ['Laporan Insiden Keamanan IT', 'Daftar Subjek Data Terdampak'],
        outputArtifact: 'Notifikasi Resmi 3×24 Jam & Laporan Remediasi',
      },
    ],
    kpiMetrics: [
      '100% pemenuhan permintaan koreksi/penghapusan data selesai dalam batas waktu UU PDP.',
      '0 temuan pengumpulan data sensitif tanpa dasar hukum atau pemberitahuan privasi.',
    ],
    exceptions:
      'Permintaan pengungkapan data pribadi dari aparat penegak hukum wajib melalui verifikasi surat perintah resmi oleh Corporate Legal.',
  },
];

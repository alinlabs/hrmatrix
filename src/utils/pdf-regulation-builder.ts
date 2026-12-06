import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  CompanyRegulationChapter,
  PpDocumentConfig,
} from '../pages/regulasi/types';
import {
  COMPANY_REGULATION_DATA,
  PP_KEMNAKER_CHECKLIST,
} from '../data/catalogs/regulasi/company-regulation-data';
import { applyA4RunningChrome } from './pdf-generator';

function formatIdDate(dateStr?: string): string {
  if (!dateStr) return '-';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
}

function getFullCompanyName(config: PpDocumentConfig): string {
  const cleanName = (config.companyName || 'PERUSAHAAN').trim();
  const cleanEntity = (config.legalEntity || '').trim();
  if (
    cleanEntity &&
    !cleanName.toUpperCase().startsWith(cleanEntity.toUpperCase())
  ) {
    return `${cleanEntity} ${cleanName}`.toUpperCase();
  }
  return cleanName.toUpperCase();
}

function drawCompanyLetterhead(
  doc: jsPDF,
  config: PpDocumentConfig,
  marginX: number,
  startY: number
): number {
  const pageWidth = 210;
  const maxWidth = pageWidth - marginX * 2;
  const companyFullName = getFullCompanyName(config);
  let y = startY;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text(companyFullName, pageWidth / 2, y, { align: 'center' });
  y += 4.6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(71, 85, 105);
  const addrText = [config.address, config.city].filter(Boolean).join(', ');
  if (addrText) {
    const addrLines: string[] = doc.splitTextToSize(addrText, maxWidth);
    doc.text(addrLines, pageWidth / 2, y, { align: 'center' });
    y += addrLines.length * 3.7;
  }

  const metaLine = [
    config.phone ? `Telp: ${config.phone}` : '',
    config.email ? `Email: ${config.email}` : '',
    config.nib ? `NIB: ${config.nib}` : '',
    config.wlkpNumber ? `WLKP: ${config.wlkpNumber}` : '',
  ]
    .filter(Boolean)
    .join('  |  ');
  if (metaLine) {
    doc.text(metaLine, pageWidth / 2, y, { align: 'center' });
    y += 4;
  }

  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.75);
  doc.line(marginX, y, pageWidth - marginX, y);
  doc.setLineWidth(0.25);
  doc.line(marginX, y + 1.2, pageWidth - marginX, y + 1.2);
  return y + 7.5;
}

/**
 * Membangun PDF Peraturan Perusahaan (PP) A4 beresolusi vektor penuh
 * sesuai standar pengesahan Kementerian Ketenagakerjaan RI (Permenaker No. 28/2014 & UU No. 27/2026).
 */
export function buildCompanyRegulationPdf(
  config: PpDocumentConfig,
  chapters: CompanyRegulationChapter[] = COMPANY_REGULATION_DATA,
  singleChapter?: CompanyRegulationChapter | null
): Uint8Array {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = 210;
  const marginX = 20;
  const maxWidth = pageWidth - marginX * 2;
  const topContinuationY = 22;
  const bottomLimitY = 274;
  const lineH = 4.35;
  const companyFullName = getFullCompanyName(config);
  const estabDateText = formatIdDate(config.establishmentDate);
  const estabYear = new Date(config.establishmentDate || Date.now()).getFullYear() || 2026;

  // =========================================================================
  // MODE BAB TUNGGAL (DARI DETAIL BAB)
  // =========================================================================
  if (config.exportMode === 'chapter_only' && singleChapter) {
    let y = drawCompanyLetterhead(doc, config, marginX, 17);

    const ensureSpace = (neededMm: number) => {
      if (y + neededMm > bottomLimitY) {
        doc.addPage();
        y = topContinuationY;
      }
    };

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(15, 23, 42);
    doc.text('KUTIPAN RESMI PERATURAN PERUSAHAAN', pageWidth / 2, y, { align: 'center' });
    y += 5;

    doc.setFontSize(10.2);
    doc.setTextColor(30, 58, 138);
    const chLines: string[] = doc.splitTextToSize(
      `${singleChapter.chapterNumber}: ${singleChapter.title}`,
      maxWidth
    );
    doc.text(chLines, pageWidth / 2, y, { align: 'center' });
    y += chLines.length * 4.5 + 2;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.6);
    doc.setTextColor(71, 85, 105);
    const descLines: string[] = doc.splitTextToSize(singleChapter.description, maxWidth);
    doc.text(descLines, marginX, y);
    y += descLines.length * 4 + 5;

    for (const art of singleChapter.articles) {
      ensureSpace(24);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.8);
      doc.setTextColor(15, 23, 42);
      doc.text(`PASAL ${art.number}`, pageWidth / 2, y, { align: 'center' });
      y += 4.3;

      doc.setFontSize(9.2);
      doc.setTextColor(30, 58, 138);
      const artTitleLines: string[] = doc.splitTextToSize(art.title.toUpperCase(), maxWidth - 10);
      doc.text(artTitleLines, pageWidth / 2, y, { align: 'center' });
      y += artTitleLines.length * 4.1 + 1.5;

      const paragraphs = art.content.split('\n');
      for (const rawLine of paragraphs) {
        const trimmedEnd = rawLine.trimEnd();
        if (!trimmedEnd.trim()) {
          y += 1.6;
          continue;
        }
        const extraIndent = /^\s{2,}[a-z]\./i.test(trimmedEnd) ? 6 : 0;
        const cleanText = trimmedEnd.trimStart();
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.1);
        doc.setTextColor(30, 41, 59);
        const wrapped: string[] = doc.splitTextToSize(cleanText, maxWidth - extraIndent);
        for (const wLine of wrapped) {
          ensureSpace(lineH + 0.8);
          doc.text(wLine, marginX + extraIndent, y);
          y += lineH;
        }
        y += 0.9;
      }

      if (art.legalReference) {
        ensureSpace(8);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8.0);
        doc.setTextColor(100, 116, 139);
        const refLines: string[] = doc.splitTextToSize(
          `Rujukan Hukum: ${art.legalReference}`,
          maxWidth
        );
        doc.text(refLines, marginX, y);
        y += refLines.length * 3.8 + 3;
      } else {
        y += 3;
      }
    }

    applyA4RunningChrome(doc, {
      leftFooterText: `Peraturan Perusahaan • ${companyFullName} • ${singleChapter.chapterNumber}`,
      runningHeaderLeft: `${companyFullName} — PERATURAN PERUSAHAAN`,
      runningHeaderRight: `${singleChapter.chapterNumber}`,
      marginX,
      skipHeaderOnFirstPage: true,
    });

    return new Uint8Array(doc.output('arraybuffer'));
  }

  // =========================================================================
  // MODE LENGKAP SIAP UPLOAD KEMNAKER (COVER + KATA PENGANTAR + TOC + BAB I-XI + PENGESAHAN)
  // =========================================================================

  // --- HALAMAN 1: SAMPUL RESMI (COVER PAGE) ---
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(1.0);
  doc.rect(14, 14, 182, 269, 'D');
  doc.setLineWidth(0.3);
  doc.rect(16.5, 16.5, 177, 264, 'D');

  let cy = 44;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(71, 85, 105);
  doc.text('NASKAH RESMI', pageWidth / 2, cy, { align: 'center' });
  cy += 11;

  doc.setFontSize(22);
  doc.setTextColor(15, 23, 42);
  doc.text('PERATURAN PERUSAHAAN', pageWidth / 2, cy, { align: 'center' });
  cy += 8;

  doc.setFontSize(10.5);
  doc.setTextColor(30, 58, 138);
  doc.text('(COMPANY REGULATIONS)', pageWidth / 2, cy, { align: 'center' });
  cy += 14;

  doc.setDrawColor(30, 58, 138);
  doc.setLineWidth(0.9);
  doc.line(65, cy, 145, cy);
  cy += 18;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(15, 23, 42);
  const coverNameLines: string[] = doc.splitTextToSize(companyFullName, 145);
  doc.text(coverNameLines, pageWidth / 2, cy, { align: 'center' });
  cy += coverNameLines.length * 6.5 + 4;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  const coverAddrLines: string[] = doc.splitTextToSize(
    [config.address, config.city].filter(Boolean).join(', '),
    140
  );
  doc.text(coverAddrLines, pageWidth / 2, cy, { align: 'center' });
  cy += coverAddrLines.length * 4.5 + 16;

  // Kotak Identitas Legalitas Usaha pada Cover
  autoTable(doc, {
    startY: cy,
    margin: { left: 32, right: 32 },
    theme: 'grid',
    styles: {
      fontSize: 8.6,
      cellPadding: { top: 2.5, right: 3.5, bottom: 2.5, left: 3.5 },
      textColor: [30, 41, 59],
      lineColor: [203, 213, 225],
      lineWidth: 0.25,
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 52, fillColor: [248, 250, 252], textColor: [51, 65, 85] },
      1: { cellWidth: 94 },
    },
    body: [
      ['Nama Badan Usaha', companyFullName],
      ['Nomor Induk Berusaha (NIB)', config.nib || '-'],
      ['No. Wajib Lapor (WLKP)', config.wlkpNumber || '-'],
      ['Bidang Usaha / KBLI', config.businessField || '-'],
      ['Jumlah Pekerja Saat Ini', `${config.employeeCount || 0} Orang`],
      ['Dasar Hukum Utama', 'UU No. 27/2026 & Permenaker No. 28/2014'],
      ['Masa Berlaku Pengesahan', '2 (Dua) Tahun sejak disahkan instansi berwenang'],
    ],
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `DITETAPKAN DI ${(config.city || 'JAKARTA').toUpperCase()}`,
    pageWidth / 2,
    248,
    { align: 'center' }
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(71, 85, 105);
  doc.text(`Periode Berlaku ${estabYear} – ${estabYear + 2}`, pageWidth / 2, 254, {
    align: 'center',
  });
  doc.text(`Tanggal Penetapan: ${estabDateText}`, pageWidth / 2, 260, {
    align: 'center',
  });

  // --- HALAMAN 2: KATA PENGANTAR & DASAR PENETAPAN ---
  doc.addPage();
  let y = drawCompanyLetterhead(doc, config, marginX, 17);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(15, 23, 42);
  doc.text('KATA PENGANTAR & PERNYATAAN KONSULTASI', pageWidth / 2, y, { align: 'center' });
  y += 8;

  const workerConsultText = config.hasLaborUnion
    ? `melalui perundingan dan saran pertimbangan bersama Pengurus Serikat Pekerja ${config.laborUnionName || companyFullName}`
    : `setelah dimintakan saran dan pertimbangan dari wakil Pekerja ${companyFullName} (dikarenakan belum terbentuk Serikat Pekerja/Serikat Buruh di perusahaan)`;

  const prefaceParagraphs = [
    `Dengan mengucap syukur ke hadirat Tuhan Yang Maha Esa, Manajemen ${companyFullName} menerbitkan naskah Peraturan Perusahaan (PP) sebagai pedoman resmi mengenai syarat-syarat kerja, hak dan kewajiban antara Perusahaan dan Pekerja, tata tertib kerja, sistem pengupahan, jaminan sosial, keselamatan dan kesehatan kerja (K3), serta prosedur penyelesaian perselisihan hubungan industrial.`,
    `Peraturan Perusahaan ini disusun dengan mengacu pada Undang-Undang Nomor 27 Tahun 2026 tentang Pelindungan Ketenagakerjaan, Peraturan Menteri Ketenagakerjaan Nomor 28 Tahun 2014 tentang Tata Cara Pembuatan dan Pengesahan Peraturan Perusahaan serta Pembuatan dan Pendaftaran Perjanjian Kerja Bersama, Undang-Undang Nomor 21 Tahun 2000, Undang-Undang Nomor 2 Tahun 2004, Undang-Undang Nomor 1 Tahun 1970, Undang-Undang Nomor 24 Tahun 2011, serta peraturan pelaksana yang berlaku.`,
    `Dalam penyusunannya, naskah ini telah disusun ${workerConsultText} sesuai ketentuan Pasal 4 dan Pasal 5 Permenaker No. 28 Tahun 2014 guna mewujudkan hubungan industrial yang harmonis, dinamis, berkeadilan, dan bermartabat.`,
    `Peraturan Perusahaan ini berlaku mengikat selama 2 (dua) tahun sejak tanggal disahkan oleh ${config.submissionAuthority || 'Kementerian Ketenagakerjaan RI / Dinas Ketenagakerjaan Setempat'}, dan wajib disosialisasikan serta dibagikan salinannya kepada seluruh Pekerja paling lambat 14 (empat belas) hari kerja setelah pengesahan diterima.`,
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.4);
  doc.setTextColor(30, 41, 59);
  for (const para of prefaceParagraphs) {
    const lines: string[] = doc.splitTextToSize(para, maxWidth);
    doc.text(lines, marginX, y);
    y += lines.length * 4.5 + 3.5;
  }

  y += 6;
  doc.text(`${config.city}, ${estabDateText}`, pageWidth - marginX, y, { align: 'right' });
  y += 5.5;
  doc.setFont('helvetica', 'bold');
  doc.text(companyFullName, pageWidth - marginX, y, { align: 'right' });
  y += 18;
  doc.text(config.directorName || 'Pimpinan Perusahaan', pageWidth - marginX, y, { align: 'right' });
  y += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(config.directorPosition || 'Direktur Utama', pageWidth - marginX, y, {
    align: 'right',
  });

  // --- HALAMAN 3: DAFTAR ISI (DIISI SETELAH NOMOR HALAMAN BAB DIKETAHUI) ---
  doc.addPage();
  const tocPageNumber = doc.getCurrentPageInfo().pageNumber;

  // --- HALAMAN 4 dst: BATANG TUBUH PERATURAN PERUSAHAAN (BAB I - BAB XI) ---
  doc.addPage();
  y = topContinuationY;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > bottomLimitY) {
      doc.addPage();
      y = topContinuationY;
    }
  };

  const tocEntries: { chapter: string; title: string; articles: string; page: number }[] = [];

  chapters.forEach((chapter, chIndex) => {
    if (chIndex > 0) {
      ensureSpace(40);
      y += 3;
    }

    const chapterPage = doc.getCurrentPageInfo().pageNumber;
    const firstP = chapter.articles[0]?.number;
    const lastP = chapter.articles[chapter.articles.length - 1]?.number;
    const articleRange =
      firstP !== undefined
        ? lastP !== undefined && lastP !== firstP
          ? `Pasal ${firstP} – ${lastP}`
          : `Pasal ${firstP}`
        : `${chapter.articles.length} Pasal`;

    tocEntries.push({
      chapter: chapter.chapterNumber,
      title: chapter.title,
      articles: articleRange,
      page: chapterPage,
    });

    // Chapter Header Banner
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    const titleLines: string[] = doc.splitTextToSize(chapter.title.toUpperCase(), maxWidth - 10);
    const boxHeight = 11 + titleLines.length * 4.2;
    ensureSpace(boxHeight + 18);

    doc.rect(marginX, y, maxWidth, boxHeight, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 58, 138);
    doc.text(chapter.chapterNumber.toUpperCase(), pageWidth / 2, y + 5.5, { align: 'center' });

    doc.setFontSize(10.0);
    doc.setTextColor(15, 23, 42);
    doc.text(titleLines, pageWidth / 2, y + 10.5, { align: 'center' });
    y += boxHeight + 5;

    for (const art of chapter.articles) {
      ensureSpace(24);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(`PASAL ${art.number}`, pageWidth / 2, y, { align: 'center' });
      y += 4.2;

      doc.setFontSize(9.0);
      doc.setTextColor(30, 58, 138);
      const artTitleLines: string[] = doc.splitTextToSize(art.title.toUpperCase(), maxWidth - 12);
      doc.text(artTitleLines, pageWidth / 2, y, { align: 'center' });
      y += artTitleLines.length * 4.0 + 1.5;

      const paragraphs = art.content.split('\n');
      for (const rawLine of paragraphs) {
        const trimmedEnd = rawLine.trimEnd();
        if (!trimmedEnd.trim()) {
          y += 1.5;
          continue;
        }
        const extraIndent = /^\s{2,}[a-z]\./i.test(trimmedEnd) ? 6 : 0;
        const cleanText = trimmedEnd.trimStart();
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.0);
        doc.setTextColor(30, 41, 59);
        const wrapped: string[] = doc.splitTextToSize(cleanText, maxWidth - extraIndent);
        for (const wLine of wrapped) {
          ensureSpace(lineH + 0.8);
          doc.text(wLine, marginX + extraIndent, y);
          y += lineH;
        }
        y += 0.8;
      }
      y += 2.5;
    }
  });

  // --- LEMBAR PENGESAHAN RESMI (3 PIHAK: PENGUSAHA, WAKIL PEKERJA, DISNAKER/KEMNAKER) ---
  doc.addPage();
  const approvalPage = doc.getCurrentPageInfo().pageNumber;
  tocEntries.push({
    chapter: 'PENUTUP',
    title: 'LEMBAR PENGESAHAN PENGUSAHA, WAKIL PEKERJA & INSTANSI KETENAGAKERJAAN',
    articles: 'TTD Resmi',
    page: approvalPage,
  });

  y = 22;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('LEMBAR PENGESAHAN PERATURAN PERUSAHAAN', pageWidth / 2, y, { align: 'center' });
  y += 5;
  doc.setFontSize(9.5);
  doc.setTextColor(30, 58, 138);
  doc.text(companyFullName, pageWidth / 2, y, { align: 'center' });
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.0);
  doc.setTextColor(30, 41, 59);
  const approvalIntro = `Peraturan Perusahaan ini telah disusun bersama dengan memperhatikan saran dan pertimbangan wakil Pekerja serta sesuai ketentuan Undang-Undang Nomor 27 Tahun 2026 tentang Pelindungan Ketenagakerjaan dan Peraturan Menteri Ketenagakerjaan Nomor 28 Tahun 2014.`;
  const appIntroLines: string[] = doc.splitTextToSize(approvalIntro, maxWidth);
  doc.text(appIntroLines, marginX, y);
  y += appIntroLines.length * 4.3 + 5;

  doc.setFont('helvetica', 'bold');
  doc.text(`Ditetapkan di ${config.city}, pada tanggal ${estabDateText}`, pageWidth / 2, y, {
    align: 'center',
  });
  y += 9;

  // Baris 1 TTD: Pengusaha & 2 Perwakilan Pekerja
  const colLeftX = marginX + 40;
  const colRightX = pageWidth - marginX - 40;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.0);
  doc.text('PIHAK PENGUSAHA / PERUSAHAAN', colLeftX, y, { align: 'center' });
  doc.text(
    config.hasLaborUnion ? 'PENGURUS SERIKAT PEKERJA' : 'PERWAKILAN PEKERJA',
    colRightX,
    y,
    { align: 'center' }
  );
  y += 4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(71, 85, 105);
  doc.text(companyFullName, colLeftX, y, { align: 'center', maxWidth: 74 });
  doc.text(
    config.hasLaborUnion ? config.laborUnionName || 'Serikat Pekerja Perusahaan' : 'Wakil Pekerja I & II',
    colRightX,
    y,
    { align: 'center', maxWidth: 74 }
  );

  // Kotak Materai & TTD
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.25);
  doc.rect(colLeftX - 12, y + 4.5, 24, 11.5, 'D');
  doc.setFontSize(7);
  doc.text('MATERAI', colLeftX, y + 9.2, { align: 'center' });
  doc.text('Rp 10.000,-', colLeftX, y + 12.8, { align: 'center' });

  y += 22;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.0);
  doc.setTextColor(15, 23, 42);
  doc.text(config.directorName || 'Direktur Utama', colLeftX, y, { align: 'center' });
  doc.text(config.workerRep1Name || 'Wakil Pekerja 1', colRightX, y, { align: 'center' });

  doc.setDrawColor(51, 65, 85);
  doc.line(colLeftX - 30, y + 1.2, colLeftX + 30, y + 1.2);
  doc.line(colRightX - 30, y + 1.2, colRightX + 30, y + 1.2);

  y += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.0);
  doc.setTextColor(71, 85, 105);
  doc.text(config.directorPosition || 'Direktur Utama', colLeftX, y, { align: 'center' });
  doc.text(config.workerRep1Role || 'Perwakilan Pekerja', colRightX, y, {
    align: 'center',
    maxWidth: 76,
  });

  if (config.workerRep2Name) {
    y += 16;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.0);
    doc.setTextColor(15, 23, 42);
    doc.text(config.workerRep2Name, colRightX, y, { align: 'center' });
    doc.line(colRightX - 30, y + 1.2, colRightX + 30, y + 1.2);
    y += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.0);
    doc.setTextColor(71, 85, 105);
    doc.text(config.workerRep2Role || 'Perwakilan Pekerja II', colRightX, y, {
      align: 'center',
      maxWidth: 76,
    });
  }

  // Kotak Pengesahan Instansi Ketenagakerjaan (Disnaker / Kemnaker)
  y = Math.max(y + 14, 178);
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.35);
  doc.roundedRect(marginX, y, maxWidth, 72, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.6);
  doc.setTextColor(15, 23, 42);
  doc.text(
    'KOLOM PENGESAHAN INSTANSI KETENAGAKERJAAN',
    pageWidth / 2,
    y + 8,
    { align: 'center' }
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  doc.setTextColor(51, 65, 85);
  doc.text(
    config.submissionAuthority || 'Kementerian Ketenagakerjaan RI / Dinas Ketenagakerjaan Setempat',
    pageWidth / 2,
    y + 13.5,
    { align: 'center' }
  );

  doc.setFontSize(8.6);
  doc.text('Nomor Keputusan Pengesahan   : ....................................................................................', marginX + 10, y + 23);
  doc.text('Tanggal Disahkan                      : ....................................................................................', marginX + 10, y + 29);
  doc.text('Masa Berlaku (2 Tahun)             : ................................. s/d ....................................', marginX + 10, y + 35);

  doc.setFont('helvetica', 'bold');
  doc.text('Pejabat Yang Mengesahkan,', pageWidth / 2, y + 45, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.text('( ............................................................ )', pageWidth / 2, y + 63, {
    align: 'center',
  });
  doc.setFontSize(7.8);
  doc.setTextColor(100, 116, 139);
  doc.text('NIP / Stempel Resmi Instansi / Tanda Tangan Elektronik (BSrE)', pageWidth / 2, y + 68, {
    align: 'center',
  });

  // --- BUNDLE MODE: LAMPIRAN SURAT PERMOHONAN + BERITA ACARA + CHECKLIST KEMNAKER ---
  if (config.exportMode === 'kemnaker_bundle') {
    // Lampiran A: Surat Permohonan Pengesahan PP ke Kemnaker
    doc.addPage();
    const lampiranAPage = doc.getCurrentPageInfo().pageNumber;
    tocEntries.push({
      chapter: 'LAMPIRAN A',
      title: 'SURAT PERMOHONAN PENGESAHAN PERATURAN PERUSAHAAN (PERMENAKER 28/2014)',
      articles: 'Permohonan',
      page: lampiranAPage,
    });

    y = drawCompanyLetterhead(doc, config, marginX, 17);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(30, 41, 59);
    doc.text(`${config.city}, ${estabDateText}`, pageWidth - marginX, y, { align: 'right' });
    y += 7;

    doc.text('Nomor     : 001/HR-LEGAL/PP/' + estabYear, marginX, y);
    y += 4.8;
    doc.text('Lampiran  : 1 (Satu) Berkas Peraturan Perusahaan & Kelengkapan Administrasi', marginX, y);
    y += 4.8;
    doc.setFont('helvetica', 'bold');
    doc.text('Perihal   : Permohonan Pengesahan Peraturan Perusahaan (PP)', marginX, y);
    y += 9;

    doc.setFont('helvetica', 'normal');
    doc.text('Kepada Yth.', marginX, y);
    y += 4.5;
    doc.setFont('helvetica', 'bold');
    doc.text(
      config.submissionAuthority || 'Menteri Ketenagakerjaan RI / Kepala Dinas Ketenagakerjaan',
      marginX,
      y
    );
    y += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.text(`c.q. Portal Layanan Pengesahan PP/PKB (pppkb.kemnaker.go.id)`, marginX, y);
    y += 4.5;
    doc.text(`di ${config.city}`, marginX, y);
    y += 9;

    const requestIntro = `Dengan hormat,\n\nSesuai dengan ketentuan Undang-Undang Nomor 27 Tahun 2026 tentang Pelindungan Ketenagakerjaan dan Peraturan Menteri Ketenagakerjaan Nomor 28 Tahun 2014 tentang Tata Cara Pembuatan dan Pengesahan Peraturan Perusahaan serta Pembuatan dan Pendaftaran Perjanjian Kerja Bersama, bersama ini kami mengajukan permohonan pengesahan Peraturan Perusahaan untuk:`;
    const reqLines: string[] = doc.splitTextToSize(requestIntro, maxWidth);
    doc.text(reqLines, marginX, y);
    y += reqLines.length * 4.4 + 4;

    autoTable(doc, {
      startY: y,
      margin: { left: marginX, right: marginX },
      theme: 'grid',
      styles: { fontSize: 8.6, cellPadding: 2.3, textColor: [30, 41, 59] },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 56, fillColor: [248, 250, 252] },
        1: { cellWidth: maxWidth - 56 },
      },
      body: [
        ['Nama Perusahaan', companyFullName],
        ['Alamat Perusahaan', [config.address, config.city].filter(Boolean).join(', ')],
        ['NIB / No. WLKP Online', `${config.nib || '-'} / ${config.wlkpNumber || '-'}`],
        ['Jenis / Bidang Usaha', config.businessField || '-'],
        ['Jumlah Pekerja', `${config.employeeCount || 0} Orang`],
        ['Nama Pimpinan Perusahaan', `${config.directorName} (${config.directorPosition})`],
        ['Status Serikat Pekerja', config.hasLaborUnion ? `Ada (${config.laborUnionName || '-'})` : 'Belum Terbentuk Serikat Pekerja/Serikat Buruh'],
      ],
    });
    y = ((doc as any).lastAutoTable?.finalY || y + 40) + 6;

    const reqClosing = `Sebagai bahan pertimbangan dan pemenuhan syarat administratif, bersama permohonan ini kami lampirkan: (1) Naskah Peraturan Perusahaan lengkap (BAB I s/d BAB XI); (2) Berita Acara / Surat Pernyataan Saran dan Pertimbangan Wakil Pekerja; (3) Bukti Wajib Lapor Ketenagakerjaan di Perusahaan (WLKP); serta (4) Pernyataan Struktur dan Skala Upah serta Kepesertaan BPJS.\n\nDemikian permohonan ini kami sampaikan. Atas perhatian dan pengesahannya kami ucapkan terima kasih.`;
    const closeLines: string[] = doc.splitTextToSize(reqClosing, maxWidth);
    doc.text(closeLines, marginX, y);
    y += closeLines.length * 4.4 + 8;

    doc.text('Hormat kami,', pageWidth - marginX - 35, y, { align: 'center' });
    y += 4.5;
    doc.setFont('helvetica', 'bold');
    doc.text(companyFullName, pageWidth - marginX - 35, y, { align: 'center', maxWidth: 70 });
    y += 18;
    doc.text(config.directorName || '-', pageWidth - marginX - 35, y, { align: 'center' });
    y += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.text(config.directorPosition || 'Direktur Utama', pageWidth - marginX - 35, y, {
      align: 'center',
    });

    // Lampiran B: Berita Acara Saran & Pertimbangan Wakil Pekerja + Checklist Kemnaker
    doc.addPage();
    const lampiranBPage = doc.getCurrentPageInfo().pageNumber;
    tocEntries.push({
      chapter: 'LAMPIRAN B',
      title: 'BERITA ACARA KONSULTASI PEKERJA & CHECKLIST UPLOAD KEMNAKER',
      articles: 'Lampiran Upload',
      page: lampiranBPage,
    });

    y = 22;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(
      'BERITA ACARA PEMBERIAN SARAN & PERTIMBANGAN WAKIL PEKERJA',
      pageWidth / 2,
      y,
      { align: 'center' }
    );
    y += 6.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.0);
    doc.setTextColor(30, 41, 59);
    const baBody = `Pada hari ini tanggal ${estabDateText} bertempat di ${config.city}, kami yang bertanda tangan di bawah ini selaku perwakilan pekerja pada ${companyFullName} menyatakan dengan sesungguhnya bahwa:\n1. Manajemen Perusahaan telah menyampaikan draf naskah Peraturan Perusahaan (BAB I s/d BAB XI) kepada kami selambat-lambatnya 14 hari kerja sebelum pengajuan pengesahan.\n2. Kami telah membaca, menelaah, mendiskusikan, serta memberikan saran dan pertimbangan terhadap isi naskah Peraturan Perusahaan dimaksud sesuai Pasal 4 dan Pasal 5 Permenaker No. 28 Tahun 2014.\n3. Seluruh ketentuan dalam naskah Peraturan Perusahaan tidak bertentangan dengan peraturan perundang-undangan ketenagakerjaan yang berlaku.`;
    const baLines: string[] = doc.splitTextToSize(baBody, maxWidth);
    doc.text(baLines, marginX, y);
    y += baLines.length * 4.3 + 7;

    doc.setFont('helvetica', 'bold');
    doc.text(config.workerRep1Name || 'Wakil Pekerja 1', colLeftX, y + 14, { align: 'center' });
    doc.text(config.workerRep2Name || 'Wakil Pekerja 2', colRightX, y + 14, { align: 'center' });
    doc.line(colLeftX - 28, y + 15.2, colLeftX + 28, y + 15.2);
    doc.line(colRightX - 28, y + 15.2, colRightX + 28, y + 15.2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.0);
    doc.text(config.workerRep1Role || 'Wakil Pekerja I', colLeftX, y + 19.5, {
      align: 'center',
      maxWidth: 74,
    });
    doc.text(config.workerRep2Role || 'Wakil Pekerja II', colRightX, y + 19.5, {
      align: 'center',
      maxWidth: 74,
    });

    y += 30;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(
      'CHECKLIST KELENGKAPAN UPLOAD PORTAL KEMNAKER (pppkb.kemnaker.go.id)',
      marginX,
      y
    );
    y += 4;

    autoTable(doc, {
      startY: y,
      margin: { left: marginX, right: marginX },
      theme: 'grid',
      headStyles: { fillColor: [15, 23, 42], textColor: 255, fontSize: 8.2, fontStyle: 'bold' },
      styles: { fontSize: 8.0, cellPadding: 2.3, textColor: [30, 41, 59], overflow: 'linebreak' },
      columnStyles: {
        0: { cellWidth: 22, fontStyle: 'bold' },
        1: { cellWidth: 46, fontStyle: 'bold' },
        2: { cellWidth: maxWidth - 102 },
        3: { cellWidth: 34 },
      },
      head: [['Kode', 'Dokumen Wajib', 'Keterangan Persyaratan', 'Dasar Hukum']],
      body: PP_KEMNAKER_CHECKLIST.map((item) => [
        item.code,
        item.title,
        item.requirement,
        item.legalBasis,
      ]),
    });
  }

  // --- ISI HALAMAN 3: DAFTAR ISI DENGAN NOMOR HALAMAN AKTUAL ---
  doc.setPage(tocPageNumber);
  y = 22;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('DAFTAR ISI PERATURAN PERUSAHAAN', pageWidth / 2, y, { align: 'center' });
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(71, 85, 105);
  doc.text(companyFullName, pageWidth / 2, y, { align: 'center' });
  y += 7;

  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX },
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontSize: 8.4, fontStyle: 'bold' },
    styles: { fontSize: 8.3, cellPadding: 2.3, textColor: [30, 41, 59] },
    columnStyles: {
      0: { cellWidth: 26, fontStyle: 'bold', textColor: [30, 58, 138] },
      1: { cellWidth: maxWidth - 68 },
      2: { cellWidth: 26, halign: 'center' },
      3: { cellWidth: 16, halign: 'center', fontStyle: 'bold' },
    },
    head: [['Bagian', 'Judul Bab / Lampiran', 'Cakupan', 'Hal.']],
    body: tocEntries.map((row) => [row.chapter, row.title, row.articles, String(row.page)]),
  });

  // =========================================================================
  // RUNNING HEADER & FOOTER VEKTOR DI SEMUA HALAMAN (KECUALI COVER)
  // =========================================================================
  applyA4RunningChrome(doc, {
    leftFooterText: `Peraturan Perusahaan • ${companyFullName} • WLKP: ${config.wlkpNumber || '-'}`,
    runningHeaderLeft: `${companyFullName} — PERATURAN PERUSAHAAN`,
    runningHeaderRight: `UU No. 27/2026 & Permenaker 28/2014`,
    marginX,
    skipHeaderOnFirstPage: true,
  });

  return new Uint8Array(doc.output('arraybuffer'));
}

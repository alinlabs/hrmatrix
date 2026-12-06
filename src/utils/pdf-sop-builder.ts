import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { RACI_LABELS, SopDocument } from '../pages/sop/types';
import { Company } from '../types';
import { applyA4RunningChrome } from './pdf-generator';

function getCompanyHeading(company?: Partial<Company> | null): {
  name: string;
  address: string;
  contact: string;
  directorName: string;
  directorRole: string;
} {
  const rawName = (company?.name || 'PT INOVASI DIGITAL NUSANTARA').trim();
  const legalEntity = (company?.legalEntity || '').trim();
  const fullName =
    legalEntity && !rawName.toUpperCase().startsWith(legalEntity.toUpperCase())
      ? `${legalEntity} ${rawName}`.toUpperCase()
      : rawName.toUpperCase();

  const address = [company?.address, company?.city]
    .filter(Boolean)
    .join(', ') || 'Gedung Cyber 2 Tower Lantai 18, Jakarta Selatan';

  const contact =
    [company?.phone ? `Telp: ${company.phone}` : '', company?.email ? `Email: ${company.email}` : '']
      .filter(Boolean)
      .join('  |  ') || 'Sistem Tata Kelola SDM & Operasional Terpadu';

  return {
    name: fullName,
    address,
    contact,
    directorName: company?.userName || 'Pimpinan Perusahaan',
    directorRole: company?.userRole || 'Direktur Utama / HR Director',
  };
}

/**
 * Membangun PDF Standard Operating Procedure (SOP) beresolusi vektor penuh (ISO Document Control A4)
 * untuk keperluan audit internal, sertifikasi ISO, serta dokumentasi operasional HR & Kemnaker.
 */
export function buildSopPdf(
  sop: SopDocument,
  company?: Partial<Company> | null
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
  const topContinuationY = 21;
  const bottomLimitY = 274;
  const lineH = 4.25;

  const comp = getCompanyHeading(company);
  let y = 16;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > bottomLimitY) {
      doc.addPage();
      y = topContinuationY;
    }
  };

  // --- 1. ISO DOCUMENT CONTROL HEADER BOX ---
  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX },
    theme: 'grid',
    styles: {
      fontSize: 8.2,
      cellPadding: { top: 2.2, right: 2.8, bottom: 2.2, left: 2.8 },
      textColor: [30, 41, 59],
      lineColor: [148, 163, 184],
      lineWidth: 0.25,
    },
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: 255,
      fontStyle: 'bold',
      fontSize: 8.8,
    },
    columnStyles: {
      0: { cellWidth: 42, fontStyle: 'bold', fillColor: [248, 250, 252], textColor: [51, 65, 85] },
      1: { cellWidth: 48 },
      2: { cellWidth: 36, fontStyle: 'bold', fillColor: [248, 250, 252], textColor: [51, 65, 85] },
      3: { cellWidth: maxWidth - 126 },
    },
    head: [
      [
        { content: comp.name, colSpan: 2, styles: { halign: 'left' } },
        { content: 'DOKUMEN TERKENDALI (SOP)', colSpan: 2, styles: { halign: 'right' } },
      ],
    ],
    body: [
      ['Kode Dokumen', sop.code, 'Revisi / Versi', sop.version || 'Rev. 1.0'],
      ['Departemen / Unit', sop.categoryLabel, 'Tanggal Berlaku', sop.effectiveDate || '-'],
      ['Penanggung Jawab (PIC)', sop.ownerRole, 'Total SLA', sop.slaTotal || '-'],
      [
        'Lintas Koordinasi',
        (sop.crossDepartments || []).join(', ') || '-',
        'Frekuensi',
        sop.frequency || 'Sesuai Kebutuhan',
      ],
    ],
  });

  y = ((doc as any).lastAutoTable?.finalY || y + 32) + 7;

  // Judul SOP
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  const titleLines: string[] = doc.splitTextToSize(sop.title.toUpperCase(), maxWidth);
  doc.text(titleLines, pageWidth / 2, y, { align: 'center' });
  y += titleLines.length * 5 + 4;

  const drawSectionBanner = (title: string) => {
    ensureSpace(14);
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.25);
    doc.rect(marginX, y, maxWidth, 6.2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.6);
    doc.setTextColor(15, 23, 42);
    doc.text(title.toUpperCase(), marginX + 3, y + 4.2);
    y += 9;
  };

  // --- 2. TUJUAN & RUANG LINGKUP ---
  drawSectionBanner('1. TUJUAN & RUANG LINGKUP');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(30, 58, 138);
  doc.text('Tujuan Prosedur:', marginX, y);
  y += 4.2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.0);
  doc.setTextColor(30, 41, 59);
  const objLines: string[] = doc.splitTextToSize(sop.objective, maxWidth);
  for (const l of objLines) {
    ensureSpace(lineH);
    doc.text(l, marginX, y);
    y += lineH;
  }
  y += 2.5;

  ensureSpace(12);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(30, 58, 138);
  doc.text('Ruang Lingkup Penerapan:', marginX, y);
  y += 4.2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.0);
  doc.setTextColor(30, 41, 59);
  const scopeLines: string[] = doc.splitTextToSize(sop.scope, maxWidth);
  for (const l of scopeLines) {
    ensureSpace(lineH);
    doc.text(l, marginX, y);
    y += lineH;
  }
  y += 5;

  // --- 3. DASAR HUKUM & REFERENSI STANDAR ---
  drawSectionBanner('2. DASAR HUKUM & REFERENSI REGULASI');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.9);
  doc.setTextColor(30, 41, 59);
  (sop.legalBasis || []).forEach((law, idx) => {
    const lines: string[] = doc.splitTextToSize(`${idx + 1}. ${law}`, maxWidth);
    for (const l of lines) {
      ensureSpace(lineH);
      doc.text(l, marginX, y);
      y += lineH;
    }
    y += 0.8;
  });
  y += 4;

  // --- 4. MATRIKS TANGGUNG JAWAB (RACI) ---
  drawSectionBanner('3. MATRIKS TANGGUNG JAWAB (RACI)');
  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX, bottom: 20 },
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontSize: 8.2, fontStyle: 'bold' },
    styles: { fontSize: 8.1, cellPadding: 2.2, textColor: [30, 41, 59], overflow: 'linebreak' },
    columnStyles: {
      0: { cellWidth: 46, fontStyle: 'bold' },
      1: { cellWidth: 32, halign: 'center', fontStyle: 'bold', textColor: [30, 58, 138] },
      2: { cellWidth: maxWidth - 78 },
    },
    head: [['Peran / Jabatan', 'Status RACI', 'Uraian Tanggung Jawab']],
    body: (sop.rolesRaci || []).map((r) => [
      r.role,
      `${r.responsibility} (${RACI_LABELS[r.responsibility]})`,
      r.note,
    ]),
  });
  y = ((doc as any).lastAutoTable?.finalY || y + 30) + 6;

  // --- 5. URUTAN ALUR PROSEDUR (WORKFLOW, SLA & OUTPUT) ---
  drawSectionBanner('4. ALUR PROSEDUR KERJA, SLA & DELIVERABLE');
  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX, bottom: 20 },
    theme: 'grid',
    headStyles: { fillColor: [30, 58, 138], textColor: 255, fontSize: 8.0, fontStyle: 'bold' },
    styles: { fontSize: 7.9, cellPadding: 2.2, textColor: [30, 41, 59], overflow: 'linebreak' },
    columnStyles: {
      0: { cellWidth: 11, halign: 'center', fontStyle: 'bold' },
      1: { cellWidth: 32, fontStyle: 'bold' },
      2: { cellWidth: 26 },
      3: { cellWidth: maxWidth - 103 },
      4: { cellWidth: 34 },
    },
    head: [['No.', 'Tahap & Pelaksana', 'SLA', 'Uraian Aktivitas & Aturan', 'Input / Output']],
    body: (sop.steps || []).map((st) => [
      String(st.stepNumber).padStart(2, '0'),
      `${st.title}\n[PIC: ${st.actor}]`,
      st.sla,
      `${st.actionDetail}${st.decisionRule ? `\nAturan: ${st.decisionRule}` : ''}`,
      `Input: ${st.inputDocs.join(', ') || '-'}\nOutput: ${st.outputArtifact || '-'}`,
    ]),
  });
  y = ((doc as any).lastAutoTable?.finalY || y + 50) + 6;

  // --- 6. INDIKATOR KEBERHASILAN (KPI) & PENGECUALIAN ---
  drawSectionBanner('5. INDIKATOR KEBERHASILAN (KPI) & KETENTUAN PENGECUALIAN');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.7);
  doc.setTextColor(30, 58, 138);
  ensureSpace(10);
  doc.text('KPI Kepatuhan Prosedur:', marginX, y);
  y += 4.2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(30, 41, 59);
  (sop.kpiMetrics || []).forEach((kpi, idx) => {
    const lines: string[] = doc.splitTextToSize(`${idx + 1}. ${kpi}`, maxWidth);
    for (const l of lines) {
      ensureSpace(lineH);
      doc.text(l, marginX, y);
      y += lineH;
    }
    y += 0.8;
  });
  y += 2;

  if (sop.exceptions) {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.7);
    doc.setTextColor(30, 58, 138);
    doc.text('Ketentuan Pengecualian & Eskalasi:', marginX, y);
    y += 4.2;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(30, 41, 59);
    const excLines: string[] = doc.splitTextToSize(sop.exceptions, maxWidth);
    for (const l of excLines) {
      ensureSpace(lineH);
      doc.text(l, marginX, y);
      y += lineH;
    }
    y += 4;
  }

  // --- 7. LEMBAR PENGESAHAN SOP (DISUSUN, DIPERIKSA, DISAHKAN) ---
  ensureSpace(46);
  y += 2;
  drawSectionBanner('6. LEMBAR OTORISASI & PENGESAHAN DOKUMEN SOP');

  const colW = maxWidth / 3;
  const c1 = marginX + colW * 0.5;
  const c2 = marginX + colW * 1.5;
  const c3 = marginX + colW * 2.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.4);
  doc.setTextColor(15, 23, 42);
  doc.text('Disusun Oleh,', c1, y, { align: 'center' });
  doc.text('Diperiksa Oleh,', c2, y, { align: 'center' });
  doc.text('Disahkan Oleh,', c3, y, { align: 'center' });

  y += 18;
  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.25);
  doc.line(c1 - 22, y, c1 + 22, y);
  doc.line(c2 - 22, y, c2 + 22, y);
  doc.line(c3 - 22, y, c3 + 22, y);

  y += 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.1);
  doc.text(sop.ownerRole, c1, y, { align: 'center', maxWidth: 52 });
  doc.text('HR & Legal Compliance', c2, y, { align: 'center', maxWidth: 52 });
  doc.text(comp.directorName, c3, y, { align: 'center', maxWidth: 52 });

  y += 4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(71, 85, 105);
  doc.text('Process Owner', c1, y, { align: 'center' });
  doc.text('Quality & Legal Reviewer', c2, y, { align: 'center' });
  doc.text(comp.directorRole, c3, y, { align: 'center' });

  applyA4RunningChrome(doc, {
    leftFooterText: `${sop.code} (${sop.version}) • ${comp.name}`,
    runningHeaderLeft: `${comp.name} — ${sop.code}`,
    runningHeaderRight: sop.categoryLabel,
    marginX,
    skipHeaderOnFirstPage: true,
  });

  return new Uint8Array(doc.output('arraybuffer'));
}

/**
 * Membangun PDF Daftar Induk Dokumen SOP & Workflow (Compendium / Master List) A4 vektor penuh.
 */
export function buildSopCompendiumPdf(
  sops: SopDocument[],
  company?: Partial<Company> | null,
  activeCategoryLabel = 'Semua Departemen'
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
  const comp = getCompanyHeading(company);

  let y = 18;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text(comp.name, pageWidth / 2, y, { align: 'center' });
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(71, 85, 105);
  doc.text(`${comp.address}  |  ${comp.contact}`, pageWidth / 2, y, {
    align: 'center',
    maxWidth,
  });
  y += 5;

  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.75);
  doc.line(marginX, y, pageWidth - marginX, y);
  doc.setLineWidth(0.25);
  doc.line(marginX, y + 1.2, pageWidth - marginX, y + 1.2);
  y += 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(15, 23, 42);
  doc.text('DAFTAR INDUK STANDAR OPERASIONAL PROSEDUR (MASTER LIST SOP)', pageWidth / 2, y, {
    align: 'center',
  });
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Kategori: ${activeCategoryLabel}  •  Total Dokumen: ${sops.length} SOP`,
    pageWidth / 2,
    y,
    { align: 'center' }
  );
  y += 7;

  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX, bottom: 20 },
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontSize: 8.1, fontStyle: 'bold' },
    styles: { fontSize: 7.9, cellPadding: 2.2, textColor: [30, 41, 59], overflow: 'linebreak' },
    columnStyles: {
      0: { cellWidth: 24, fontStyle: 'bold', textColor: [30, 58, 138] },
      1: { cellWidth: 56, fontStyle: 'bold' },
      2: { cellWidth: 32 },
      3: { cellWidth: 26 },
      4: { cellWidth: maxWidth - 138 },
    },
    head: [['Kode', 'Judul SOP', 'Departemen', 'PIC & SLA', 'Dasar Hukum Utama']],
    body: sops.map((item) => [
      `${item.code}\n${item.version}`,
      item.title,
      item.categoryLabel,
      `${item.ownerRole}\nSLA: ${item.slaTotal}`,
      item.legalBasis[0] || '-',
    ]),
  });

  applyA4RunningChrome(doc, {
    leftFooterText: `Daftar Induk SOP • ${comp.name} • ${activeCategoryLabel}`,
    runningHeaderLeft: `${comp.name} — MASTER LIST SOP`,
    runningHeaderRight: activeCategoryLabel,
    marginX,
    skipHeaderOnFirstPage: true,
  });

  return new Uint8Array(doc.output('arraybuffer'));
}

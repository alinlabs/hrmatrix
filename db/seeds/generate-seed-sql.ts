/**
 * Offline SQL Seed Generator for Cloudflare D1 — Global Reference & Static Catalogs.
 *
 * Reads directly from `src/data/master/` and `src/data/catalogs/`, producing
 * idempotent (`ON CONFLICT ... DO UPDATE SET`) SQL files split into D1-safe byte chunks.
 *
 * Usage:
 *   npx --yes tsx db/seeds/generate-seed-sql.ts [--out=db/seeds/generated/catalogs] [--max-bytes=380000]
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_MAX_BATCH_BYTES,
  buildUpsert,
  slugifyId,
  splitStatementsByBytes,
  sqlBool,
  sqlInt,
  sqlJson,
  sqlNullableString,
  sqlString,
  writeSqlBatchFiles,
  type SqlBatchFile,
} from './sql-utils';

import { UMP_UMK_2026_LIST } from '../../src/data/master/ump-umk-2026';
import {
  STANDARD_DOCUMENTS,
  STANDARD_FACILITIES,
  STANDARD_CERTIFICATIONS,
  STANDARD_HARD_SKILLS,
  STANDARD_SOFT_SKILLS,
  EMPLOYEE_TYPE_OPTIONS,
  ALL_FINANCIAL_PROVIDERS,
  INDONESIA_CITIES,
  JOB_LEVELS,
  masterJaminanSosial,
  masterPajak,
  masterTunjangan,
  tunjanganJabatanData,
  DEFAULT_PAYROLL_RULES,
  MASTER_KPI_UMUM,
  STANDARD_DASAR_UKUR,
  DEPARTMENTS,
  JOB_CATEGORIES,
} from '../../src/data/master';

import {
  CERTIFICATION_CATEGORY_OPTIONS,
  DEGREE_LEVEL_OPTIONS,
  EXPERIENCE_DURATION_OPTIONS,
  INDUSTRY_SECTOR_OPTIONS,
  SKILL_PROFICIENCY_LEVELS,
  STANDARD_MAJORS_COMBOBOX,
} from '../../src/data/catalogs/job-desk/qualification-options';

import { allTemplates as allJobTemplates } from '../../src/data/catalogs/jobs';
import { DAFTAR_PROMPT_HALAMAN } from '../../src/data/catalogs/prompt';
import {
  PANDUAN_CHAPTERS,
  HR_GLOSSARY,
  HR_FAQ,
  REGULATORY_REFERENCES,
} from '../../src/data/catalogs/ebook/ebook-data';
import { HR_FORMULA_DETAILS } from '../../src/data/catalogs/ebook/ebook-formulas';
import { STANDARD_SOP_DATA } from '../../src/data/catalogs/sop';
import { REGULATION_DATA } from '../../src/data/catalogs/regulasi/regulation-data';
import {
  COMPANY_REGULATION_DATA,
  PP_KEMNAKER_CHECKLIST,
} from '../../src/data/catalogs/regulasi/company-regulation-data';
import { ISO_STANDARDS_DATA } from '../../src/data/catalogs/regulasi/iso-standards-data';
import { QUICK_TEMPLATES } from '../../src/data/catalogs/templates/allowances';
import {
  CONTRACT_CATEGORIES,
  CONTRACT_PRESETS,
} from '../../src/data/catalogs/templates/contracts';
import { createInitialLetterDraft } from '../../src/data/catalogs/templates/letters';
import type { LetterType } from '../../src/pages/surat/types';
import { assessmentPackages } from '../../src/data/catalogs/assessment/test-packages-data';
import { getAllUnifiedQuestions } from '../../src/data/catalogs/assessment/banks';
import {
  PROMO_BILLING_TABS,
  ALL_MODULES,
  PRICING_DATA,
  TIER_CARD_TEXTS,
  PROMO_COMPARISON_ROWS,
  PROMO_TRAINING_CARDS,
  FAQS_DATA,
} from '../../src/data/catalogs/promo';

export const LETTER_TEMPLATE_TYPES: readonly LetterType[] = [
  'SK_PROMOSI',
  'SK_DEMOSI',
  'SK_MUTASI',
  'SK_PENGANGKATAN',
  'SP1',
  'SP2',
  'SP3',
  'PAKLARING',
  'PHK',
  'RESIGN_ACCEPTANCE',
  'SURAT_TUGAS',
];

export interface CatalogSeedCounts {
  ref_regional_wages: number;
  ref_master_items: number;
  catalog_jobs: number;
  catalog_prompts: number;
  catalog_ebook_chapters: number;
  catalog_ebook_formulas: number;
  catalog_ebook_glossary: number;
  catalog_ebook_faqs: number;
  catalog_sops: number;
  catalog_regulations: number;
  catalog_pp_kemnaker_checklist: number;
  catalog_document_templates: number;
  catalog_assessment_packages: number;
  catalog_assessment_questions: number;
  catalog_promo_tiers: number;
}

export interface CatalogSeedBuildResult {
  batches: SqlBatchFile[];
  expectedCounts: CatalogSeedCounts;
}

function makeMasterItemStmt(
  domain: string,
  item: unknown,
  index: number,
  seenIds: Set<string>
): string {
  const rec =
    typeof item === 'object' && item !== null ? (item as Record<string, unknown>) : null;
  const rawName =
    typeof item === 'string'
      ? item
      : String(
          rec?.name ??
            rec?.nama ??
            rec?.label ??
            rec?.title ??
            rec?.judul ??
            rec?.value ??
            rec?.code ??
            rec?.kode ??
            rec?.id ??
            `${domain}-${index + 1}`
        );
  const rawCode = rec
    ? (rec.code ?? rec.kode ?? rec.shortCode ?? rec.value ?? null)
    : null;
  const rawCategory = rec
    ? (rec.category ?? rec.kategori ?? rec.type ?? rec.group ?? rec.province ?? rec.provinsi ?? null)
    : null;

  const baseId =
    rec && typeof rec.id === 'string' && rec.id.trim().length > 0
      ? `${domain}:${rec.id.trim()}`
      : `${domain}:${String(index + 1).padStart(4, '0')}-${slugifyId(rawName, 48)}`;

  let id = baseId;
  let dup = 2;
  while (seenIds.has(id)) {
    id = `${baseId}-${dup++}`;
  }
  seenIds.add(id);

  const payload = typeof item === 'string' ? { label: item, value: item } : item;

  return buildUpsert(
    'ref_master_items',
    ['id', 'domain', 'code', 'name', 'category', 'sort_order', 'payload_json', 'is_active'],
    [
      sqlString(id),
      sqlString(domain),
      sqlNullableString(rawCode),
      sqlString(rawName),
      sqlNullableString(rawCategory),
      sqlInt(index + 1, 0),
      sqlJson(payload),
      '1',
    ]
  );
}

function inferBankSlug(question: { id: string; category?: string }): string {
  const idLower = question.id.toLowerCase();
  const catLower = (question.category ?? '').toLowerCase();
  if (idLower.startsWith('disc') || catLower.includes('disc')) return 'disc';
  if (idLower.startsWith('sjt') || catLower.includes('situational') || catLower.includes('sjt'))
    return 'sjt';
  if (idLower.startsWith('eng') || catLower.includes('english') || catLower.includes('inggris'))
    return 'english';
  if (idLower.startsWith('lead') || catLower.includes('leadership') || catLower.includes('kepemimpinan'))
    return 'leadership';
  return 'cognitive';
}

export function buildCatalogSeedBatches(
  options: { maxBytes?: number; timestamp?: string } = {}
): CatalogSeedBuildResult {
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_BATCH_BYTES;
  const batches: SqlBatchFile[] = [];

  // ---------------------------------------------------------------------------
  // 01a. Regional Wages (UMP/UMK 2026)
  // ---------------------------------------------------------------------------
  const wageStmts = UMP_UMK_2026_LIST.map((w) =>
    buildUpsert(
      'ref_regional_wages',
      [
        'id',
        'year',
        'level',
        'province',
        'region_name',
        'amount',
        'decree_number',
        'effective_date',
        'notes',
      ],
      [
        sqlString(w.id),
        sqlInt(w.year, 2026),
        sqlString(w.level),
        sqlString(w.province),
        sqlString(w.regionName),
        sqlInt(w.amount, 0),
        sqlNullableString(w.legalBasis),
        sqlString(`${w.year}-01-01`),
        sqlNullableString(
          w.aliases && w.aliases.length > 0 ? JSON.stringify({ shortCode: w.shortCode, aliases: w.aliases }) : w.shortCode
        ),
      ]
    )
  );
  batches.push(
    ...splitStatementsByBytes(
      '01_master_wages',
      wageStmts,
      [
        'HRMatrix Indonesia — Cloudflare D1 Seed: Regional Wages (UMP/UMK 2026)',
        `Rows: ${wageStmts.length}`,
      ],
      maxBytes
    )
  );

  // ---------------------------------------------------------------------------
  // 01b. Global Master Reference Items
  // ---------------------------------------------------------------------------
  const seenMasterIds = new Set<string>();
  const masterStmts: string[] = [];
  const masterDomains: Array<[string, readonly unknown[]]> = [
    ['dokumen', STANDARD_DOCUMENTS],
    ['fasilitas', STANDARD_FACILITIES],
    ['sertifikasi', STANDARD_CERTIFICATIONS],
    ['kompetensi_hard', STANDARD_HARD_SKILLS],
    ['kompetensi_soft', STANDARD_SOFT_SKILLS],
    ['jenis_karyawan', EMPLOYEE_TYPE_OPTIONS],
    ['provider_keuangan', ALL_FINANCIAL_PROVIDERS],
    ['kota', INDONESIA_CITIES],
    ['level_posisi', JOB_LEVELS],
    ['bpjs', masterJaminanSosial],
    ['pajak', masterPajak],
    ['tunjangan', masterTunjangan],
    ['tunjangan_jabatan', [tunjanganJabatanData]],
    ['aturan_penggajian', DEFAULT_PAYROLL_RULES],
    ['kpi_umum', MASTER_KPI_UMUM],
    ['dasar_ukur', STANDARD_DASAR_UKUR],
    ['departemen_master', DEPARTMENTS],
    ['kategori_jabatan', JOB_CATEGORIES],
    ['qual_cert_category', CERTIFICATION_CATEGORY_OPTIONS],
    ['qual_degree_level', DEGREE_LEVEL_OPTIONS],
    ['qual_experience', EXPERIENCE_DURATION_OPTIONS],
    ['qual_industry_sector', INDUSTRY_SECTOR_OPTIONS],
    ['qual_skill_proficiency', SKILL_PROFICIENCY_LEVELS],
    ['qual_majors', STANDARD_MAJORS_COMBOBOX],
    ['ebook_regulatory_ref', REGULATORY_REFERENCES],
  ];

  for (const [domain, items] of masterDomains) {
    items.forEach((item, idx) => {
      masterStmts.push(makeMasterItemStmt(domain, item, idx, seenMasterIds));
    });
  }

  batches.push(
    ...splitStatementsByBytes(
      '01_master_items',
      masterStmts,
      [
        'HRMatrix Indonesia — Cloudflare D1 Seed: Global Master Reference Items',
        `Rows: ${masterStmts.length}`,
      ],
      maxBytes
    )
  );

  // ---------------------------------------------------------------------------
  // 02. Job Templates Catalog (~1.9 MB -> auto-split into D1-safe parts)
  // Note: Several industry files share legacy prefix codes (e.g. TPL-PER-001 in
  // Perkantoran, Perbankan, Pertambangan, Pertanian, etc.). Namespace primary key
  // with industry_slug so all 501 templates are preserved without overwriting.
  // ---------------------------------------------------------------------------
  const seenJobIds = new Set<string>();
  const jobStmts = allJobTemplates.map((tpl) => {
    const industrySlug = slugifyId(tpl.kategori || 'umum', 64);
    const baseId = `${industrySlug}:${tpl.id}`;
    let rowId = baseId;
    let dup = 2;
    while (seenJobIds.has(rowId)) {
      rowId = `${baseId}-${dup++}`;
    }
    seenJobIds.add(rowId);

    return buildUpsert(
      'catalog_jobs',
      [
        'id',
        'industry_slug',
        'name',
        'category',
        'department',
        'level',
        'reports_to',
        'summary',
        'task_count',
        'kpi_count',
        'payload_json',
      ],
      [
        sqlString(rowId),
        sqlString(industrySlug),
        sqlString(tpl.nama),
        sqlNullableString(tpl.kategori),
        sqlNullableString(tpl.departemen),
        sqlNullableString(tpl.level),
        sqlNullableString(tpl.atasanLangsung),
        sqlNullableString(tpl.tujuanJabatan),
        sqlInt(Array.isArray(tpl.tanggungJawab) ? tpl.tanggungJawab.length : 0, 0),
        sqlInt(Array.isArray(tpl.kpi) ? tpl.kpi.length : 0, 0),
        sqlJson(tpl),
      ]
    );
  });
  batches.push(
    ...splitStatementsByBytes(
      '02_jobs',
      jobStmts,
      [
        'HRMatrix Indonesia — Cloudflare D1 Seed: Catalog Jobs',
        `Total rows across parts: ${jobStmts.length}`,
      ],
      maxBytes
    )
  );

  // ---------------------------------------------------------------------------
  // 03. Prompt Library (~592 KB -> auto-split into D1-safe parts)
  // ---------------------------------------------------------------------------
  const promptStmts = DAFTAR_PROMPT_HALAMAN.map((item) =>
    buildUpsert(
      'catalog_prompts',
      [
        'id',
        'category',
        'page_name',
        'route_path',
        'core_visual_id',
        'core_visual_en',
        'screenshot_recommendations_json',
      ],
      [
        sqlString(item.id),
        sqlString(item.kategori),
        sqlString(item.namaHalaman),
        sqlString(item.rute),
        sqlString(item.coreVisualIndonesia),
        sqlString(item.coreVisualInggris),
        sqlJson(item.rekomendasiScreenshot ?? null),
      ]
    )
  );
  batches.push(
    ...splitStatementsByBytes(
      '03_prompts',
      promptStmts,
      [
        'HRMatrix Indonesia — Cloudflare D1 Seed: Prompt Library',
        `Total rows across parts: ${promptStmts.length}`,
      ],
      maxBytes
    )
  );

  // ---------------------------------------------------------------------------
  // 04. E-Book Chapters, Formulas, Glossary, FAQs
  // ---------------------------------------------------------------------------
  const ebookChapterStmts = PANDUAN_CHAPTERS.map((ch) =>
    buildUpsert(
      'catalog_ebook_chapters',
      [
        'id',
        'chapter_number',
        'category',
        'title',
        'subtitle',
        'icon_name',
        'reading_time',
        'summary',
        'primary_path',
        'subsection_count',
        'subsections_json',
      ],
      [
        sqlString(ch.id),
        sqlInt(ch.number, 0),
        sqlString(ch.category),
        sqlString(ch.title),
        sqlNullableString(ch.subtitle),
        sqlNullableString(ch.iconName),
        sqlNullableString(ch.readingTime),
        sqlNullableString(ch.summary),
        sqlNullableString(ch.primaryPath),
        sqlInt(ch.subsections.length, 0),
        sqlJson(ch.subsections),
      ]
    )
  );

  const ebookFormulaStmts = HR_FORMULA_DETAILS.map((f, idx) =>
    buildUpsert(
      'catalog_ebook_formulas',
      ['id', 'chapter_id', 'category', 'title', 'expression', 'payload_json', 'sort_order'],
      [
        sqlString(f.id),
        'NULL',
        sqlNullableString(f.category),
        sqlString(f.title),
        sqlString(f.expression),
        sqlJson(f),
        sqlInt(idx + 1, 0),
      ]
    )
  );

  const ebookGlossaryStmts = HR_GLOSSARY.map((g, idx) =>
    buildUpsert(
      'catalog_ebook_glossary',
      ['id', 'term', 'category', 'definition', 'payload_json'],
      [
        sqlString(`glossary-${String(idx + 1).padStart(3, '0')}-${slugifyId(g.term, 48)}`),
        sqlString(g.term),
        sqlNullableString(g.category),
        sqlString(g.definition),
        sqlJson(g),
      ]
    )
  );

  const ebookFaqStmts = HR_FAQ.map((faq, idx) =>
    buildUpsert(
      'catalog_ebook_faqs',
      ['id', 'category', 'question', 'answer', 'sort_order'],
      [
        sqlString(`ebook-faq-${String(idx + 1).padStart(3, '0')}`),
        sqlNullableString(faq.category),
        sqlString(faq.question),
        sqlString(faq.answer),
        sqlInt(idx + 1, 0),
      ]
    )
  );

  batches.push(
    ...splitStatementsByBytes(
      '04_ebook',
      [...ebookChapterStmts, ...ebookFormulaStmts, ...ebookGlossaryStmts, ...ebookFaqStmts],
      [
        'HRMatrix Indonesia — Cloudflare D1 Seed: E-Book Chapters, Formulas, Glossary & FAQs',
        `Chapters: ${ebookChapterStmts.length}, Formulas: ${ebookFormulaStmts.length}, Glossary: ${ebookGlossaryStmts.length}, FAQs: ${ebookFaqStmts.length}`,
      ],
      maxBytes
    )
  );

  // ---------------------------------------------------------------------------
  // 05. SOP & Regulasi (UU, PP, ISO, Kemnaker Checklist)
  // ---------------------------------------------------------------------------
  const sopStmts = STANDARD_SOP_DATA.map((sop) =>
    buildUpsert(
      'catalog_sops',
      [
        'id',
        'code',
        'category',
        'title',
        'version',
        'objective',
        'scope',
        'owner_role',
        'steps_json',
        'raci_json',
        'legal_refs_json',
        'payload_json',
      ],
      [
        sqlString(sop.id),
        sqlString(sop.code),
        sqlString(sop.category),
        sqlString(sop.title),
        sqlString(sop.version),
        sqlNullableString(sop.objective),
        sqlNullableString(sop.scope),
        sqlNullableString(sop.ownerRole),
        sqlJson(sop.steps),
        sqlJson(sop.rolesRaci ?? null),
        sqlJson(sop.legalBasis ?? null),
        sqlJson(sop),
      ]
    )
  );

  const uuStmts = REGULATION_DATA.map((reg, idx) =>
    buildUpsert(
      'catalog_regulations',
      ['id', 'reg_type', 'code', 'category', 'title', 'year', 'status', 'summary', 'content_json', 'sort_order'],
      [
        sqlString(`uu:${reg.id}`),
        sqlString('UU'),
        sqlNullableString(reg.code),
        sqlString(reg.category),
        sqlString(reg.title),
        'NULL',
        sqlString('active'),
        sqlNullableString(reg.summary),
        sqlJson(reg),
        sqlInt(idx + 1, 0),
      ]
    )
  );

  const ppStmts = COMPANY_REGULATION_DATA.map((ch, idx) =>
    buildUpsert(
      'catalog_regulations',
      ['id', 'reg_type', 'code', 'category', 'title', 'year', 'status', 'summary', 'content_json', 'sort_order'],
      [
        sqlString(`pp:${ch.id}`),
        sqlString('PP'),
        sqlString(`BAB-${ch.chapterNumber}`),
        sqlString('PERATURAN_PERUSAHAAN'),
        sqlString(ch.title),
        'NULL',
        sqlString('active'),
        sqlNullableString(ch.description),
        sqlJson(ch),
        sqlInt(idx + 1, 0),
      ]
    )
  );

  const isoStmts = ISO_STANDARDS_DATA.map((iso, idx) =>
    buildUpsert(
      'catalog_regulations',
      ['id', 'reg_type', 'code', 'category', 'title', 'year', 'status', 'summary', 'content_json', 'sort_order'],
      [
        sqlString(`iso:${iso.id}`),
        sqlString('ISO'),
        sqlNullableString(iso.code),
        sqlString(iso.domain),
        sqlString(iso.name),
        'NULL',
        sqlString('active'),
        sqlNullableString(iso.summary),
        sqlJson(iso),
        sqlInt(idx + 1, 0),
      ]
    )
  );

  const ppChecklistStmts = PP_KEMNAKER_CHECKLIST.map((item, idx) =>
    buildUpsert(
      'catalog_pp_kemnaker_checklist',
      ['id', 'category', 'title', 'description', 'legal_basis', 'is_mandatory', 'sort_order', 'payload_json'],
      [
        sqlString(`pp-check-${slugifyId(item.code, 48)}`),
        sqlString('KEMNAKER'),
        sqlString(item.title),
        sqlNullableString(item.requirement),
        sqlNullableString(item.legalBasis),
        '1',
        sqlInt(idx + 1, 0),
        sqlJson(item),
      ]
    )
  );

  batches.push(
    ...splitStatementsByBytes(
      '05_sop_regulasi',
      [...sopStmts, ...uuStmts, ...ppStmts, ...isoStmts, ...ppChecklistStmts],
      [
        'HRMatrix Indonesia — Cloudflare D1 Seed: Standard SOP & Regulations (UU, PP, ISO, Kemnaker)',
        `SOP: ${sopStmts.length}, Regulations: ${uuStmts.length + ppStmts.length + isoStmts.length}, Checklist: ${ppChecklistStmts.length}`,
      ],
      maxBytes
    )
  );

  // ---------------------------------------------------------------------------
  // 06. Document & Allowance Templates
  // ---------------------------------------------------------------------------
  const allowanceStmts = QUICK_TEMPLATES.map((tpl, idx) =>
    buildUpsert(
      'catalog_document_templates',
      ['id', 'doc_type', 'category', 'title', 'subtitle', 'icon_key', 'badge', 'payload_json', 'sort_order'],
      [
        sqlString(`allowance:${tpl.id}`),
        sqlString('ALLOWANCE'),
        sqlNullableString(tpl.badge),
        sqlString(tpl.title),
        sqlNullableString(tpl.subtitle),
        sqlNullableString(tpl.iconKey),
        sqlNullableString(tpl.badge),
        sqlJson(tpl),
        sqlInt(idx + 1, 0),
      ]
    )
  );

  const contractCatStmts = CONTRACT_CATEGORIES.map((cat, idx) =>
    buildUpsert(
      'catalog_document_templates',
      ['id', 'doc_type', 'category', 'title', 'subtitle', 'icon_key', 'badge', 'payload_json', 'sort_order'],
      [
        sqlString(`contract-cat:${cat.id}`),
        sqlString('CONTRACT_CATEGORY'),
        sqlString(cat.id),
        sqlString(cat.name),
        sqlNullableString(cat.description),
        'NULL',
        sqlNullableString(cat.badge),
        sqlJson(cat),
        sqlInt(idx + 1, 0),
      ]
    )
  );

  const contractPresetStmts = CONTRACT_PRESETS.map((preset, idx) =>
    buildUpsert(
      'catalog_document_templates',
      ['id', 'doc_type', 'category', 'title', 'subtitle', 'icon_key', 'badge', 'payload_json', 'sort_order'],
      [
        sqlString(`contract-preset:${preset.id}`),
        sqlString('CONTRACT'),
        sqlString(preset.category),
        sqlString(preset.name),
        sqlNullableString(preset.description),
        'NULL',
        sqlString(preset.type),
        sqlJson(preset),
        sqlInt(idx + 1, 0),
      ]
    )
  );

  const letterTemplateStmts = LETTER_TEMPLATE_TYPES.map((letterType, idx) => {
    const draft = createInitialLetterDraft(letterType);
    // Normalize dynamic fields so generated SQL is 100% deterministic across runs
    const normalizedDraft = {
      ...draft,
      id: `letter-tpl-${letterType.toLowerCase()}`,
      letterNumber: `{{NUMBER}}/HRD/${letterType}/{{MONTH_ROMAN}}/{{YEAR}}`,
      issueDate: '{{ISSUE_DATE}}',
      createdAt: '{{CREATED_AT}}',
      updatedAt: '{{UPDATED_AT}}',
    };
    return buildUpsert(
      'catalog_document_templates',
      ['id', 'doc_type', 'category', 'title', 'subtitle', 'icon_key', 'badge', 'payload_json', 'sort_order'],
      [
        sqlString(`letter:${letterType}`),
        sqlString('LETTER'),
        sqlString(draft.category),
        sqlString(draft.title),
        sqlString(letterType),
        'NULL',
        sqlString(letterType),
        sqlJson(normalizedDraft),
        sqlInt(idx + 1, 0),
      ]
    );
  });

  const allTemplateStmts = [
    ...allowanceStmts,
    ...contractCatStmts,
    ...contractPresetStmts,
    ...letterTemplateStmts,
  ];
  batches.push(
    ...splitStatementsByBytes(
      '06_templates',
      allTemplateStmts,
      [
        'HRMatrix Indonesia — Cloudflare D1 Seed: Document & Allowance Templates',
        `Rows: ${allTemplateStmts.length}`,
      ],
      maxBytes
    )
  );

  // ---------------------------------------------------------------------------
  // 07. Assessment Packages & Unified Question Bank
  // ---------------------------------------------------------------------------
  const pkgStmts = assessmentPackages.map((pkg) =>
    buildUpsert(
      'catalog_assessment_packages',
      [
        'id',
        'slug',
        'title',
        'short_description',
        'full_description',
        'category',
        'duration_minutes',
        'payload_json',
      ],
      [
        sqlString(pkg.id),
        sqlNullableString(pkg.slug),
        sqlString(pkg.title),
        sqlNullableString(pkg.shortDescription),
        sqlNullableString(pkg.fullDescription),
        sqlNullableString(pkg.category),
        sqlInt(pkg.durationMinutes, 30),
        sqlJson(pkg),
      ]
    )
  );

  const unifiedQuestions = getAllUnifiedQuestions();
  const questionStmts = unifiedQuestions.map((q) =>
    buildUpsert(
      'catalog_assessment_questions',
      ['id', 'bank_slug', 'category', 'difficulty', 'question_text', 'payload_json'],
      [
        sqlString(q.id),
        sqlString(inferBankSlug(q)),
        sqlString(q.category || 'Umum'),
        sqlNullableString((q as unknown as Record<string, unknown>).difficulty),
        sqlString(q.questionText),
        sqlJson(q),
      ]
    )
  );

  batches.push(
    ...splitStatementsByBytes(
      '07_assessment',
      [...pkgStmts, ...questionStmts],
      [
        'HRMatrix Indonesia — Cloudflare D1 Seed: Assessment Packages & Question Banks',
        `Packages: ${pkgStmts.length}, Questions: ${questionStmts.length}`,
      ],
      maxBytes
    )
  );

  // ---------------------------------------------------------------------------
  // 08. Promo & Pricing Catalog
  // ---------------------------------------------------------------------------
  const promoStmts: string[] = [];
  PROMO_BILLING_TABS.forEach((tab, idx) => {
    promoStmts.push(
      buildUpsert(
        'catalog_promo_tiers',
        ['id', 'section_type', 'sort_order', 'payload_json'],
        [sqlString(`tab:${(tab as unknown as Record<string, unknown>).id ?? idx + 1}`), sqlString('tab'), sqlInt(idx + 1, 0), sqlJson(tab)]
      )
    );
  });
  ALL_MODULES.forEach((mod, idx) => {
    const key = (mod as unknown as Record<string, unknown>).id ?? (mod as unknown as Record<string, unknown>).name ?? idx + 1;
    promoStmts.push(
      buildUpsert(
        'catalog_promo_tiers',
        ['id', 'section_type', 'sort_order', 'payload_json'],
        [sqlString(`module:${String(idx + 1).padStart(2, '0')}-${slugifyId(String(key), 40)}`), sqlString('module'), sqlInt(idx + 1, 0), sqlJson(mod)]
      )
    );
  });
  Object.entries(PRICING_DATA).forEach(([billingKey, val], idx) => {
    promoStmts.push(
      buildUpsert(
        'catalog_promo_tiers',
        ['id', 'section_type', 'sort_order', 'payload_json'],
        [sqlString(`tier:${billingKey}`), sqlString('tier'), sqlInt(idx + 1, 0), sqlJson({ billingKey, data: val })]
      )
    );
  });
  Object.entries(TIER_CARD_TEXTS).forEach(([tierKey, val], idx) => {
    promoStmts.push(
      buildUpsert(
        'catalog_promo_tiers',
        ['id', 'section_type', 'sort_order', 'payload_json'],
        [sqlString(`tier-text:${tierKey}`), sqlString('tier_text'), sqlInt(idx + 1, 0), sqlJson({ tierKey, data: val })]
      )
    );
  });
  PROMO_COMPARISON_ROWS.forEach((row, idx) => {
    promoStmts.push(
      buildUpsert(
        'catalog_promo_tiers',
        ['id', 'section_type', 'sort_order', 'payload_json'],
        [sqlString(`comparison:${String(idx + 1).padStart(2, '0')}`), sqlString('comparison'), sqlInt(idx + 1, 0), sqlJson(row)]
      )
    );
  });
  PROMO_TRAINING_CARDS.forEach((card, idx) => {
    promoStmts.push(
      buildUpsert(
        'catalog_promo_tiers',
        ['id', 'section_type', 'sort_order', 'payload_json'],
        [sqlString(`training:${String(idx + 1).padStart(2, '0')}`), sqlString('training'), sqlInt(idx + 1, 0), sqlJson(card)]
      )
    );
  });
  FAQS_DATA.forEach((faq, idx) => {
    promoStmts.push(
      buildUpsert(
        'catalog_promo_tiers',
        ['id', 'section_type', 'sort_order', 'payload_json'],
        [sqlString(`faq:${String(idx + 1).padStart(2, '0')}`), sqlString('faq'), sqlInt(idx + 1, 0), sqlJson(faq)]
      )
    );
  });

  batches.push(
    ...splitStatementsByBytes(
      '08_promo',
      promoStmts,
      [
        'HRMatrix Indonesia — Cloudflare D1 Seed: Promo Tiers, Modules, Comparison & FAQs',
        `Rows: ${promoStmts.length}`,
      ],
      maxBytes
    )
  );

  // suppress unused warning for sqlBool export check
  void sqlBool;

  return {
    batches,
    expectedCounts: {
      ref_regional_wages: wageStmts.length,
      ref_master_items: masterStmts.length,
      catalog_jobs: jobStmts.length,
      catalog_prompts: promptStmts.length,
      catalog_ebook_chapters: ebookChapterStmts.length,
      catalog_ebook_formulas: ebookFormulaStmts.length,
      catalog_ebook_glossary: ebookGlossaryStmts.length,
      catalog_ebook_faqs: ebookFaqStmts.length,
      catalog_sops: sopStmts.length,
      catalog_regulations: uuStmts.length + ppStmts.length + isoStmts.length,
      catalog_pp_kemnaker_checklist: ppChecklistStmts.length,
      catalog_document_templates: allTemplateStmts.length,
      catalog_assessment_packages: pkgStmts.length,
      catalog_assessment_questions: questionStmts.length,
      catalog_promo_tiers: promoStmts.length,
    },
  };
}

export function generateCatalogSeedFiles(
  outDir = path.resolve(process.cwd(), 'db/seeds/generated/catalogs'),
  maxBytes = DEFAULT_MAX_BATCH_BYTES
) {
  const result = buildCatalogSeedBatches({ maxBytes });
  const writeSummary = writeSqlBatchFiles(outDir, result.batches, '');
  return { outDir, ...result, ...writeSummary };
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  const outArg = process.argv.find((a) => a.startsWith('--out='));
  const maxBytesArg = process.argv.find((a) => a.startsWith('--max-bytes='));
  const outDir = outArg
    ? path.resolve(process.cwd(), outArg.slice('--out='.length))
    : path.resolve(process.cwd(), 'db/seeds/generated/catalogs');
  const maxBytes = maxBytesArg ? Number(maxBytesArg.slice('--max-bytes='.length)) : DEFAULT_MAX_BATCH_BYTES;

  const summary = generateCatalogSeedFiles(outDir, maxBytes);
  console.log(`Generated ${summary.written.length} catalog seed SQL files in ${summary.outDir}`);
  for (const f of summary.written) {
    console.log(`  - ${f.filename} (${(f.bytes / 1024).toFixed(1)} KB, ${f.statementCount} statements)`);
  }
  console.log(
    `Total: ${summary.totalStatements} statements, ${(summary.totalBytes / 1024 / 1024).toFixed(2)} MB`
  );
}

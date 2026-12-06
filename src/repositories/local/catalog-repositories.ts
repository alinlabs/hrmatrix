/**
 * Async lazy-loaded local catalog repositories.
 * Every method uses dynamic `import(...)` so callers NEVER eagerly pull the 4+ MB
 * of static catalogs into the initial JS bundle, while matching the exact async
 * `Promise` contract expected by Cloudflare D1 REST endpoints.
 */

import {
  paginateItems,
  type EbookChapterSummary,
  type ListQueryOptions,
  type PaginatedResult,
} from '../types';
import type { JobTemplate, IndexJobTemplate } from '../../pages/job-desk/types';
import type { LitePositionEntry } from '../../data/catalogs/jobs/position-index-lite';
import type { RegionalWageReference } from '../../data/master/ump-umk-2026';
import type { SopDocument } from '../../pages/sop/types';
import type {
  RegulationItem,
  RegulationCategory,
  CompanyRegulationChapter,
  KemnakerChecklistItem,
  IsoStandardItem,
  IsoDomainCategory,
} from '../../pages/regulasi/types';
import type { Chapter } from '../../pages/ebook/ebook-types';
import type { HRFormulaDetail } from '../../data/catalogs/ebook/ebook-formulas';
import type { TestPackage, TestQuestion } from '../../pages/assessment/types';
import type { AllowanceTemplate } from '../../data/catalogs/templates/allowances';
import type {
  ContractCategoryMeta,
  ContractPreset,
} from '../../data/catalogs/templates/contracts';
import type {
  PagePromptItem,
  AspectRatioOption,
} from '../../data/catalogs/prompt';

export const jobsCatalogRepository = {
  async listLiteIndex(): Promise<LitePositionEntry[]> {
    const mod = await import('../../data/catalogs/jobs/position-index-lite');
    return mod.POSITION_INDEX_LITE;
  },

  async listIndex(options: ListQueryOptions = {}): Promise<PaginatedResult<IndexJobTemplate>> {
    const mod = await import('../../data/catalogs/jobs');
    let list = mod.baseIndexList;
    if (options.category && options.category !== 'Semua') {
      const catLower = options.category.toLowerCase();
      list = list.filter(
        (item) =>
          (item.kategori || '').toLowerCase() === catLower ||
          (item.departemen || '').toLowerCase() === catLower
      );
    }
    if (options.search?.trim()) {
      const q = options.search.trim().toLowerCase();
      list = list.filter(
        (item) =>
          item.nama.toLowerCase().includes(q) ||
          (item.departemen || '').toLowerCase().includes(q) ||
          (item.kategori || '').toLowerCase().includes(q) ||
          (item.level || '').toLowerCase().includes(q)
      );
    }
    return paginateItems(list, options.page ?? 1, options.pageSize ?? 50);
  },

  async listAllTemplates(): Promise<JobTemplate[]> {
    const mod = await import('../../data/catalogs/jobs');
    return mod.allTemplates;
  },

  async getById(id: string): Promise<JobTemplate | null> {
    const mod = await import('../../data/catalogs/jobs');
    return mod.allTemplates.find((tpl) => tpl.id === id) ?? null;
  },
};

export const masterCatalogRepository = {
  async listRegionalWages(): Promise<RegionalWageReference[]> {
    const mod = await import('../../data/master/ump-umk-2026');
    return mod.UMP_UMK_2026_LIST;
  },

  async getRegionalWageById(id: string): Promise<RegionalWageReference | null> {
    const mod = await import('../../data/master/ump-umk-2026');
    return mod.findRegionalWageById(id) ?? null;
  },

  async getMasterBundle() {
    return import('../../data/master');
  },
};

export const sopCatalogRepository = {
  async list(options: ListQueryOptions = {}): Promise<SopDocument[]> {
    const mod = await import('../../data/catalogs/sop');
    let list = mod.STANDARD_SOP_DATA;
    if (options.category && options.category !== 'Semua') {
      list = list.filter((item) => item.category === options.category);
    }
    if (options.search?.trim()) {
      const q = options.search.trim().toLowerCase();
      list = list.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.code.toLowerCase().includes(q) ||
          item.objective.toLowerCase().includes(q)
      );
    }
    return list;
  },

  async getById(id: string): Promise<SopDocument | null> {
    const mod = await import('../../data/catalogs/sop');
    return mod.STANDARD_SOP_DATA.find((item) => item.id === id) ?? null;
  },
};

export const regulationCatalogRepository = {
  async listLaws(category?: RegulationCategory): Promise<RegulationItem[]> {
    const mod = await import('../../data/catalogs/regulasi/regulation-data');
    if (!category) return mod.REGULATION_DATA;
    return mod.REGULATION_DATA.filter((item) => item.category === category);
  },

  async getLawById(id: string): Promise<RegulationItem | null> {
    const mod = await import('../../data/catalogs/regulasi/regulation-data');
    return mod.REGULATION_DATA.find((item) => item.id === id) ?? null;
  },

  async listCompanyRegulationChapters(): Promise<CompanyRegulationChapter[]> {
    const mod = await import('../../data/catalogs/regulasi/company-regulation-data');
    return mod.COMPANY_REGULATION_DATA;
  },

  async listKemnakerChecklist(): Promise<KemnakerChecklistItem[]> {
    const mod = await import('../../data/catalogs/regulasi/company-regulation-data');
    return mod.PP_KEMNAKER_CHECKLIST;
  },

  async listIsoStandards(domain?: IsoDomainCategory): Promise<IsoStandardItem[]> {
    const mod = await import('../../data/catalogs/regulasi/iso-standards-data');
    if (!domain) return mod.ISO_STANDARDS_DATA;
    return mod.ISO_STANDARDS_DATA.filter((item) => item.domain === domain);
  },

  async getIsoStandardById(id: string): Promise<IsoStandardItem | null> {
    const mod = await import('../../data/catalogs/regulasi/iso-standards-data');
    return mod.ISO_STANDARDS_DATA.find((item) => item.id === id) ?? null;
  },
};

export const ebookCatalogRepository = {
  /**
   * Returns lightweight chapter metadata without heavy subsections payload
   * (mirrors GET /api/catalogs/ebook/chapters on Cloudflare D1).
   */
  async listChapterSummaries(): Promise<EbookChapterSummary[]> {
    const mod = await import('../../data/catalogs/ebook/ebook-data');
    return mod.PANDUAN_CHAPTERS.map((ch) => ({
      id: ch.id,
      number: ch.number,
      title: ch.title,
      subtitle: ch.subtitle,
      iconName: ch.iconName,
      category: ch.category,
      readingTime: ch.readingTime,
      summary: ch.summary,
      primaryPath: ch.primaryPath,
      subsectionCount: ch.subsections.length,
    }));
  },

  async listChapters(): Promise<Chapter[]> {
    const mod = await import('../../data/catalogs/ebook/ebook-data');
    return mod.PANDUAN_CHAPTERS;
  },

  async getChapterById(id: string): Promise<Chapter | null> {
    const mod = await import('../../data/catalogs/ebook/ebook-data');
    return mod.PANDUAN_CHAPTERS.find((ch) => ch.id === id) ?? null;
  },

  async listFormulas(): Promise<HRFormulaDetail[]> {
    const mod = await import('../../data/catalogs/ebook/ebook-formulas');
    return mod.HR_FORMULA_DETAILS;
  },

  async getGlossary() {
    const mod = await import('../../data/catalogs/ebook/ebook-data');
    return mod.HR_GLOSSARY;
  },

  async getFaqs() {
    const mod = await import('../../data/catalogs/ebook/ebook-data');
    return mod.HR_FAQ;
  },

  async getRegulatoryReferences() {
    const mod = await import('../../data/catalogs/ebook/ebook-data');
    return mod.REGULATORY_REFERENCES;
  },
};

export const assessmentCatalogRepository = {
  async listDefaultPackages(): Promise<TestPackage[]> {
    const mod = await import('../../data/catalogs/assessment/test-packages-data');
    return mod.assessmentPackages;
  },

  async getDefaultPackageById(id: string): Promise<TestPackage | null> {
    const mod = await import('../../data/catalogs/assessment/test-packages-data');
    return mod.assessmentPackages.find((pkg) => pkg.id === id) ?? null;
  },

  async listAllUnifiedQuestions(): Promise<TestQuestion[]> {
    const mod = await import('../../data/catalogs/assessment/banks');
    return mod.getAllUnifiedQuestions();
  },
};

export const templateCatalogRepository = {
  async listAllowanceTemplates(): Promise<AllowanceTemplate[]> {
    const mod = await import('../../data/catalogs/templates/allowances');
    return mod.QUICK_TEMPLATES;
  },

  async listContractCategories(): Promise<ContractCategoryMeta[]> {
    const mod = await import('../../data/catalogs/templates/contracts');
    return mod.CONTRACT_CATEGORIES;
  },

  async listContractPresets(): Promise<ContractPreset[]> {
    const mod = await import('../../data/catalogs/templates/contracts');
    return mod.CONTRACT_PRESETS;
  },
};

export const promptCatalogRepository = {
  async listCategories(): Promise<readonly string[]> {
    const mod = await import('../../data/catalogs/prompt');
    return mod.KATEGORI_PROMPT;
  },

  async listAspectRatios(): Promise<AspectRatioOption[]> {
    const mod = await import('../../data/catalogs/prompt');
    return mod.ASPECT_RATIO_OPTIONS;
  },

  async list(options: ListQueryOptions = {}): Promise<PaginatedResult<PagePromptItem>> {
    const mod = await import('../../data/catalogs/prompt');
    let list = mod.DAFTAR_PROMPT_HALAMAN;
    if (options.category && options.category !== 'Semua') {
      list = list.filter((item) => item.kategori === options.category);
    }
    if (options.search?.trim()) {
      const q = options.search.trim().toLowerCase();
      list = list.filter(
        (item) =>
          item.namaHalaman.toLowerCase().includes(q) ||
          item.rute.toLowerCase().includes(q) ||
          item.kategori.toLowerCase().includes(q)
      );
    }
    return paginateItems(list, options.page ?? 1, options.pageSize ?? 25);
  },

  async getById(id: string): Promise<PagePromptItem | null> {
    const mod = await import('../../data/catalogs/prompt');
    return mod.DAFTAR_PROMPT_HALAMAN.find((item) => item.id === id) ?? null;
  },
};

export const promoCatalogRepository = {
  async getPromoBundle() {
    const mod = await import('../../data/catalogs/promo');
    return {
      billingTabs: mod.PROMO_BILLING_TABS,
      allModules: mod.ALL_MODULES,
      pricingData: mod.PRICING_DATA,
      tierCardTexts: mod.TIER_CARD_TEXTS,
      comparisonRows: mod.PROMO_COMPARISON_ROWS,
      trainingCards: mod.PROMO_TRAINING_CARDS,
      faqs: mod.FAQS_DATA,
    };
  },
};

export const localCatalogRepositories = {
  jobs: jobsCatalogRepository,
  master: masterCatalogRepository,
  sop: sopCatalogRepository,
  regulasi: regulationCatalogRepository,
  ebook: ebookCatalogRepository,
  assessment: assessmentCatalogRepository,
  templates: templateCatalogRepository,
  prompt: promptCatalogRepository,
  promo: promoCatalogRepository,
};

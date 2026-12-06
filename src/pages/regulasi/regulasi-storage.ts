import {
  CompanyRegulationChapter,
  RegulationItem,
  IsoStandardItem,
} from './types';

const PP_OVERRIDES_KEY = 'hrmatrix_regulasi_pp_overrides_v1';
const UU_OVERRIDES_KEY = 'hrmatrix_regulasi_uu_overrides_v1';
const ISO_OVERRIDES_KEY = 'hrmatrix_regulasi_iso_overrides_v1';

export const REGULASI_UPDATE_EVENT = 'hrmatrix_regulasi_update';

function emitUpdate(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(REGULASI_UPDATE_EVENT));
  }
}

function readStoredList<T extends { id: string }>(key: string): T[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is T => Boolean(item && typeof item.id === 'string'));
  } catch {
    return [];
  }
}

function writeStoredList<T extends { id: string }>(key: string, items: T[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(items));
    emitUpdate();
  } catch {
    // Ignore storage quota errors
  }
}

export function mergeWithCatalog<T extends { id: string }>(
  catalog: T[],
  stored: T[]
): T[] {
  if (stored.length === 0) return catalog;
  const overrideMap = new Map<string, T>();
  const catalogIds = new Set(catalog.map((c) => c.id));
  const customItems: T[] = [];

  for (const item of stored) {
    if (catalogIds.has(item.id)) {
      overrideMap.set(item.id, item);
    } else {
      customItems.push(item);
    }
  }

  const mergedCatalog = catalog.map((c) => overrideMap.get(c.id) ?? c);
  return [...mergedCatalog, ...customItems];
}

function upsertStoredItem<T extends { id: string }>(key: string, item: T): T[] {
  const current = readStoredList<T>(key);
  const idx = current.findIndex((x) => x.id === item.id);
  const next =
    idx >= 0 ? current.map((x, i) => (i === idx ? item : x)) : [...current, item];
  writeStoredList(key, next);
  return next;
}

function removeStoredItem<T extends { id: string }>(key: string, id: string): T[] {
  const current = readStoredList<T>(key);
  const next = current.filter((x) => x.id !== id);
  writeStoredList(key, next);
  return next;
}

function hasStoredItem(key: string, id: string): boolean {
  return readStoredList<{ id: string }>(key).some((x) => x.id === id);
}

export const RegulasiStorage = {
  // --- PERATURAN PERUSAHAAN (PP) ---
  getMergedPpChapters(catalog: CompanyRegulationChapter[]): CompanyRegulationChapter[] {
    return mergeWithCatalog(catalog, readStoredList<CompanyRegulationChapter>(PP_OVERRIDES_KEY));
  },
  getPpChapterById(
    catalog: CompanyRegulationChapter[],
    id: string
  ): CompanyRegulationChapter | undefined {
    return this.getMergedPpChapters(catalog).find((c) => c.id === id);
  },
  savePpChapter(chapter: CompanyRegulationChapter): void {
    upsertStoredItem<CompanyRegulationChapter>(PP_OVERRIDES_KEY, chapter);
  },
  removePpOverrideOrCustom(id: string): void {
    removeStoredItem<CompanyRegulationChapter>(PP_OVERRIDES_KEY, id);
  },
  isPpModifiedOrCustom(id: string): boolean {
    return hasStoredItem(PP_OVERRIDES_KEY, id);
  },

  // --- UNDANG-UNDANG (UU) ---
  getMergedLaws(catalog: RegulationItem[]): RegulationItem[] {
    return mergeWithCatalog(catalog, readStoredList<RegulationItem>(UU_OVERRIDES_KEY));
  },
  getLawById(catalog: RegulationItem[], id: string): RegulationItem | undefined {
    return this.getMergedLaws(catalog).find((item) => item.id === id);
  },
  saveLaw(item: RegulationItem): void {
    upsertStoredItem<RegulationItem>(UU_OVERRIDES_KEY, item);
  },
  removeLawOverrideOrCustom(id: string): void {
    removeStoredItem<RegulationItem>(UU_OVERRIDES_KEY, id);
  },
  isLawModifiedOrCustom(id: string): boolean {
    return hasStoredItem(UU_OVERRIDES_KEY, id);
  },

  // --- STANDAR ISO ---
  getMergedIsoStandards(catalog: IsoStandardItem[]): IsoStandardItem[] {
    return mergeWithCatalog(catalog, readStoredList<IsoStandardItem>(ISO_OVERRIDES_KEY));
  },
  getIsoById(catalog: IsoStandardItem[], id: string): IsoStandardItem | undefined {
    return this.getMergedIsoStandards(catalog).find((item) => item.id === id);
  },
  saveIsoStandard(item: IsoStandardItem): void {
    upsertStoredItem<IsoStandardItem>(ISO_OVERRIDES_KEY, item);
  },
  removeIsoOverrideOrCustom(id: string): void {
    removeStoredItem<IsoStandardItem>(ISO_OVERRIDES_KEY, id);
  },
  isIsoModifiedOrCustom(id: string): boolean {
    return hasStoredItem(ISO_OVERRIDES_KEY, id);
  },
};

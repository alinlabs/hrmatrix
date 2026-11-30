import { SopDocument } from './types';

const CUSTOM_SOPS_STORAGE_KEY = 'hrmatrix_custom_sops_v1';
const CHECKLIST_STORAGE_KEY = 'hrmatrix_sop_checklist_v1';

export function getCustomSops(): SopDocument[] {
  try {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(CUSTOM_SOPS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const result: SopDocument[] = [];
    for (const item of parsed) {
      if (item && typeof item.id === 'string' && !seen.has(item.id)) {
        seen.add(item.id);
        result.push({ ...item, isCustom: true });
      }
    }
    return result;
  } catch {
    return [];
  }
}

export function saveCustomSop(doc: SopDocument): SopDocument[] {
  try {
    const current = getCustomSops();
    const normalized: SopDocument = {
      ...doc,
      isCustom: true,
      updatedAt: new Date().toISOString(),
      steps: doc.steps.map((s, idx) => ({
        ...s,
        stepNumber: idx + 1,
      })),
    };
    const existingIdx = current.findIndex((item) => item.id === normalized.id);
    const updated =
      existingIdx >= 0
        ? current.map((item, idx) => (idx === existingIdx ? normalized : item))
        : [normalized, ...current];

    localStorage.setItem(CUSTOM_SOPS_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return getCustomSops();
  }
}

export function deleteCustomSop(id: string): SopDocument[] {
  try {
    const current = getCustomSops();
    const updated = current.filter((item) => item.id !== id);
    localStorage.setItem(CUSTOM_SOPS_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return getCustomSops();
  }
}

export function getSopChecklistProgress(sopId: string): Record<string, boolean> {
  try {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Record<string, boolean>>;
    return parsed?.[sopId] || {};
  } catch {
    return {};
  }
}

export function saveSopChecklistProgress(
  sopId: string,
  progress: Record<string, boolean>
): void {
  try {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, Record<string, boolean>>) : {};
    parsed[sopId] = progress;
    localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore storage errors
  }
}

export function formatSopAsPlainText(sop: SopDocument): string {
  const lines: string[] = [
    `[STANDAR OPERASIONAL PROSEDUR (SOP) & WORKFLOW]`,
    `Kode Dokumen      : ${sop.code} (${sop.version})`,
    `Judul             : ${sop.title}`,
    `Departemen        : ${sop.categoryLabel}`,
    `Pemilik SOP       : ${sop.ownerRole}`,
    ...(sop.crossDepartments?.length
      ? [`Lintas Departemen : ${sop.crossDepartments.join(', ')}`]
      : []),
    ...(sop.frequency ? [`Frekuensi         : ${sop.frequency}`] : []),
    `Total SLA         : ${sop.slaTotal}`,
    `Berlaku           : ${sop.effectiveDate}`,
    ``,
    `1. TUJUAN`,
    sop.objective,
    ``,
    `2. RUANG LINGKUP`,
    sop.scope,
    ``,
    `3. DASAR HUKUM & STANDAR`,
    ...sop.legalBasis.map((b, i) => `   ${i + 1}. ${b}`),
    ``,
    `4. MATRIKS TANGGUNG JAWAB (RACI)`,
    ...sop.rolesRaci.map((r) => `   - ${r.role} [${r.responsibility}]: ${r.note}`),
    ``,
    `5. ALUR WORKFLOW & PROSEDUR KERJA`,
    ...sop.steps.flatMap((step) => [
      `   Tahap ${String(step.stepNumber).padStart(2, '0')}: ${step.title}`,
      `   PIC / Aktor : ${step.actor} | SLA: ${step.sla}`,
      `   Prosedur    : ${step.actionDetail}`,
      `   Input       : ${step.inputDocs.length > 0 ? step.inputDocs.join(', ') : '-'}`,
      `   Output      : ${step.outputArtifact || '-'}`,
      ...(step.decisionRule ? [`   Eskalasi    : ${step.decisionRule}`] : []),
      ``,
    ]),
    `6. INDIKATOR KINERJA (KPI)`,
    ...sop.kpiMetrics.map((m, i) => `   ${i + 1}. ${m}`),
    ``,
    `7. PENGECUALIAN & ESKALASI`,
    sop.exceptions,
    ``,
    `Sumber: HRMatrix SOP & Workflow Governance`,
  ];
  return lines.join('\n');
}

/**
 * Async repository adapters for all 9 localStorage-backed HRMatrix modules.
 * Preserves 100% backward compatibility with existing storage keys, seeding semantics,
 * and browser custom events (e.g. `hrmatrix_ga_update`), while exposing a Promise-based
 * contract ready to be swapped for Cloudflare D1 REST endpoints in Fase 6.
 */

import type {
  OfficeAsset,
  OfficeSupplyItem,
  PurchaseRequest,
  FacilityMaintenanceSchedule,
  RoomBooking,
  MaintenanceTicket,
  GAVendor,
  OfficePermit,
  GuestVisitorLog,
  OfficeMailLog,
  ServiceHistoryRecord,
  TicketHistoryRecord,
  PermitHistoryRecord,
} from '../../pages/ga/types';
import type { ContractDocument } from '../../pages/kontrak/types';
import type { OfficialLetterDocument } from '../../pages/surat/types';
import type { VacancyItem, Candidate } from '../../pages/lowongan/types';
import type { CandidateEvaluation, EvaluationWeights } from '../../pages/evaluation/types';
import type { InterviewRecord } from '../../pages/interview/types';
import type { TestPackage, TestQuestion } from '../../pages/assessment/types';
import type { PackageCustomization } from '../../pages/assessment/assessment-storage';
import type { JobTemplate } from '../../pages/job-desk/types';
import type { SopDocument } from '../../pages/sop/types';
import { LOCAL_STORAGE_KEYS, readStorageArrayRaw } from '../../data/storage-keys';

export const gaRepository = {
  // Assets
  async listAssets(): Promise<OfficeAsset[]> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    return GAStorage.getAssets();
  },
  async addAsset(asset: OfficeAsset): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.addAsset(asset);
  },
  async updateAsset(id: string, patch: Partial<OfficeAsset>): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.updateAsset(id, patch);
  },
  async deleteAsset(id: string): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.deleteAsset(id);
  },

  // Supplies
  async listSupplies(): Promise<OfficeSupplyItem[]> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    return GAStorage.getSupplies();
  },
  async addSupply(supply: OfficeSupplyItem): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.addSupply(supply);
  },
  async adjustSupplyStock(id: string, delta: number): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.updateSupplyStock(id, delta);
  },
  async deleteSupply(id: string): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.deleteSupply(id);
  },

  // Purchase Requests
  async listPurchaseRequests(): Promise<PurchaseRequest[]> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    return GAStorage.getPurchaseRequests();
  },
  async addPurchaseRequest(pr: PurchaseRequest): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.addPurchaseRequest(pr);
  },
  async updatePRStatus(
    id: string,
    status: PurchaseRequest['status'],
    approverName?: string
  ): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.updatePRStatus(id, status, approverName);
  },
  async deletePurchaseRequest(id: string): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.deletePurchaseRequest(id);
  },

  // Maintenance Schedules
  async listMaintenanceSchedules(): Promise<FacilityMaintenanceSchedule[]> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    return GAStorage.getMaintenanceSchedules();
  },
  async getMaintenanceScheduleById(id: string): Promise<FacilityMaintenanceSchedule | null> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    return GAStorage.getMaintenanceScheduleById(id) ?? null;
  },
  async addMaintenanceSchedule(schedule: FacilityMaintenanceSchedule): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.addMaintenanceSchedule(schedule);
  },
  async updateMaintenanceSchedule(
    id: string,
    patch: Partial<FacilityMaintenanceSchedule>
  ): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.updateMaintenanceSchedule(id, patch);
  },
  async addMaintenanceRecord(
    id: string,
    record: ServiceHistoryRecord,
    scheduleUpdates?: Partial<FacilityMaintenanceSchedule>
  ): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.addMaintenanceRecord(id, record, scheduleUpdates);
  },
  async deleteMaintenanceSchedule(id: string): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.deleteMaintenanceSchedule(id);
  },

  // Room Bookings
  async listRoomBookings(): Promise<RoomBooking[]> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    return GAStorage.getRoomBookings();
  },
  async addRoomBooking(booking: RoomBooking): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.addRoomBooking(booking);
  },
  async deleteRoomBooking(id: string): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.deleteRoomBooking(id);
  },

  // Maintenance Tickets
  async listTickets(): Promise<MaintenanceTicket[]> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    return GAStorage.getMaintenanceTickets();
  },
  async getTicketById(id: string): Promise<MaintenanceTicket | null> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    return GAStorage.getMaintenanceTicketById(id) ?? null;
  },
  async addTicket(ticket: MaintenanceTicket): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.addMaintenanceTicket(ticket);
  },
  async updateTicket(id: string, patch: Partial<MaintenanceTicket>): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.updateMaintenanceTicket(id, patch);
  },
  async addTicketRecord(
    id: string,
    record: TicketHistoryRecord,
    ticketUpdates?: Partial<MaintenanceTicket>
  ): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.addTicketRecord(id, record, ticketUpdates);
  },
  async deleteTicket(id: string): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.deleteMaintenanceTicket(id);
  },

  // Vendors & Permits
  async listVendors(): Promise<GAVendor[]> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    return GAStorage.getVendors();
  },
  async addVendor(vendor: GAVendor): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.addVendor(vendor);
  },
  async deleteVendor(id: string): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.deleteVendor(id);
  },

  async listPermits(): Promise<OfficePermit[]> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    return GAStorage.getPermits();
  },
  async getPermitById(id: string): Promise<OfficePermit | null> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    return GAStorage.getPermitById(id) ?? null;
  },
  async addPermit(permit: OfficePermit): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.addPermit(permit);
  },
  async updatePermit(id: string, patch: Partial<OfficePermit>): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.updatePermit(id, patch);
  },
  async addPermitRecord(
    id: string,
    record: PermitHistoryRecord,
    permitUpdates?: Partial<OfficePermit>
  ): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.addPermitRecord(id, record, permitUpdates);
  },
  async deletePermit(id: string): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.deletePermit(id);
  },

  // Guests & Mails
  async listGuests(): Promise<GuestVisitorLog[]> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    return GAStorage.getGuests();
  },
  async addGuest(guest: GuestVisitorLog): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.addGuest(guest);
  },
  async checkOutGuest(id: string): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.checkOutGuest(id);
  },
  async deleteGuest(id: string): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.deleteGuest(id);
  },

  async listMails(): Promise<OfficeMailLog[]> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    return GAStorage.getMails();
  },
  async addMail(mail: OfficeMailLog): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.addMail(mail);
  },
  async updateMailStatus(id: string, status: OfficeMailLog['receivedStatus']): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.updateMailStatus(id, status);
  },
  async deleteMail(id: string): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.deleteMail(id);
  },

  async seedDemoData(): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.seedDemoData();
  },
  async clearAll(): Promise<void> {
    const { GAStorage } = await import('../../pages/ga/ga-storage');
    GAStorage.clearAllData();
  },
};

export const contractRepository = {
  /** Pure read without auto-seeding (used by dashboard metrics / snapshots). */
  async listRaw(): Promise<ContractDocument[]> {
    return readStorageArrayRaw<ContractDocument>(LOCAL_STORAGE_KEYS.CONTRACTS);
  },
  async list(): Promise<ContractDocument[]> {
    const mod = await import('../../pages/kontrak/contract-storage');
    return mod.getSavedContracts();
  },
  async save(doc: ContractDocument): Promise<ContractDocument[]> {
    const mod = await import('../../pages/kontrak/contract-storage');
    return mod.saveContractToStorage(doc);
  },
  async remove(id: string): Promise<ContractDocument[]> {
    const mod = await import('../../pages/kontrak/contract-storage');
    return mod.deleteContractFromStorage(id);
  },
  async duplicate(id: string): Promise<{ list: ContractDocument[]; newDoc?: ContractDocument }> {
    const mod = await import('../../pages/kontrak/contract-storage');
    return mod.duplicateContractInStorage(id);
  },
};

export const letterRepository = {
  /** Pure read without auto-seeding (used by dashboard metrics / snapshots). */
  async listRaw(): Promise<OfficialLetterDocument[]> {
    return readStorageArrayRaw<OfficialLetterDocument>(LOCAL_STORAGE_KEYS.OFFICIAL_LETTERS);
  },
  async list(): Promise<OfficialLetterDocument[]> {
    const mod = await import('../../pages/surat/letter-storage');
    return mod.getSavedLetters();
  },
  async save(letter: OfficialLetterDocument): Promise<OfficialLetterDocument[]> {
    const mod = await import('../../pages/surat/letter-storage');
    return mod.saveLetterToStorage(letter);
  },
  async remove(id: string): Promise<OfficialLetterDocument[]> {
    const mod = await import('../../pages/surat/letter-storage');
    return mod.deleteLetterFromStorage(id);
  },
  async duplicate(
    id: string
  ): Promise<{ duplicatedDoc: OfficialLetterDocument | null; list: OfficialLetterDocument[] }> {
    const mod = await import('../../pages/surat/letter-storage');
    return mod.duplicateLetterInStorage(id);
  },
};

export const vacancyRepository = {
  async list(): Promise<VacancyItem[]> {
    const mod = await import('../../pages/lowongan/storage-helper');
    return mod.getStoredVacancies();
  },
  async save(vacancy: VacancyItem): Promise<VacancyItem[]> {
    const mod = await import('../../pages/lowongan/storage-helper');
    return mod.saveVacancy(vacancy);
  },
  async remove(id: string): Promise<VacancyItem[]> {
    const mod = await import('../../pages/lowongan/storage-helper');
    return mod.deleteVacancy(id);
  },
  async updateStatus(id: string, status: VacancyItem['status']): Promise<VacancyItem[]> {
    const mod = await import('../../pages/lowongan/storage-helper');
    return mod.updateVacancyStatus(id, status);
  },
  async listCandidates(vacancyId: string): Promise<Candidate[]> {
    const mod = await import('../../pages/lowongan/storage-helper');
    return mod.getStoredCandidates(vacancyId);
  },
  async saveCandidates(vacancyId: string, candidates: Candidate[]): Promise<Candidate[]> {
    const mod = await import('../../pages/lowongan/storage-helper');
    return mod.saveCandidates(vacancyId, candidates);
  },
};

export const evaluationRepository = {
  async listMerged(): Promise<CandidateEvaluation[]> {
    const mod = await import('../../pages/evaluation/evaluation-storage');
    return mod.getMergedCandidateEvaluations();
  },
  async listStoredMap(): Promise<Record<string, CandidateEvaluation>> {
    const mod = await import('../../pages/evaluation/evaluation-storage');
    return mod.getStoredEvaluations();
  },
  async save(evaluation: CandidateEvaluation): Promise<CandidateEvaluation> {
    const mod = await import('../../pages/evaluation/evaluation-storage');
    return mod.saveCandidateEvaluation(evaluation);
  },
  async remove(candidateId: string): Promise<void> {
    const mod = await import('../../pages/evaluation/evaluation-storage');
    mod.deleteCandidateEvaluation(candidateId);
  },
  async getWeights(): Promise<EvaluationWeights> {
    const mod = await import('../../pages/evaluation/evaluation-storage');
    return mod.getStoredEvaluationWeights();
  },
  async saveWeights(weights: EvaluationWeights): Promise<void> {
    const mod = await import('../../pages/evaluation/evaluation-storage');
    mod.saveEvaluationWeights(weights);
  },
};

export const interviewRepository = {
  async list(): Promise<InterviewRecord[]> {
    const mod = await import('../../pages/interview/interview-storage');
    return mod.getStoredInterviewRecords();
  },
  async save(record: InterviewRecord): Promise<InterviewRecord[]> {
    const mod = await import('../../pages/interview/interview-storage');
    return mod.saveInterviewRecord(record);
  },
  async remove(id: string): Promise<InterviewRecord[]> {
    const mod = await import('../../pages/interview/interview-storage');
    return mod.deleteInterviewRecord(id);
  },
};

export const assessmentStorageRepository = {
  async listPackages(): Promise<TestPackage[]> {
    const mod = await import('../../pages/assessment/assessment-storage');
    return mod.getStoredPackages();
  },
  async listPackagesWithBank(): Promise<TestPackage[]> {
    const mod = await import('../../pages/assessment/assessment-storage');
    return mod.getAllPackagesWithBank();
  },
  async savePackage(pkg: TestPackage): Promise<TestPackage[]> {
    const mod = await import('../../pages/assessment/assessment-storage');
    return mod.savePackage(pkg);
  },
  async removePackage(id: string): Promise<TestPackage[]> {
    const mod = await import('../../pages/assessment/assessment-storage');
    return mod.deletePackage(id);
  },
  async listQuestionBank(): Promise<TestQuestion[]> {
    const mod = await import('../../pages/assessment/assessment-storage');
    return mod.getStoredQuestionBank();
  },
  async saveQuestion(question: TestQuestion): Promise<TestQuestion[]> {
    const mod = await import('../../pages/assessment/assessment-storage');
    return mod.saveQuestionToBank(question);
  },
  async removeQuestion(questionId: string): Promise<void> {
    const mod = await import('../../pages/assessment/assessment-storage');
    mod.deleteQuestionFromBank(questionId);
  },
  async getCustomizations(): Promise<Record<string, PackageCustomization>> {
    const mod = await import('../../pages/assessment/assessment-storage');
    return mod.getStoredCustomizations();
  },
  async saveCustomization(
    packageId: string,
    customization: Parameters<
      typeof import('../../pages/assessment/assessment-storage').savePackageCustomization
    >[1]
  ): Promise<void> {
    const mod = await import('../../pages/assessment/assessment-storage');
    mod.savePackageCustomization(packageId, customization);
  },
};

export const jobDeskStorageRepository = {
  async listCustomTemplates(): Promise<JobTemplate[]> {
    const mod = await import('../../pages/job-desk/storage-helper');
    return mod.getStoredCustomTemplates();
  },
  async saveCustomTemplate(template: JobTemplate): Promise<JobTemplate[]> {
    const mod = await import('../../pages/job-desk/storage-helper');
    return mod.saveCustomTemplate(template);
  },
  async removeCustomTemplate(id: string): Promise<JobTemplate[]> {
    const mod = await import('../../pages/job-desk/storage-helper');
    return mod.deleteCustomTemplate(id);
  },
  async listDeletedTemplateIds(): Promise<string[]> {
    const mod = await import('../../pages/job-desk/storage-helper');
    return mod.getDeletedTemplateIds();
  },
};

export const customSopRepository = {
  async list(): Promise<SopDocument[]> {
    const mod = await import('../../pages/sop/sop-storage');
    return mod.getCustomSops();
  },
  async save(doc: SopDocument): Promise<SopDocument[]> {
    const mod = await import('../../pages/sop/sop-storage');
    return mod.saveCustomSop(doc);
  },
  async remove(id: string): Promise<SopDocument[]> {
    const mod = await import('../../pages/sop/sop-storage');
    return mod.deleteCustomSop(id);
  },
  async getChecklistProgress(sopId: string): Promise<Record<string, boolean>> {
    const mod = await import('../../pages/sop/sop-storage');
    return mod.getSopChecklistProgress(sopId);
  },
  async saveChecklistProgress(sopId: string, progress: Record<string, boolean>): Promise<void> {
    const mod = await import('../../pages/sop/sop-storage');
    mod.saveSopChecklistProgress(sopId, progress);
  },
};

export const localStorageRepositories = {
  ga: gaRepository,
  contracts: contractRepository,
  letters: letterRepository,
  vacancies: vacancyRepository,
  evaluations: evaluationRepository,
  interviews: interviewRepository,
  assessment: assessmentStorageRepository,
  jobDesk: jobDeskStorageRepository,
  customSops: customSopRepository,
};

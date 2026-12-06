import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  Briefcase,
  ChevronRight,
  Search,
  Building2,
  Database,
  Calendar,
  Eye,
  AlertCircle,
} from 'lucide-react';
import {
  PageHeaderTitle,
  PageHeaderSubbar,
  PageHeaderSearch,
  DesktopHeaderActions,
  MobileHeaderActions,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { JobTemplate } from '../job-desk/types';
import { getStoredCustomTemplates } from '../job-desk/storage-helper';
import { VacancyItem, CreateVacancyFormState, VacancyStatus } from './types';
import { getStoredVacancies, saveVacancy, deleteVacancy } from './storage-helper';
import { generateAtsBreakdown } from './utils-ats';
import { useCompany } from '../../context/company-context';
import { Select, FormHeaderActions, FormSaveBar } from '../../components/ui/index';
import { FormSectionCard } from '../../components/ui/form-section-card';
import { scrollToTop } from '../../components/layout/scroll-to-top';

const formatDateDisplay = (dateStr?: string): string => {
  if (!dateStr) return '';
  try {
    const [y, m, d] = dateStr.split('-');
    if (y && m && d) {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      const mIdx = parseInt(m, 10) - 1;
      if (mIdx >= 0 && mIdx < 12) {
        return `${parseInt(d, 10)} ${months[mIdx]} ${y}`;
      }
    }
    return dateStr;
  } catch {
    return dateStr;
  }
};

export const VacancyFormPage: React.FC = () => {
  const navigate = useNavigate();
  const locationRoute = useLocation();
  const { vacancyId } = useParams<{ vacancyId?: string }>();
  const { company } = useCompany();
  const isEditMode = Boolean(vacancyId);

  const [existingVacancy, setExistingVacancy] = useState<VacancyItem | null>(null);
  const [notFound, setNotFound] = useState(false);

  const [step, setStep] = useState<1 | 2>(isEditMode ? 2 : 1);
  const [selectedJob, setSelectedJob] = useState<JobTemplate | null>(null);
  const [catalogPositions, setCatalogPositions] = useState<JobTemplate[]>([]);
  const [activeTab, setActiveTab] = useState<'my_positions' | 'catalog'>('my_positions');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const [location, setLocation] = useState('Jakarta Pusat');
  const [candidateDomicile, setCandidateDomicile] = useState('Terbuka Semua Domisili');
  const [workType, setWorkType] = useState('Penuh Waktu (Full-Time)');
  const [workModel, setWorkModel] = useState('On-site (WFO)');
  const [status, setStatus] = useState<VacancyStatus>('Aktif');
  const [applicationDeadline, setApplicationDeadline] = useState<string>(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );

  const dateInputRef = useRef<HTMLInputElement>(null);

  const myPositions = useMemo(() => getStoredCustomTemplates(), []);

  useEffect(() => {
    scrollToTop();
    let mounted = true;
    const loadCatalog = async () => {
      try {
        const { allTemplates } = await import('../../data/catalogs/jobs');
        if (mounted) {
          setCatalogPositions(allTemplates || []);
        }
      } catch (err) {
        console.error('Failed to load job templates:', err);
      }
    };
    loadCatalog();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const preselected = (locationRoute.state as { selectedTemplate?: JobTemplate } | null)?.selectedTemplate;
    if (preselected && !isEditMode) {
      setSelectedJob(preselected);
      setLocation(company?.kabupaten ? `${company.kabupaten}, ${company.provinsi || 'Indonesia'}` : 'Jakarta Pusat');
      setCandidateDomicile(company?.kabupaten || 'Terbuka Semua Domisili');
      setStep(2);
    }
  }, [locationRoute.state, isEditMode, company]);

  useEffect(() => {
    if (!vacancyId) return;
    const found = getStoredVacancies().find((v) => v.id === vacancyId);
    if (!found) {
      setNotFound(true);
      return;
    }
    setExistingVacancy(found);
    setSelectedJob(found.rawJobTemplate || null);
    setLocation(found.location || 'Jakarta Pusat');
    setCandidateDomicile(found.candidateDomicile || 'Terbuka Semua Domisili');
    setWorkType(found.workType || 'Penuh Waktu (Full-Time)');
    setWorkModel(found.workModel || 'On-site (WFO)');
    setStatus(found.status || 'Aktif');
    setApplicationDeadline(
      found.applicationDeadline || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    );
    setStep(2);
  }, [vacancyId]);

  const currentList = activeTab === 'my_positions' ? myPositions : catalogPositions;

  const filteredList = useMemo(() => {
    if (!searchQuery.trim()) return currentList;
    const q = searchQuery.toLowerCase();
    return currentList.filter(
      (job) =>
        job.nama.toLowerCase().includes(q) ||
        (job.departemen && job.departemen.toLowerCase().includes(q)) ||
        (job.level && job.level.toLowerCase().includes(q))
    );
  }, [currentList, searchQuery]);

  const handleSelectJobForAdjustment = (job: JobTemplate) => {
    setSelectedJob(job);
    setLocation(company?.kabupaten ? `${company.kabupaten}, ${company.provinsi || 'Indonesia'}` : 'Jakarta Pusat');
    setCandidateDomicile(company?.kabupaten ? company.kabupaten : 'Terbuka Semua Domisili');
    setIsSearchOpen(false);
    setFormError(null);
    setStep(2);
    scrollToTop();
  };

  const handleDateContainerClick = () => {
    if (dateInputRef.current && typeof dateInputRef.current.showPicker === 'function') {
      try {
        dateInputRef.current.showPicker();
      } catch {
        // Fallback to native input
      }
    }
  };

  const handleSubmit = () => {
    if (!location.trim()) {
      setFormError('Posisi penempatan / area kota wajib diisi.');
      return;
    }
    if (!applicationDeadline) {
      setFormError('Batas akhir pendaftaran wajib dipilih.');
      return;
    }
    if (!selectedJob && !existingVacancy) {
      setFormError('Silakan pilih template job desk terlebih dahulu.');
      return;
    }

    setFormError(null);
    const today = new Date().toISOString().split('T')[0];

    if (isEditMode && existingVacancy) {
      const updatedVacancy: VacancyItem = {
        ...existingVacancy,
        location: location.trim(),
        candidateDomicile: candidateDomicile.trim() || 'Terbuka Semua Domisili',
        workType: workType as VacancyItem['workType'],
        workModel: workModel as VacancyItem['workModel'],
        status,
        applicationDeadline,
        updatedAt: today,
      };
      saveVacancy(updatedVacancy);
      navigate(`/screening/${updatedVacancy.id}`);
      return;
    }

    if (!selectedJob) return;

    const salaryMin = selectedJob.kompensasi?.gajiPokok?.minimal || 5000000;
    const salaryMax = selectedJob.kompensasi?.gajiPokok?.maksimal || 10000000;

    const formState: CreateVacancyFormState = {
      jobTemplateId: selectedJob.id,
      jobTitle: selectedJob.nama,
      department: selectedJob.departemen || '',
      level: selectedJob.level || '',
      companyName: company?.nama || 'PT Perusahaan Solusi',
      location: location.trim(),
      candidateDomicile: candidateDomicile.trim() || 'Terbuka Semua Domisili',
      workType: workType as CreateVacancyFormState['workType'],
      workModel: workModel as CreateVacancyFormState['workModel'],
      salaryDisplay: true,
      salaryMin,
      salaryMax,
      applicationDeadline,
      contactEmail: company?.email || 'recruitment@perusahaan.co.id',
      status: 'Aktif',
      customNotes: '',
    };

    const breakdown = generateAtsBreakdown(selectedJob, formState);

    const newVacancy: VacancyItem = {
      id: `VAC-${Date.now().toString().slice(-5)}`,
      jobTemplateId: selectedJob.id,
      jobTitle: formState.jobTitle,
      department: formState.department,
      level: formState.level,
      companyName: formState.companyName,
      location: formState.location,
      candidateDomicile: formState.candidateDomicile,
      workType: formState.workType,
      workModel: formState.workModel,
      salaryDisplay: formState.salaryDisplay,
      salaryMin: formState.salaryMin,
      salaryMax: formState.salaryMax,
      applicationDeadline: formState.applicationDeadline,
      contactEmail: formState.contactEmail,
      status: formState.status,
      createdAt: today,
      updatedAt: today,
      rawJobTemplate: selectedJob,
      atsBreakdown: breakdown,
    };

    saveVacancy(newVacancy);
    navigate(`/screening/${newVacancy.id}`);
  };

  const handleDelete = () => {
    if (!existingVacancy) return;
    deleteVacancy(existingVacancy.id);
    navigate('/screening', { replace: true });
  };

  const handleBack = () => {
    if (!isEditMode && step === 2) {
      setStep(1);
      scrollToTop();
      return;
    }
    if (isEditMode && vacancyId) {
      navigate(`/screening/${vacancyId}`);
      return;
    }
    navigate('/screening');
  };

  if (notFound) {
    return (
      <div className="w-full flex-1 flex flex-col items-center justify-center p-8 text-center">
        <HideBottomNav />
        <PageHeaderTitle
          title="Lowongan Kosong"
          subtitle="Data tidak ditemukan"
          onBack={() => navigate('/screening')}
          hideHamburger={true}
        />
        <AlertCircle className="w-12 h-12 text-slate-400 mb-3" />
        <h2 className="text-base font-bold text-slate-800">Lowongan tidak ditemukan</h2>
        <p className="text-xs text-slate-500 mt-1">Data lowongan yang dicari mungkin telah dihapus.</p>
        <button
          type="button"
          onClick={() => navigate('/screening')}
          className="mt-4 px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 cursor-pointer"
        >
          Kembali ke Daftar
        </button>
      </div>
    );
  }

  const jobLabel = selectedJob?.nama || existingVacancy?.jobTitle || 'Lowongan';
  const headerTitle = isEditMode ? 'Edit Lowongan' : step === 1 ? 'Pilih Job Desk' : 'Detail Lowongan';
  const rawSubtitle =
    step === 1
      ? 'Pilih posisi atau katalog'
      : `${jobLabel}`;
  const headerSubtitle = rawSubtitle.length > 30 ? `${rawSubtitle.slice(0, 29)}…` : rawSubtitle;

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <HideBottomNav />
      <PageHeaderTitle
        title={headerTitle}
        subtitle={headerSubtitle}
        onBack={handleBack}
        hideHamburger={true}
      />

      {step === 1 && !isSearchOpen && (
        <>
          <DesktopHeaderActions>
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Cari Posisi</span>
            </button>
          </DesktopHeaderActions>
          <MobileHeaderActions>
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="h-8 w-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center cursor-pointer"
              aria-label="Cari Job Desk"
            >
              <Search className="w-4 h-4" />
            </button>
          </MobileHeaderActions>
        </>
      )}

      {step === 1 && isSearchOpen && (
        <PageHeaderSearch
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onClose={() => {
            setIsSearchOpen(false);
            setSearchQuery('');
          }}
          placeholder="Cari nama jabatan atau departemen..."
        />
      )}

      {step === 1 && (
        <PageHeaderSubbar>
          <div className="grid grid-cols-2 px-2 sm:px-4 w-full">
            <button
              type="button"
              onClick={() => setActiveTab('my_positions')}
              className={`relative py-3 text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'my_positions'
                  ? 'text-blue-600 font-bold'
                  : 'text-slate-500 hover:text-slate-800 font-medium'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Posisi Saya ({myPositions.length})</span>
              {activeTab === 'my_positions' && (
                <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-blue-600 rounded-t-full" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('catalog')}
              className={`relative py-3 text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'catalog'
                  ? 'text-blue-600 font-bold'
                  : 'text-slate-500 hover:text-slate-800 font-medium'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>Katalog ({catalogPositions.length})</span>
              {activeTab === 'catalog' && (
                <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-blue-600 rounded-t-full" />
              )}
            </button>
          </div>
        </PageHeaderSubbar>
      )}

      {step === 2 && (
        <>
          {isEditMode && existingVacancy && (
            <FormHeaderActions
              onDelete={() => setConfirmingDelete(true)}
              confirmingDelete={confirmingDelete}
              onConfirmDelete={handleDelete}
              onCancelDelete={() => setConfirmingDelete(false)}
              deleteTitle="Hapus lowongan"
            />
          )}
          <FormSaveBar
            label={isEditMode ? 'Simpan Perubahan' : 'Buat Lowongan'}
            onClick={handleSubmit}
          />
        </>
      )}

      {step === 1 ? (
        <div className="space-y-3">
          {filteredList.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl py-16 px-6 text-center text-slate-500 text-xs">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
                <Search className="w-5 h-5 text-slate-400" />
              </div>
              Tidak ada posisi job desk yang ditemukan.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredList.map((job) => (
                <div
                  key={job.id}
                  onClick={() => handleSelectJobForAdjustment(job)}
                  className="flex items-center justify-between p-3.5 bg-white border border-slate-200/90 hover:border-blue-400 hover:shadow-xs rounded-2xl transition-all cursor-pointer group gap-2"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-blue-700 transition-colors truncate">
                        {job.nama}
                      </h4>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {job.departemen || 'Umum'} {job.level ? `• ${job.level}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/job-desk/detail/${job.id}`, {
                          state: {
                            template: job,
                            backTo: '/screening/baru',
                            actionButtonText: 'Buat Lowongan Ini',
                            returnToVacancyForm: true,
                          },
                        });
                      }}
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                      title="Lihat detail posisi"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="w-full space-y-5">
          {formError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium">
              {formError}
            </div>
          )}

          <FormSectionCard
            title="Posisi Terpilih"
            rightAction={
              !isEditMode ? (
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  Ganti Posisi
                </button>
              ) : undefined
            }
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate">{jobLabel}</div>
                <div className="text-xs text-slate-500 truncate">
                  {selectedJob?.departemen || existingVacancy?.department || 'Umum'}
                  {(selectedJob?.level || existingVacancy?.level)
                    ? ` • ${selectedJob?.level || existingVacancy?.level}`
                    : ''}
                </div>
              </div>
            </div>
          </FormSectionCard>

          <FormSectionCard title="Pengaturan Lowongan">
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="w-full">
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Posisi Penempatan / Area Kota <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="flex h-9 w-full rounded-xl border border-slate-200/90 bg-[#f3f6fa] px-3 py-1.5 text-xs font-normal text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="w-full">
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Target Domisili Pelamar (Tracking Domisili)
                  </label>
                  <input
                    type="text"
                    value={candidateDomicile}
                    onChange={(e) => setCandidateDomicile(e.target.value)}
                    className="flex h-9 w-full rounded-xl border border-slate-200/90 bg-[#f3f6fa] px-3 py-1.5 text-xs font-normal text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Jenis Waktu Kerja"
                  value={workType}
                  onChange={(e) => setWorkType(e.target.value)}
                  options={[
                    { value: 'Penuh Waktu (Full-Time)', label: 'Penuh Waktu (Full-Time)' },
                    { value: 'Paruh Waktu (Part-Time)', label: 'Paruh Waktu (Part-Time)' },
                    { value: 'Kontrak (PKWT)', label: 'Kontrak (PKWT)' },
                    { value: 'Magang (Internship)', label: 'Magang (Internship)' },
                    { value: 'Freelance / Proyek', label: 'Freelance / Proyek' },
                  ]}
                />

                <Select
                  label="Model Kerja"
                  value={workModel}
                  onChange={(e) => setWorkModel(e.target.value)}
                  options={[
                    { value: 'On-site (WFO)', label: 'On-site (WFO)' },
                    { value: 'Hybrid', label: 'Hybrid' },
                    { value: 'Remote (WFH)', label: 'Remote (WFH)' },
                  ]}
                />
              </div>

              <div className={`grid grid-cols-1 ${isEditMode ? 'sm:grid-cols-2' : ''} gap-4`}>
                <div className="w-full">
                  <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                    Batas Akhir Pendaftaran <span className="text-red-500">*</span>
                  </label>
                  <div
                    onClick={handleDateContainerClick}
                    className="relative flex items-center h-9 w-full rounded-xl border border-slate-200/90 bg-[#f3f6fa] px-3 py-1.5 text-xs transition-all focus-within:border-blue-500 focus-within:ring-1 cursor-pointer"
                  >
                    <span
                      className={`flex-1 text-xs truncate select-none ${
                        applicationDeadline ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      {applicationDeadline ? formatDateDisplay(applicationDeadline) : ''}
                    </span>
                    <Calendar className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
                    <input
                      ref={dateInputRef}
                      type="date"
                      value={applicationDeadline || ''}
                      onChange={(e) => {
                        if (e.target.value) setApplicationDeadline(e.target.value);
                      }}
                      className="absolute inset-0 opacity-0 w-full h-full cursor-pointer text-base"
                    />
                  </div>
                </div>

                {isEditMode && (
                  <Select
                    label="Status Lowongan"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as VacancyStatus)}
                    options={[
                      { value: 'Aktif', label: 'Aktif' },
                      { value: 'Draft', label: 'Draft' },
                      { value: 'Ditutup', label: 'Ditutup' },
                    ]}
                  />
                )}
              </div>
            </div>
          </FormSectionCard>
        </div>
      )}
    </div>
  );
};

export default VacancyFormPage;

import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { AlertCircle } from 'lucide-react';
import { db } from '../../db/database';
import { Leave, LeaveCategory, LeaveTypePolicy, EmployeeLeaveQuota } from '../../types';
import {
  addLeave,
  updateLeave,
  deleteLeave,
  DEFAULT_LEAVE_POLICIES,
  getLeavePolicies,
  getSavedLeaveQuotas,
  calculateAllEmployeesLeaveSummary,
} from '../../services/leave-service';
import {
  DatePickerInput,
  Select,
  Input,
  Textarea,
  FormHeaderActions,
  FormSaveBar,
  RouteLoadingIndicator,
} from '../../components/ui';
import { FormSectionCard } from '../../components/ui/form-section-card';
import {
  PageHeaderTitle,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { LeaveEmployeeCombobox } from './combobox-karyawan';
import { calculateDuration } from './utils-helper';
import { scrollToTop } from '../../components/layout/scroll-to-top';

export function CutiFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEdit = Boolean(id);
  const selectedYear = new Date().getFullYear();

  const employees = useLiveQuery(() => db.employees.toArray(), []) || [];
  const departments = useLiveQuery(() => db.departments.toArray(), []) || [];
  const leaves = useLiveQuery(() => db.leaves.toArray(), []) || [];
  const existingLeave = useLiveQuery(() => (id ? db.leaves.get(id) : undefined), [id]);

  const [leavePolicies, setLeavePolicies] = useState<LeaveTypePolicy[]>(DEFAULT_LEAVE_POLICIES);
  const [savedQuotas, setSavedQuotas] = useState<Record<string, EmployeeLeaveQuota>>({});
  const [initialized, setInitialized] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const today = new Date().toISOString().split('T')[0];
  const [formData, setFormData] = useState({
    employeeId: '',
    leaveType: 'Tahunan' as LeaveCategory,
    startDate: today,
    endDate: today,
    duration: 1,
    reason: '',
    status: 'Approved' as Leave['status'],
  });

  useEffect(() => {
    scrollToTop(false);
    getLeavePolicies().then(setLeavePolicies).catch(console.error);
    getSavedLeaveQuotas().then(setSavedQuotas).catch(console.error);
  }, []);

  useEffect(() => {
    if (isEdit && existingLeave && !initialized) {
      setFormData({
        employeeId: existingLeave.employeeId,
        leaveType: existingLeave.leaveType,
        startDate: existingLeave.startDate,
        endDate: existingLeave.endDate,
        duration: existingLeave.duration || 1,
        reason: existingLeave.reason || '',
        status: existingLeave.status || 'Approved',
      });
      setInitialized(true);
    }
  }, [isEdit, existingLeave, initialized]);

  const departmentMap = useMemo(
    () => new Map(departments.map((d) => [d.id, d.name])),
    [departments]
  );

  const employeeLeaveSummaries = useMemo(
    () =>
      calculateAllEmployeesLeaveSummary(
        employees,
        leaves,
        savedQuotas,
        selectedYear,
        leavePolicies
      ),
    [employees, leaves, savedQuotas, selectedYear, leavePolicies]
  );

  const selectedEmpSummary = useMemo(() => {
    if (!formData.employeeId) return null;
    return employeeLeaveSummaries.find((s) => s.employeeId === formData.employeeId) || null;
  }, [formData.employeeId, employeeLeaveSummaries]);

  const policyOptions = useMemo(
    () =>
      leavePolicies.map((p) => ({
        value: p.name,
        label: `${p.name} (${p.code})`,
        subLabel: p.defaultQuota > 0 ? `${p.defaultQuota} Hari` : 'Fleksibel',
      })),
    [leavePolicies]
  );

  const handleBack = () => {
    if (isEdit && id) {
      navigate(`/cuti/pengajuan/${id}`);
    } else {
      navigate('/cuti?tab=pengajuan');
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);
    if (!formData.employeeId) {
      setErrorMsg('Silakan pilih karyawan terlebih dahulu.');
      return;
    }
    if (!formData.startDate || !formData.endDate) {
      setErrorMsg('Tanggal mulai dan tanggal selesai wajib diisi.');
      return;
    }
    if (formData.startDate > formData.endDate) {
      setErrorMsg('Tanggal mulai tidak boleh melebihi tanggal selesai.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEdit && id) {
        await updateLeave(id, formData);
        navigate(`/cuti/pengajuan/${id}`);
      } else {
        await addLeave(formData);
        navigate('/cuti?tab=pengajuan');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menyimpan pengajuan cuti.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    setIsSubmitting(true);
    try {
      await deleteLeave(id);
      navigate('/cuti?tab=pengajuan');
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menghapus pengajuan cuti.');
      setConfirmDelete(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isEdit && existingLeave === undefined) {
    return (
      <div className="w-full flex-1 flex flex-col">
        <HideBottomNav />
        <PageHeaderTitle
          title="Edit Pengajuan"
          subtitle="Formulir permohonan cuti resmi"
          onBack={handleBack}
          hideHamburger={true}
        />
        <RouteLoadingIndicator showDelayMs={0} label="Memuat data pengajuan cuti..." />
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <HideBottomNav />

      <PageHeaderTitle
        title={isEdit ? 'Edit Pengajuan' : 'Ajukan Cuti'}
        subtitle="Formulir permohonan cuti resmi"
        onBack={handleBack}
        hideHamburger={true}
      />

      {isEdit && existingLeave && (
        <FormHeaderActions
          onDelete={() => setConfirmDelete(true)}
          deleteDisabled={isSubmitting}
          confirmingDelete={confirmDelete}
          onConfirmDelete={handleDelete}
          onCancelDelete={() => setConfirmDelete(false)}
        />
      )}

      <form id="cuti-form" onSubmit={handleSubmit} className="w-full space-y-5 text-xs">
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <FormSectionCard title="Informasi Permohonan Cuti / Izin">
          <div className="space-y-4">
            <LeaveEmployeeCombobox
              label="Nama Karyawan"
              value={formData.employeeId}
              onChange={(empId) => setFormData({ ...formData, employeeId: empId })}
              employees={employees}
              departmentsMap={departmentMap}
              placeholder=""
            />

            {selectedEmpSummary && (
              <div className="p-3.5 bg-blue-50/80 border border-blue-200/80 rounded-xl flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-600 text-xs font-normal">
                    Sisa Kuota Cuti Tahunan:
                  </span>
                  <div className="text-[10px] text-slate-400 font-normal">
                    Tahun {selectedYear}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-blue-700">
                    {selectedEmpSummary.remainingAnnual} Hari
                  </span>
                  <div className="text-[10px] text-slate-500 font-normal">
                    dari total {selectedEmpSummary.totalEntitlement} hari
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Select
                label="Jenis Cuti / Izin"
                value={formData.leaveType}
                onChange={(e) =>
                  setFormData({ ...formData, leaveType: e.target.value as LeaveCategory })
                }
                options={policyOptions}
              />

              <Select
                label="Status Pengajuan"
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value as Leave['status'] })
                }
                options={[
                  { value: 'Approved', label: 'Disetujui' },
                  { value: 'Pending', label: 'Menunggu' },
                  { value: 'Rejected', label: 'Ditolak' },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <DatePickerInput
                label="Tanggal Mulai"
                required
                value={formData.startDate}
                onChange={(newStart) => {
                  const newDur = calculateDuration(newStart, formData.endDate);
                  setFormData({
                    ...formData,
                    startDate: newStart,
                    duration: newStart <= formData.endDate ? newDur : 1,
                  });
                }}
              />
              <DatePickerInput
                label="Tanggal Selesai"
                required
                min={formData.startDate}
                value={formData.endDate}
                onChange={(newEnd) => {
                  const newDur = calculateDuration(formData.startDate, newEnd);
                  setFormData({ ...formData, endDate: newEnd, duration: newDur });
                }}
              />
              <Input
                label="Durasi (Jumlah Hari Kerja)"
                type="number"
                required
                min={1}
                value={formData.duration}
                onChange={(e) =>
                  setFormData({ ...formData, duration: parseInt(e.target.value, 10) || 1 })
                }
              />
            </div>

            <div>
              <label className="block mb-1.5 text-[11px] font-normal text-slate-600/75">
                Keterangan / Alasan
              </label>
              <Textarea
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                className="bg-[#f3f6fa] border-slate-200 rounded-xl text-xs min-h-[100px]"
              />
            </div>
          </div>
        </FormSectionCard>
      </form>

      <FormSaveBar
        type="submit"
        form="cuti-form"
        label={isEdit ? 'Simpan' : 'Ajukan Cuti'}
        loading={isSubmitting}
      />
    </div>
  );
}

export default CutiFormPage;

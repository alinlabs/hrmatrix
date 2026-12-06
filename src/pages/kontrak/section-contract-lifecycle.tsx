import React from 'react';
import { Textarea, FormSectionCard } from '../../components/ui';
import { ContractDocument } from './types';
import { generateDefaultClauses, formatRupiah } from '../../data/catalogs/templates/contracts';

interface SectionContractLifecycleProps {
  doc: ContractDocument;
  onChange: (updated: ContractDocument) => void;
  activeTab: string;
}

export const SectionContractLifecycle: React.FC<SectionContractLifecycleProps> = ({
  doc,
  onChange,
  activeTab,
}) => {
  if (activeTab === 'offering') {
    const offering = doc.offering || {
      offerExpiryDate: doc.signingDate,
      offeredEmploymentStatus: 'PKWT' as const,
      contractOrProbationMonths: doc.job.contractDurationMonths || 12,
      targetJoinDate: doc.job.startDate,
      benefitsSummary:
        'BPJS Kesehatan & Ketenagakerjaan (JKK, JKM, JHT, JP, JKP), THR Keagamaan, dan Uang Kompensasi PKWT.',
      onboardingConditions:
        'Verifikasi kesesuaian salinan digital KTP, NPWP, ijazah pendidikan terakhir (tanpa penahanan dokumen asli sesuai Pasal 78 UU 27/2026).',
      hrContactName: 'HR Recruitment & Talent Acquisition',
      hrContactEmail: doc.company.email || 'hr@perusahaan.co.id',
    };

    const updateOffering = (patch: Partial<NonNullable<ContractDocument['offering']>>) => {
      const nextDoc: ContractDocument = {
        ...doc,
        offering: { ...offering, ...patch },
      };
      nextDoc.clauses = generateDefaultClauses('OFFERING', nextDoc);
      onChange(nextDoc);
    };

    return (
      <div className="space-y-5 w-full">
        <FormSectionCard title="Detail Surat Penawaran Kerja (Offering Letter)" bodyClassName="space-y-3">

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Status Kerja yang Ditawarkan *
              </label>
              <select
                value={offering.offeredEmploymentStatus}
                onChange={(e) =>
                  updateOffering({
                    offeredEmploymentStatus: e.target.value as 'PKWT' | 'PKWTT' | 'INTERNSHIP',
                  })
                }
                className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900 font-semibold"
              >
                <option value="PKWT">PKWT (Kontrak Waktu Tertentu)</option>
                <option value="PKWTT">PKWTT (Karyawan Tetap + Probation)</option>
                <option value="INTERNSHIP">Magang / Pemagangan</option>
              </select>
            </div>

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Durasi Kontrak / Probation (Bulan)
              </label>
              <input
                type="number"
                min={1}
                max={60}
                value={offering.contractOrProbationMonths}
                onChange={(e) =>
                  updateOffering({ contractOrProbationMonths: parseInt(e.target.value, 10) || 1 })
                }
                className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
              />
            </div>

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Target Tanggal Mulai Bergabung *
              </label>
              <input
                type="date"
                value={offering.targetJoinDate}
                onChange={(e) => updateOffering({ targetJoinDate: e.target.value })}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
              />
            </div>

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Batas Konfirmasi Kandidat *
              </label>
              <input
                type="date"
                value={offering.offerExpiryDate}
                onChange={(e) => updateOffering({ offerExpiryDate: e.target.value })}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Nama Kontak HRD Konfirmasi
              </label>
              <input
                type="text"
                value={offering.hrContactName || ''}
                onChange={(e) => updateOffering({ hrContactName: e.target.value })}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
              />
            </div>

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Email Resmi Pengembalian Offering
              </label>
              <input
                type="email"
                value={offering.hrContactEmail || ''}
                onChange={(e) => updateOffering({ hrContactEmail: e.target.value })}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Ringkasan Benefit & Jaminan Sosial
            </label>
            <Textarea
              value={offering.benefitsSummary}
              onChange={(e) => updateOffering({ benefitsSummary: e.target.value })}
            />
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Syarat Pra-Onboarding (Patuh Pasal 78 UU 27/2026: Larangan Penahanan Ijazah Asli)
            </label>
            <Textarea
              value={offering.onboardingConditions}
              onChange={(e) => updateOffering({ onboardingConditions: e.target.value })}
            />
          </div>
        </FormSectionCard>
      </div>
    );
  }

  if (activeTab === 'renewal' && doc.renewal) {
    return (
      <div className="space-y-5 w-full">
        <FormSectionCard title="Detail Kontrak Sebelumnya & Masa Perpanjangan Baru" bodyClassName="space-y-3">

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Nomor Kontrak Sebelumnya *</label>
              <input
                type="text"
                value={doc.renewal.previousContractNumber}
                onChange={(e) => onChange({
                  ...doc,
                  renewal: { ...doc.renewal!, previousContractNumber: e.target.value }
                })}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
              />
            </div>

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Mulai Perpanjangan Baru *</label>
              <input
                type="date"
                value={doc.renewal.renewalStartDate}
                onChange={(e) => onChange({
                  ...doc,
                  renewal: { ...doc.renewal!, renewalStartDate: e.target.value }
                })}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
              />
            </div>

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Akhir Perpanjangan Baru *</label>
              <input
                type="date"
                value={doc.renewal.renewalEndDate}
                onChange={(e) => onChange({
                  ...doc,
                  renewal: { ...doc.renewal!, renewalEndDate: e.target.value }
                })}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Alasan Pertimbangan Perpanjangan</label>
            <Textarea
              value={doc.renewal.renewalReason}
              onChange={(e) => onChange({
                ...doc,
                renewal: { ...doc.renewal!, renewalReason: e.target.value }
              })}
            />
          </div>

          <div className="pt-2 border-t border-slate-200">
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Gaji Pokok Baru pada Masa Perpanjangan (Rp)</label>
            <input
              type="number"
              value={doc.renewal.newBasicSalary || doc.compensation.basicSalary}
              onChange={(e) => onChange({
                ...doc,
                renewal: { ...doc.renewal!, newBasicSalary: parseFloat(e.target.value) || 0 }
              })}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
            />
          </div>
        </FormSectionCard>
      </div>
    );
  }

  if (activeTab === 'promotion') {
    return (
      <div className="space-y-5 w-full">
        <FormSectionCard title="Detail Jabatan Baru & Penyesuaian Upah Promosi" bodyClassName="space-y-3">

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Jabatan Lama</label>
              <input
                type="text"
                value={doc.promotion?.previousPositionTitle || doc.job.positionTitle}
                onChange={(e) => {
                  const updatedPromo = {
                    ...(doc.promotion || {
                      previousPositionTitle: doc.job.positionTitle,
                      newPositionTitle: 'Senior Manager',
                      previousDepartment: doc.job.department,
                      newDepartment: doc.job.department,
                      effectiveDate: doc.signingDate,
                      considerations: [],
                      legalReferences: [],
                      observations: [],
                      decisions: []
                    }),
                    previousPositionTitle: e.target.value
                  };
                  onChange({ ...doc, promotion: updatedPromo });
                }}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
              />
            </div>

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Jabatan Baru (Promosi) *</label>
              <input
                type="text"
                value={doc.promotion?.newPositionTitle || 'Senior Software Engineer'}
                onChange={(e) => {
                  const val = e.target.value;
                  const updatedPromo = {
                    ...(doc.promotion || {
                      previousPositionTitle: doc.job.positionTitle,
                      newPositionTitle: val,
                      previousDepartment: doc.job.department,
                      newDepartment: doc.job.department,
                      effectiveDate: doc.signingDate,
                      considerations: [],
                      legalReferences: [],
                      observations: [],
                      decisions: []
                    }),
                    newPositionTitle: val
                  };
                  const updatedDoc = {
                    ...doc,
                    job: { ...doc.job, positionTitle: val },
                    promotion: updatedPromo
                  };
                  updatedDoc.clauses = generateDefaultClauses('SK_PROMOSI', updatedDoc);
                  onChange(updatedDoc);
                }}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900 font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Tanggal Efektif Promosi *</label>
              <input
                type="date"
                value={doc.promotion?.effectiveDate || doc.signingDate}
                onChange={(e) => {
                  const updatedPromo = {
                    ...(doc.promotion || {
                      previousPositionTitle: doc.job.positionTitle,
                      newPositionTitle: doc.job.positionTitle,
                      previousDepartment: doc.job.department,
                      newDepartment: doc.job.department,
                      effectiveDate: e.target.value,
                      considerations: [],
                      legalReferences: [],
                      observations: [],
                      decisions: []
                    }),
                    effectiveDate: e.target.value
                  };
                  onChange({ ...doc, promotion: updatedPromo });
                }}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
              />
            </div>

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Gaji Pokok Baru (Rp)</label>
              <input
                type="number"
                value={doc.promotion?.newBasicSalary || doc.compensation.basicSalary}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  const updatedPromo = {
                    ...(doc.promotion || {
                      previousPositionTitle: doc.job.positionTitle,
                      newPositionTitle: doc.job.positionTitle,
                      previousDepartment: doc.job.department,
                      newDepartment: doc.job.department,
                      effectiveDate: doc.signingDate,
                      considerations: [],
                      legalReferences: [],
                      observations: [],
                      decisions: []
                    }),
                    newBasicSalary: val
                  };
                  const updatedDoc = {
                    ...doc,
                    compensation: { ...doc.compensation, basicSalary: val },
                    promotion: updatedPromo
                  };
                  updatedDoc.clauses = generateDefaultClauses('SK_PROMOSI', updatedDoc);
                  onChange(updatedDoc);
                }}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900 font-bold"
              />
            </div>
          </div>
        </FormSectionCard>
      </div>
    );
  }

  if (activeTab === 'warning' && doc.warning) {
    return (
      <div className="space-y-5 w-full">
        <FormSectionCard title="Detail Kronologi Pelanggaran & Dasar Sanksi SP" bodyClassName="space-y-3">

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Tanggal Terjadinya Kejadian *</label>
              <input
                type="date"
                value={doc.warning.incidentDate}
                onChange={(e) => onChange({
                  ...doc,
                  warning: { ...doc.warning!, incidentDate: e.target.value }
                })}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
              />
            </div>

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Masa Berlaku SP Hingga (Standar 6 Bulan) *</label>
              <input
                type="date"
                value={doc.warning.validUntilDate}
                onChange={(e) => onChange({
                  ...doc,
                  warning: { ...doc.warning!, validUntilDate: e.target.value }
                })}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Kategori Pelanggaran Disiplin</label>
            <input
              type="text"
              value={doc.warning.violationCategory}
              onChange={(e) => onChange({
                ...doc,
                warning: { ...doc.warning!, violationCategory: e.target.value }
              })}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
            />
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Rujukan Pasal Peraturan Perusahaan / PKB</label>
            <input
              type="text"
              value={doc.warning.violationClauseReference}
              onChange={(e) => onChange({
                ...doc,
                warning: { ...doc.warning!, violationClauseReference: e.target.value }
              })}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
            />
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Deskripsi Fakta & Kronologi Pelanggaran *</label>
            <Textarea
              value={doc.warning.violationDescription}
              onChange={(e) => onChange({
                ...doc,
                warning: { ...doc.warning!, violationDescription: e.target.value }
              })}
            />
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Kewajiban Tindakan Perbaikan bagi Karyawan</label>
            <Textarea
              value={doc.warning.correctiveActions}
              onChange={(e) => onChange({
                ...doc,
                warning: { ...doc.warning!, correctiveActions: e.target.value }
              })}
            />
          </div>
        </FormSectionCard>
      </div>
    );
  }

  if (activeTab === 'termination' && doc.termination) {
    return (
      <div className="space-y-5 w-full">
        <FormSectionCard title="Tanggal Efektif & Alasan Pengakhiran Hubungan Kerja" bodyClassName="space-y-3">

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Tanggal Efektif Berakhir *</label>
              <input
                type="date"
                value={doc.termination.effectiveDate}
                onChange={(e) => onChange({
                  ...doc,
                  termination: { ...doc.termination!, effectiveDate: e.target.value }
                })}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
              />
            </div>

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Hari Kerja Terakhir (Last Working Day) *</label>
              <input
                type="date"
                value={doc.termination.lastWorkingDay}
                onChange={(e) => onChange({
                  ...doc,
                  termination: { ...doc.termination!, lastWorkingDay: e.target.value }
                })}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Alasan Resmi Pengakhiran Hubungan Kerja</label>
            <Textarea
              value={doc.termination.terminationReason}
              onChange={(e) => onChange({
                ...doc,
                termination: { ...doc.termination!, terminationReason: e.target.value }
              })}
            />
          </div>
        </FormSectionCard>

        {/* Hak Finansial & Kompensasi */}
        <FormSectionCard title="Penyelesaian Hak Finansial (Pesangon, Kompensasi, Hak)" bodyClassName="space-y-3">

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Uang Kompensasi Selesai PKWT (UU 27/2026 &amp; PP 35/2021)</label>
              <input
                type="number"
                value={doc.termination.pkwtCompensationPay}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  const total = val + (doc.termination?.severancePay || 0) + (doc.termination?.serviceAwardPay || 0) + (doc.termination?.rightsCompensationPay || 0);
                  onChange({
                    ...doc,
                    termination: { ...doc.termination!, pkwtCompensationPay: val, totalFinancialSettlement: total }
                  });
                }}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
              />
            </div>

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Uang Pesangon (Jika PHK)</label>
              <input
                type="number"
                value={doc.termination.severancePay}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  const total = (doc.termination?.pkwtCompensationPay || 0) + val + (doc.termination?.serviceAwardPay || 0) + (doc.termination?.rightsCompensationPay || 0);
                  onChange({
                    ...doc,
                    termination: { ...doc.termination!, severancePay: val, totalFinancialSettlement: total }
                  });
                }}
                className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
              />
            </div>
          </div>

          <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs flex items-center justify-between">
            <span className="font-semibold text-slate-700">Total Penyelesaian Finansial Bersih:</span>
            <span className="font-bold text-rose-600 text-sm">
              {formatRupiah(doc.termination.totalFinancialSettlement)}
            </span>
          </div>
        </FormSectionCard>

        {/* Paklaring / Surat Pengalaman Kerja */}
        <FormSectionCard title="Surat Keterangan / Pengalaman Kerja (Paklaring)" bodyClassName="space-y-3">

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Nomor Surat Paklaring</label>
            <input
              type="text"
              value={doc.termination.paklaringReferenceNumber}
              onChange={(e) => onChange({
                ...doc,
                termination: { ...doc.termination!, paklaringReferenceNumber: e.target.value }
              })}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
            />
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Kesan & Penilaian Kinerja Selama Pengabdian</label>
            <Textarea
              value={doc.termination.employmentConductDescription}
              onChange={(e) => onChange({
                ...doc,
                termination: { ...doc.termination!, employmentConductDescription: e.target.value }
              })}
            />
          </div>
        </FormSectionCard>
      </div>
    );
  }

  return null;
};

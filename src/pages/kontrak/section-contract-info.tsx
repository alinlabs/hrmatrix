import React from 'react';
import { ContractDocument } from './types';
import { FormSectionCard } from '../../components/ui';

interface SectionContractInfoProps {
  doc: ContractDocument;
  onChange: (updated: ContractDocument) => void;
}

export const SectionContractInfo: React.FC<SectionContractInfoProps> = ({ doc, onChange }) => {
  return (
    <div className="space-y-5 w-full">
      {/* Nomor & Tanggal Surat */}
      <FormSectionCard title="Nomor & Pengesahan Dokumen" bodyClassName="space-y-3">

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Nomor Resmi Surat / Dokumen *
            </label>
            <input
              type="text"
              value={doc.contractNumber}
              onChange={(e) => onChange({ ...doc, contractNumber: e.target.value })}
              className="w-full text-xs p-2.5 border border-slate-300 rounded-xl bg-[#f3f6fa] text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Tanggal Penandatanganan *
            </label>
            <input
              type="date"
              value={doc.signingDate}
              onChange={(e) => onChange({ ...doc, signingDate: e.target.value })}
              className="w-full text-xs p-2.5 border border-slate-300 rounded-xl bg-[#f3f6fa] text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
              Kota Penandatanganan Dokumen
            </label>
            <input
              type="text"
              value={doc.signingCity}
              onChange={(e) => onChange({ ...doc, signingCity: e.target.value })}
              className="w-full text-xs p-2.5 border border-slate-300 rounded-xl bg-[#f3f6fa] text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </FormSectionCard>

      {/* Identitas Pihak Pertama (Perusahaan) */}
      <FormSectionCard title="Pihak Pertama (Perusahaan / Pemberi Kerja)" bodyClassName="space-y-3">

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Nama Perusahaan *</label>
            <input
              type="text"
              value={doc.company.companyName}
              onChange={(e) => onChange({
                ...doc,
                company: { ...doc.company, companyName: e.target.value }
              })}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
            />
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Bentuk Badan Hukum</label>
            <input
              type="text"
              value={doc.company.legalEntity}
              onChange={(e) => onChange({
                ...doc,
                company: { ...doc.company, legalEntity: e.target.value }
              })}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Nama Pejabat Penandatangan *</label>
            <input
              type="text"
              value={doc.company.representativeName}
              onChange={(e) => onChange({
                ...doc,
                company: { ...doc.company, representativeName: e.target.value }
              })}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
            />
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Jabatan Pejabat *</label>
            <input
              type="text"
              value={doc.company.representativePosition}
              onChange={(e) => onChange({
                ...doc,
                company: { ...doc.company, representativePosition: e.target.value }
              })}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
            />
          </div>
        </div>

        <div>
          <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Alamat Kantor Perusahaan</label>
          <input
            type="text"
            value={doc.company.address}
            onChange={(e) => onChange({
              ...doc,
              company: { ...doc.company, address: e.target.value }
            })}
            className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">NIB / NPWP Perusahaan</label>
            <input
              type="text"
              value={doc.company.nibOrNpwp}
              onChange={(e) => onChange({
                ...doc,
                company: { ...doc.company, nibOrNpwp: e.target.value }
              })}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
            />
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Nomor WLKP Kemnaker</label>
            <input
              type="text"
              value={doc.company.wlkpNumber || ''}
              onChange={(e) => onChange({
                ...doc,
                company: { ...doc.company, wlkpNumber: e.target.value }
              })}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
            />
          </div>
        </div>
      </FormSectionCard>

      {/* Identitas Pihak Kedua (Karyawan) */}
      <FormSectionCard title="Pihak Kedua (Karyawan / Pekerja)" bodyClassName="space-y-3">

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Nama Lengkap Karyawan *</label>
            <input
              type="text"
              value={doc.employee.fullName}
              onChange={(e) => onChange({
                ...doc,
                employee: { ...doc.employee, fullName: e.target.value }
              })}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
            />
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Nomor Induk Kependudukan (NIK KTP) *</label>
            <input
              type="text"
              value={doc.employee.nik}
              onChange={(e) => onChange({
                ...doc,
                employee: { ...doc.employee, nik: e.target.value }
              })}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Tempat Lahir</label>
            <input
              type="text"
              value={doc.employee.birthPlace}
              onChange={(e) => onChange({
                ...doc,
                employee: { ...doc.employee, birthPlace: e.target.value }
              })}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
            />
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Tanggal Lahir</label>
            <input
              type="date"
              value={doc.employee.birthDate}
              onChange={(e) => onChange({
                ...doc,
                employee: { ...doc.employee, birthDate: e.target.value }
              })}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
            />
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Jenis Kelamin</label>
            <select
              value={doc.employee.gender}
              onChange={(e) => onChange({
                ...doc,
                employee: { ...doc.employee, gender: e.target.value as ('Laki-laki' | 'Perempuan') }
              })}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
            >
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Alamat Domisili Karyawan</label>
          <input
            type="text"
            value={doc.employee.address}
            onChange={(e) => onChange({
              ...doc,
              employee: { ...doc.employee, address: e.target.value }
            })}
            className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Nomor Telepon / WhatsApp</label>
            <input
              type="text"
              value={doc.employee.phone}
              onChange={(e) => onChange({
                ...doc,
                employee: { ...doc.employee, phone: e.target.value }
              })}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
            />
          </div>

          <div>
            <label className="block mb-1 text-[11px] font-normal text-slate-600/75">Email Karyawan</label>
            <input
              type="email"
              value={doc.employee.email}
              onChange={(e) => onChange({
                ...doc,
                employee: { ...doc.employee, email: e.target.value }
              })}
              className="w-full text-xs p-2 border border-slate-300 rounded-lg bg-[#f3f6fa] text-slate-900"
            />
          </div>
        </div>
      </FormSectionCard>
    </div>
  );
};

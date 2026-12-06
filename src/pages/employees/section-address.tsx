import React from 'react';
import { Input, Select } from '../../components/ui';
import { WilayahForm, WilayahFieldPatch } from '../../components/ui/wilayah-form';
import { Employee } from '../../types';
import { RESIDENCE_STATUS_OPTIONS } from './constants';

export interface AddressSectionProps {
  formData: Partial<Employee>;
  setFormData: React.Dispatch<React.SetStateAction<Partial<Employee>>>;
}

export function AddressSection({ formData, setFormData }: AddressSectionProps) {
  const handleWilayahBatchChange = (patch: WilayahFieldPatch) => {
    setFormData((prev) => ({ ...prev, ...patch }));
  };

  return (
    <div className="space-y-5">
      {/* Segment 1: Alamat Detail (Input Manual) */}
      <div className="space-y-3">
        <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
          Alamat Detail
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className="col-span-2">
            <Input
              label="Alamat Detail"
              value={formData.address || ''}
              onChange={(e) => setFormData((prev) => ({ ...prev, address: e.target.value }))}
              placeholder=""
            />
          </div>

          <Input
            label="RT"
            value={formData.rt || ''}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '').slice(0, 4);
              setFormData((prev) => ({ ...prev, rt: val }));
            }}
            placeholder=""
          />

          <Input
            label="RW"
            value={formData.rw || ''}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '').slice(0, 4);
              setFormData((prev) => ({ ...prev, rw: val }));
            }}
            placeholder=""
          />

          <div className="col-span-2">
            <Select
              label="Status Kepemilikan Tempat Tinggal"
              value={formData.residenceStatus || ''}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  residenceStatus: e.target.value as Employee['residenceStatus'],
                }))
              }
              options={RESIDENCE_STATUS_OPTIONS}
            />
          </div>
        </div>
      </div>

      {/* Segment 2: Wilayah & Kode Pos (Otomatis API Emsifa) */}
      <div className="space-y-3 pt-4 border-t border-slate-100">
        <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
          Wilayah Administratif &amp; Kode Pos
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <WilayahForm
            province={formData.province}
            city={formData.city}
            district={formData.district}
            village={formData.village}
            postalCode={formData.postalCode}
            onChange={(field, value) => setFormData((prev) => ({ ...prev, [field]: value }))}
            onBatchChange={handleWilayahBatchChange}
          />
        </div>
      </div>
    </div>
  );
}

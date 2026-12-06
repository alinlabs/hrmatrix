import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useWilayah, WilayahVillage, WilayahPostalCodeMatch } from '../../hooks/use-wilayah';
import { isSameWilayahName } from '../../services/wilayah-service';
import { ComboboxInput, ComboboxOption } from './combobox-input';
import { Input } from './index';

export interface WilayahFieldPatch {
  province?: string;
  city?: string;
  district?: string;
  village?: string;
  postalCode?: string;
}

interface WilayahFormProps {
  province?: string;
  city?: string;
  district?: string;
  village?: string;
  postalCode?: string;
  onChange: (field: string, value: string) => void;
  onBatchChange?: (patch: WilayahFieldPatch) => void;
}

export function WilayahForm({
  province,
  city,
  district,
  village,
  postalCode,
  onChange,
  onBatchChange,
}: WilayahFormProps) {
  const { provinces, getRegencies, getDistricts, getVillages, lookupPostalCode } = useWilayah();

  const [regencies, setRegencies] = useState<{ id: string; name: string }[]>([]);
  const [districts, setDistricts] = useState<{ id: string; name: string }[]>([]);
  const [villages, setVillages] = useState<WilayahVillage[]>([]);
  const [isLookingUpPostal, setIsLookingUpPostal] = useState(false);
  const [postalMatches, setPostalMatches] = useState<WilayahPostalCodeMatch[]>([]);
  const [postalNotFound, setPostalNotFound] = useState(false);
  const activePostalQueryRef = useRef<string>('');

  const applyPatch = (patch: WilayahFieldPatch) => {
    if (onBatchChange) {
      onBatchChange(patch);
      return;
    }
    Object.entries(patch).forEach(([key, val]) => {
      if (val !== undefined) {
        onChange(key, val);
      }
    });
  };

  // Find IDs based on current names (tolerant of spacing/casing differences)
  const provinceId = useMemo(
    () => provinces.find((p) => isSameWilayahName(p.name, province))?.id,
    [provinces, province]
  );
  const regencyId = useMemo(
    () => regencies.find((r) => isSameWilayahName(r.name, city))?.id,
    [regencies, city]
  );
  const districtId = useMemo(
    () => districts.find((d) => isSameWilayahName(d.name, district))?.id,
    [districts, district]
  );

  // Fetch Regencies when province changes
  useEffect(() => {
    let cancelled = false;
    if (provinceId) {
      getRegencies(provinceId).then((data) => {
        if (!cancelled) setRegencies(data);
      });
    } else {
      setRegencies([]);
      setDistricts([]);
      setVillages([]);
    }
    return () => {
      cancelled = true;
    };
  }, [provinceId, getRegencies]);

  // Fetch Districts when regency changes
  useEffect(() => {
    let cancelled = false;
    if (regencyId) {
      getDistricts(regencyId).then((data) => {
        if (!cancelled) setDistricts(data);
      });
    } else {
      setDistricts([]);
      setVillages([]);
    }
    return () => {
      cancelled = true;
    };
  }, [regencyId, getDistricts]);

  // Fetch Villages when district changes
  useEffect(() => {
    let cancelled = false;
    if (districtId) {
      getVillages(districtId).then((data) => {
        if (!cancelled) setVillages(data);
      });
    } else {
      setVillages([]);
    }
    return () => {
      cancelled = true;
    };
  }, [districtId, getVillages]);

  const provinceOptions: ComboboxOption[] = useMemo(
    () => provinces.map((p) => ({ value: p.name, label: p.name })),
    [provinces]
  );

  const regencyOptions: ComboboxOption[] = useMemo(
    () => regencies.map((r) => ({ value: r.name, label: r.name })),
    [regencies]
  );

  const districtOptions: ComboboxOption[] = useMemo(
    () => districts.map((d) => ({ value: d.name, label: d.name })),
    [districts]
  );

  const villageOptions: ComboboxOption[] = useMemo(
    () =>
      villages.map((v) => ({
        value: v.name,
        label: v.name,
        sublabel: v.postal_code ? `Kode Pos ${v.postal_code}` : undefined,
        data: v,
      })),
    [villages]
  );

  const handleApplyPostalMatch = (match: WilayahPostalCodeMatch) => {
    applyPatch({
      province: match.province?.name || province || '',
      city: match.regency?.name || city || '',
      district: match.district?.name || district || '',
      village: match.name || '',
      postalCode: match.postal_code || postalCode || '',
    });
    setPostalMatches([]);
    setPostalNotFound(false);
  };

  const handlePostalCodeChange = async (rawValue: string) => {
    const cleanDigits = rawValue.replace(/\D/g, '').slice(0, 5);
    applyPatch({ postalCode: cleanDigits });
    setPostalNotFound(false);

    if (cleanDigits.length < 5) {
      activePostalQueryRef.current = '';
      setPostalMatches([]);
      setIsLookingUpPostal(false);
      return;
    }

    activePostalQueryRef.current = cleanDigits;
    setIsLookingUpPostal(true);
    const matches = await lookupPostalCode(cleanDigits);

    if (activePostalQueryRef.current !== cleanDigits) {
      return;
    }
    setIsLookingUpPostal(false);

    if (matches.length === 0) {
      setPostalMatches([]);
      setPostalNotFound(true);
      return;
    }

    if (matches.length === 1) {
      handleApplyPostalMatch(matches[0]);
      return;
    }

    // Multiple villages share this postal code: fill common parent levels automatically
    const first = matches[0];
    const sameProvince = matches.every((m) => m.province?.name === first.province?.name);
    const sameRegency = matches.every((m) => m.regency?.name === first.regency?.name);
    const sameDistrict = matches.every((m) => m.district?.name === first.district?.name);

    const exactVillageMatch = matches.find((m) => isSameWilayahName(m.name, village));
    const patch: WilayahFieldPatch = { postalCode: cleanDigits };

    if (sameProvince && first.province?.name) {
      patch.province = first.province.name;
    }
    if (sameRegency && first.regency?.name) {
      patch.city = first.regency.name;
    }
    if (sameDistrict && first.district?.name) {
      patch.district = first.district.name;
    }
    if (exactVillageMatch) {
      patch.village = exactVillageMatch.name;
      patch.province = exactVillageMatch.province?.name || patch.province;
      patch.city = exactVillageMatch.regency?.name || patch.city;
      patch.district = exactVillageMatch.district?.name || patch.district;
    } else if (!sameDistrict || (village && !matches.some((m) => isSameWilayahName(m.name, village)))) {
      patch.village = '';
    }

    applyPatch(patch);
    setPostalMatches(exactVillageMatch ? [] : matches);
  };

  return (
    <>
      <ComboboxInput
        label="Provinsi"
        value={province || ''}
        onChange={(val) => {
          setPostalMatches([]);
          setPostalNotFound(false);
          if (!isSameWilayahName(val, province)) {
            applyPatch({
              province: val,
              city: '',
              district: '',
              village: '',
              postalCode: '',
            });
          } else {
            applyPatch({ province: val });
          }
        }}
        onSelectOption={(opt) => {
          setPostalMatches([]);
          setPostalNotFound(false);
          applyPatch({
            province: opt.label,
            city: '',
            district: '',
            village: '',
            postalCode: '',
          });
        }}
        options={provinceOptions}
        placeholder=""
        customPromptText="sebagai nama Provinsi"
      />

      <ComboboxInput
        label="Kabupaten / Kota"
        value={city || ''}
        onChange={(val) => {
          setPostalMatches([]);
          setPostalNotFound(false);
          if (!isSameWilayahName(val, city)) {
            applyPatch({
              city: val,
              district: '',
              village: '',
              postalCode: '',
            });
          } else {
            applyPatch({ city: val });
          }
        }}
        onSelectOption={(opt) => {
          setPostalMatches([]);
          setPostalNotFound(false);
          applyPatch({
            city: opt.label,
            district: '',
            village: '',
            postalCode: '',
          });
        }}
        options={regencyOptions}
        placeholder=""
        disabled={!province}
        customPromptText="sebagai Kabupaten/Kota"
      />

      <ComboboxInput
        label="Kecamatan"
        value={district || ''}
        onChange={(val) => {
          setPostalMatches([]);
          setPostalNotFound(false);
          if (!isSameWilayahName(val, district)) {
            applyPatch({
              district: val,
              village: '',
              postalCode: '',
            });
          } else {
            applyPatch({ district: val });
          }
        }}
        onSelectOption={(opt) => {
          setPostalMatches([]);
          setPostalNotFound(false);
          applyPatch({
            district: opt.label,
            village: '',
            postalCode: '',
          });
        }}
        options={districtOptions}
        placeholder=""
        disabled={!city}
        customPromptText="sebagai Kecamatan"
      />

      <ComboboxInput
        label="Desa / Kelurahan"
        value={village || ''}
        onChange={(val) => {
          setPostalMatches([]);
          setPostalNotFound(false);
          const matched = villages.find((v) => isSameWilayahName(v.name, val));
          if (matched?.postal_code) {
            applyPatch({ village: matched.name, postalCode: matched.postal_code });
          } else {
            applyPatch({ village: val });
          }
        }}
        onSelectOption={(opt) => {
          setPostalMatches([]);
          setPostalNotFound(false);
          const selectedVillage = opt.data as WilayahVillage | undefined;
          applyPatch({
            village: opt.label,
            postalCode: selectedVillage?.postal_code || '',
          });
        }}
        options={villageOptions}
        placeholder=""
        disabled={!district}
        customPromptText="sebagai Desa/Kelurahan"
      />

      <div className="col-span-2 space-y-2">
        <Input
          label="Kode Pos"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={5}
          value={postalCode || ''}
          onChange={(e) => handlePostalCodeChange(e.target.value)}
          placeholder=""
        />

        {isLookingUpPostal && (
          <p className="text-[11px] text-slate-400">
            Mencari wilayah berdasarkan kode pos...
          </p>
        )}

        {postalNotFound && !isLookingUpPostal && (
          <p className="text-[11px] text-slate-500">
            Kode pos tidak ditemukan pada data wilayah Emsifa. Anda tetap dapat memilih wilayah secara bertingkat di atas.
          </p>
        )}

        {postalMatches.length > 1 && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 space-y-1.5">
            <p className="text-[11px] font-medium text-slate-600">
              Pilih Desa / Kelurahan untuk kode pos {postalCode}:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {postalMatches.map((match) => (
                <button
                  key={match.id}
                  type="button"
                  onClick={() => handleApplyPostalMatch(match)}
                  className="text-left px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-blue-400 hover:bg-blue-50/40 transition-colors cursor-pointer"
                >
                  <div className="text-xs font-medium text-slate-800 truncate">{match.name}</div>
                  <div className="text-[10px] text-slate-500 truncate">
                    {[match.district?.name, match.regency?.name].filter(Boolean).join(', ')}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

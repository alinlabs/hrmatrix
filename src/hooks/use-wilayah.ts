import { useState, useEffect, useCallback } from 'react';
import {
  WilayahProvince,
  WilayahRegency,
  WilayahDistrict,
  WilayahVillage,
  WilayahPostalCodeMatch,
  fetchProvinces,
  fetchRegencies,
  fetchDistricts,
  fetchVillages,
  fetchByPostalCode,
} from '../services/wilayah-service';

export type Wilayah = WilayahProvince | WilayahRegency | WilayahDistrict | WilayahVillage;
export type {
  WilayahProvince,
  WilayahRegency,
  WilayahDistrict,
  WilayahVillage,
  WilayahPostalCodeMatch,
};

export function useWilayah() {
  const [provinces, setProvinces] = useState<WilayahProvince[]>([]);
  const [isLoadingProvinces, setIsLoadingProvinces] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;
    fetchProvinces()
      .then((data) => {
        if (!cancelled) {
          setProvinces(data);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingProvinces(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const getRegencies = useCallback(async (provinceId: string): Promise<WilayahRegency[]> => {
    return fetchRegencies(provinceId);
  }, []);

  const getDistricts = useCallback(async (regencyId: string): Promise<WilayahDistrict[]> => {
    return fetchDistricts(regencyId);
  }, []);

  const getVillages = useCallback(async (districtId: string): Promise<WilayahVillage[]> => {
    return fetchVillages(districtId);
  }, []);

  const lookupPostalCode = useCallback(
    async (postalCode: string): Promise<WilayahPostalCodeMatch[]> => {
      return fetchByPostalCode(postalCode);
    },
    []
  );

  return {
    provinces,
    isLoadingProvinces,
    getRegencies,
    getDistricts,
    getVillages,
    lookupPostalCode,
  };
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addMonthsPreservingDay,
  calculateRenewalExpiry,
  computePermitStatus,
  formatValidityCountdown,
  getDaysUntilDate,
  isVehiclePermitCategory,
  normalizeVehiclePlate,
} from './permit-utils.ts';

test('getDaysUntilDate computes accurate calendar day deltas without timezone drift', () => {
  const ref = new Date(2026, 11, 5, 22, 45, 0); // 2026-12-05 late evening local
  assert.equal(getDaysUntilDate('2026-12-05', ref), 0);
  assert.equal(getDaysUntilDate('2026-12-19', ref), 14);
  assert.equal(getDaysUntilDate('2026-12-01', ref), -4);
  assert.equal(getDaysUntilDate('invalid-date', ref), null);
});

test('computePermitStatus classifies expired, warning window, and active permits', () => {
  const ref = new Date(2026, 5, 1); // 2026-06-01
  assert.equal(computePermitStatus('2026-05-31', ref), 'KADALUWARSA');
  assert.equal(computePermitStatus('2026-06-01', ref), 'PERLU_PERPANJANGAN');
  assert.equal(computePermitStatus('2026-07-01', ref), 'PERLU_PERPANJANGAN');
  assert.equal(computePermitStatus('2026-07-02', ref), 'BERLAKU');
});

test('formatValidityCountdown returns descriptive Indonesian labels', () => {
  const ref = new Date(2026, 5, 1);
  assert.deepEqual(formatValidityCountdown('2026-05-29', ref), {
    daysRemaining: -3,
    label: 'Lewat 3 hari',
    tone: 'expired',
  });
  assert.deepEqual(formatValidityCountdown('2026-06-01', ref), {
    daysRemaining: 0,
    label: 'Jatuh tempo hari ini',
    tone: 'warning',
  });
  assert.deepEqual(formatValidityCountdown('2026-06-15', ref), {
    daysRemaining: 14,
    label: 'Sisa 14 hari',
    tone: 'warning',
  });
  assert.deepEqual(formatValidityCountdown('2026-09-01', ref), {
    daysRemaining: 92,
    label: 'Sisa 92 hari',
    tone: 'ok',
  });
});

test('calculateRenewalExpiry handles 6-month KIR, 1-year STNK, and 5-year plate cycles with month-end clamping', () => {
  assert.equal(calculateRenewalExpiry('2026-03-15', 'KIR_6M'), '2026-09-15');
  assert.equal(calculateRenewalExpiry('2026-08-31', 'KIR_6M'), '2027-02-28');
  assert.equal(calculateRenewalExpiry('2026-05-10', 'STNK_1Y'), '2027-05-10');
  assert.equal(calculateRenewalExpiry('2024-02-29', 'STNK_1Y'), '2025-02-28');
  assert.equal(calculateRenewalExpiry('2026-03-10', 'STNK_5Y'), '2031-03-10');
  assert.equal(addMonthsPreservingDay('2026-01-31', 1), '2026-02-28');
});

test('isVehiclePermitCategory and normalizeVehiclePlate work for STNK & KIR', () => {
  assert.equal(isVehiclePermitCategory('STNK_KENDARAAN'), true);
  assert.equal(isVehiclePermitCategory('KIR_KENDARAAN'), true);
  assert.equal(isVehiclePermitCategory('GEDUNG_TATA_KOTA'), false);
  assert.equal(normalizeVehiclePlate('  b  1829   szo '), 'B 1829 SZO ');
});

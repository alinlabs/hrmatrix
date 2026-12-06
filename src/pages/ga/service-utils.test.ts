import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPermitChangeSummary,
  buildScheduleChangeSummary,
  buildTicketChangeSummary,
  calculateNextScheduleDate,
  sortRecordsNewestFirst,
  sumPermitHistoricalCosts,
  sumServiceHistoricalCosts,
} from './service-utils.ts';
import type { FacilityMaintenanceSchedule, MaintenanceTicket, OfficePermit } from './types.ts';

test('calculateNextScheduleDate computes accurate dates for all frequencies', () => {
  assert.equal(calculateNextScheduleDate('2026-04-12', 'MINGGUAN'), '2026-04-19');
  assert.equal(calculateNextScheduleDate('2026-01-31', 'BULANAN'), '2026-02-28');
  assert.equal(calculateNextScheduleDate('2026-04-25', 'TRIWULAN'), '2026-07-25');
  assert.equal(calculateNextScheduleDate('2026-05-05', 'SEMESTERAN'), '2026-11-05');
  assert.equal(calculateNextScheduleDate('2026-03-10', 'TAHUNAN'), '2027-03-10');
});

test('change summary builders detect main data updates cleanly', () => {
  const prevPermit: OfficePermit = {
    id: 'pmt-1',
    permitNumber: 'STNK-01',
    name: 'STNK Avanza',
    issuer: 'Samsat',
    category: 'STNK_KENDARAAN',
    issuedDate: '2026-01-01',
    expiryDate: '2027-01-01',
    status: 'BERLAKU',
    picName: 'Farhan',
    annualCost: 4000000,
  };
  const permitDiff = buildPermitChangeSummary(prevPermit, {
    expiryDate: '2028-01-01',
    annualCost: 4250000,
  });
  assert.ok(permitDiff?.includes('2027-01-01 -> 2028-01-01'));
  assert.ok(permitDiff?.includes('4.250.000'));
  assert.equal(buildPermitChangeSummary(prevPermit, { expiryDate: '2027-01-01' }), null);

  const prevSch: FacilityMaintenanceSchedule = {
    id: 'mnt-1',
    title: 'Servis AC',
    facilityType: 'AC_HVAC',
    location: 'Lt 1',
    scheduledDate: '2026-04-01',
    frequency: 'BULANAN',
    technicianVendor: 'CV Sejuk',
    estimatedCost: 1500000,
    status: 'TERJADWAL',
    nextDueDate: '2026-04-01',
  };
  const schDiff = buildScheduleChangeSummary(prevSch, {
    frequency: 'TRIWULAN',
    status: 'DALAM_PROSES',
  });
  assert.ok(schDiff?.includes('BULANAN -> TRIWULAN'));
  assert.ok(schDiff?.includes('TERJADWAL -> DALAM_PROSES'));

  const prevTicket: MaintenanceTicket = {
    id: 'tkt-1',
    ticketNumber: 'WO-1',
    title: 'AC Bocor',
    reporterName: 'Anisa',
    department: 'Finance',
    location: 'Lt 2',
    priority: 'HIGH',
    status: 'OPEN',
    createdAt: '2026-04-04 08:30',
    description: 'Bocor',
  };
  const tktDiff = buildTicketChangeSummary(prevTicket, {
    status: 'RESOLVED',
    assignedStaff: 'Joko',
  });
  assert.ok(tktDiff?.includes('OPEN -> RESOLVED'));
  assert.ok(tktDiff?.includes('Joko'));
});

test('cost sums and newest-first sorting behave properly for empty and populated records', () => {
  assert.equal(sumPermitHistoricalCosts(undefined, 1200000), 1200000);
  assert.equal(
    sumPermitHistoricalCosts([
      { id: '1', recordedAt: '2025-01-01', actionType: 'TERBIT_BARU', title: 'A', cost: 4000000 },
      { id: '2', recordedAt: '2026-01-01', actionType: 'PERPANJANGAN', title: 'B', cost: 4200000 },
    ]),
    8200000
  );

  assert.equal(sumServiceHistoricalCosts([], 500000), 500000);
  assert.equal(
    sumServiceHistoricalCosts([
      {
        id: 's1',
        serviceDate: '2026-02-01',
        actionType: 'SERVIS_RUTIN',
        title: 'Cuci',
        technicianVendor: 'A',
        actualCost: 750000,
      },
      {
        id: 's2',
        serviceDate: '2026-03-01',
        actionType: 'SERVIS_RUTIN',
        title: 'Freon',
        technicianVendor: 'A',
        actualCost: 950000,
      },
    ]),
    1700000
  );

  const sorted = sortRecordsNewestFirst([
    { id: '1', serviceDate: '2026-01-10' },
    { id: '2', serviceDate: '2026-03-10' },
    { id: '3', serviceDate: '2026-02-10' },
  ]);
  assert.deepEqual(
    sorted.map((s) => s.id),
    ['2', '3', '1']
  );
});

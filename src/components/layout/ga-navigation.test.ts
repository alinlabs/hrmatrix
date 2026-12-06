import test from 'node:test';
import assert from 'node:assert/strict';
import {
  gaNavigation,
  isSubItemActive,
  isParentItemActive,
  getRouteTitle,
} from './navigation-config';
import { resolveRouteSeo } from '../../data/seo-routes';

test('gaNavigation exposes Keluhan Kerusakan, Daftar Vendor, and Perizinan GA as separate top-level items', () => {
  const names = gaNavigation.map((item) => item.name);
  assert.ok(names.includes('Keluhan Kerusakan'));
  assert.ok(names.includes('Daftar Vendor'));
  assert.ok(names.includes('Perizinan GA'));
  assert.ok(!names.includes('Vendor & Perizinan'));

  const fasilitas = gaNavigation.find((item) => item.name === 'Fasilitas & Servis');
  assert.ok(fasilitas?.subItems);
  assert.deepEqual(
    fasilitas.subItems.map((sub) => sub.name),
    ['Jadwal Ruangan', 'Jadwal Service']
  );
});

test('isParentItemActive strictly isolates Fasilitas, Keluhan, Vendor, and Perizinan active states', () => {
  const fasilitas = gaNavigation.find((i) => i.name === 'Fasilitas & Servis')!;
  const keluhan = gaNavigation.find((i) => i.name === 'Keluhan Kerusakan')!;
  const vendor = gaNavigation.find((i) => i.name === 'Daftar Vendor')!;
  const perizinan = gaNavigation.find((i) => i.name === 'Perizinan GA')!;

  // /ga/keluhan & legacy /ga/fasilitas/tiket/* only highlight Keluhan Kerusakan
  assert.equal(isParentItemActive(keluhan, '/ga/keluhan', ''), true);
  assert.equal(isParentItemActive(keluhan, '/ga/keluhan/baru', ''), true);
  assert.equal(isParentItemActive(keluhan, '/ga/fasilitas/tiket/tkt-1', ''), true);
  assert.equal(isParentItemActive(fasilitas, '/ga/keluhan', ''), false);
  assert.equal(isParentItemActive(fasilitas, '/ga/fasilitas/tiket/tkt-1', ''), false);
  assert.equal(isParentItemActive(fasilitas, '/ga/fasilitas', '?tab=kerusakan'), false);

  // /ga/fasilitas highlights Fasilitas & Servis
  assert.equal(isParentItemActive(fasilitas, '/ga/fasilitas', '?tab=ruangan'), true);
  assert.equal(isParentItemActive(fasilitas, '/ga/fasilitas', '?tab=servis'), true);
  assert.equal(isParentItemActive(fasilitas, '/ga/fasilitas/servis/baru', ''), true);

  // /ga/vendor highlights only Daftar Vendor unless ?tab=izin or /ga/vendor/izin/*
  assert.equal(isParentItemActive(vendor, '/ga/vendor', ''), true);
  assert.equal(isParentItemActive(perizinan, '/ga/vendor', ''), false);
  assert.equal(isParentItemActive(vendor, '/ga/vendor', '?tab=izin'), false);
  assert.equal(isParentItemActive(perizinan, '/ga/vendor', '?tab=izin'), true);
  assert.equal(isParentItemActive(vendor, '/ga/vendor/izin/pmt-1', ''), false);
  assert.equal(isParentItemActive(perizinan, '/ga/vendor/izin/pmt-1', ''), true);

  // /ga/perizinan & /ga/izin highlight only Perizinan GA
  assert.equal(isParentItemActive(perizinan, '/ga/perizinan', ''), true);
  assert.equal(isParentItemActive(perizinan, '/ga/perizinan/baru', ''), true);
  assert.equal(isParentItemActive(perizinan, '/ga/izin', ''), true);
  assert.equal(isParentItemActive(vendor, '/ga/perizinan', ''), false);
});

test('isSubItemActive distinguishes Fasilitas Jadwal Service and Jadwal Ruangan', () => {
  assert.equal(isSubItemActive('/ga/fasilitas?tab=ruangan', '/ga/fasilitas', ''), true);
  assert.equal(isSubItemActive('/ga/fasilitas?tab=servis', '/ga/fasilitas', '?tab=servis'), true);
  assert.equal(isSubItemActive('/ga/fasilitas?tab=ruangan', '/ga/fasilitas', '?tab=servis'), false);
  assert.equal(isSubItemActive('/ga/fasilitas?tab=servis', '/ga/fasilitas/servis/123', ''), true);
});

test('getRouteTitle and resolveRouteSeo return separated titles and canonical URLs', () => {
  assert.equal(getRouteTitle('/ga/keluhan'), 'Keluhan Kerusakan Fasilitas');
  assert.equal(getRouteTitle('/ga/vendor'), 'Daftar Vendor Operasional');
  assert.equal(getRouteTitle('/ga/perizinan'), 'Perizinan, STNK & Uji KIR');

  const perizinanSeo = resolveRouteSeo('/ga/perizinan', '');
  assert.ok(perizinanSeo.canonicalUrl.endsWith('/ga/perizinan'));

  const izinRedirectSeo = resolveRouteSeo('/ga/izin', '');
  assert.ok(izinRedirectSeo.canonicalUrl.endsWith('/ga/perizinan'));

  const keluhanSeo = resolveRouteSeo('/ga/keluhan', '');
  assert.ok(keluhanSeo.canonicalUrl.endsWith('/ga/keluhan'));

  const tiketRedirectSeo = resolveRouteSeo('/ga/tiket', '');
  assert.ok(tiketRedirectSeo.canonicalUrl.endsWith('/ga/keluhan'));
});

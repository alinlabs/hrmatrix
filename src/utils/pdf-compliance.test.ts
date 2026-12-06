import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { getRetinaRenderMetrics } from './pdf-single-source';
import { buildCompanyRegulationPdf } from './pdf-regulation-builder';
import { buildSopPdf, buildSopCompendiumPdf } from './pdf-sop-builder';
import { buildContractPdf } from './pdf-contract-builder';
import {
  COMPANY_REGULATION_DATA,
  PP_KEMNAKER_CHECKLIST,
  createDefaultPpConfig,
} from '../data/catalogs/regulasi/company-regulation-data';
import { HR_SOPS } from '../data/catalogs/sop/hr-sops';
import { FINANCE_LEGAL_SOPS } from '../data/catalogs/sop/finance-legal-sops';
import {
  createInitialContractDraft,
  generateDefaultClauses,
} from '../data/catalogs/templates/contracts';
import {
  CANONICAL_ORIGIN,
  applySeoToHtml,
  isSearchCrawlerUserAgent,
  normalizeCanonicalPath,
  resolveRouteSeo,
} from '../data/seo-routes';
import { handleCommonRedirectsAndXml, type MinimalResponse } from '../../server-routes';

function decodePdfBytes(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString('latin1');
}

test('getRetinaRenderMetrics enforces 2x..3x Retina supersampling', () => {
  const lowDpr = getRetinaRenderMetrics(595.28, 841.89, 800, 1);
  assert.equal(lowDpr.retinaDpr, 2);
  assert.equal(lowDpr.cssWidth, 800);
  assert.equal(lowDpr.backingWidth, 1600);
  assert.ok(lowDpr.backingHeight >= lowDpr.cssHeight * 2);

  const midDpr = getRetinaRenderMetrics(595.28, 841.89, 600, 2.5);
  assert.equal(midDpr.retinaDpr, 2.5);
  assert.equal(midDpr.backingWidth, 1500);

  const highDpr = getRetinaRenderMetrics(595.28, 841.89, 500, 4);
  assert.equal(highDpr.retinaDpr, 3);
  assert.equal(highDpr.backingWidth, 1500);
});

test('buildCompanyRegulationPdf outputs valid Kemnaker A4 PDF across all 3 export modes', () => {
  assert.ok(PP_KEMNAKER_CHECKLIST.length >= 5);

  const cleanConfig = createDefaultPpConfig({ exportMode: 'kemnaker_clean' });
  const cleanBytes = buildCompanyRegulationPdf(cleanConfig, COMPANY_REGULATION_DATA);
  const cleanText = decodePdfBytes(cleanBytes);
  assert.ok(cleanText.startsWith('%PDF-'));
  assert.ok(cleanBytes.byteLength > 5000);

  const bundleConfig = createDefaultPpConfig({ exportMode: 'kemnaker_bundle' });
  const bundleBytes = buildCompanyRegulationPdf(bundleConfig, COMPANY_REGULATION_DATA);
  const bundleText = decodePdfBytes(bundleBytes);
  assert.ok(bundleText.startsWith('%PDF-'));
  assert.ok(bundleBytes.byteLength > cleanBytes.byteLength);

  const chapterConfig = createDefaultPpConfig({ exportMode: 'chapter_only' });
  const chapterBytes = buildCompanyRegulationPdf(
    chapterConfig,
    COMPANY_REGULATION_DATA,
    COMPANY_REGULATION_DATA[0]
  );
  assert.ok(decodePdfBytes(chapterBytes).startsWith('%PDF-'));
});

test('SOP compliance content & PDF builders (SOP-HR-001, SOP-HR-002, SOP-LEG-002, Master List)', () => {
  const sopHr001 = HR_SOPS.find((s) => s.code === 'SOP-HR-001');
  const sopHr002 = HR_SOPS.find((s) => s.code === 'SOP-HR-002');
  const sopLeg002 = FINANCE_LEGAL_SOPS.find((s) => s.code === 'SOP-LEG-002');

  assert.ok(sopHr001, 'SOP-HR-001 must exist');
  assert.ok(sopHr002, 'SOP-HR-002 must exist');
  assert.ok(sopLeg002, 'SOP-LEG-002 must exist');

  assert.match(JSON.stringify(sopHr001), /Pasal 78/i);
  assert.match(JSON.stringify(sopHr002), /portal Kemnaker/i);
  assert.match(JSON.stringify(sopHr002), /3 \(tiga\) hari kerja|≤ 3 hari kerja/i);
  assert.match(JSON.stringify(sopLeg002), /pppkb\.kemnaker\.go\.id/i);
  assert.match(JSON.stringify(sopLeg002), /Permenaker.*28\/2014|28 Tahun 2014/i);

  const sopPdf = buildSopPdf(sopHr002);
  assert.ok(decodePdfBytes(sopPdf).startsWith('%PDF-'));
  assert.ok(sopPdf.byteLength > 2000);

  const compendiumPdf = buildSopCompendiumPdf([...HR_SOPS, ...FINANCE_LEGAL_SOPS], null, 'HR & Legal');
  assert.ok(decodePdfBytes(compendiumPdf).startsWith('%PDF-'));
  assert.ok(compendiumPdf.byteLength > 2000);
});

test('Contract & Offering Letter drafts, clauses, and PDF generation', () => {
  const offeringDraft = createInitialContractDraft('OFFERING');
  assert.equal(offeringDraft.contractType, 'OFFERING');
  assert.equal(offeringDraft.category, 'OFFERING');
  assert.ok(offeringDraft.offering);
  const offeringClauses = generateDefaultClauses('OFFERING', offeringDraft);
  assert.ok(offeringClauses.length >= 4);
  offeringDraft.clauses = offeringClauses;

  const offeringPdf = buildContractPdf(offeringDraft);
  assert.ok(decodePdfBytes(offeringPdf).startsWith('%PDF-'));
  assert.ok(offeringPdf.byteLength > 2500);

  const pkwtDraft = createInitialContractDraft('PKWT');
  pkwtDraft.clauses = generateDefaultClauses('PKWT', pkwtDraft);
  assert.match(JSON.stringify(pkwtDraft.clauses), /pppkb\.kemnaker\.go\.id/i);
  const pkwtPdf = buildContractPdf(pkwtDraft);
  assert.ok(decodePdfBytes(pkwtPdf).startsWith('%PDF-'));

  const skDraft = createInitialContractDraft('SK_PROMOSI');
  skDraft.clauses = generateDefaultClauses('SK_PROMOSI', skDraft);
  const skPdf = buildContractPdf(skDraft);
  assert.ok(decodePdfBytes(skPdf).startsWith('%PDF-'));
});

test('SEO canonical paths, route metadata resolution, and HTML injection', () => {
  assert.equal(normalizeCanonicalPath('/daftar/'), '/daftar');
  assert.equal(normalizeCanonicalPath('/index.html'), '/');
  assert.equal(normalizeCanonicalPath('/about/'), '/tentang');
  assert.equal(normalizeCanonicalPath('/employees'), '/karyawan');
  assert.equal(normalizeCanonicalPath('/sop-workflow/'), '/legal/sop-workflow');

  for (const route of ['/', '/daftar', '/tentang', '/kontrak', '/legal/peraturan-perusahaan', '/legal/sop-workflow']) {
    const resolved = resolveRouteSeo(route);
    assert.equal(resolved.isIndexable, true, `${route} should be indexable`);
    assert.equal(resolved.isKnownRoute, true, `${route} should be known`);
    assert.equal(
      resolved.canonicalUrl,
      `${CANONICAL_ORIGIN}${route === '/' ? '/' : route}`
    );
  }

  assert.equal(resolveRouteSeo('/demo').isIndexable, false);
  assert.equal(resolveRouteSeo('/404').isIndexable, false);
  assert.equal(resolveRouteSeo('/daftar', '?redirect=/tentang').isIndexable, false);
  assert.equal(resolveRouteSeo('/halaman-tidak-ada-xyz').isKnownRoute, false);
  assert.equal(resolveRouteSeo('/halaman-tidak-ada-xyz').isIndexable, false);

  const baseHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  const injectedDaftar = applySeoToHtml(baseHtml, '/daftar');
  assert.match(
    injectedDaftar,
    /<link\s+[^>]*rel="canonical"\s+href="https:\/\/hrmatrix\.my\.id\/daftar"/i
  );
  assert.match(
    injectedDaftar,
    /<link\s+[^>]*rel="alternate"\s+hreflang="id"\s+href="https:\/\/hrmatrix\.my\.id\/daftar"/i
  );
  assert.match(
    injectedDaftar,
    /<link\s+[^>]*rel="alternate"\s+hreflang="x-default"\s+href="https:\/\/hrmatrix\.my\.id\/daftar"/i
  );
  assert.match(injectedDaftar, /<main/i);

  assert.equal(isSearchCrawlerUserAgent('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'), true);
  assert.equal(isSearchCrawlerUserAgent('Mozilla/5.0 Chrome/120.0.0.0 Safari/537.36'), false);
});

test('sitemap.xml, robots.txt, and server redirect canonicalization rules', () => {
  const sitemapXml = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
  assert.doesNotMatch(sitemapXml, /\/demo<\/loc>/);
  assert.doesNotMatch(sitemapXml, /\/llms\.txt<\/loc>/);
  const locs = Array.from(sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
  assert.ok(locs.length >= 10);
  for (const loc of locs) {
    assert.ok(loc.startsWith('https://hrmatrix.my.id/'), `Unexpected origin in sitemap: ${loc}`);
    if (loc !== 'https://hrmatrix.my.id/') {
      assert.ok(!loc.endsWith('/'), `Trailing slash found in sitemap: ${loc}`);
    }
  }

  const robotsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf8');
  assert.doesNotMatch(robotsTxt, /Allow:\s+\/(daftar|tentang|ebook|karyawan|presensi)\//i);
  assert.match(robotsTxt, /Disallow:\s+\/api\//);
  assert.match(robotsTxt, /Sitemap:\s+https:\/\/hrmatrix\.my\.id\/sitemap\.xml/);

  const runMockHandler = (url: string, host: string) => {
    const headers: Record<string, string> = {};
    let endedBody: string | undefined;
    const res: MinimalResponse = {
      statusCode: 200,
      setHeader(name, value) {
        headers[name.toLowerCase()] = value;
      },
      writeHead(statusCode, hdrs) {
        res.statusCode = statusCode;
        if (hdrs) {
          for (const [k, v] of Object.entries(hdrs)) {
            headers[k.toLowerCase()] = v;
          }
        }
      },
      end(data) {
        endedBody = data;
      },
    };
    const handled = handleCommonRedirectsAndXml(
      { url, headers: { host } },
      res,
      [path.resolve(process.cwd(), 'public')],
      true
    );
    return { handled, statusCode: res.statusCode, headers, endedBody };
  };

  const wwwRes = runMockHandler('/tentang/', 'www.hrmatrix.my.id');
  assert.equal(wwwRes.handled, true);
  assert.equal(wwwRes.statusCode, 301);
  assert.equal(wwwRes.headers.location, 'https://hrmatrix.my.id/tentang');

  const slashRes = runMockHandler('/daftar/', 'hrmatrix.my.id');
  assert.equal(slashRes.handled, true);
  assert.equal(slashRes.statusCode, 301);
  assert.equal(slashRes.headers.location, '/daftar');

  const indexRes = runMockHandler('/index.html', 'hrmatrix.my.id');
  assert.equal(indexRes.handled, true);
  assert.equal(indexRes.statusCode, 301);
  assert.equal(indexRes.headers.location, '/');

  const vercelRes = runMockHandler('/daftar', 'hrmatrix.vercel.app');
  assert.equal(vercelRes.headers['x-robots-tag'], 'noindex, nofollow');
});

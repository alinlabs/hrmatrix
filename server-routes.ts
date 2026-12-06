import fs from 'fs';
import path from 'path';

export interface MinimalRequest {
  url?: string;
  headers?: Record<string, string | string[] | undefined>;
}

export interface MinimalResponse {
  statusCode: number;
  setHeader(name: string, value: string): void;
  writeHead(statusCode: number, headers?: Record<string, string>): void;
  end(data?: string): void;
}

export const FALLBACK_SITEMAP_XML = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://hrmatrix.my.id/</loc><lastmod>2026-11-30</lastmod><priority>1.0</priority></url>
  <url><loc>https://hrmatrix.my.id/daftar</loc><lastmod>2026-11-30</lastmod><priority>0.95</priority></url>
  <url><loc>https://hrmatrix.my.id/tentang</loc><lastmod>2026-11-30</lastmod><priority>0.95</priority></url>
  <url><loc>https://hrmatrix.my.id/ebook</loc><lastmod>2026-11-30</lastmod><priority>0.95</priority></url>
  <url><loc>https://hrmatrix.my.id/karyawan</loc><lastmod>2026-11-30</lastmod><priority>0.90</priority></url>
  <url><loc>https://hrmatrix.my.id/presensi</loc><lastmod>2026-11-30</lastmod><priority>0.90</priority></url>
  <url><loc>https://hrmatrix.my.id/payroll</loc><lastmod>2026-11-30</lastmod><priority>0.90</priority></url>
  <url><loc>https://hrmatrix.my.id/payroll/gaji</loc><lastmod>2026-11-30</lastmod><priority>0.85</priority></url>
  <url><loc>https://hrmatrix.my.id/kontrak</loc><lastmod>2026-11-30</lastmod><priority>0.85</priority></url>
  <url><loc>https://hrmatrix.my.id/legal/peraturan-perusahaan</loc><lastmod>2026-11-30</lastmod><priority>0.85</priority></url>
  <url><loc>https://hrmatrix.my.id/legal/sop-workflow</loc><lastmod>2026-11-30</lastmod><priority>0.85</priority></url>
  <url><loc>https://hrmatrix.my.id/kpi</loc><lastmod>2026-11-30</lastmod><priority>0.85</priority></url>
  <url><loc>https://hrmatrix.my.id/screening</loc><lastmod>2026-11-30</lastmod><priority>0.85</priority></url>
  <url><loc>https://hrmatrix.my.id/ga</loc><lastmod>2026-11-30</lastmod><priority>0.90</priority></url>
</urlset>`;

export const FALLBACK_ROBOTS_TXT = `User-agent: *
Allow: /
Disallow: /api/
Disallow: /*?*redirect=
Disallow: /*?*data=clear

Sitemap: https://hrmatrix.my.id/sitemap.xml
`;

function getRequestHost(req: MinimalRequest): string {
  const rawHost = req.headers?.['x-forwarded-host'] || req.headers?.host || '';
  const value = Array.isArray(rawHost) ? rawHost[0] : rawHost;
  return String(value || '').split(',')[0].trim().toLowerCase();
}

/**
 * Shared route normalization, host canonicalization, SEO XML/TXT serving, and 301 canonical redirects
 * used identically by Vite dev/preview middleware and Express production server.
 */
export function handleCommonRedirectsAndXml(
  req: MinimalRequest,
  res: MinimalResponse,
  baseDirs: string[],
  enableFallbacks = false
): boolean {
  const rawUrl = req.url || '/';
  const queryIndex = rawUrl.indexOf('?');
  const cleanUrl = queryIndex >= 0 ? rawUrl.slice(0, queryIndex) : rawUrl;
  const querySuffix = queryIndex >= 0 ? rawUrl.slice(queryIndex) : '';
  const host = getRequestHost(req);
  const hostWithoutPort = host.split(':')[0];

  // Prevent alternate Vercel preview/default hostnames from competing in Search index
  if (hostWithoutPort.endsWith('.vercel.app')) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }

  // Canonicalize www.hrmatrix.my.id -> https://hrmatrix.my.id with single-hop 301
  if (hostWithoutPort === 'www.hrmatrix.my.id') {
    const normalizedPath =
      cleanUrl === '/index.html'
        ? '/'
        : cleanUrl.length > 1 && cleanUrl.endsWith('/')
          ? cleanUrl.replace(/\/+$/, '') || '/'
          : cleanUrl;
    res.writeHead(301, {
      Location: `https://hrmatrix.my.id${normalizedPath}${querySuffix}`,
    });
    res.end();
    return true;
  }

  // Canonicalize /index.html -> /
  if (cleanUrl === '/index.html') {
    res.writeHead(301, { Location: `/${querySuffix}` });
    res.end();
    return true;
  }

  // Canonicalize trailing-slash page URLs (e.g. /daftar/ -> /daftar, /tentang/ -> /tentang)
  if (
    cleanUrl.length > 1 &&
    cleanUrl.endsWith('/') &&
    !cleanUrl.startsWith('/api/') &&
    !cleanUrl.startsWith('/assets/') &&
    !cleanUrl.startsWith('/gambar/')
  ) {
    const target = cleanUrl.replace(/\/+$/, '') || '/';
    const finalTarget = target === '/sitemap' ? '/sitemap.xml' : target;
    res.writeHead(301, { Location: `${finalTarget}${querySuffix}` });
    res.end();
    return true;
  }

  if (cleanUrl === '/sitemap') {
    res.writeHead(301, { Location: '/sitemap.xml' });
    res.end();
    return true;
  }

  if (cleanUrl === '/sitemap.xml') {
    for (const dir of baseDirs) {
      const candidate = path.resolve(dir, 'sitemap.xml');
      if (fs.existsSync(candidate)) {
        try {
          const content = fs.readFileSync(candidate, 'utf8');
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/xml; charset=utf-8');
          res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('X-Content-Type-Options', 'nosniff');
          res.end(content);
          return true;
        } catch {
          // Try next candidate
        }
      }
    }
    if (enableFallbacks) {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.end(FALLBACK_SITEMAP_XML);
      return true;
    }
  }

  if (cleanUrl === '/robots.txt' || cleanUrl === '/llms.txt') {
    const fileName = cleanUrl === '/llms.txt' ? 'llms.txt' : 'robots.txt';
    for (const dir of baseDirs) {
      const candidate = path.resolve(dir, fileName);
      if (fs.existsSync(candidate)) {
        try {
          const content = fs.readFileSync(candidate, 'utf8');
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.end(content);
          return true;
        } catch {
          // Try next candidate
        }
      }
    }
    if (enableFallbacks && cleanUrl === '/robots.txt') {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.end(FALLBACK_ROBOTS_TXT);
      return true;
    }
  }

  return false;
}

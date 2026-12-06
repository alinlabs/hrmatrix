import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { handleCommonRedirectsAndXml } from './server-routes';
import { applySeoToHtml, resolveRouteSeo } from './src/data/seo-routes';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const distDir = path.resolve(__dirname, 'dist');
const publicDir = path.resolve(__dirname, 'public');

// Shared canonical redirects, sitemap.xml, and robots.txt handlers
app.use((req, res, next) => {
  const candidateDirs = [
    distDir,
    publicDir,
    path.resolve(process.cwd(), 'public'),
    path.resolve(__dirname, '../public'),
  ];
  if (handleCommonRedirectsAndXml(req, res, candidateDirs, true)) {
    return;
  }
  next();
});

function setDynamicCacheHeaders(res: express.Response, filePath: string) {
  const normalized = filePath.replace(/\\/g, '/');
  if (
    normalized.endsWith('/index.html') ||
    normalized.endsWith('/sw.js') ||
    normalized.endsWith('/registerSW.js') ||
    normalized.endsWith('/version.json') ||
    normalized.endsWith('/manifest.json') ||
    normalized.endsWith('/manifest-presensi.json')
  ) {
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  } else if (normalized.includes('/assets/')) {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  } else {
    res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
  }
}

function serveSeoHtml(req: express.Request, res: express.Response) {
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  const distIndex = path.join(distDir, 'index.html');
  const rootIndex = path.join(__dirname, 'index.html');
  const templatePath = fs.existsSync(distIndex) ? distIndex : rootIndex;

  try {
    const rawHtml = fs.readFileSync(templatePath, 'utf8');
    const rawUrl = req.originalUrl || req.url || '/';
    const qIdx = rawUrl.indexOf('?');
    const pathname = qIdx >= 0 ? rawUrl.slice(0, qIdx) : rawUrl;
    const search = qIdx >= 0 ? rawUrl.slice(qIdx) : '';
    const seo = resolveRouteSeo(pathname, search);
    const enrichedHtml = applySeoToHtml(rawHtml, pathname, search);

    if (!seo.isIndexable) {
      res.setHeader('X-Robots-Tag', seo.robots);
    }

    res.status(seo.isKnownRoute ? 200 : 404);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(enrichedHtml);
  } catch {
    return res.sendFile(templatePath);
  }
}

// Serve root directly with dynamic SEO tags before express.static serves un-transformed index.html
app.get('/', serveSeoHtml);

// Serve static assets from dist (index: false so '/' and subroutes get dynamic SEO injection)
app.use(express.static(distDir, {
  index: false,
  extensions: ['html', 'htm'],
  setHeaders: setDynamicCacheHeaders,
}));

// Fallback to public folder if dist assets not found
app.use(express.static(publicDir, {
  index: false,
  extensions: ['html', 'htm'],
  setHeaders: setDynamicCacheHeaders,
}));

// SPA Fallback for all other routes with per-route SEO metadata & proper 404 status on unknown paths
app.get('*', serveSeoHtml);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`HRMatrix server running on port ${PORT}`);
});

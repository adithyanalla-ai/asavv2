import { onVercel } from './vercel-env'; // keep first
import { brand } from '../content/brand';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { getCompany, getProducts, getDivisions } from './store';
import { renderPage, allPaths } from './render';
import { admin } from './admin';
import { acceptEnquiry } from './enquiry';
import { makeToken, HttpError } from './security';
import type { Ctx } from '../lib/ctx';

const PORT = Number(process.env.PORT || 3000);
const SITE_URL = (process.env.SITE_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
const INDEXABLE = process.env.SITE_INDEXABLE === 'true';
const PUBLIC = path.join(__dirname, 'public');
const VERSION = process.env.ASSET_VERSION || (() => { try { return String(Math.floor(fs.statSync(path.join(PUBLIC, 'assets/app.js')).mtimeMs)); } catch { return '1'; } })();
const TYPES: Record<string, string> = {
  '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8',
};

const context = (url: URL): Ctx => ({
  company: getCompany(), products: getProducts().filter((p) => p.published), divisions: getDivisions(),
  siteUrl: SITE_URL, indexable: INDEXABLE, path: url.pathname, query: url.searchParams,
});

function send(req: http.IncomingMessage, res: http.ServerResponse, status: number, type: string, body: string, cache = 'no-cache') {
  const gzip = /\bgzip\b/.test(String(req.headers['accept-encoding'])) && body.length > 1024;
  const out = gzip ? zlib.gzipSync(body) : Buffer.from(body);
  res.writeHead(status, { 'content-type': type, 'content-length': out.length, 'cache-control': cache, vary: 'accept-encoding', ...(gzip ? { 'content-encoding': 'gzip' } : {}) });
  res.end(req.method === 'HEAD' ? undefined : out);
}
const json = (req: http.IncomingMessage, res: http.ServerResponse, status: number, value: unknown) => send(req, res, status, 'application/json; charset=utf-8', JSON.stringify(value), 'no-store');

function serveStatic(req: http.IncomingMessage, res: http.ServerResponse, pathname: string): boolean {
  const file = path.join(PUBLIC, path.normalize(pathname));
  if (!file.startsWith(PUBLIC + path.sep)) return false;
  let stat: fs.Stats;
  try { stat = fs.statSync(file); } catch { return false; }
  if (!stat.isFile()) return false;
  const ext = path.extname(file);
  const headers: Record<string, string | number> = {
    'content-type': TYPES[ext] || 'application/octet-stream', 'accept-ranges': 'bytes',
    'cache-control': pathname.startsWith('/media/') ? 'public, max-age=604800' : pathname.startsWith('/fonts/') ? 'public, max-age=31536000, immutable' : 'public, max-age=3600',
  };
  const range = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || ''));
  if (range && (range[1] || range[2])) { // Safari needs range requests for video
    const start = range[1] ? Number(range[1]) : Math.max(0, stat.size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), stat.size - 1) : stat.size - 1;
    if (start > end || start >= stat.size) { res.writeHead(416, { 'content-range': `bytes */${stat.size}` }); res.end(); return true; }
    res.writeHead(206, { ...headers, 'content-range': `bytes ${start}-${end}/${stat.size}`, 'content-length': end - start + 1 });
    fs.createReadStream(file, { start, end }).pipe(res); return true;
  }
  if (['.js', '.css', '.svg'].includes(ext)) { send(req, res, 200, String(headers['content-type']), fs.readFileSync(file, 'utf8'), String(headers['cache-control'])); return true; }
  res.writeHead(200, { ...headers, 'content-length': stat.size });
  if (req.method === 'HEAD') res.end(); else fs.createReadStream(file).pipe(res);
  return true;
}

export const handler = async (req: http.IncomingMessage, res: http.ServerResponse): Promise<void> => {
  res.setHeader('x-content-type-options', 'nosniff');
  res.setHeader('x-frame-options', 'DENY');
  res.setHeader('referrer-policy', 'strict-origin-when-cross-origin');
  res.setHeader('permissions-policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('content-security-policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self'; font-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'");
  if (SITE_URL.startsWith('https:')) res.setHeader('strict-transport-security', 'max-age=31536000');
  try {
    const url = new URL(req.url || '/', 'http://local');
    const p = url.pathname;
    if (p === '/admin' || p.startsWith('/admin/')) return void (await admin(req, res, url));
    if (p === '/api/enquiry' && req.method === 'POST') {
      const wantsJson = String(req.headers.accept).includes('application/json');
      const result = await acceptEnquiry(req);
      if (wantsJson) return json(req, res, 201, { reference: result.reference });
      return send(req, res, 201, 'text/html; charset=utf-8', `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Enquiry received | ${brand.fullName}</title><h1>Enquiry received</h1><p>Thank you for contacting ${brand.fullName}.</p><p>Reference: <strong>${result.reference}</strong></p><p><a href="/">Return to the website</a></p>`, 'no-store');
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { allow: 'GET, HEAD' }); return void res.end(); }
    if (p === '/api/form-token') return json(req, res, 200, { token: makeToken('form') });
    if (p === '/api/products') return json(req, res, 200, getProducts().filter((x) => x.published).map(({ id, name, sub, division }) => ({ id, name, sub, division })));
    if (p === '/healthz') return send(req, res, 200, 'text/plain', 'ok', 'no-store');
    if (p === '/robots.txt') return send(req, res, 200, 'text/plain; charset=utf-8', INDEXABLE ? `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
    if (p === '/sitemap.xml') return send(req, res, 200, 'application/xml; charset=utf-8',
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allPaths(context(url)).map((x) => `  <url><loc>${SITE_URL}${x}</loc></url>`).join('\n')}\n</urlset>\n`);
    if (p.length > 1 && p.endsWith('/')) { res.writeHead(301, { location: '/' + p.replace(/^\/+|\/+$/g, '') + url.search }); return void res.end(); }
    if (/\.[a-z0-9]+$/i.test(p) && serveStatic(req, res, p)) return;
    const page = renderPage(context(url), VERSION);
    return send(req, res, page.status, 'text/html; charset=utf-8', page.html);
  } catch (e) {
    const err = e as HttpError & { fields?: object; retryToken?: boolean };
    const status = err instanceof HttpError ? err.status : 500;
    if (status === 500) console.error(e);
    if (res.headersSent) return void res.end();
    return json(req, res, status, { error: status === 500 ? 'Something went wrong on our side. Please try again.' : err.message, fields: err.fields, retryToken: err.retryToken });
  }
};
// On Vercel the platform calls `handler` itself; everywhere else we run our own server.
if (!onVercel) http.createServer(handler).listen(PORT, () => console.log(`Website running on ${SITE_URL} (port ${PORT})${process.env.ADMIN_PASSWORD ? '' : ' — admin disabled: set ADMIN_PASSWORD'}`));

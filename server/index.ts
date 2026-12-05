/**
 * Production server: serves the built SPA from ./dist and the /api routes.
 * Run with `npm start` after `npm run build` (Node 22.18+ runs TypeScript directly).
 */
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { configFromEnv, createApiHandler } from './chatHandler.ts';

const DIST = resolve(import.meta.dirname, '..', 'dist');
const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? '127.0.0.1';

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8',
};

const config = configFromEnv(process.env);
const api = createApiHandler({ ...config, rateLimitPerMinute: config.rateLimitPerMinute || 30 });

async function serveStatic(pathname: string, res: import('node:http').ServerResponse) {
  const requested = normalize(join(DIST, decodeURIComponent(pathname)));
  // Refuse anything that resolves outside dist (path traversal).
  const safe = requested === DIST || requested.startsWith(DIST + sep) ? requested : DIST;

  let file = safe;
  const info = await stat(file).catch(() => null);
  if (!info || info.isDirectory()) file = join(DIST, 'index.html'); // SPA fallback

  const isAsset = file.includes(`${sep}assets${sep}`);
  res.writeHead(200, {
    'Content-Type': MIME[extname(file)] ?? 'application/octet-stream',
    'Cache-Control': isAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  createReadStream(file).pipe(res);
}

createServer((req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost');
  if (pathname.startsWith('/api/')) {
    void api(req, res);
    return;
  }
  serveStatic(pathname, res).catch((err) => {
    console.error(err);
    res.writeHead(500).end();
  });
}).listen(PORT, HOST, () => {
  console.log(`CV Studio running at http://${HOST}:${PORT}`);
  if (!config.apiKey) console.warn('DEEPSEEK_API_KEY is not set: the assistant will be disabled.');
});

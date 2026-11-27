import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from './config.js';
import { HttpError } from './http.js';
import { uploadFile } from './store.js';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
};

const PAGES = { '/': '/index.html', '/oyun': '/play.html', '/yonetim': '/admin.html' };

const SITE_POLICY =
  "default-src 'self'; frame-src 'self' https:; object-src 'none'; base-uri 'none'; frame-ancestors 'self'";
// Uploaded games run in an isolated origin, so they cannot reach the admin session.
const UPLOAD_POLICY = "sandbox allow-scripts allow-pointer-lock; frame-ancestors 'self'";

async function sendFile(res, file, type, policy) {
  let body;
  try {
    body = await fs.readFile(file);
  } catch (error) {
    if (['ENOENT', 'EISDIR', 'ENOTDIR'].includes(error.code)) throw new HttpError(404, 'Bulunamadı.');
    throw error;
  }
  res.writeHead(200, {
    'Content-Type': type,
    'Content-Security-Policy': policy,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cache-Control': 'no-cache',
  });
  res.end(body);
}

export async function serveStatic(req, res, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'İzin verilmeyen istek.');

  const upload = pathname.match(/^\/uploads\/([a-z0-9-]+)$/);
  if (upload) return sendFile(res, uploadFile(upload[1]), TYPES['.html'], UPLOAD_POLICY);

  let relative = PAGES[pathname] || pathname;
  if (relative.endsWith('/')) relative += 'index.html';
  const file = path.join(config.publicDir, path.normalize(relative));
  const type = TYPES[path.extname(file)];
  if (!file.startsWith(config.publicDir + path.sep) || !type) throw new HttpError(404, 'Bulunamadı.');
  return sendFile(res, file, type, SITE_POLICY);
}

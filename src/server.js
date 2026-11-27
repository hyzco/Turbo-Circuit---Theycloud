import http from 'node:http';
import { handleApi } from './api.js';
import { config } from './config.js';
import { HttpError, sendJson } from './http.js';
import { serveStatic } from './static.js';
import { loadGames } from './store.js';

async function route(req, res) {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/health') return sendJson(res, 200, { ok: true });
  if (url.pathname.startsWith('/api/')) return handleApi(req, res, url);
  return serveStatic(req, res, url.pathname);
}

await loadGames();

http
  .createServer(async (req, res) => {
    try {
      await route(req, res);
    } catch (error) {
      const known = error instanceof HttpError;
      if (!known) console.error(error);
      sendJson(res, known ? error.status : 500, { error: known ? error.message : 'Sunucu hatası.' });
    }
  })
  .listen(config.port, '0.0.0.0', () => console.log(`Listening on ${config.port}`));

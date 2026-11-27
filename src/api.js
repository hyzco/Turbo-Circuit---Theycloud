import { adminEnabled, isAdmin, login, logout, requireAdmin, requireSameOrigin } from './auth.js';
import { categories } from './categories.js';
import { config } from './config.js';
import { HttpError, readJson, sendJson } from './http.js';
import { addGame, countPlay, listGames, removeGame } from './store.js';
import { parseNewGame } from './validate.js';

// JSON escaping makes an uploaded HTML file larger than the file itself.
const UPLOAD_BODY_LIMIT = config.maxUploadBytes * 3;

export async function handleApi(req, res, { pathname }) {
  const { method } = req;
  if (method !== 'GET') requireSameOrigin(req);

  if (pathname === '/api/catalog' && method === 'GET') {
    return sendJson(res, 200, { categories, games: listGames() });
  }

  if (pathname === '/api/session') {
    if (method === 'GET') {
      return sendJson(res, 200, { enabled: adminEnabled(), admin: isAdmin(req) });
    }
    if (method === 'POST') {
      const body = await readJson(req, 4096);
      return sendJson(res, 200, { admin: true }, { 'Set-Cookie': login(req, body.password) });
    }
    if (method === 'DELETE') {
      return sendJson(res, 200, { admin: false }, { 'Set-Cookie': logout(req) });
    }
  }

  if (pathname === '/api/games' && method === 'POST') {
    requireAdmin(req);
    const { fields, html } = parseNewGame(await readJson(req, UPLOAD_BODY_LIMIT));
    return sendJson(res, 201, await addGame(fields, html));
  }

  const match = pathname.match(/^\/api\/games\/([a-z0-9-]+)(\/play)?$/);
  if (match && match[2] && method === 'POST') {
    if (!(await countPlay(match[1]))) throw new HttpError(404, 'Oyun bulunamadı.');
    return sendJson(res, 200, { ok: true });
  }
  if (match && !match[2] && method === 'DELETE') {
    requireAdmin(req);
    if (!(await removeGame(match[1]))) throw new HttpError(404, 'Oyun bulunamadı.');
    return sendJson(res, 200, { ok: true });
  }

  throw new HttpError(404, 'Bulunamadı.');
}

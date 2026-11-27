import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { config } from './config.js';
import { HttpError } from './http.js';

const COOKIE = '__Host-admin';
const SESSION_SECONDS = 8 * 60 * 60;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 10;

const sessions = new Map();
const failures = new Map();

const digest = (value) => createHash('sha256').update(String(value)).digest();

// The proxy in front of the app appends the real client address last.
const clientAddress = (req) =>
  String(req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',').pop().trim();

function sessionToken(req) {
  const match = String(req.headers.cookie || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([a-f0-9]+)`));
  return match?.[1];
}

const cookie = (value, maxAge) =>
  `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

export const adminEnabled = () => config.adminPassword.length > 0;

export const isAdmin = (req) => sessions.get(sessionToken(req)) > Date.now();

export function requireAdmin(req) {
  if (!isAdmin(req)) throw new HttpError(401, 'Yönetici girişi gerekli.');
}

export function requireSameOrigin(req) {
  let host;
  try {
    host = new URL(req.headers.origin).host;
  } catch {
    host = null;
  }
  if (host !== req.headers.host) throw new HttpError(403, 'İstek reddedildi.');
}

export function login(req, password) {
  if (!adminEnabled()) throw new HttpError(503, 'Yönetim parolası henüz ayarlanmadı.');
  const address = clientAddress(req);
  const now = Date.now();
  const record = failures.get(address);
  const recent = record && record.until > now ? record : { count: 0, until: now + WINDOW_MS };
  if (recent.count >= MAX_FAILURES) {
    throw new HttpError(429, 'Çok fazla deneme. 15 dakika sonra tekrar deneyin.');
  }
  if (!timingSafeEqual(digest(password), digest(config.adminPassword))) {
    failures.set(address, { ...recent, count: recent.count + 1 });
    throw new HttpError(401, 'Parola yanlış.');
  }
  failures.delete(address);
  const token = randomBytes(32).toString('hex');
  sessions.set(token, now + SESSION_SECONDS * 1000);
  return cookie(token, SESSION_SECONDS);
}

export function logout(req) {
  sessions.delete(sessionToken(req));
  return cookie('', 0);
}

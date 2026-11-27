import { categories } from './categories.js';
import { config } from './config.js';
import { HttpError } from './http.js';

function text(value, label, min, max) {
  const clean = typeof value === 'string' ? value.trim() : '';
  if (clean.length < min || clean.length > max) {
    throw new HttpError(400, `${label} ${min}-${max} karakter olmalı.`);
  }
  return clean;
}

function httpsUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:') return url.href;
  } catch {
    // handled below
  }
  throw new HttpError(400, 'Oyun adresi https:// ile başlayan geçerli bir adres olmalı.');
}

export function parseNewGame(body) {
  if (!categories.some((category) => category.id === body.category)) {
    throw new HttpError(400, 'Geçerli bir kategori seçin.');
  }
  const fields = {
    title: text(body.title, 'Oyun adı', 2, 60),
    description: text(body.description ?? '', 'Açıklama', 0, 300),
    icon: text(body.icon || '🎮', 'Simge', 1, 16),
    category: body.category,
  };
  if (typeof body.html === 'string' && body.html) {
    if (Buffer.byteLength(body.html) > config.maxUploadBytes) {
      throw new HttpError(413, 'HTML dosyası en fazla 2 MB olabilir.');
    }
    return { fields, html: body.html };
  }
  return { fields: { ...fields, url: httpsUrl(body.url) }, html: null };
}

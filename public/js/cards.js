import { el } from './dom.js';

const hue = (id) => [...id].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 360, 7);

function gameCard(game, categoryName) {
  const thumb = el('span', { className: 'thumb' }, game.icon);
  const base = hue(game.id);
  thumb.style.background = `linear-gradient(135deg, hsl(${base} 70% 45%), hsl(${(base + 50) % 360} 70% 30%))`;
  return el(
    'a',
    { className: 'card', href: `/oyun?id=${encodeURIComponent(game.id)}` },
    thumb,
    el('span', { className: 'card-body' },
      el('strong', {}, game.title),
      el('small', {}, `${categoryName} · ${game.plays} oynama`)),
  );
}

export function renderCards(container, games, categories) {
  const names = new Map(categories.map((category) => [category.id, category.name]));
  container.replaceChildren(...games.map((game) => gameCard(game, names.get(game.category) || '')));
}

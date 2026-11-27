import { api } from './api.js';
import { renderCards } from './cards.js';
import { el } from './dom.js';

const SANDBOX = {
  builtin: 'allow-scripts allow-same-origin',
  upload: 'allow-scripts allow-pointer-lock',
  link: 'allow-scripts allow-same-origin allow-pointer-lock allow-popups allow-forms',
};

const title = document.getElementById('title');
const stage = document.getElementById('stage');
const fullscreen = document.getElementById('fullscreen');

try {
  const { games, categories } = await api('/api/catalog');
  const game = games.find((item) => item.id === new URLSearchParams(location.search).get('id'));
  if (!game) throw new Error('Oyun bulunamadı.');

  document.title = `${game.title} — Oyun Sarayı`;
  title.textContent = `${game.icon} ${game.title}`;
  document.getElementById('description').textContent = game.description;

  const frame = el('iframe', { title: game.title, allow: 'fullscreen; gamepad' });
  frame.setAttribute('sandbox', SANDBOX[game.source]);
  frame.src = game.url;
  frame.addEventListener('load', () => frame.focus());
  stage.append(frame);

  fullscreen.hidden = !stage.requestFullscreen;
  fullscreen.addEventListener('click', () => stage.requestFullscreen());

  const similar = games
    .filter((item) => item.id !== game.id)
    .sort((a, b) => (b.category === game.category) - (a.category === game.category))
    .slice(0, 5);
  renderCards(document.getElementById('similar'), similar, categories);

  api(`/api/games/${game.id}/play`, { method: 'POST' }).catch(() => {});
} catch (error) {
  title.textContent = error.message;
  stage.hidden = true;
}

import { api } from './api.js';
import { renderCards } from './cards.js';
import { el } from './dom.js';

const nodes = Object.fromEntries(
  ['search', 'categories', 'popular-section', 'popular', 'games', 'list-title', 'empty']
    .map((id) => [id, document.getElementById(id)]),
);

let catalog = { games: [], categories: [] };
let selected = '';

function render() {
  const query = nodes.search.value.trim().toLocaleLowerCase('tr');
  const games = catalog.games.filter((game) =>
    (!selected || game.category === selected) &&
    `${game.title} ${game.description}`.toLocaleLowerCase('tr').includes(query));
  const popular = catalog.games.filter((game) => game.plays > 0).sort((a, b) => b.plays - a.plays).slice(0, 5);

  nodes['popular-section'].hidden = Boolean(query || selected) || popular.length === 0;
  renderCards(nodes.popular, popular, catalog.categories);
  renderCards(nodes.games, [...games].reverse(), catalog.categories);
  nodes.empty.hidden = games.length > 0;
  nodes['list-title'].textContent =
    catalog.categories.find((category) => category.id === selected)?.name || 'Tüm Oyunlar';
}

function renderCategories() {
  const options = [{ id: '', name: 'Hepsi' }, ...catalog.categories];
  nodes.categories.replaceChildren(...options.map(({ id, name }) => {
    const chip = el('button', { type: 'button', className: 'chip' }, name);
    chip.setAttribute('aria-pressed', String(id === selected));
    chip.addEventListener('click', () => {
      selected = id;
      renderCategories();
      render();
    });
    return chip;
  }));
}

try {
  catalog = await api('/api/catalog');
  renderCategories();
  render();
  nodes.search.addEventListener('input', render);
} catch (error) {
  nodes.empty.textContent = error.message;
  nodes.empty.hidden = false;
}

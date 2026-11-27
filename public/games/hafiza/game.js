const ICONS = ['🍎', '🚀', '🐱', '⚽', '🌈', '🎸', '🍕', '🐙'];
const board = document.getElementById('cards');
const movesLabel = document.getElementById('moves');
const message = document.getElementById('message');

let open = [];
let moves = 0;
let found = 0;
let pending;

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function flip(tile) {
  if (open.length === 2 || tile.classList.contains('open') || tile.classList.contains('matched')) return;
  tile.classList.add('open');
  tile.textContent = tile.dataset.icon;
  open.push(tile);
  if (open.length < 2) return;

  moves += 1;
  movesLabel.textContent = moves;
  const [first, second] = open;
  if (first.dataset.icon === second.dataset.icon) {
    open.forEach((item) => item.classList.replace('open', 'matched'));
    open = [];
    found += 1;
    if (found === ICONS.length) message.textContent = '🎉 Tebrikler!';
  } else {
    pending = setTimeout(() => {
      open.forEach((item) => {
        item.classList.remove('open');
        item.textContent = '?';
      });
      open = [];
    }, 800);
  }
}

function start() {
  clearTimeout(pending);
  open = [];
  moves = 0;
  found = 0;
  movesLabel.textContent = '0';
  message.textContent = '';
  board.replaceChildren(...shuffle([...ICONS, ...ICONS]).map((icon) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile';
    tile.textContent = '?';
    tile.dataset.icon = icon;
    tile.addEventListener('click', () => flip(tile));
    return tile;
  }));
}

document.getElementById('restart').addEventListener('click', start);
start();

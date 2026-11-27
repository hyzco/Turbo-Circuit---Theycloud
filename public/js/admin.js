import { api } from './api.js';
import { el } from './dom.js';

const status = document.getElementById('status');
const loginForm = document.getElementById('login');
const panel = document.getElementById('panel');
const logoutButton = document.getElementById('logout');
const addForm = document.getElementById('add');
const list = document.getElementById('list');

const say = (message) => { status.textContent = message; };

async function run(task) {
  say('');
  try {
    await task();
  } catch (error) {
    say(error.message);
  }
}

function showMethod() {
  const upload = addForm.elements.method.value === 'upload';
  document.getElementById('url-field').hidden = upload;
  document.getElementById('file-field').hidden = !upload;
  addForm.elements.url.required = !upload;
  addForm.elements.file.required = upload;
}

async function refresh() {
  const { games, categories } = await api('/api/catalog');
  const select = addForm.elements.category;
  if (!select.options.length) {
    select.append(...categories.map(({ id, name }) => el('option', { value: id }, name)));
  }
  list.replaceChildren(...games.map((game) => {
    const remove = el('button', { type: 'button', className: 'button ghost' }, 'Sil');
    remove.addEventListener('click', () => run(async () => {
      if (!confirm(`"${game.title}" silinsin mi?`)) return;
      await api(`/api/games/${game.id}`, { method: 'DELETE' });
      await refresh();
      say('Oyun silindi.');
    }));
    return el('li', {}, el('span', {}, `${game.icon} ${game.title}`), remove);
  }));
}

async function showSession() {
  const { enabled, admin } = await api('/api/session');
  loginForm.hidden = !enabled || admin;
  panel.hidden = !admin;
  logoutButton.hidden = !admin;
  if (!enabled) say('Yönetim parolası henüz ayarlanmadı.');
  if (admin) await refresh();
}

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  run(async () => {
    await api('/api/session', { method: 'POST', body: { password: loginForm.elements.password.value } });
    loginForm.reset();
    await showSession();
  });
});

logoutButton.addEventListener('click', () => run(async () => {
  await api('/api/session', { method: 'DELETE' });
  await showSession();
}));

addForm.elements.method.addEventListener('change', showMethod);

addForm.addEventListener('submit', (event) => {
  event.preventDefault();
  run(async () => {
    const { method, file, ...fields } = Object.fromEntries(new FormData(addForm));
    if (method === 'upload') fields.html = await file.text();
    await api('/api/games', { method: 'POST', body: fields });
    addForm.reset();
    showMethod();
    await refresh();
    say('Oyun eklendi.');
  });
});

run(showSession);

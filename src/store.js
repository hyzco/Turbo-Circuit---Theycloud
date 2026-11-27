import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { config } from './config.js';
import { seedGames } from './seed.js';

const dataFile = path.join(config.dataDir, 'games.json');
const uploadDir = (id) => path.join(config.dataDir, 'uploads', id);
export const uploadFile = (id) => path.join(uploadDir(id), 'index.html');

let games = [];
let writes = Promise.resolve();

// Writes are queued and atomic (temp file + rename) so the list is never half written.
function persist() {
  const snapshot = JSON.stringify(games, null, 2);
  writes = writes.catch(() => {}).then(async () => {
    await fs.writeFile(`${dataFile}.tmp`, snapshot);
    await fs.rename(`${dataFile}.tmp`, dataFile);
  });
  return writes;
}

export async function loadGames() {
  await fs.mkdir(path.join(config.dataDir, 'uploads'), { recursive: true });
  try {
    games = JSON.parse(await fs.readFile(dataFile, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    games = seedGames();
    await persist();
  }
}

export const listGames = () => games;

export async function addGame(fields, html) {
  const id = randomUUID().slice(0, 8);
  if (html) {
    await fs.mkdir(uploadDir(id), { recursive: true });
    await fs.writeFile(uploadFile(id), html);
  }
  const game = {
    ...fields,
    id,
    source: html ? 'upload' : 'link',
    url: html ? `/uploads/${id}` : fields.url,
    plays: 0,
    createdAt: new Date().toISOString(),
  };
  games.push(game);
  await persist();
  return game;
}

export async function removeGame(id) {
  const index = games.findIndex((game) => game.id === id);
  if (index < 0) return false;
  const [removed] = games.splice(index, 1);
  await persist();
  if (removed.source === 'upload') await fs.rm(uploadDir(removed.id), { recursive: true, force: true });
  return true;
}

export async function countPlay(id) {
  const game = games.find((item) => item.id === id);
  if (!game) return false;
  game.plays += 1;
  await persist();
  return true;
}

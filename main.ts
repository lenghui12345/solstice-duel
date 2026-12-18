// Package the offline duel and its real renders with the official scorer limits.
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const shots = join(out, 'screenshots');
mkdirSync(shots, { recursive: true });
for (const name of ['game', 'screenshots']) {
  const source = join(import.meta.dirname, name);
  if (name === 'game' || existsSync(source)) cpSync(source, join(out, name), { recursive: true });
}
if (readdirSync(shots).some(name => !name.startsWith('.'))) {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} else {
  console.warn('Preview only. Add 3 or 4 real screenshots to build dossier.json.');
}

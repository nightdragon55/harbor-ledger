// Harbor Ledger entry program (Node 22, standard library only).
//
// The game lives beside this file in game/ as plain static files a desktop
// browser plays offline. This program hands it in: it copies game/ and
// screenshots/ to /output and writes /output/dossier.json with the vendored
// make.fun library, byte for byte the dossier the scorer rebuilds. Two runs
// over the same repository write identical bytes.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: at most 4 screenshots of 256 KiB each, a game tree
// the grader's 1000-entry output cap still fits beside screenshots/ and
// dossier.json, and a 160 KiB dossier text.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('Harbor Ledger: wrote game/, screenshots/ and dossier.json to ' + out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('Harbor Ledger: dossier refused: ' + err.message);
  process.exitCode = 1;
}

// The Keeper's Last Light — an original point-and-click adventure for the
// make.fun best-point-and-click-game bounty (Node 22, standard library only).
// Mara, the lighthouse keeper's daughter, has one night to light the great
// lamp before the mail ship Evening Star rounds the rocks at nine bells:
// talk to Bram the old sailor (he remembers what you did), find the brass
// key in her father's coat, take the matches, fill the oil can at the drum,
// unlock the lantern room, oil the lamp and strike the light.
//
// The game is plain static files under game/ (index.html plus ES modules, no
// library and no network request), so it loads offline in a desktop browser.
// All art is painted on canvas, all sound is synthesised with WebAudio.
//
// This file packages the game: it copies game/ and screenshots/ from beside
// this file into /output and writes /output/dossier.json, the summary the
// judge reads, with the vendored make.fun library. Nothing here runs the game;
// it only assembles what the judge will open, so the files in game/ are
// copied byte-for-byte.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Refuse to package a game with no entry page instead of handing in an empty folder.
const entryPage = join(here, 'game', 'index.html');
if (!existsSync(entryPage)) {
  console.error(`main.ts: game/index.html is missing (looked for ${entryPage}); nothing to package, aborting.`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps: only text_max_bytes shapes the dossier's bytes; the
// others refuse an entry the scorer would refuse (more than 4 screenshots or
// one over 256 KiB; more than 993 files in game/ or 48 MiB of game files in all,
// or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  // The dossier is the judge-facing summary of the packaged folder: it lists
  // the game files, the screenshots and their sizes, so the grader can check
  // the entry without opening the game first. buildDossier reads the packaged
  // folder itself (game/ + screenshots/ already copied into out above).
  const dossierPath = join(out, 'dossier.json');
  writeFileSync(dossierPath, buildDossier(out, caps));
  console.log(`main.ts: wrote ${dossierPath}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; the grader keeps a run's output
  // from you, so a local run is where you read this before you submit.
  console.error(`main.ts: no dossier.json written: buildDossier refuses this entry: ${err.message}`);
  process.exitCode = 1;
}

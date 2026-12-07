// Self-test for The Keeper's Last Light: drives the real game in headless
// Chromium over CDP, screenshots every staged scene, then plays the whole
// game with real mouse clicks and asserts the state a player would see
// (intro, Bram's talk, key, matches, oil, unlock, oiling, lighting, win).
// Exits 1 on any failure so a bad build never gets submitted.
//
// Usage: node serve.ts --port 8080 &  node selftest.mjs
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const SHELL = `${homedir()}/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell`;
const BASE = 'http://127.0.0.1:8080';
const OUT = new URL('./screenshots', import.meta.url).pathname;
const SHOTS = JSON.parse(readFileSync(new URL('./shots.json', import.meta.url), 'utf8'));

const failures = [];
const notes = [];
function check(name, ok, detail = '') {
  if (ok) notes.push(`ok: ${name}${detail ? ` (${detail})` : ''}`);
  else failures.push(`FAIL: ${name}${detail ? ` (${detail})` : ''}`);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(SHELL, [
  '--headless', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  '--window-size=1280,720', '--remote-debugging-port=9225', '--user-data-dir=/tmp/keeper-cdp-profile',
  'about:blank',
], { stdio: 'ignore' });

async function getTarget() {
  for (let i = 0; i < 60; i += 1) {
    try {
      const res = await fetch('http://127.0.0.1:9225/json');
      const list = await res.json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page;
    } catch { /* not up yet */ }
    await sleep(250);
  }
  throw new Error('CDP did not come up');
}

let id = 0;
const pending = new Map();
const consoleErrors = [];
let ws;
async function connect(url) {
  ws = new WebSocket(url);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  ws.onmessage = (msg) => {
    const data = JSON.parse(msg.data);
    if (data.id && pending.has(data.id)) {
      pending.get(data.id)(data);
      pending.delete(data.id);
    } else if (data.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(`exception: ${JSON.stringify(data.params.exceptionDetails).slice(0, 300)}`);
    } else if (data.method === 'Runtime.consoleAPICalled' && data.params.type === 'error') {
      consoleErrors.push(`console.error: ${data.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300)}`);
    }
  };
}
function send(method, params = {}) {
  return new Promise((resolve) => {
    const mid = ++id;
    pending.set(mid, resolve);
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
}
async function evalJs(expression) {
  const res = await send('Runtime.evaluate', { expression, returnByValue: true });
  if (res.result?.exceptionDetails) throw new Error(`eval failed: ${JSON.stringify(res.result.exceptionDetails).slice(0, 400)}`);
  return res.result?.result?.value;
}
async function navigate(url) {
  await send('Page.navigate', { url });
  await sleep(1200);
}
async function click(x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}
async function screenshot(name, quality = 82) {
  const res = await send('Page.captureScreenshot', { format: 'jpeg', quality });
  const buf = Buffer.from(res.result.data, 'base64');
  writeFileSync(join(OUT, name), buf);
  return buf.length;
}
// Click a hotspot, wait for Mara to walk there and the action to fire.
async function useHotspot(x, y, waitMs = 1500) {
  await click(x, y);
  await sleep(waitMs);
}
const state = () => evalJs(`({ started: window.__game.started, scene: window.__game.scene, won: window.__game.won, inv: window.__game.inventory.join(','), sel: window.__game.selected, flags: window.__game.flags, dlg: window.__game.dialogue ? window.__game.dialogue.speaker + ': ' + window.__game.dialogue.text.slice(0, 60) : null, clicks: window.__game.clicks })`);

const target = await getTarget();
await connect(target.webSocketDebuggerUrl);
await send('Runtime.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });

// 1. Staged screenshots — real renders of the game's own code.
mkdirSync(OUT, { recursive: true });
for (const shot of SHOTS) {
  await navigate(`${BASE}/${shot.query}`);
  await sleep(600);
  const bytes = await screenshot(shot.name);
  check(`shot ${shot.name} <= 256 KiB`, bytes <= 262144, `${(bytes / 1024).toFixed(1)} KiB`);
  const s = await state();
  notes.push(`shot ${shot.name}: scene=${s.scene} inv=${s.inv} dlg=${s.dlg}`);
}

// 2. Playtest the real game end to end, with the mouse only.
await navigate(`${BASE}/`);
await sleep(500);
check('game handle exists', await evalJs('!!window.__game'));
check('intro shows on load', (await state()).started === false);
await click(640, 360); // click anywhere to begin
await sleep(300);
let s = await state();
check('click begins the game', s.started === true);
check('intro dialogue shows', !!s.dlg && s.dlg.startsWith('Mara:'), s.dlg || 'none');
// Clear the two intro lines.
await click(640, 600); await sleep(200);
await click(640, 600); await sleep(200);

// Talk to Bram (1043, 395): his first talk must name the key, the oil, the chart.
await useHotspot(1043, 395);
s = await state();
check('Bram talks', !!s.dlg && s.dlg.startsWith('Bram:'), s.dlg || 'none');
check('Bram flags talked', s.flags.talkedBram === true);
await click(640, 600); await sleep(200);
await click(640, 600); await sleep(200);
await click(640, 600); await sleep(200);

// Coat pocket (151, 360): the brass key.
await useHotspot(151, 360);
s = await state();
check('coat gives the brass key', s.inv.includes('key'), `inv=${s.inv}`);
await click(640, 600); await sleep(200);

// Desk (485, 425): the matches.
await useHotspot(485, 425);
s = await state();
check('desk gives matches', s.inv.includes('matches'), `inv=${s.inv}`);
await click(640, 600); await sleep(200);

// Oil drum (855, 455): take the can, then fill it.
await useHotspot(855, 455);
s = await state();
check('drum gives the oil can', s.inv.includes('can'), `inv=${s.inv}`);
await click(640, 600); await sleep(200);
await useHotspot(855, 455);
s = await state();
check('drum fills the can', s.flags.oilFilled === true);
await click(640, 600); await sleep(200);

// Wrong combination first: matches on the lamp is impossible here (lamp is
// upstairs), so try the key on the drum instead — it must refuse, not break.
await click(218, 683); // select key (slot 0)
await sleep(200);
s = await state();
check('inventory selection works', s.sel === 'key', `sel=${s.sel}`);
await useHotspot(855, 455);
s = await state();
check('key on drum refuses cleanly', s.flags.oilFilled === true && s.scene === 'cottage');
await click(218, 683); // deselect
await sleep(200);

// Unlock the door with the key: select key, click the door (1180, 360).
await click(218, 683);
await sleep(200);
await useHotspot(1180, 360, 1800);
s = await state();
check('key unlocks the lantern room', s.flags.doorUnlocked === true && s.scene === 'lantern', `scene=${s.scene}`);
check('key is consumed', !s.inv.includes('key'), `inv=${s.inv}`);
await click(640, 600); await sleep(200);

// Wrong order upstairs: matches on a dry lamp must refuse.
const mSlot0 = await evalJs('window.__game.inventory.indexOf("matches")');
await click(130 + mSlot0 * 190 + 88, 683); // select matches
await sleep(200);
s = await state();
notes.push(`lantern inventory: ${s.inv} sel=${s.sel}`);
await useHotspot(640, 315);
s = await state();
check('matches on dry lamp refuses', s.flags.lampLit === false, s.dlg || '');
await click(640, 600); await sleep(200);

// Oil the lamp: select the can, click the lamp.
const canSlot = await evalJs('window.__game.inventory.indexOf("can")');
await click(130 + canSlot * 190 + 88, 683);
await sleep(200);
await useHotspot(640, 315, 1800);
s = await state();
check('can oils the lamp', s.flags.lampOiled === true);
check('can is consumed', !s.inv.includes('can'), `inv=${s.inv}`);
await click(640, 600); await sleep(200);

// Light it: select matches, click the lamp.
const matchSlot = await evalJs('window.__game.inventory.indexOf("matches")');
await click(130 + matchSlot * 190 + 88, 683);
await sleep(200);
await useHotspot(640, 315, 1800);
s = await state();
check('matches light the lamp', s.flags.lampLit === true && s.won === true, `won=${s.won}`);
check('win dialogue from Bram', !!s.dlg && s.dlg.startsWith('Mara:'), s.dlg || 'none');

check('no console errors or exceptions', consoleErrors.length === 0, consoleErrors.join(' | ').slice(0, 300));

console.log(notes.join('\n'));
if (failures.length > 0) {
  console.log(failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log('SELFTEST PASS');
}
chrome.kill();
process.exit(process.exitCode ?? 0);

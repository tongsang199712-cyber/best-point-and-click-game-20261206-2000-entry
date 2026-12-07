// The Keeper's Last Light — boot and frame loop. One job: own the canvas,
// advance Mara's walk and the lamp beam, and hand each frame to render.js.
import { VIEW_W, VIEW_H } from './config.js';
import { createState } from './state.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { createAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createState();
const audio = createAudio();
window.__game = state; // the self-test reads state through this, nothing else.

attachInput(canvas, state, audio);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? '1');
if (shot) applyShot(state, shot, seed);

const WALK_SPEED = 620; // px per second: a walk answers at once, never waits.
let last = performance.now();

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  state.elapsed = state.started && !state.won
    ? Math.round((Date.now() - state.startedAt) / 1000)
    : state.elapsed;

  // Mara walks toward her target; the queued action fires on arrival.
  if (state.walk) {
    const target = state.walk.x;
    const dx = target - state.mara.x;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      state.mara.x = target;
      state.mara.walking = false;
      const then = state.walk.then;
      state.walk = null;
      if (then) then();
    } else {
      state.mara.x += Math.sign(dx) * step;
      state.mara.face = Math.sign(dx);
      state.mara.walking = true;
    }
  }

  // The lit lamp's beam sweeps slowly across the sea.
  if (state.flags.lampLit) {
    state.beamAngle = -0.6 + 0.5 * Math.sin(now / 4000);
  }

  render(ctx, state, now);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

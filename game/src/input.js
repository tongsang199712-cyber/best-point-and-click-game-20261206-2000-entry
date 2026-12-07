// The Keeper's Last Light — mouse and keyboard. One job: turn pointer events
// into game actions and keep the cursor honest about what answers back.
import { DIALOGUE_Y, DIALOGUE_H, INVENTORY_Y, INVENTORY_H, VIEW_W, VIEW_H } from './config.js';
import { advanceDialogue } from './state.js';
import { hotspotAt, clickHotspot, startGame } from './world.js';

// Inventory slot geometry mirrors render.js: slots start at x=130, 190 apart.
function inventoryHit(state, x, y) {
  if (y < INVENTORY_Y + 8 || y > INVENTORY_Y + 54) return null;
  const i = Math.floor((x - 130) / 190);
  if (i < 0 || i >= state.inventory.length) return null;
  const slotX = 130 + i * 190;
  if (x < slotX || x > slotX + 176) return null;
  return state.inventory[i];
}

export function attachInput(canvas, state, audio) {
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  };

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toGame(event);
    const hotspot = state.started && !state.won ? hotspotAt(state, x, y) : null;
    state.hover = hotspot ? hotspot.id : null;
    const item = inventoryHit(state, x, y);
    canvas.style.cursor = item ? 'pointer'
      : hotspot ? 'pointer'
      : 'default';
    // The cursor says what answers back: a held item rides with the mouse.
    canvas.title = item ? `Use ${item}` : hotspot ? hotspot.label : '';
  });

  canvas.addEventListener('click', (event) => {
    const { x, y } = toGame(event);
    const now = performance.now();
    audio.unlock();
    if (!state.started) {
      startGame(state);
      audio.blip();
      return;
    }
    if (state.won) {
      // Click anywhere on the win card to play again.
      window.location.reload();
      return;
    }
    // Dialogue panel: advance the queue, never a hotspot behind it.
    if (y >= DIALOGUE_Y && y <= DIALOGUE_Y + DIALOGUE_H) {
      if (state.dialogue) {
        advanceDialogue(state);
        audio.blip();
      }
      return;
    }
    // Inventory strip: select / deselect an item.
    const item = inventoryHit(state, x, y);
    if (item) {
      state.selected = state.selected === item ? null : item;
      audio.blip();
      return;
    }
    if (y >= INVENTORY_Y) {
      state.selected = null;
      return;
    }
    const hotspot = hotspotAt(state, x, y);
    if (hotspot) {
      clickHotspot(state, hotspot, now);
      audio.blip();
    } else {
      // Clicking empty scene: Mara walks there, and the selection clears.
      state.selected = null;
      state.walk = { x, y: state.mara.y, then: null };
      state.mara.walking = true;
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') state.selected = null;
    if (event.key === 'm' || event.key === 'M') {
      state.muted = !state.muted;
      audio.setMuted(state.muted);
    }
    if (event.key === ' ' && state.dialogue) {
      advanceDialogue(state);
      event.preventDefault();
    }
  });
}

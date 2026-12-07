// The Keeper's Last Light — the world: hotspots, the puzzle chain and what a
// click does. One job: turn a click on a hotspot (optionally holding an
// inventory item) into story progress. Rendering lives in render.js; words
// live in dialogue.js.
//
// The puzzle chain, in story order (never combine-everything-with-everything):
//   1. Talk to Bram -> he tells you where the key and the oil are.
//   2. Coat pocket -> brass key.   3. Desk -> matches.
//   4. Oil drum -> take the can, then fill it.   5. Key -> unlock the stairs.
//   6. Lamp + full can -> oil.   7. Lamp + matches -> light -> the ship is safe.
import { SCENES, addItem, hasItem, removeItem, say, toast } from './state.js';
import {
  talkToBram, readChart, examineFireplace, examineWindow, introLines,
} from './dialogue.js';

// Hotspot: { id, scene, x, y, w, h, label, walkTo, cursor }
// walkTo is where Mara stands to use it; the action fires on arrival, so
// walking and using answer at once and the player never waits on a dead click.
export const HOTSPOTS = [
  { id: 'bram', scene: 'cottage', x: 968, y: 300, w: 150, h: 190, label: 'Bram, the old sailor', walkTo: 900, cursor: 'talk' },
  { id: 'coat', scene: 'cottage', x: 96, y: 250, w: 110, h: 220, label: "Father's coat", walkTo: 220, cursor: 'take' },
  { id: 'desk', scene: 'cottage', x: 380, y: 360, w: 210, h: 130, label: 'The desk', walkTo: 480, cursor: 'take' },
  { id: 'chart', scene: 'cottage', x: 560, y: 240, w: 120, h: 90, label: 'The storm chart', walkTo: 620, cursor: 'look' },
  { id: 'drum', scene: 'cottage', x: 740, y: 400, w: 140, h: 110, label: 'The oil drum', walkTo: 780, cursor: 'take' },
  { id: 'door', scene: 'cottage', x: 1130, y: 210, w: 100, h: 300, label: 'Stairs to the lantern room', walkTo: 1100, cursor: 'go' },
  { id: 'window', scene: 'cottage', x: 210, y: 150, w: 170, h: 130, label: 'The window', walkTo: 300, cursor: 'look' },
  { id: 'fire', scene: 'cottage', x: 880, y: 380, w: 90, h: 110, label: 'The hearth fire', walkTo: 850, cursor: 'look' },
  { id: 'lamp', scene: 'lantern', x: 520, y: 150, w: 240, h: 330, label: 'The great lamp', walkTo: 470, cursor: 'use' },
  { id: 'lens', scene: 'lantern', x: 120, y: 150, w: 180, h: 300, label: 'The lantern glass', walkTo: 300, cursor: 'look' },
  { id: 'stairs', scene: 'lantern', x: 1060, y: 330, w: 140, h: 180, label: 'Stairs down', walkTo: 1060, cursor: 'go' },
];

export function hotspotsFor(scene) {
  return HOTSPOTS.filter((h) => h.scene === scene);
}

export function hotspotAt(state, x, y) {
  if (!state.started || state.won) return null;
  return hotspotsFor(state.scene).find(
    (h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h,
  ) ?? null;
}

// Send Mara walking to a hotspot; the action runs when she arrives.
export function sendTo(state, hotspot, action) {
  state.walk = { x: hotspot.walkTo, y: state.mara.y, then: action };
  state.mara.walking = true;
}

// The click entry point: an inventory item may be selected, or none.
export function clickHotspot(state, hotspot, now) {
  state.clicks += 1;
  const item = state.selected;
  if (item) return useItemOn(state, item, hotspot, now);
  return sendTo(state, hotspot, () => actOn(state, hotspot, now));
}

function useItemOn(state, item, hotspot, now) {
  const f = state.flags;
  // Correct combinations only; anything else gets a plain refusal, never a
  // silent nothing — the player always learns something from a click.
  if (hotspot.id === 'door' && item === 'key' && !f.doorUnlocked) {
    return sendTo(state, hotspot, () => {
      f.doorUnlocked = true;
      removeItem(state, 'key');
      say(state, 'Mara', 'The key turns — stiff, then smooth. Father oiled this lock every spring.');
      toast(state, 'The lantern-room door is unlocked.', now);
      state.scene = SCENES.LANTERN;
      state.mara.x = 640;
    });
  }
  if (hotspot.id === 'drum' && item === 'can' && !f.oilFilled) {
    return sendTo(state, hotspot, () => {
      f.oilFilled = true;
      say(state, 'Mara', 'The can fills, dark and slow. Enough oil for one long night.');
      toast(state, 'Oil can filled.', now);
    });
  }
  if (hotspot.id === 'lamp' && item === 'can' && !f.lampOiled && f.oilFilled) {
    return sendTo(state, hotspot, () => {
      f.lampOiled = true;
      removeItem(state, 'can');
      say(state, 'Mara', 'Oil glugs into the reservoir. The wick drinks it up, ready.');
      toast(state, 'The lamp is oiled.', now);
    });
  }
  if (hotspot.id === 'lamp' && item === 'matches' && f.lampOiled && !f.lampLit) {
    return sendTo(state, hotspot, () => lightLamp(state, now));
  }
  if (hotspot.id === 'lamp' && item === 'can' && !f.oilFilled) {
    toast(state, 'The can is empty — fill it at the oil drum first.', now);
    return;
  }
  if (hotspot.id === 'lamp' && item === 'matches' && !f.lampOiled) {
    toast(state, 'A match alone will not light a dry lamp. She needs oil first.', now);
    return;
  }
  toast(state, 'That does not work here.', now);
}

function actOn(state, hotspot, now) {
  const f = state.flags;
  switch (hotspot.id) {
    case 'bram': talkToBram(state); break;
    case 'chart': readChart(state); break;
    case 'fire': examineFireplace(state); break;
    case 'window': examineWindow(state); break;
    case 'coat':
      if (!f.hasKey) {
        f.hasKey = true;
        addItem(state, 'key');
        say(state, 'Mara', 'In the pocket: Father\'s brass key, still warm from the coat. The lantern room is mine to open.');
        toast(state, 'Brass key taken.', now);
      } else {
        say(state, 'Mara', 'Father\'s coat. Salt-stiff, smelling of rain and pipe smoke. The pocket is empty now.');
      }
      break;
    case 'desk':
      if (!hasItem(state, 'matches')) {
        addItem(state, 'matches');
        say(state, 'Mara', 'Father\'s matchbox, on the desk where he always left it. "A keeper\'s pockets," he used to say, "are a lamp, a key, and a light."');
        toast(state, 'Matches taken.', now);
      } else {
        say(state, 'Mara', 'The desk drawer is stuck fast — Father meant to fix it three winters ago. Nothing in it I need tonight.');
      }
      break;
    case 'drum':
      if (!hasItem(state, 'can')) {
        addItem(state, 'can');
        say(state, 'Mara', 'The oil can hangs by the drum, dented and faithful. It is empty — but the drum is full.');
        toast(state, 'Oil can taken (empty).', now);
      } else if (!f.oilFilled) {
        f.oilFilled = true;
        say(state, 'Mara', 'The can fills, dark and slow. Enough oil for one long night.');
        toast(state, 'Oil can filled.', now);
      } else {
        say(state, 'Mara', 'The drum is half full still. Enough for tomorrow\'s night, too.');
      }
      break;
    case 'door':
      if (!f.doorUnlocked) {
        if (f.hasKey) {
          say(state, 'Mara', 'The door is locked. The key is in my pocket — I should use it on the door.');
        } else {
          say(state, 'Mara', 'Locked. The lantern room waits above, and the key hangs in Father\'s coat.');
        }
        toast(state, 'Locked — you need the brass key.', now);
      } else {
        state.scene = SCENES.LANTERN;
        state.mara.x = 640;
        say(state, 'Mara', 'The stairs wind up into the glass room. The great lamp stands dark in its brass cage, waiting.');
      }
      break;
    case 'lamp':
      if (f.lampLit) {
        say(state, 'Mara', 'She burns steady and bright. Let the storm do its worst.');
      } else if (!f.lampOiled) {
        say(state, 'Mara', 'The great lamp, cold and dark. Her reservoir is dry — she needs oil before any flame.');
      } else {
        say(state, 'Mara', 'Oiled and ready. One match, and the whole coast will see her.');
      }
      break;
    case 'lens':
      say(state, 'Mara', 'Through the lantern glass the sea is iron-grey, and the rain comes sideways. Somewhere in it, the Evening Star.');
      break;
    case 'stairs':
      state.scene = SCENES.COTTAGE;
      state.mara.x = 1000;
      say(state, 'Mara', 'Back below. The cottage smells of woodsmoke and rain.');
      break;
    default:
      break;
  }
}

function lightLamp(state, now) {
  const f = state.flags;
  f.lampLit = true;
  state.won = true;
  state.elapsed = Math.round((Date.now() - state.startedAt) / 1000);
  say(state, 'Mara', 'The match catches — the wick takes — and suddenly the whole room is gold. The great lamp turns, and her beam walks out across the sea.');
  say(state, 'Bram', 'There she is! The Evening Star will see us now. Well kept, Mara. Well kept.');
  toast(state, 'The lamp is lit!', now);
}

export function startGame(state) {
  state.started = true;
  state.startedAt = Date.now();
  introLines(state);
}

// The Keeper's Last Light — the game's state: what the player carries, what
// they have done, and what Bram the sailor remembers. One job: hold the truth
// about a run; every other file reads it, none of them owns it.
export const SCENES = { COTTAGE: 'cottage', LANTERN: 'lantern' };

export function createState() {
  return {
    scene: SCENES.COTTAGE,
    started: false,          // intro dismissed
    won: false,
    clicks: 0,
    startedAt: Date.now(),
    elapsed: 0,              // seconds since start, advanced by the loop
    // Inventory: ordered ids. The strip always shows what is carried.
    inventory: [],
    selected: null,          // inventory id currently held over the cursor
    // Story flags — the puzzle chain, in story order.
    flags: {
      talkedBram: false,     // Bram has told you the lamp is dark
      readChart: false,      // you know the Evening Star comes at nine bells
      hasKey: false,         // brass key taken from the coat pocket
      doorUnlocked: false,   // lantern-room door opened with the key
      oilFilled: false,      // the can was filled at the drum
      lampOiled: false,      // oil poured into the lamp reservoir
      lampLit: false,        // the great lamp is burning
      bramWarned: false,     // Bram's storm warning heard (second talk)
    },
    // What Bram remembers: how many times you have spoken to him, and what
    // you had already done each time — his lines change with it.
    bram: { talks: 0, lastSawKey: false, lastSawOil: false },
    // Dialogue panel: { speaker, text } or null when the panel is quiet.
    dialogue: null,
    dialogueQueue: [],
    // Toast line under the scene for small feedback ("The drawer is stuck.").
    toast: '',
    toastUntil: 0,
    // Walk target: Mara walks to the hotspot she was sent to, then acts.
    walk: null,              // { x, y, then: () => void } | null
    mara: { x: 640, y: 470, face: 1, walking: false },
    // Lamp-room beam angle, animated once the lamp is lit.
    beamAngle: -0.5,
    hover: null,             // hotspot id under the mouse
    muted: false,
  };
}

export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selected === id) state.selected = null;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

// Queue a line of dialogue (speaker + text). The panel shows the first line;
// clicking the panel advances through the queue.
export function say(state, speaker, text) {
  state.dialogueQueue.push({ speaker, text });
  if (!state.dialogue) state.dialogue = state.dialogueQueue.shift();
}

export function advanceDialogue(state) {
  if (state.dialogueQueue.length > 0) {
    state.dialogue = state.dialogueQueue.shift();
    return true;
  }
  state.dialogue = null;
  return false;
}

export function toast(state, text, now) {
  state.toast = text;
  state.toastUntil = now + 2600;
}

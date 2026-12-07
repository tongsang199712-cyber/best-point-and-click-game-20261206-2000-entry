// The Keeper's Last Light — shared constants for the point-and-click game.
// One job: every number and colour the scene, dialogue and inventory agree on.
export const VIEW_W = 1280;
export const VIEW_H = 720;

// Layout bands (canvas pixels).
export const SCENE_H = 556;      // painted scene
export const DIALOGUE_Y = 562;   // dialogue panel top
export const DIALOGUE_H = 84;
export const INVENTORY_Y = 652;  // inventory strip top
export const INVENTORY_H = 62;

export const PALETTE = {
  wall: '#6b4a2f',
  wallDark: '#4a2f1d',
  floor: '#3d2a18',
  floorLight: '#54371f',
  skyDusk: '#2c3a5e',
  skyStorm: '#1d2742',
  sea: '#22344f',
  fire: '#ff9a3c',
  fireCore: '#ffd23c',
  lampGlow: '#ffe9a8',
  gold: '#e8b64c',
  goldDim: '#a87f2e',
  parchment: '#f2e3c2',
  ink: '#2b1d12',
  panel: '#1c130c',
  panelEdge: '#8a6a3f',
  text: '#f5e9cf',
  muted: '#c9b18a',
  maraScarf: '#c0392b',
  maraCoat: '#2e5d8a',
  bramCoat: '#5d4a2f',
};

// Hotspot marker pulse (seconds per cycle).
export const MARKER_PERIOD = 1.6;

// The Keeper's Last Light — all painting. One job: draw the cottage, the
// lantern room, Mara, Bram, the dialogue panel and the inventory strip on the
// canvas. No game logic here: render reads state and draws it.
import {
  VIEW_W, VIEW_H, SCENE_H, DIALOGUE_Y, DIALOGUE_H, INVENTORY_Y, INVENTORY_H,
  PALETTE as P, MARKER_PERIOD,
} from './config.js';
import { hotspotsFor } from './world.js';

const ITEM_META = {
  key: { name: 'Brass Key', draw: drawKeyIcon },
  can: { name: 'Oil Can', draw: drawCanIcon },
  matches: { name: 'Matches', draw: drawMatchesIcon },
};

export function render(ctx, state, now) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (state.scene === 'lantern') drawLanternRoom(ctx, state, now);
  else drawCottage(ctx, state, now);
  drawMara(ctx, state, now);
  drawHotspotMarkers(ctx, state, now);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawToast(ctx, state, now);
  if (!state.started) drawIntro(ctx, state);
  if (state.won) drawWin(ctx, state, now);
}

// ---------------------------------------------------------------- cottage ---

function drawCottage(ctx, state, now) {
  // Back wall: warm planks with a dusk gradient.
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  wall.addColorStop(0, '#7a5233');
  wall.addColorStop(1, P.wallDark);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 48; y < SCENE_H; y += 56) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
  }
  // Floor boards.
  ctx.fillStyle = P.floor;
  ctx.fillRect(0, 470, VIEW_W, SCENE_H - 470);
  ctx.fillStyle = P.floorLight;
  for (let x = 0; x < VIEW_W; x += 130) ctx.fillRect(x, 470, 4, SCENE_H - 470);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fillRect(0, 470, VIEW_W, 6);

  drawWindow(ctx, now);
  drawHangingLamp(ctx, now);
  drawShelf(ctx);
  drawPortrait(ctx);
  drawCoatRack(ctx, state);
  drawDesk(ctx, state);
  drawChart(ctx);
  drawDrum(ctx, state);
  drawFireplace(ctx, state, now);
  drawBram(ctx, state, now);
  drawDoor(ctx, state);
  drawRug(ctx);
}

function drawWindow(ctx, now) {
  // Dusk sea through the window: storm sky, grey sea, rain streaks.
  const x = 210, y = 150, w = 170, h = 130;
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, P.skyStorm);
  sky.addColorStop(0.6, P.skyDusk);
  sky.addColorStop(1, '#5a6a8a');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = P.sea;
  ctx.fillRect(x, y + h * 0.62, w, h * 0.38);
  // A distant ship with one pale light, riding the swell.
  ctx.fillStyle = '#0e1626';
  ctx.fillRect(x + 96, y + 92, 52, 10);
  ctx.fillRect(x + 112, y + 78, 6, 16);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(x + 115, y + 76, 3, 0, Math.PI * 2); ctx.fill();
  // Rain streaks, drifting with time.
  ctx.strokeStyle = 'rgba(200,220,255,0.45)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 14; i += 1) {
    const rx = x + ((i * 37 + now / 9) % w);
    const ry = y + ((i * 53 + now / 4) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 12); ctx.stroke();
  }
  // Frame and sill.
  ctx.strokeStyle = '#2a1a0e';
  ctx.lineWidth = 10;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.fillStyle = '#2a1a0e';
  ctx.fillRect(x - 8, y + h, w + 16, 10);
}

function drawHangingLamp(ctx, now) {
  // A hanging oil lamp over the rug: the cottage's second warm light, and
  // the focal point the top of the wall was missing.
  const x = 640, topY = 0;
  const sway = Math.sin(now / 1600) * 4;
  ctx.strokeStyle = '#241408';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, topY); ctx.lineTo(x + sway, 96); ctx.stroke();
  const glow = ctx.createRadialGradient(x + sway, 130, 6, x + sway, 130, 130);
  glow.addColorStop(0, 'rgba(255,210,120,0.30)');
  glow.addColorStop(1, 'rgba(255,210,120,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 140, 0, 280, 280);
  ctx.fillStyle = '#2b1d12';
  ctx.beginPath();
  ctx.moveTo(x + sway - 26, 100); ctx.lineTo(x + sway + 26, 100);
  ctx.lineTo(x + sway + 16, 150); ctx.lineTo(x + sway - 16, 150);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(x + sway, 126, 10, 0, Math.PI * 2); ctx.fill();
}

function drawShelf(ctx) {
  // A shelf above the desk: jars, a logbook, a coil of wick.
  ctx.fillStyle = '#33200f';
  ctx.fillRect(400, 196, 160, 10);
  ctx.fillStyle = '#5d4a6b';
  ctx.fillRect(416, 168, 24, 28);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(452, 160, 30, 36);
  ctx.fillStyle = '#31435e';
  ctx.fillRect(494, 172, 22, 24);
  ctx.fillStyle = '#c8a24a';
  ctx.fillRect(524, 176, 26, 20);
}

function drawPortrait(ctx) {
  // A small framed portrait of the old keeper, watching the room.
  ctx.fillStyle = '#c8a24a';
  ctx.fillRect(716, 200, 54, 66);
  ctx.fillStyle = '#2b3a4a';
  ctx.fillRect(721, 205, 44, 56);
  ctx.fillStyle = '#d9a986';
  ctx.beginPath(); ctx.arc(743, 226, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath(); ctx.arc(743, 240, 10, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#2e5d8a';
  ctx.fillRect(730, 244, 26, 17);
}

function drawCoatRack(ctx, state) {
  ctx.strokeStyle = '#2a1a0e';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(150, 470); ctx.lineTo(150, 240); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(110, 250); ctx.lineTo(190, 250); ctx.stroke();
  // Father's coat: dark wool, hanging still.
  ctx.fillStyle = '#3a2f26';
  ctx.beginPath();
  ctx.moveTo(128, 252); ctx.lineTo(172, 252); ctx.lineTo(182, 400);
  ctx.lineTo(118, 400); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.fillRect(146, 252, 8, 148);
  // Brass key glint in the pocket — only until it is taken.
  if (!state.flags.hasKey) {
    const glint = 0.6 + 0.4 * Math.sin(Date.now() / 300);
    ctx.fillStyle = `rgba(255,220,120,${glint})`;
    ctx.beginPath(); ctx.arc(168, 330, 5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawDesk(ctx, state) {
  ctx.fillStyle = '#4a2c17';
  ctx.fillRect(380, 400, 210, 18);
  ctx.fillStyle = '#33200f';
  ctx.fillRect(392, 418, 14, 52);
  ctx.fillRect(564, 418, 14, 52);
  // Drawer, stuck fast.
  ctx.fillStyle = '#5a3a20';
  ctx.fillRect(420, 418, 130, 34);
  ctx.fillStyle = P.gold;
  ctx.beginPath(); ctx.arc(485, 435, 5, 0, Math.PI * 2); ctx.fill();
  // Matchbox on the desk — until Mara takes it.
  if (!state.inventory.includes('matches')) {
    ctx.fillStyle = '#8a2f24';
    ctx.fillRect(520, 384, 46, 16);
    ctx.fillStyle = P.parchment;
    ctx.fillRect(520, 384, 46, 6);
  }
  // A cold mug and a pencil, for a desk that is lived at.
  ctx.fillStyle = '#31435e';
  ctx.fillRect(400, 380, 18, 20);
  ctx.strokeStyle = '#31435e';
  ctx.beginPath(); ctx.arc(422, 390, 6, -1.2, 1.2); ctx.stroke();
}

function drawChart(ctx) {
  // The storm chart, pinned to the wall: coastline, rocks, a red route line.
  ctx.save();
  ctx.translate(620, 285);
  ctx.rotate(-0.03);
  ctx.fillStyle = P.parchment;
  ctx.fillRect(-60, -45, 120, 90);
  ctx.strokeStyle = '#7a5a30';
  ctx.lineWidth = 2;
  ctx.strokeRect(-60, -45, 120, 90);
  ctx.strokeStyle = '#2b4a6b';
  ctx.beginPath();
  ctx.moveTo(-58, 20); ctx.bezierCurveTo(-20, -10, 20, 30, 58, -5);
  ctx.stroke();
  ctx.fillStyle = '#2b1d12';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('GULL POINT', -52, -28);
  ctx.fillText('9 BELLS', 8, 38);
  ctx.strokeStyle = '#a32e22';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-50, 30); ctx.lineTo(45, -25); ctx.stroke();
  ctx.fillStyle = '#a32e22';
  ctx.beginPath(); ctx.arc(45, -25, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawDrum(ctx, state) {
  // Oil drum by the hearth, with the can hanging on a hook to its left.
  ctx.fillStyle = '#37414f';
  ctx.beginPath();
  ctx.ellipse(835, 470, 45, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(790, 400, 90, 70);
  ctx.fillStyle = '#2b333e';
  ctx.fillRect(790, 432, 90, 8);
  ctx.fillStyle = '#c8a24a';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('LAMP OIL', 798, 468);
  if (!state.inventory.includes('can')) {
    // The empty can, waiting on its hook.
    ctx.fillStyle = '#5d6b7a';
    ctx.fillRect(748, 420, 34, 44);
    ctx.fillStyle = '#3d4753';
    ctx.beginPath(); ctx.moveTo(782, 428); ctx.lineTo(798, 414); ctx.lineTo(798, 428); ctx.closePath(); ctx.fill();
  }
}

function drawFireplace(ctx, state, now) {
  const x = 880, y = 380, w = 90, h = 110;
  ctx.fillStyle = '#5a5a58';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#1c0f08';
  ctx.fillRect(x + 12, y + 30, w - 24, h - 30);
  // Fire: layered flickering tongues.
  const flick = Math.sin(now / 90) * 4 + Math.sin(now / 47) * 3;
  ctx.fillStyle = P.fire;
  ctx.beginPath();
  ctx.moveTo(x + 22, y + h);
  ctx.quadraticCurveTo(x + 30, y + 52 + flick, x + 45, y + 44 + flick);
  ctx.quadraticCurveTo(x + 60, y + 52 + flick, x + 68, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.fireCore;
  ctx.beginPath();
  ctx.moveTo(x + 32, y + h);
  ctx.quadraticCurveTo(x + 38, y + 66 + flick, x + 45, y + 60 + flick);
  ctx.quadraticCurveTo(x + 52, y + 66 + flick, x + 58, y + h);
  ctx.closePath(); ctx.fill();
  // Warm glow spilling onto the floor and wall.
  const glow = ctx.createRadialGradient(x + 45, y + 70, 10, x + 45, y + 70, 190);
  glow.addColorStop(0, 'rgba(255,150,60,0.28)');
  glow.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 160, y - 140, 420, 320);
  // Mantel with a framed miniature of the lighthouse.
  ctx.fillStyle = '#2a1a0e';
  ctx.fillRect(x - 6, y - 12, w + 12, 12);
  ctx.fillStyle = '#c8a24a';
  ctx.fillRect(x + 30, y - 42, 30, 28);
  ctx.fillStyle = '#e8e0c8';
  ctx.fillRect(x + 34, y - 38, 22, 20);
  ctx.fillStyle = '#31435e';
  ctx.fillRect(x + 42, y - 38, 6, 20);
}

function drawBram(ctx, state, now) {
  // Bram: a broad old sailor in a chair by the fire, white beard, flat cap.
  // He reads by silhouette: round shoulders, beard, cap.
  const x = 1030, y = 470;
  const breathe = Math.sin(now / 700) * 1.5;
  ctx.fillStyle = '#4a2c17';
  ctx.fillRect(x - 42, y - 118, 84, 118); // chair back
  ctx.fillStyle = P.bramCoat;
  ctx.beginPath();
  ctx.moveTo(x - 34, y); ctx.lineTo(x - 30, y - 96);
  ctx.quadraticCurveTo(x, y - 112, x + 30, y - 96);
  ctx.lineTo(x + 34, y); ctx.closePath(); ctx.fill();
  // Head + full white beard + cap.
  ctx.fillStyle = '#c89a72';
  ctx.beginPath(); ctx.arc(x, y - 118 + breathe, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 112 + breathe);
  ctx.quadraticCurveTo(x - 22, y - 70 + breathe, x, y - 66 + breathe);
  ctx.quadraticCurveTo(x + 22, y - 70 + breathe, x + 20, y - 112 + breathe);
  ctx.quadraticCurveTo(x + 8, y - 100 + breathe, x, y - 100 + breathe);
  ctx.quadraticCurveTo(x - 8, y - 100 + breathe, x - 20, y - 112 + breathe);
  ctx.fill();
  ctx.fillStyle = '#2e3a2e';
  ctx.beginPath(); ctx.arc(x, y - 126 + breathe, 22, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 24, y - 128 + breathe, 48, 7);
  // Pipe smoke curling up.
  ctx.strokeStyle = 'rgba(220,220,220,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const t = (now / 2400) % 1;
  ctx.moveTo(x + 16, y - 96);
  ctx.quadraticCurveTo(x + 26, y - 130 - t * 20, x + 16, y - 150 - t * 30);
  ctx.stroke();
}

function drawDoor(ctx, state) {
  // The stairs door: tall, arched, brass keyhole. Open glow once unlocked.
  const x = 1130, y = 210, w = 100, h = 300;
  ctx.fillStyle = state.flags.doorUnlocked ? '#8a6a3f' : '#3a2415';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 40);
  ctx.quadraticCurveTo(x + w / 2, y - 20, x + w, y + 40);
  ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#241408';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = P.gold;
  ctx.beginPath(); ctx.arc(x + w / 2, y + 170, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x + w / 2 - 2, y + 170, 4, 12);
  if (state.flags.doorUnlocked) {
    ctx.fillStyle = 'rgba(255,233,168,0.5)';
    ctx.beginPath(); ctx.moveTo(x + 8, y + h); ctx.lineTo(x + 8, y + 40); ctx.lineTo(x + w - 8, y + 40); ctx.lineTo(x + w - 8, y + h); ctx.closePath(); ctx.fill();
  }
}

function drawRug(ctx) {
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath(); ctx.ellipse(640, 520, 220, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(640, 520, 190, 20, 0, 0, Math.PI * 2); ctx.stroke();
}

// ----------------------------------------------------------------- Mara -----

function drawMara(ctx, state, now) {
  const m = state.mara;
  const bob = m.walking ? Math.sin(now / 90) * 2 : Math.sin(now / 700) * 1;
  const x = m.x;
  const y = m.y + bob;
  // Mara: blue keeper's coat, red scarf, dark hair in a braid — readable by
  // silhouette at any size, and clearly the player, centre-frame.
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath(); ctx.ellipse(x, y + 2, 26, 8, 0, 0, Math.PI * 2); ctx.fill(); // shadow
  // Coat.
  ctx.fillStyle = P.maraCoat;
  ctx.beginPath();
  ctx.moveTo(x - 20, y); ctx.lineTo(x - 16, y - 78);
  ctx.quadraticCurveTo(x, y - 88, x + 16, y - 78);
  ctx.lineTo(x + 20, y); ctx.closePath(); ctx.fill();
  // Scarf, fluttering.
  ctx.fillStyle = P.maraScarf;
  ctx.fillRect(x - 14, y - 84, 28, 10);
  const flutter = Math.sin(now / 180) * 4;
  ctx.beginPath();
  ctx.moveTo(x + 10, y - 80);
  ctx.lineTo(x + 34 + flutter, y - 74);
  ctx.lineTo(x + 30 + flutter, y - 64);
  ctx.lineTo(x + 8, y - 72);
  ctx.closePath(); ctx.fill();
  // Head + hair + braid.
  ctx.fillStyle = '#d9a986';
  ctx.beginPath(); ctx.arc(x, y - 98, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b1a10';
  ctx.beginPath(); ctx.arc(x, y - 101, 15, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 15, y - 100, 5, 26);
  ctx.fillStyle = '#2b1a10';
  ctx.fillRect(x + 8 * m.face, y - 96, 6, 22);
  // Boots.
  ctx.fillStyle = '#241408';
  ctx.fillRect(x - 16, y - 4, 12, 6);
  ctx.fillRect(x + 4, y - 4, 12, 6);
}

// ----------------------------------------------------------- lantern room ---

function drawLanternRoom(ctx, state, now) {
  // Round glass room: night sky all around, sea below, the great lamp centre.
  const sky = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  sky.addColorStop(0, '#0e1626');
  sky.addColorStop(1, '#24344f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  // Stars.
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 40; i += 1) {
    const sx = (i * 173) % VIEW_W;
    const sy = (i * 97) % 200;
    ctx.fillRect(sx, sy, 2, 2);
  }
  // Sea band, with a faint moon-path shimmer.
  ctx.fillStyle = '#16233a';
  ctx.fillRect(0, 400, VIEW_W, SCENE_H - 400);
  ctx.strokeStyle = 'rgba(180,200,230,0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    const wy = 430 + i * 28;
    ctx.beginPath(); ctx.moveTo(0, wy); ctx.lineTo(VIEW_W, wy + Math.sin(now / 900 + i) * 4); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,233,168,0.10)';
  ctx.fillRect(600, 400, 90, SCENE_H - 400);
  // Muntin bars of the lantern glass.
  ctx.strokeStyle = '#0a0f1c';
  ctx.lineWidth = 8;
  for (let x = 160; x < VIEW_W; x += 160) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, SCENE_H); ctx.stroke();
  }
  // Floor.
  ctx.fillStyle = '#2b2b30';
  ctx.beginPath(); ctx.ellipse(640, 540, 420, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a3a40';
  ctx.beginPath(); ctx.ellipse(640, 536, 380, 24, 0, 0, Math.PI * 2); ctx.fill();

  drawLamp(ctx, state, now);
  drawLensView(ctx, now);
  drawStairsDown(ctx);
}

function drawLamp(ctx, state, now) {
  const cx = 640, baseY = 530;
  // Brass pedestal.
  ctx.fillStyle = '#6b5322';
  ctx.fillRect(cx - 70, baseY - 30, 140, 30);
  ctx.fillStyle = '#8a6a2e';
  ctx.fillRect(cx - 50, baseY - 60, 100, 30);
  // The Fresnel lens: concentric rings around the burner.
  const lit = state.flags.lampLit;
  const core = lit ? '#fff3c4' : '#3d4753';
  ctx.fillStyle = '#1c2733';
  ctx.beginPath(); ctx.arc(cx, 300, 110, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = lit ? '#ffe9a8' : '#5d6b7a';
  ctx.lineWidth = 5;
  for (let r = 100; r >= 20; r -= 20) {
    ctx.beginPath(); ctx.arc(cx, 300, r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = core;
  ctx.beginPath(); ctx.arc(cx, 300, 26, 0, Math.PI * 2); ctx.fill();
  // Cage bars.
  ctx.strokeStyle = '#8a6a2e';
  ctx.lineWidth = 6;
  for (let a = 0; a < 8; a += 1) {
    const ang = (a / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * 110, 300 + Math.sin(ang) * 110);
    ctx.lineTo(cx + Math.cos(ang) * 130, 300 + Math.sin(ang) * 130);
    ctx.stroke();
  }
  if (lit) {
    // The beam: a sweeping cone of gold across the night.
    const ang = state.beamAngle;
    ctx.save();
    ctx.translate(cx, 300);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, 640, 0);
    beam.addColorStop(0, 'rgba(255,233,168,0.65)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(640, -95);
    ctx.lineTo(640, 95);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    // Room glow.
    const glow = ctx.createRadialGradient(cx, 300, 20, cx, 300, 320);
    glow.addColorStop(0, 'rgba(255,220,130,0.35)');
    glow.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  }
  // Oil gauge on the pedestal.
  ctx.fillStyle = '#e8e0c8';
  ctx.fillRect(cx - 14, baseY - 52, 28, 16);
  ctx.fillStyle = state.flags.lampOiled ? '#2b4a6b' : '#7a2e2e';
  ctx.fillRect(cx - 11, baseY - 49, state.flags.lampOiled ? 22 : 4, 10);
}

function drawLensView(ctx, now) {
  // Through the far glass: the dark headland of Gull Point, its little
  // watch-tower light answering the lamp, and the mail ship far out at sea.
  ctx.fillStyle = '#0a1220';
  ctx.beginPath();
  ctx.moveTo(120, 470); ctx.lineTo(330, 470); ctx.lineTo(300, 400);
  ctx.lineTo(240, 380); ctx.lineTo(180, 410); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0a1220';
  ctx.fillRect(238, 348, 10, 34);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(243, 344, 3.5, 0, Math.PI * 2); ctx.fill();
  // The Evening Star, riding the swell beyond the point.
  ctx.fillStyle = '#0e1626';
  ctx.fillRect(950, 448, 52, 9);
  ctx.fillRect(966, 434, 5, 15);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(968, 432, 3, 0, Math.PI * 2); ctx.fill();
}

function drawStairsDown(ctx) {
  ctx.fillStyle = '#241408';
  ctx.fillRect(1060, 330, 140, 180);
  ctx.fillStyle = '#3a2a18';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(1072, 350 + i * 26, 116, 12);
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('DOWN', 1108, 322);
}

// ------------------------------------------------------------ UI chrome -----

function drawHotspotMarkers(ctx, state, now) {
  if (!state.started || state.won) return;
  const pulse = 0.5 + 0.5 * Math.sin((now / 1000) * Math.PI * 2 / MARKER_PERIOD);
  for (const h of hotspotsFor(state.scene)) {
    const cx = h.x + h.w / 2;
    const cy = h.y + 8;
    const hovered = state.hover === h.id;
    // A small golden sparkle that says "this answers back", brighter on hover.
    ctx.save();
    ctx.globalAlpha = hovered ? 1 : 0.55 + 0.35 * pulse;
    ctx.fillStyle = P.gold;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 9);
    ctx.quadraticCurveTo(cx, cy, cx + 9, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy + 9);
    ctx.quadraticCurveTo(cx, cy, cx - 9, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy - 9);
    ctx.fill();
    ctx.restore();
    if (hovered) {
      ctx.strokeStyle = 'rgba(232,182,76,0.9)';
      ctx.lineWidth = 3;
      ctx.strokeRect(h.x, h.y, h.w, h.h);
      drawLabel(ctx, h.label, cx, h.y - 14);
    }
  }
}

function drawLabel(ctx, text, cx, y) {
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(text).width + 20;
  ctx.fillStyle = 'rgba(20,12,6,0.92)';
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, y - 16, w, 26, 6);
  ctx.fill();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = P.text;
  ctx.textAlign = 'center';
  ctx.fillText(text, cx, y + 2);
  ctx.textAlign = 'left';
}

function drawDialogue(ctx, state) {
  ctx.fillStyle = P.panel;
  ctx.fillRect(8, DIALOGUE_Y, VIEW_W - 16, DIALOGUE_H);
  ctx.strokeStyle = P.panelEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(8, DIALOGUE_Y, VIEW_W - 16, DIALOGUE_H);
  const d = state.dialogue;
  if (!d) {
    ctx.fillStyle = P.muted;
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillText('Click something in the scene — Bram, the coat, the desk, the drum, the door…', 28, DIALOGUE_Y + 50);
    return;
  }
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(`${d.speaker}:`, 28, DIALOGUE_Y + 26);
  ctx.fillStyle = P.text;
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, d.text, 28, DIALOGUE_Y + 52, VIEW_W - 56, 22);
  if (state.dialogueQueue.length > 0) {
    ctx.fillStyle = P.muted;
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▸', VIEW_W - 28, DIALOGUE_Y + DIALOGUE_H - 10);
    ctx.textAlign = 'left';
  }
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lh;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}

function drawInventory(ctx, state) {
  ctx.fillStyle = '#120c06';
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, INVENTORY_H);
  ctx.strokeStyle = P.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, INVENTORY_Y); ctx.lineTo(VIEW_W, INVENTORY_Y); ctx.stroke();
  ctx.fillStyle = P.muted;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('POCKETS', 24, INVENTORY_Y + 36);
  const items = state.inventory;
  items.forEach((id, i) => {
    const x = 130 + i * 190;
    const y = INVENTORY_Y + 8;
    const selected = state.selected === id;
    ctx.fillStyle = selected ? '#3a2c14' : '#241a10';
    ctx.beginPath(); ctx.roundRect(x, y, 176, 46, 8); ctx.fill();
    ctx.strokeStyle = selected ? P.gold : '#5a4630';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    ctx.save();
    ctx.translate(x + 26, y + 23);
    ITEM_META[id].draw(ctx, state);
    ctx.restore();
    ctx.fillStyle = selected ? P.gold : P.text;
    ctx.font = 'bold 15px Georgia, serif';
    let name = ITEM_META[id].name;
    if (id === 'can') name = state.flags.oilFilled ? 'Oil Can (full)' : 'Oil Can (empty)';
    ctx.fillText(name, x + 52, y + 29);
  });
  if (items.length === 0) {
    ctx.fillStyle = P.muted;
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('Empty — take what the cottage offers.', 130, INVENTORY_Y + 36);
  }
  // Goal reminder, right-aligned.
  ctx.fillStyle = P.muted;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  const goal = state.flags.lampLit
    ? 'The lamp burns — the Evening Star is safe.'
    : state.flags.doorUnlocked
      ? 'Goal: oil the lamp, then light it.'
      : 'Goal: light the great lamp before nine bells.';
  ctx.fillText(goal, VIEW_W - 24, INVENTORY_Y + 36);
  ctx.textAlign = 'left';
}

function drawToast(ctx, state, now) {
  if (!state.toast || now > state.toastUntil) return;
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(state.toast).width + 28;
  ctx.fillStyle = 'rgba(20,12,6,0.92)';
  ctx.beginPath(); ctx.roundRect((VIEW_W - w) / 2, SCENE_H - 40, w, 30, 8); ctx.fill();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = P.text;
  ctx.textAlign = 'center';
  ctx.fillText(state.toast, VIEW_W / 2, SCENE_H - 20);
  ctx.textAlign = 'left';
}

function drawIntro(ctx, state) {
  ctx.fillStyle = 'rgba(8,6,4,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = P.parchment;
  ctx.beginPath(); ctx.roundRect(290, 150, 700, 340, 12); ctx.fill();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = P.ink;
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText("The Keeper's Last Light", VIEW_W / 2, 230);
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText('A point-and-click tale of one lamp, one storm, one ship.', VIEW_W / 2, 268);
  ctx.font = '17px Georgia, serif';
  const lines = [
    'Gull Rock Lighthouse, dusk. Your father is gone,',
    'the great lamp is dark, and the mail ship Evening Star',
    'rounds the point at nine bells.',
    '',
    'Click to explore. Talk to Bram. Find what the lamp needs —',
    'and light it before the ship reaches the rocks.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW_W / 2, 310 + i * 26));
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillStyle = '#7a2e2e';
  ctx.fillText('— Click anywhere to begin —', VIEW_W / 2, 460);
  ctx.textAlign = 'left';
}

function drawWin(ctx, state, now) {
  // The win card sits to the LEFT so the lit lamp and its sweeping beam stay
  // visible on the right — the victory is the lamp, not the card.
  const cardX = 60, cardW = 440, cardY = 180, cardH = 290;
  const cx = cardX + cardW / 2;
  ctx.fillStyle = 'rgba(8,6,4,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = P.parchment;
  ctx.beginPath(); ctx.roundRect(cardX, cardY, cardW, cardH, 12); ctx.fill();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = P.ink;
  ctx.textAlign = 'center';
  ctx.font = 'bold 32px Georgia, serif';
  ctx.fillText('The Lamp Is Lit', cx, cardY + 58);
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText('Her beam walks out across the sea —', cx, cardY + 92);
  ctx.fillText('and the Evening Star turns safe for home.', cx, cardY + 116);
  ctx.font = '15px Georgia, serif';
  ctx.fillText(`Kept in ${state.elapsed} seconds, with ${state.clicks} clicks.`, cx, cardY + 158);
  ctx.fillText('Bram was right: a keeper tends two fires,', cx, cardY + 186);
  ctx.fillText('one below, one above — and both burn tonight.', cx, cardY + 210);
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#7a2e2e';
  ctx.fillText('— The End · click to play again —', cx, cardY + 252);
  ctx.textAlign = 'left';
}

// ------------------------------------------------------------ item icons ----

function drawKeyIcon(ctx) {
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-6, 0, 7, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1, 0); ctx.lineTo(16, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(12, 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(16, 6); ctx.stroke();
}

function drawCanIcon(ctx, state) {
  ctx.fillStyle = state.flags.oilFilled ? '#8a6a2e' : '#5d6b7a';
  ctx.fillRect(-12, -8, 20, 18);
  ctx.fillStyle = '#3d4753';
  ctx.beginPath(); ctx.moveTo(8, -4); ctx.lineTo(16, -12); ctx.lineTo(16, -4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c8c8c8';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-12, -8); ctx.quadraticCurveTo(-20, -12, -18, -2); ctx.stroke();
}

function drawMatchesIcon(ctx) {
  ctx.fillStyle = '#8a2f24';
  ctx.fillRect(-14, -8, 26, 16);
  ctx.fillStyle = '#f2e3c2';
  ctx.fillRect(-14, -8, 26, 5);
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-6, 8); ctx.lineTo(-6, 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, 8); ctx.lineTo(2, 14); ctx.stroke();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.arc(-6, 15, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(2, 15, 2, 0, Math.PI * 2); ctx.fill();
}

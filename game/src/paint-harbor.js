// Scene 1 — Lantern Harbor at dusk. `mutated` is the set of difference ids
// active on the right-hand panel; the left panel passes an empty set.
import {
  skyGradient, starField, moon, bird, house, lantern, lanternString,
  windowPane, signBoard, catSilhouette, disc, ellipse, glow, starShape,
  seededRandom, SCENE_W,
} from './paint-kit.js';

export function paintHarbor(ctx, mutated) {
  const has = (id) => mutated.has(id);

  skyGradient(ctx, [[0, '#1b2450'], [0.42, '#4a2f63'], [0.68, '#a34a63'], [0.72, '#e8845c'], [1, '#123a4a']]);
  starField(ctx, 41, 90, 210);
  moon(ctx, 505, 72, 30, { crescent: has('h-moon') });

  // Birds crossing the dusk; the double adds one more.
  bird(ctx, 118, 94, 13); bird(ctx, 166, 74, 11); bird(ctx, 214, 102, 12);
  if (has('h-birds')) bird(ctx, 262, 80, 12);

  // Far hills.
  ctx.fillStyle = '#2c2a55';
  ctx.beginPath();
  ctx.moveTo(0, 392);
  ctx.quadraticCurveTo(120, 300, 250, 352);
  ctx.quadraticCurveTo(380, 300, 600, 368);
  ctx.lineTo(600, 392);
  ctx.closePath();
  ctx.fill();

  paintLighthouse(ctx, has('h-lighthouse'));
  paintHarborHouses(ctx, has);
  paintHarborWater(ctx, has);
  paintSailboat(ctx, 205, 486, 1, has('h-sail-star'), '#ff6b81');
  paintSailboat(ctx, 508, 500, 0.72, false, has('h-flag') ? '#3fd0c9' : '#ffc857');
  paintDock(ctx, has('h-cat'));

  // Lantern strings strung across the waterfront.
  const palette = ['#ff8a5c', '#ffc857', '#ff6b81', '#3fd0c9'];
  lanternString(ctx, 104, 208, 318, 192, 7, palette, has('h-lantern') ? 2 : -1, 10);
  lanternString(ctx, 318, 192, 540, 210, 7, palette, -1, 10);
}

function paintLighthouse(ctx, stripeChanged) {
  const x = 52, w = 54, base = 396, top = 196;
  glow(ctx, x + w / 2, top - 16, 74, 'rgba(255,220,140,0.4)');
  // Light beam sweeping over the water.
  ctx.fillStyle = 'rgba(255,226,150,0.16)';
  ctx.beginPath();
  ctx.moveTo(x + w / 2, top - 16);
  ctx.lineTo(330, 120);
  ctx.lineTo(345, 168);
  ctx.closePath();
  ctx.fill();
  const bands = ['#e8e3d5', '#d64550', '#e8e3d5', '#d64550', '#e8e3d5'];
  const bandH = (base - top) / bands.length;
  bands.forEach((color, i) => {
    const shrink = i * 2.2;
    ctx.fillStyle = stripeChanged && i === 1 ? '#1f8a8a' : color;
    ctx.beginPath();
    ctx.moveTo(x + shrink, base - bandH * i);
    ctx.lineTo(x + w - shrink, base - bandH * i);
    ctx.lineTo(x + w - shrink - 2.2, base - bandH * (i + 1));
    ctx.lineTo(x + shrink + 2.2, base - bandH * (i + 1));
    ctx.closePath();
    ctx.fill();
  });
  windowPane(ctx, x + w / 2 - 7, 262, 14, 18, true);
  windowPane(ctx, x + w / 2 - 7, 332, 14, 18, true);
  // Gallery and lamp room.
  ctx.fillStyle = '#232946';
  ctx.fillRect(x + 4, top - 8, w - 8, 9);
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(x + 14, top - 34, w - 28, 26);
  ctx.strokeStyle = '#141126';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 14, top - 34, w - 28, 26);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, top - 34); ctx.lineTo(x + w / 2, top - 8);
  ctx.stroke();
  ctx.fillStyle = '#8e2f3c';
  ctx.beginPath();
  ctx.moveTo(x + 8, top - 34);
  ctx.lineTo(x + w / 2, top - 58);
  ctx.lineTo(x + w - 8, top - 34);
  ctx.closePath();
  ctx.fill();
  disc(ctx, x + w / 2, top - 60, 4, '#ffc857');
  // Rocks at the foot.
  ellipse(ctx, x + 8, base + 4, 34, 12, '#1d2138');
  ellipse(ctx, x + w - 2, base + 6, 30, 10, '#262b47');
}

function paintHarborHouses(ctx, has) {
  const base = 396;
  house(ctx, 138, base, 86, 112, '#7a4a5e', '#3c2a52', 7);
  house(ctx, 232, base, 78, 94, '#8a5a44', '#46305e', 11);
  house(ctx, 318, base, 92, 128, '#5e5a8a', '#33264e', 13);
  house(ctx, 418, base, 84, 102, '#96604a', '#3c2a52', 17);
  house(ctx, 508, base, 80, 88, '#6a4a6e', '#2e2450', 19);

  // Chimney with smoke over the fourth house.
  ctx.fillStyle = '#4a3040';
  ctx.fillRect(452, 252, 16, 34);
  if (!has('h-smoke')) {
    ctx.fillStyle = 'rgba(240,235,245,0.75)';
    disc(ctx, 462, 240, 9, 'rgba(240,235,245,0.75)');
    disc(ctx, 474, 224, 12, 'rgba(240,235,245,0.6)');
    disc(ctx, 490, 206, 15, 'rgba(240,235,245,0.45)');
  }

  // Clock in the tall house gable; the double tells a different time.
  disc(ctx, 364, 292, 17, '#f6ecd7');
  ctx.strokeStyle = '#232946';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(364, 292, 17, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  const hourAngle = has('h-clock') ? 2.4 : -0.9;
  const minuteAngle = has('h-clock') ? -1.9 : 0.7;
  ctx.beginPath();
  ctx.moveTo(364, 292);
  ctx.lineTo(364 + Math.sin(hourAngle) * 9, 292 - Math.cos(hourAngle) * 9);
  ctx.moveTo(364, 292);
  ctx.lineTo(364 + Math.sin(minuteAngle) * 13, 292 - Math.cos(minuteAngle) * 13);
  ctx.stroke();

  // Round attic window on the second house.
  if (!has('h-window')) glow(ctx, 271, 326, 26, 'rgba(255,205,110,0.4)');
  disc(ctx, 271, 326, 11, has('h-window') ? '#2b3350' : '#ffd97a');
  ctx.strokeStyle = '#141126';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(271, 326, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(260, 326); ctx.lineTo(282, 326);
  ctx.moveTo(271, 315); ctx.lineTo(271, 337);
  ctx.stroke();

  // Tea-shop sign; one letter changes on the double.
  signBoard(ctx, 428, 348, 66, 28, has('h-sign') ? 'SEA' : 'TEA');
  lantern(ctx, 424, 330, 8, '#ffc857');
  lantern(ctx, 500, 330, 8, '#ff8a5c');

  // Doors and steps.
  for (const dx of [172, 262, 354, 448, 538]) {
    ctx.fillStyle = '#2c2140';
    ctx.fillRect(dx, base - 34, 20, 34);
    disc(ctx, dx + 15, base - 17, 2.2, '#ffc857');
  }
}

function paintHarborWater(ctx, has) {
  const g = ctx.createLinearGradient(0, 396, 0, 560);
  g.addColorStop(0, '#1d5a6e');
  g.addColorStop(0.35, '#17455e');
  g.addColorStop(1, '#0e2c44');
  ctx.fillStyle = g;
  ctx.fillRect(0, 396, SCENE_W, 164);

  // Shimmering reflection streaks.
  const rnd = seededRandom(97);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * SCENE_W;
    const y = 404 + rnd() * 148;
    const len = 8 + rnd() * 30;
    ctx.strokeStyle = rnd() > 0.72 ? 'rgba(255,190,110,0.5)' : 'rgba(140,220,230,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  // Lantern reflections; the middle one vanishes on the double.
  for (const [x, y, gone] of [[180, 500, false], [332, 508, has('h-reflection')], [468, 496, false]]) {
    if (gone) continue;
    ellipse(ctx, x, y, 15, 5, 'rgba(255,170,80,0.75)');
    ellipse(ctx, x, y + 13, 22, 4, 'rgba(255,170,80,0.4)');
    ellipse(ctx, x, y + 24, 30, 3.4, 'rgba(255,170,80,0.22)');
  }
  // Moon glitter path.
  for (let i = 0; i < 12; i++) {
    const y = 406 + i * 12;
    ellipse(ctx, 505 + Math.sin(i * 1.7) * 9, y, 12 + i * 1.6, 2.6, 'rgba(255,233,176,0.4)');
  }
  // Buoys.
  for (const [x, y] of [[96, 452], [392, 446], [560, 462]]) {
    disc(ctx, x, y, 8, '#d64550');
    ctx.fillStyle = '#f6ecd7';
    ctx.fillRect(x - 8, y - 2.4, 16, 4.8);
    ellipse(ctx, x, y + 10, 13, 3, 'rgba(255,255,255,0.25)');
  }
}

function paintSailboat(ctx, x, yHull, s, starGone, flagColor) {
  // Mast and sails.
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(x, yHull); ctx.lineTo(x, yHull - 104 * s); ctx.stroke();
  ctx.fillStyle = '#f3ead2';
  ctx.beginPath();
  ctx.moveTo(x + 4 * s, yHull - 100 * s);
  ctx.quadraticCurveTo(x + 52 * s, yHull - 52 * s, x + 46 * s, yHull - 8 * s);
  ctx.lineTo(x + 4 * s, yHull - 8 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e2d3ae';
  ctx.beginPath();
  ctx.moveTo(x - 4 * s, yHull - 92 * s);
  ctx.quadraticCurveTo(x - 40 * s, yHull - 50 * s, x - 36 * s, yHull - 8 * s);
  ctx.lineTo(x - 4 * s, yHull - 8 * s);
  ctx.closePath();
  ctx.fill();
  if (!starGone) starShape(ctx, x + 20 * s, yHull - 48 * s, 13 * s, '#d64550');
  // Pennant flag at the masthead.
  ctx.fillStyle = flagColor;
  ctx.beginPath();
  ctx.moveTo(x, yHull - 104 * s);
  ctx.lineTo(x + 26 * s, yHull - 97 * s);
  ctx.lineTo(x, yHull - 89 * s);
  ctx.closePath();
  ctx.fill();
  // Hull with a stripe and a lantern at the bow.
  ctx.fillStyle = '#6e3b2a';
  ctx.beginPath();
  ctx.moveTo(x - 52 * s, yHull);
  ctx.lineTo(x + 56 * s, yHull);
  ctx.quadraticCurveTo(x + 40 * s, yHull + 22 * s, x, yHull + 24 * s);
  ctx.quadraticCurveTo(x - 40 * s, yHull + 22 * s, x - 52 * s, yHull);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3fd0c9';
  ctx.fillRect(x - 52 * s, yHull, 108 * s, 5 * s);
  lantern(ctx, x + 50 * s, yHull - 26 * s, 7 * s, '#ffc857');
  ellipse(ctx, x, yHull + 30 * s, 56 * s, 5 * s, 'rgba(255,255,255,0.18)');
}

function paintDock(ctx, catGone) {
  ctx.fillStyle = '#4c3423';
  ctx.fillRect(0, 522, 240, 38);
  ctx.strokeStyle = 'rgba(20,12,6,0.6)';
  ctx.lineWidth = 2;
  for (let x = 16; x < 240; x += 28) {
    ctx.beginPath(); ctx.moveTo(x, 522); ctx.lineTo(x, 560); ctx.stroke();
  }
  ctx.fillStyle = '#3a281a';
  ctx.fillRect(0, 516, 240, 8);
  for (const x of [26, 118, 210]) ctx.fillRect(x, 500, 10, 26);
  // Crates and a coiled rope.
  ctx.fillStyle = '#7a4e28';
  ctx.fillRect(150, 488, 34, 30);
  ctx.fillRect(160, 462, 28, 26);
  ctx.strokeStyle = 'rgba(40,24,10,0.7)';
  ctx.strokeRect(150, 488, 34, 30);
  ctx.strokeRect(160, 462, 28, 26);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(66, 534, 18, 7, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(66, 534, 11, 4.4, 0, 0, Math.PI * 2); ctx.stroke();
  if (!catGone) catSilhouette(ctx, 104, 520, 30);
  lantern(ctx, 228, 470, 9, '#ff6b81');
  ctx.strokeStyle = '#2c1e12';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(228, 522); ctx.lineTo(228, 468); ctx.stroke();
}

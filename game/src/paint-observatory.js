// Scene 4 — Starpeak Observatory. `mutated` holds the difference ids active
// on the right-hand panel; the left panel passes an empty set.
import {
  skyGradient, starField, moon, disc, ellipse, glow, pineTree, lantern,
  windowPane, starShape, seededRandom, SCENE_W,
} from './paint-kit.js';

export function paintObservatory(ctx, mutated) {
  const has = (id) => mutated.has(id);

  skyGradient(ctx, [[0, '#0a1030'], [0.55, '#1b2450'], [0.8, '#2e3a6e'], [1, '#1c2a4a']]);
  starField(ctx, 211, 170, 330);
  moon(ctx, 532, 70, 27, { crescent: has('o-moon') });
  if (!has('o-comet')) comet(ctx, 392, 78);
  paintConstellation(ctx, has('o-star'));

  paintMountains(ctx, has('o-snowcap'));
  paintObservatoryDome(ctx, has);
  paintCabin(ctx, has);

  // Pine forest fringe; one tree is missing on the double.
  pineTree(ctx, 36, 520, 128, '#16382e', true);
  if (!has('o-pine')) pineTree(ctx, 92, 532, 104, '#1a4436', true);
  pineTree(ctx, 140, 522, 84, '#16382e', true);
  pineTree(ctx, 556, 528, 118, '#16382e', true);
  pineTree(ctx, 512, 518, 88, '#1a4436', true);
  pineTree(ctx, 368, 526, 76, '#16382e', true);

  // Owl perched on the right-hand pine; it is gone on the double.
  if (!has('o-owl')) owl(ctx, 556, 428);

  paintSnowGround(ctx, has);
  snowman(ctx, 196, 540, has('o-scarf') ? '#3fd0c9' : '#d64550');
}

function comet(ctx, x, y) {
  const grad = ctx.createLinearGradient(x, y, x - 120, y - 52);
  grad.addColorStop(0, 'rgba(190,240,255,0.95)');
  grad.addColorStop(1, 'rgba(190,240,255,0)');
  ctx.strokeStyle = grad;
  ctx.lineCap = 'round';
  for (const [w, dy] of [[13, 0], [7, -12], [5, 12]]) {
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 118, y - 50 + dy);
    ctx.stroke();
  }
  glow(ctx, x, y, 34, 'rgba(190,240,255,0.7)');
  disc(ctx, x, y, 9, '#eafcff');
}

function paintConstellation(ctx, starGone) {
  // A ladle of seven stars, joined by faint lines; one star is missing.
  const pts = [[70, 150], [112, 118], [152, 132], [186, 96], [232, 108], [258, 70], [300, 84]];
  ctx.strokeStyle = 'rgba(190,220,255,0.4)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  pts.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
  ctx.stroke();
  pts.forEach(([x, y], i) => {
    if (starGone && i === 3) return;
    glow(ctx, x, y, 16, 'rgba(190,220,255,0.55)');
    starShape(ctx, x, y, 8, '#eaf4ff');
  });
}

function paintMountains(ctx, snowcapShrunk) {
  // Far ridge.
  ctx.fillStyle = '#2c3866';
  ctx.beginPath();
  ctx.moveTo(0, 430);
  ctx.lineTo(90, 300); ctx.lineTo(170, 386); ctx.lineTo(300, 268);
  ctx.lineTo(410, 380); ctx.lineTo(500, 306); ctx.lineTo(600, 400);
  ctx.lineTo(600, 560); ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();
  // Near peak on the left with its snow cap.
  ctx.fillStyle = '#232c52';
  ctx.beginPath();
  ctx.moveTo(-30, 470);
  ctx.lineTo(120, 238);
  ctx.lineTo(268, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#eaf4ff';
  const cap = snowcapShrunk ? 0.16 : 0.34;
  ctx.beginPath();
  ctx.moveTo(120, 238);
  ctx.lineTo(120 + 150 * cap, 238 + 232 * cap);
  ctx.lineTo(120 + 62 * cap, 238 + 196 * cap);
  ctx.lineTo(120, 238 + 232 * cap);
  ctx.lineTo(120 - 58 * cap, 238 + 200 * cap);
  ctx.lineTo(120 - 150 * cap, 238 + 232 * cap);
  ctx.closePath();
  ctx.fill();
  // Snow caps on the far ridge.
  for (const [x, y, s] of [[300, 268, 34], [500, 306, 26], [90, 300, 24]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + s, y + s * 1.15);
    ctx.lineTo(x + s * 0.35, y + s * 0.9);
    ctx.lineTo(x, y + s * 1.2);
    ctx.lineTo(x - s * 0.4, y + s * 0.92);
    ctx.lineTo(x - s, y + s * 1.15);
    ctx.closePath();
    ctx.fill();
  }
}

function paintObservatoryDome(ctx, has) {
  const cx = 262, base = 470;
  // Stone drum building.
  ctx.fillStyle = '#4a4468';
  ctx.fillRect(cx - 92, base - 96, 184, 96);
  ctx.strokeStyle = 'rgba(20,18,40,0.5)';
  ctx.lineWidth = 2;
  for (const y of [base - 64, base - 32]) {
    ctx.beginPath(); ctx.moveTo(cx - 92, y); ctx.lineTo(cx + 92, y); ctx.stroke();
  }
  for (let x = cx - 70; x < cx + 90; x += 36) {
    ctx.beginPath(); ctx.moveTo(x, base - 96); ctx.lineTo(x, base); ctx.stroke();
  }
  windowPane(ctx, cx - 66, base - 74, 20, 26, true);
  windowPane(ctx, cx + 46, base - 74, 20, 26, true);
  // Arched door with a lantern beside it.
  ctx.fillStyle = '#2c2140';
  ctx.beginPath();
  ctx.moveTo(cx - 17, base);
  ctx.lineTo(cx - 17, base - 44);
  ctx.arc(cx, base - 44, 17, Math.PI, 0);
  ctx.lineTo(cx + 17, base);
  ctx.closePath();
  ctx.fill();
  disc(ctx, cx + 10, base - 26, 2.6, '#ffc857');
  lantern(ctx, cx + 38, base - 66, 8, '#ffc857');

  // Dome with an open slit; the telescope pokes out, colour changed on the double.
  ctx.fillStyle = '#8a93b8';
  ctx.beginPath();
  ctx.arc(cx, base - 96, 96, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,44,80,0.55)';
  ctx.lineWidth = 2.4;
  for (const r of [72, 46]) {
    ctx.beginPath(); ctx.arc(cx, base - 96, r, Math.PI, 0); ctx.stroke();
  }
  for (const a of [0.35, 0.8, 1.25, 1.9, 2.35, 2.8]) {
    ctx.beginPath();
    ctx.moveTo(cx, base - 96);
    ctx.lineTo(cx + Math.cos(Math.PI + a) * 96, base - 96 + Math.sin(Math.PI + a) * 96);
    ctx.stroke();
  }
  // Slit opening.
  ctx.fillStyle = '#141a38';
  ctx.save();
  ctx.translate(cx, base - 96);
  ctx.rotate(-0.5);
  ctx.fillRect(-13, -98, 26, 100);
  ctx.restore();
  // Telescope tube angled at the stars.
  ctx.save();
  ctx.translate(cx + 6, base - 150);
  ctx.rotate(-0.72);
  ctx.fillStyle = has('o-telescope') ? '#d64550' : '#c9a03c';
  ctx.fillRect(-13, -78, 26, 96);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(-13, -78, 8, 96);
  ctx.fillStyle = '#2c3350';
  ctx.fillRect(-16, -88, 32, 14);
  ctx.fillRect(-8, 18, 16, 16);
  disc(ctx, 0, -88, 9, '#bfe8ff');
  ctx.restore();
  // Flag on the dome finial; its colour changes.
  ctx.strokeStyle = '#d9d4c5';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, base - 192); ctx.lineTo(cx, base - 224); ctx.stroke();
  ctx.fillStyle = has('o-flag') ? '#3fd0c9' : '#ff6b81';
  ctx.beginPath();
  ctx.moveTo(cx, base - 224);
  ctx.lineTo(cx + 34, base - 216);
  ctx.lineTo(cx, base - 206);
  ctx.closePath();
  ctx.fill();
  starShape(ctx, cx + 12, base - 215, 5.5, '#fff7e0');
}

function paintCabin(ctx, has) {
  const x = 424, base = 478, w = 118, h = 84;
  ctx.fillStyle = '#5c4030';
  ctx.fillRect(x, base - h, w, h);
  ctx.strokeStyle = 'rgba(30,18,10,0.55)';
  ctx.lineWidth = 2;
  for (let y = base - h + 14; y < base; y += 14) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  }
  // Snowy roof.
  ctx.fillStyle = '#3c2a52';
  ctx.beginPath();
  ctx.moveTo(x - 12, base - h);
  ctx.lineTo(x + w / 2, base - h - 48);
  ctx.lineTo(x + w + 12, base - h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#eaf4ff';
  ctx.beginPath();
  ctx.moveTo(x - 12, base - h);
  ctx.lineTo(x + w / 2, base - h - 48);
  ctx.lineTo(x + w + 12, base - h);
  ctx.lineTo(x + w - 2, base - h + 2);
  ctx.lineTo(x + w / 2, base - h - 34);
  ctx.lineTo(x + 2, base - h + 2);
  ctx.closePath();
  ctx.fill();
  // Chimney smoke.
  ctx.fillStyle = '#4a3040';
  ctx.fillRect(x + w - 30, base - h - 52, 15, 34);
  disc(ctx, x + w - 20, base - h - 64, 8, 'rgba(240,245,255,0.7)');
  disc(ctx, x + w - 10, base - h - 80, 11, 'rgba(240,245,255,0.5)');
  // Windows; the right one goes dark on the double.
  windowPane(ctx, x + 14, base - 62, 22, 26, true);
  windowPane(ctx, x + w - 36, base - 62, 22, 26, !has('o-window'));
  // Door with a wreath; the wreath is missing on the double.
  ctx.fillStyle = '#33241a';
  ctx.fillRect(x + w / 2 - 15, base - 52, 30, 52);
  if (!has('o-wreath')) {
    ctx.strokeStyle = '#2e9a63';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(x + w / 2, base - 38, 10, 0, Math.PI * 2); ctx.stroke();
    disc(ctx, x + w / 2, base - 27, 3.4, '#d64550');
    disc(ctx, x + w / 2 - 9, base - 40, 2.6, '#ffc857');
    disc(ctx, x + w / 2 + 9, base - 40, 2.6, '#ffc857');
  }
  lantern(ctx, x + w / 2 + 26, base - 62, 7, '#ff8a5c');
}

function paintSnowGround(ctx, has) {
  ctx.fillStyle = '#dfeaf8';
  ctx.beginPath();
  ctx.moveTo(0, 486);
  ctx.quadraticCurveTo(180, 462, 340, 482);
  ctx.quadraticCurveTo(480, 498, 600, 484);
  ctx.lineTo(600, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(150,180,230,0.35)';
  const rnd = seededRandom(223);
  for (let i = 0; i < 26; i++) {
    ellipse(ctx, rnd() * SCENE_W, 496 + rnd() * 58, 18 + rnd() * 26, 4 + rnd() * 3, 'rgba(150,180,230,0.3)');
  }
  // Path of lanterns from the cabin to the dome; one is missing.
  const spots = [[330, 512], [372, 522], [414, 514]];
  spots.forEach(([x, y], i) => {
    if (has('o-lantern') && i === 1) return;
    ctx.strokeStyle = '#3a2e4a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y + 26); ctx.lineTo(x, y - 6); ctx.stroke();
    lantern(ctx, x, y - 22, 8, '#ffc857');
    glow(ctx, x, y + 22, 30, 'rgba(255,200,110,0.35)');
  });
  // Footprints in the snow.
  ctx.fillStyle = 'rgba(140,170,220,0.6)';
  for (let i = 0; i < 7; i++) {
    ellipse(ctx, 300 + i * 17, 540 - (i % 2) * 7, 5, 3, 'rgba(140,170,220,0.6)');
  }
}

function snowman(ctx, x, yBase, scarfColor) {
  disc(ctx, x, yBase - 20, 24, '#f4f9ff');
  disc(ctx, x, yBase - 56, 17, '#f4f9ff');
  disc(ctx, x, yBase - 84, 12.5, '#f4f9ff');
  // Carrot nose and coal eyes/buttons.
  ctx.fillStyle = '#e8845c';
  ctx.beginPath();
  ctx.moveTo(x + 4, yBase - 86);
  ctx.lineTo(x + 24, yBase - 82);
  ctx.lineTo(x + 4, yBase - 79);
  ctx.closePath();
  ctx.fill();
  disc(ctx, x - 4, yBase - 88, 2, '#232946');
  disc(ctx, x + 5, yBase - 88, 2, '#232946');
  disc(ctx, x, yBase - 60, 2.6, '#232946');
  disc(ctx, x, yBase - 48, 2.6, '#232946');
  // Scarf — colour changes on the double.
  ctx.fillStyle = scarfColor;
  ctx.fillRect(x - 13, yBase - 74, 26, 8);
  ctx.fillRect(x + 6, yBase - 68, 8, 22);
  // Twig arms.
  ctx.strokeStyle = '#5c4030';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 15, yBase - 58); ctx.lineTo(x - 38, yBase - 76);
  ctx.moveTo(x - 30, yBase - 69); ctx.lineTo(x - 38, yBase - 62);
  ctx.moveTo(x + 15, yBase - 58); ctx.lineTo(x + 36, yBase - 72);
  ctx.stroke();
  // Bobble hat.
  ctx.fillStyle = '#5e7ad6';
  ctx.beginPath(); ctx.arc(x, yBase - 90, 12.5, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillRect(x - 14, yBase - 93, 28, 6);
  disc(ctx, x, yBase - 104, 5, '#f6ecd7');
}

function owl(ctx, x, y) {
  ellipse(ctx, x, y, 15, 19, '#7a5a3c');
  ellipse(ctx, x, y + 6, 9.5, 12, '#d9c9a8');
  disc(ctx, x - 6, y - 8, 6.4, '#f6ecd7');
  disc(ctx, x + 6, y - 8, 6.4, '#f6ecd7');
  disc(ctx, x - 6, y - 8, 3, '#232946');
  disc(ctx, x + 6, y - 8, 3, '#232946');
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath();
  ctx.moveTo(x - 3.4, y - 2); ctx.lineTo(x + 3.4, y - 2); ctx.lineTo(x, y + 3.4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5c4030';
  for (const dx of [-11, 11]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y - 16);
    ctx.lineTo(x + dx * 1.25, y - 27);
    ctx.lineTo(x + dx * 0.45, y - 18);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 19); ctx.lineTo(x - 6, y + 24);
  ctx.moveTo(x + 6, y + 19); ctx.lineTo(x + 6, y + 24);
  ctx.stroke();
}

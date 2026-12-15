// Scene 2 — The Glasshouse in morning light. `mutated` holds the difference
// ids active on the right-hand panel; the left panel passes an empty set.
import {
  skyGradient, disc, ellipse, glow, flower, plantPot, leafyTree, signBoard,
  seededRandom, SCENE_W, SCENE_H,
} from './paint-kit.js';

export function paintGreenhouse(ctx, mutated) {
  const has = (id) => mutated.has(id);

  skyGradient(ctx, [[0, '#bfe8dd'], [0.5, '#e8f3d8'], [1, '#cfe3b8']]);
  paintSun(ctx, has('g-sun'));
  // Distant garden trees seen through the glass.
  leafyTree(ctx, 52, 330, 190, '#7fb98a', '#ffb3c1', 9, 31);
  leafyTree(ctx, 556, 322, 205, '#6fae7e', '#ffd97a', 8, 37);
  leafyTree(ctx, 300, 300, 150, '#93c49a', '#ff9db0', 6, 41);

  paintGlassDome(ctx);
  paintShelves(ctx, has);
  paintBigPlants(ctx, has);
  paintHangingPlants(ctx, has('g-hanging'));
  signBoard(ctx, 252, 78, 96, 32, has('g-sign') ? 'HERBS' : 'FERNS', '#3f6b4a', '#f2ffd9');

  // Butterflies; the double has an extra one.
  butterfly(ctx, 210, 180, '#ff8fab');
  butterfly(ctx, 428, 140, '#7ac7e8');
  if (has('g-butterfly')) butterfly(ctx, 318, 196, '#ffc857');
  // A bee looping near the flowers.
  bee(ctx, 470, 392);

  paintFlowerBed(ctx, has);
  paintWateringCan(ctx, 498, 512, has('g-can') ? '#8a5fc0' : '#2e8a8a');
  if (has('g-snail')) snail(ctx, 356, 520);
}

function paintSun(ctx, changed) {
  glow(ctx, 522, 72, 92, 'rgba(255,220,120,0.55)');
  ctx.strokeStyle = changed ? '#ff9d5c' : '#f2b63c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const rays = changed ? 8 : 12;
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2 + 0.2;
    ctx.beginPath();
    ctx.moveTo(522 + Math.cos(a) * 40, 72 + Math.sin(a) * 40);
    ctx.lineTo(522 + Math.cos(a) * 56, 72 + Math.sin(a) * 56);
    ctx.stroke();
  }
  disc(ctx, 522, 72, 34, changed ? '#ffb35c' : '#ffd94d');
  disc(ctx, 510, 66, 3.4, '#8a5c00');
  disc(ctx, 534, 66, 3.4, '#8a5c00');
  ctx.strokeStyle = '#8a5c00';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(522, 76, 13, 0.25, Math.PI - 0.25); ctx.stroke();
  disc(ctx, 502, 80, 5, 'rgba(255,140,120,0.65)');
  disc(ctx, 542, 80, 5, 'rgba(255,140,120,0.65)');
}

function paintGlassDome(ctx) {
  // Arched glass roof with mullions and a finial.
  ctx.strokeStyle = 'rgba(70,120,110,0.85)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(18, 470);
  ctx.quadraticCurveTo(24, 90, 300, 42);
  ctx.quadraticCurveTo(576, 90, 582, 470);
  ctx.stroke();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = 'rgba(70,120,110,0.5)';
  for (const t of [0.18, 0.36, 0.5, 0.64, 0.82]) {
    const x = 18 + t * 564;
    const topY = 42 + Math.pow(Math.abs(t - 0.5) * 2, 2) * 150;
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.quadraticCurveTo(x, topY + 90, 300 + (x - 300) * 0.24, topY + 6);
    ctx.stroke();
  }
  for (const y of [150, 250, 350]) {
    ctx.beginPath();
    ctx.moveTo(26, y + 40);
    ctx.quadraticCurveTo(300, y - 56, 574, y + 40);
    ctx.stroke();
  }
  // Glass sheen.
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.moveTo(120, 430);
  ctx.lineTo(240, 90);
  ctx.lineTo(300, 84);
  ctx.lineTo(190, 430);
  ctx.closePath();
  ctx.fill();
  disc(ctx, 300, 36, 8, '#3f6b4a');
  ctx.strokeStyle = '#3f6b4a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(300, 44); ctx.lineTo(300, 58); ctx.stroke();
  // Floor: stone path between soil beds.
  ctx.fillStyle = '#8a6a4a';
  ctx.fillRect(0, 468, SCENE_W, SCENE_H - 468);
  ctx.fillStyle = '#d9c9a8';
  ctx.beginPath();
  ctx.moveTo(258, 560); ctx.lineTo(288, 468); ctx.lineTo(318, 468); ctx.lineTo(352, 560);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,96,64,0.6)';
  ctx.lineWidth = 2;
  for (const y of [492, 518, 542]) {
    ctx.beginPath(); ctx.moveTo(270, y); ctx.lineTo(340, y); ctx.stroke();
  }
}

function paintShelves(ctx, has) {
  // Two potting shelves left and right, crowded with pots and jars.
  for (const [sx, flip] of [[34, 1], [566, -1]]) {
    for (const sy of [318, 398]) {
      ctx.fillStyle = '#6b4a2e';
      const x0 = flip > 0 ? sx : sx - 168;
      ctx.fillRect(x0, sy, 168, 9);
      ctx.fillRect(x0 + 8, sy + 9, 8, 26);
      ctx.fillRect(x0 + 152, sy + 9, 8, 26);
    }
  }
  // Left shelf pots.
  plantPot(ctx, 66, 318, 20, '#c65f3d', '#2e9a63');
  plantPot(ctx, 118, 318, 16, '#3f7d9a', '#57b06a');
  plantPot(ctx, 164, 318, 19, '#c9a03c', '#2e9a63');
  plantPot(ctx, 84, 398, 22, '#8a5fc0', '#3a9a63');
  plantPot(ctx, 142, 398, 17, '#c65f3d', '#57b06a');
  // Right shelf pots; one vanishes on the double.
  plantPot(ctx, 440, 318, 18, '#3f7d9a', '#2e9a63');
  if (!has('g-pot')) plantPot(ctx, 492, 318, 21, '#d64550', '#57b06a');
  plantPot(ctx, 540, 318, 16, '#c9a03c', '#2e9a63');
  plantPot(ctx, 462, 398, 17, '#c65f3d', '#3a9a63');
  plantPot(ctx, 522, 398, 20, '#3f6b4a', '#57b06a');
  // Seed jars on the left shelf; one is missing on the double.
  jar(ctx, 196, 318, '#ffd97a');
  if (!has('g-jar')) jar(ctx, 222, 318, '#ff9db0');
  jar(ctx, 188, 398, '#a9e8c9');
  jar(ctx, 414, 398, '#ffd97a');
}

function jar(ctx, x, yBase, fill) {
  ctx.fillStyle = 'rgba(220,245,240,0.75)';
  ctx.fillRect(x - 11, yBase - 34, 22, 34);
  ctx.fillStyle = fill;
  ctx.fillRect(x - 9, yBase - 20, 18, 18);
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(x - 12, yBase - 40, 24, 7);
  ctx.strokeStyle = 'rgba(70,120,110,0.7)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x - 11, yBase - 34, 22, 34);
}

function paintBigPlants(ctx, has) {
  // Monstera in a big tub, left of the path. One leaf is gone on the double.
  plantPot(ctx, 150, 500, 34, '#a44a2e', '#1e7d4f', false);
  const leaves = [[-52, -118, 30], [-18, -150, 34], [22, -138, 32], [54, -104, 27], [0, -96, 30]];
  leaves.forEach(([dx, dy, r], i) => {
    if (has('g-leaf') && i === 3) return;
    ctx.strokeStyle = '#1e7d4f';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(150, 468);
    ctx.quadraticCurveTo(150 + dx * 0.5, 468 + dy * 0.6, 150 + dx, 500 + dy);
    ctx.stroke();
    ctx.save();
    ctx.translate(150 + dx, 500 + dy);
    ctx.rotate(dx * 0.008);
    ellipse(ctx, 0, 0, r, r * 0.72, i % 2 ? '#2e9a63' : '#27875a');
    ctx.strokeStyle = 'rgba(20,80,50,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
    ctx.restore();
  });
  // Tall sunflower right of the path.
  ctx.strokeStyle = '#2e7d4f';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(408, 508); ctx.quadraticCurveTo(402, 420, 410, 338); ctx.stroke();
  ellipse(ctx, 388, 438, 22, 10, '#3a9a63');
  ellipse(ctx, 430, 408, 22, 10, '#2e9a63');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ellipse(ctx, 410 + Math.cos(a) * 30, 318 + Math.sin(a) * 30, 15, 8, '#ffc93c');
  }
  disc(ctx, 410, 318, 24, '#7a4e28');
  const rnd = seededRandom(53);
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2, d = rnd() * 19;
    disc(ctx, 410 + Math.cos(a) * d, 318 + Math.sin(a) * d, 2.2, '#5c3a1c');
  }
  plantPot(ctx, 408, 512, 24, '#3f7d9a', '#2e9a63', false);
}

function paintHangingPlants(ctx, oneGone) {
  const spots = [[128, 118], [196, 92], [404, 92], [472, 118]];
  spots.forEach(([x, y], i) => {
    if (oneGone && i === 0) return;
    ctx.strokeStyle = 'rgba(70,60,40,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y - 52); ctx.lineTo(x, y); ctx.stroke();
    ctx.fillStyle = i % 2 ? '#3f7d9a' : '#c65f3d';
    ctx.beginPath();
    ctx.moveTo(x - 20, y); ctx.lineTo(x + 20, y); ctx.lineTo(x + 13, y + 24); ctx.lineTo(x - 13, y + 24);
    ctx.closePath();
    ctx.fill();
    // Trailing vines.
    const rnd = seededRandom(61 + i);
    for (let v = 0; v < 6; v++) {
      const vx = x - 16 + v * 6.4;
      const len = 30 + rnd() * 34;
      ctx.strokeStyle = '#2e9a63';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(vx, y + 4);
      ctx.quadraticCurveTo(vx + (rnd() - 0.5) * 14, y + len * 0.6, vx + (rnd() - 0.5) * 10, y + len);
      ctx.stroke();
      disc(ctx, vx, y + len, 4.4, '#57b06a');
      disc(ctx, vx + 3, y + len * 0.55, 3.6, '#3a9a63');
    }
    disc(ctx, x, y - 4, 15, '#3a9a63');
    disc(ctx, x - 13, y + 1, 10, '#57b06a');
    disc(ctx, x + 13, y + 1, 10, '#2e9a63');
  });
}

function paintFlowerBed(ctx, has) {
  const rnd = seededRandom(71);
  const palette = ['#ff6b81', '#ffc857', '#b388eb', '#ff9d5c', '#f6ecd7'];
  for (let i = 0; i < 26; i++) {
    const side = i % 2 === 0;
    const x = side ? 24 + rnd() * 215 : 368 + rnd() * 208;
    const y = 512 + rnd() * 42;
    flower(ctx, x, y, 26 + rnd() * 22, palette[i % palette.length]);
  }
  // The big hero flower, front left; its petals change colour.
  flower(ctx, 96, 548, 74, has('g-flower') ? '#4a9ad6' : '#ff4d6d');
  flower(ctx, 540, 546, 62, '#b388eb');
  // Mushroom cluster front left; one cap missing on the double.
  mushroom(ctx, 44, 548, 15);
  mushroom(ctx, 70, 552, 11);
  if (!has('g-mushroom')) mushroom(ctx, 58, 536, 12);
  mushroom(ctx, 566, 524, 12);
  // Grass tufts.
  ctx.strokeStyle = '#3a9a63';
  ctx.lineWidth = 2.4;
  const grass = seededRandom(83);
  for (let i = 0; i < 40; i++) {
    const x = grass() * SCENE_W;
    if (x > 252 && x < 358) continue;
    const y = 500 + grass() * 56;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 2, y - 12, x + 6, y - 16);
    ctx.stroke();
  }
}

function mushroom(ctx, x, yBase, s) {
  ctx.fillStyle = '#f3ead2';
  ctx.fillRect(x - s * 0.24, yBase - s * 0.7, s * 0.48, s * 0.7);
  ctx.fillStyle = '#d64550';
  ctx.beginPath();
  ctx.arc(x, yBase - s * 0.62, s * 0.72, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  disc(ctx, x - s * 0.3, yBase - s * 0.95, s * 0.13, '#fff');
  disc(ctx, x + s * 0.28, yBase - s * 0.82, s * 0.1, '#fff');
}

function paintWateringCan(ctx, x, yBase, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 30, yBase);
  ctx.lineTo(x - 26, yBase - 44);
  ctx.lineTo(x + 26, yBase - 44);
  ctx.lineTo(x + 30, yBase);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(x, yBase - 46, 20, Math.PI, 0); ctx.stroke();
  // Spout with a rose head and a few droplets.
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x - 24, yBase - 30);
  ctx.lineTo(x - 58, yBase - 52);
  ctx.stroke();
  disc(ctx, x - 62, yBase - 54, 10, color);
  ctx.fillStyle = 'rgba(90,170,230,0.85)';
  for (const [dx, dy] of [[-72, -34], [-62, -26], [-52, -36], [-66, -14]]) {
    disc(ctx, x + dx, yBase + dy, 3, 'rgba(90,170,230,0.85)');
  }
  disc(ctx, x, yBase - 24, 7, 'rgba(255,255,255,0.5)');
}

function butterfly(ctx, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.25);
  ellipse(ctx, -11, -7, 12, 8, color);
  ellipse(ctx, 11, -7, 12, 8, color);
  ellipse(ctx, -9, 7, 9, 6.4, color);
  ellipse(ctx, 9, 7, 9, 6.4, color);
  disc(ctx, -11, -7, 3, 'rgba(255,255,255,0.8)');
  disc(ctx, 11, -7, 3, 'rgba(255,255,255,0.8)');
  ellipse(ctx, 0, 0, 3.4, 11, '#3a2a4a');
  ctx.strokeStyle = '#3a2a4a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, -10); ctx.quadraticCurveTo(-8, -20, -13, -21);
  ctx.moveTo(0, -10); ctx.quadraticCurveTo(8, -20, 13, -21);
  ctx.stroke();
  ctx.restore();
}

function bee(ctx, x, y) {
  ctx.strokeStyle = 'rgba(90,90,90,0.45)';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.arc(x - 26, y + 8, 26, Math.PI * 0.1, Math.PI * 1.5);
  ctx.stroke();
  ctx.setLineDash([]);
  ellipse(ctx, x, y, 13, 10, '#ffc93c');
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(x - 6, y - 9, 5, 18);
  ctx.fillRect(x + 3, y - 8, 5, 16);
  ellipse(ctx, x - 2, y - 13, 9, 5, 'rgba(220,245,255,0.85)');
  disc(ctx, x + 11, y - 2, 2.2, '#3a2a1c');
}

function snail(ctx, x, yBase) {
  ellipse(ctx, x, yBase - 6, 26, 9, '#a8c686');
  disc(ctx, x + 22, yBase - 14, 8, '#a8c686');
  ctx.strokeStyle = '#7fa05c';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x + 24, yBase - 20); ctx.lineTo(x + 28, yBase - 32);
  ctx.moveTo(x + 18, yBase - 20); ctx.lineTo(x + 18, yBase - 33);
  ctx.stroke();
  disc(ctx, x + 28, yBase - 33, 3, '#3a2a1c');
  disc(ctx, x + 18, yBase - 34, 3, '#3a2a1c');
  disc(ctx, x - 6, yBase - 20, 19, '#e08a4c');
  ctx.strokeStyle = '#a85a28';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x - 6, yBase - 20, 12, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x - 6, yBase - 20, 6, 0, Math.PI * 2); ctx.stroke();
}

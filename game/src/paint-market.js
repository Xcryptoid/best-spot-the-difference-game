// Scene 3 — Night Market. `mutated` holds the difference ids active on the
// right-hand panel; the left panel passes an empty set.
import {
  skyGradient, starField, moon, disc, ellipse, glow, lantern, lanternString,
  stripedAwning, signBoard, fruitCrate, barrel, catSilhouette, windowPane,
  starShape, seededRandom, SCENE_W,
} from './paint-kit.js';

export function paintMarket(ctx, mutated) {
  const has = (id) => mutated.has(id);

  skyGradient(ctx, [[0, '#141a3d'], [0.55, '#33254f'], [0.78, '#5e3358'], [1, '#241a38']]);
  starField(ctx, 131, 110, 230);
  moon(ctx, 66, 64, 24, { crescent: has('m-moon') });

  paintBackdropBuildings(ctx);
  paintBanner(ctx, has('m-banner'));
  paintStreet(ctx);

  // Three stalls across the street.
  paintStall(ctx, 26, 452, 168, has('m-awning') ? '#1f8a8a' : '#d64550', '#f3ead2');
  paintStall(ctx, 216, 452, 168, '#e8845c', '#f3ead2');
  paintStall(ctx, 406, 452, 168, '#5e7ad6', '#f3ead2');

  // Stall goods.
  fruitCrate(ctx, 74, 452, 76, '#ff9d3c', has('m-fruit') ? 6 : 11, 21);
  fruitCrate(ctx, 150, 452, 66, '#d64550', 9, 23);
  jarRow(ctx, 300, 414, has('m-jars'));
  spiceSacks(ctx, 452, 452);
  fruitCrate(ctx, 532, 452, 70, '#8fe388', 10, 29);

  // Parasol over the noodle stall; its colour changes.
  parasol(ctx, 492, 268, has('m-umbrella') ? '#ff6b81' : '#3fd0c9');

  signBoard(ctx, 52, 330, 92, 30, 'FRUIT', '#6b4423', '#ffe9b0');
  signBoard(ctx, 258, 330, 92, 30, 'SPICE', '#6b4423', '#ffe9b0');
  signBoard(ctx, 438, 330, 104, 30, has('m-sign') ? 'NOODLF' : 'NOODLE', '#6b4423', '#ffe9b0');

  // Price tag on the orange crate; the number changes.
  ctx.save();
  ctx.translate(112, 404);
  ctx.rotate(-0.14);
  ctx.fillStyle = '#fff7e0';
  ctx.fillRect(-17, -14, 34, 28);
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 2;
  ctx.strokeRect(-17, -14, 34, 28);
  ctx.fillStyle = '#b02a3c';
  ctx.font = '900 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(has('m-price') ? '9' : '5', 0, 1);
  ctx.restore();

  // Barrels and sacks on the street; an extra barrel appears.
  barrel(ctx, 196, 524, 42, 58);
  barrel(ctx, 238, 532, 36, 48, '#7a4e28');
  if (has('m-barrel')) barrel(ctx, 548, 530, 44, 62);
  sack(ctx, 368, 528);
  sack(ctx, 404, 534);

  if (!has('m-cat')) catSilhouette(ctx, 306, 540, 34, '#0f0c22');

  // Lantern strings over the street; the middle lantern is missing.
  const palette = ['#ff6b81', '#ffc857', '#3fd0c9', '#ff8a5c'];
  lanternString(ctx, 10, 168, 300, 138, 7, palette, -1, 11);
  lanternString(ctx, 300, 138, 592, 168, 7, palette, has('m-lantern') ? 3 : -1, 11);
  lantern(ctx, 110, 286, 12, '#ffc857');
  lantern(ctx, 300, 282, 12, '#ff6b81');
  lantern(ctx, 490, 286, 12, '#3fd0c9');

}

function paintBackdropBuildings(ctx) {
  const rnd = seededRandom(139);
  const blocks = [
    [0, 150, 120, '#2a2450'], [118, 108, 104, '#332a5e'], [220, 142, 96, '#2a2450'],
    [314, 100, 110, '#382e66'], [422, 136, 92, '#2a2450'], [512, 112, 88, '#332a5e'],
  ];
  for (const [x, top, w, color] of blocks) {
    ctx.fillStyle = color;
    ctx.fillRect(x, top, w, 452 - top);
    for (let wy = top + 18; wy < 300; wy += 34) {
      for (let wx = x + 12; wx < x + w - 16; wx += 28) {
        windowPane(ctx, wx, wy, 15, 19, rnd() > 0.42);
      }
    }
  }
}

function paintBanner(ctx, starGone) {
  // Bunting with star pennants across the top-left.
  ctx.strokeStyle = 'rgba(15,12,28,0.8)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 118);
  ctx.quadraticCurveTo(150, 168, 300, 116);
  ctx.stroke();
  const colors = ['#ff6b81', '#ffc857', '#3fd0c9', '#b388eb'];
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const x = 8 + t * 284;
    const y = (1 - t) * (1 - t) * 118 + 2 * (1 - t) * t * 168 + t * t * 116;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(x - 13, y);
    ctx.lineTo(x + 13, y);
    ctx.lineTo(x, y + 30);
    ctx.closePath();
    ctx.fill();
    if (i === 2 && !starGone) starShape(ctx, x, y + 12, 7, '#fff7e0');
    if (i === 6) starShape(ctx, x, y + 12, 7, '#fff7e0');
  }
}

function paintStall(ctx, x, yBase, w, awningA, awningB) {
  // Counter and posts.
  ctx.fillStyle = '#5c3a22';
  ctx.fillRect(x, yBase - 62, w, 62);
  ctx.fillStyle = '#7a4e28';
  ctx.fillRect(x - 4, yBase - 70, w + 8, 10);
  ctx.strokeStyle = 'rgba(30,18,8,0.55)';
  ctx.lineWidth = 2;
  for (let px = x + 18; px < x + w; px += 24) {
    ctx.beginPath(); ctx.moveTo(px, yBase - 60); ctx.lineTo(px, yBase); ctx.stroke();
  }
  ctx.fillStyle = '#4a2e1a';
  ctx.fillRect(x + 4, yBase - 168, 8, 104);
  ctx.fillRect(x + w - 12, yBase - 168, 8, 104);
  // Back shelf with small jars and bottles.
  ctx.fillStyle = '#4a2e1a';
  ctx.fillRect(x + 10, yBase - 118, w - 20, 7);
  const rnd = seededRandom(x);
  const jarColors = ['#ff6b81', '#ffc857', '#3fd0c9', '#8fe388', '#b388eb'];
  for (let i = 0; i < 6; i++) {
    const jx = x + 22 + i * ((w - 44) / 5);
    ctx.fillStyle = jarColors[i % jarColors.length];
    ctx.fillRect(jx - 8, yBase - 146, 16, 28);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(jx - 8, yBase - 146, 5, 28);
    disc(ctx, jx, yBase - 150, 5, '#2c1e12');
    void rnd;
  }
  stripedAwning(ctx, x - 10, yBase - 196, w + 20, 40, awningA, awningB, 7);
}

function jarRow(ctx, cx, yBase, oneGone) {
  const colors = ['#d64550', '#e8845c', '#ffc93c', '#57b06a', '#8a5fc0'];
  colors.forEach((color, i) => {
    if (oneGone && i === 2) return;
    const x = cx - 64 + i * 32;
    ctx.fillStyle = 'rgba(230,245,250,0.8)';
    ctx.fillRect(x - 12, yBase - 40, 24, 40);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 10, yBase - 4);
    ctx.lineTo(x, yBase - 30);
    ctx.lineTo(x + 10, yBase - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(x - 13, yBase - 47, 26, 8);
  });
}

function spiceSacks(ctx, cx, yBase) {
  const colors = ['#d64550', '#ffc93c', '#57b06a'];
  colors.forEach((color, i) => {
    const x = cx - 40 + i * 40;
    ctx.fillStyle = '#b08a5a';
    ctx.beginPath();
    ctx.moveTo(x - 19, yBase);
    ctx.quadraticCurveTo(x - 22, yBase - 34, x - 12, yBase - 40);
    ctx.lineTo(x + 12, yBase - 40);
    ctx.quadraticCurveTo(x + 22, yBase - 34, x + 19, yBase);
    ctx.closePath();
    ctx.fill();
    ellipse(ctx, x, yBase - 40, 13, 6, color);
    disc(ctx, x, yBase - 46, 7, color);
  });
}

function parasol(ctx, x, yTop, color) {
  ctx.strokeStyle = '#4a2e1a';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, yTop + 128); ctx.lineTo(x, yTop + 26); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i / 6) * Math.PI;
    const a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    ctx.fillStyle = i % 2 ? '#f3ead2' : color;
    ctx.beginPath();
    ctx.moveTo(x, yTop + 30);
    ctx.arc(x, yTop + 30, 74, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  disc(ctx, x, yTop - 46, 5, '#ffc857');
  ctx.strokeStyle = '#4a2e1a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, yTop - 44); ctx.lineTo(x, yTop + 28); ctx.stroke();
}

function sack(ctx, x, yBase) {
  ctx.fillStyle = '#a87f52';
  ctx.beginPath();
  ctx.moveTo(x - 22, yBase);
  ctx.quadraticCurveTo(x - 28, yBase - 40, x - 10, yBase - 50);
  ctx.lineTo(x + 10, yBase - 50);
  ctx.quadraticCurveTo(x + 28, yBase - 40, x + 22, yBase);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a5a36';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 12, yBase - 46); ctx.lineTo(x + 12, yBase - 46); ctx.stroke();
  ellipse(ctx, x, yBase - 56, 9, 7, '#c9a86a');
}

function paintStreet(ctx) {
  ctx.fillStyle = '#2e2447';
  ctx.fillRect(0, 452, SCENE_W, 108);
  const rnd = seededRandom(149);
  for (let i = 0; i < 46; i++) {
    const x = rnd() * SCENE_W;
    const y = 462 + rnd() * 90;
    ellipse(ctx, x, y, 16 + rnd() * 18, 5 + rnd() * 4, 'rgba(255,220,170,0.10)');
  }
  ctx.strokeStyle = 'rgba(12,10,26,0.5)';
  ctx.lineWidth = 2;
  for (const y of [486, 520, 548]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(SCENE_W, y); ctx.stroke();
  }
  // Warm pools of lantern light on the cobbles.
  glow(ctx, 110, 500, 90, 'rgba(255,190,110,0.16)');
  glow(ctx, 300, 506, 96, 'rgba(255,140,160,0.14)');
  glow(ctx, 490, 500, 90, 'rgba(90,220,210,0.13)');
}

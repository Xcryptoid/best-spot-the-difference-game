// Shared drawing primitives for every scene. Both panels are painted by the
// same code with the same seed, so they match exactly except where a
// difference mutation deliberately changes one detail on the right panel.

export const SCENE_W = 600;
export const SCENE_H = 560;

/** Deterministic RNG (mulberry32) so left and right panels agree. */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}

export function roundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** A field of small stars, identical on both panels for a given seed. */
export function starField(ctx, seed, count, maxY, color = '#ffffff') {
  const rnd = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * SCENE_W;
    const y = rnd() * maxY;
    const r = 0.8 + rnd() * 1.7;
    ctx.globalAlpha = 0.35 + rnd() * 0.65;
    disc(ctx, x, y, r, color);
    if (r > 2.1) { // sparkle cross on the brightest few
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - r * 2.6, y); ctx.lineTo(x + r * 2.6, y);
      ctx.moveTo(x, y - r * 2.6); ctx.lineTo(x, y + r * 2.6);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

/** Five-pointed star shape centred on (x, y). */
export function starShape(ctx, x, y, r, color, rotation = -Math.PI / 2) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rotation + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

/** Crescent or full moon with a soft halo. */
export function moon(ctx, x, y, r, { crescent = false, color = '#ffe9b0' } = {}) {
  glow(ctx, x, y, r * 2.6, 'rgba(255,233,176,0.28)');
  if (crescent) {
    // True crescent outline: outer arc plus an inner arc bowing back across
    // the disc, so no sky pixels are erased and no dark disc shows through.
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI * 0.42, Math.PI * 1.58, false);
    ctx.quadraticCurveTo(x + r * 0.72, y, x + Math.cos(Math.PI * 0.42) * r, y + Math.sin(Math.PI * 0.42) * r);
    ctx.closePath();
    ctx.fill();
    disc(ctx, x - r * 0.52, y + r * 0.3, r * 0.13, 'rgba(214,182,110,0.55)');
    disc(ctx, x - r * 0.38, y - r * 0.42, r * 0.1, 'rgba(214,182,110,0.5)');
  } else {
    disc(ctx, x, y, r, color);
    disc(ctx, x - r * 0.32, y + r * 0.18, r * 0.16, 'rgba(214,182,110,0.55)');
    disc(ctx, x + r * 0.28, y - r * 0.3, r * 0.12, 'rgba(214,182,110,0.5)');
    disc(ctx, x + r * 0.1, y + r * 0.42, r * 0.1, 'rgba(214,182,110,0.45)');
  }
}

/** Paper lantern hanging from (x, y) — the game's signature prop. */
export function lantern(ctx, x, y, r, body = '#ff8a5c', rib = 'rgba(120,40,10,0.35)') {
  glow(ctx, x, y + r, r * 2.4, 'rgba(255,170,80,0.30)');
  ctx.strokeStyle = 'rgba(20,16,30,0.8)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + r * 0.55); ctx.stroke();
  ellipse(ctx, x, y + r * 1.35, r * 0.82, r, body);
  ctx.strokeStyle = rib;
  ctx.lineWidth = 1.2;
  for (const k of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x, y + r * 1.35, Math.max(1.5, r * 0.82 * (1 - Math.abs(k))), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#5c2e12';
  ctx.fillRect(x - r * 0.34, y + r * 0.32, r * 0.68, r * 0.22);
  ctx.fillRect(x - r * 0.34, y + r * 2.16, r * 0.68, r * 0.22);
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y + r * 2.38); ctx.lineTo(x, y + r * 2.95); ctx.stroke();
}

/** A sagging string of lanterns/bulbs between two points. */
export function lanternString(ctx, x1, y1, x2, y2, count, palette, skipIndex = -1, bulbR = 9) {
  const sag = 26;
  ctx.strokeStyle = 'rgba(15,12,28,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    if (i === skipIndex) continue;
    const t = count === 1 ? 0.5 : i / (count - 1);
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
    lantern(ctx, x, y, bulbR, palette[i % palette.length]);
  }
}

/** Lit or dark window with a cross frame. */
export function windowPane(ctx, x, y, w, h, lit, litColor = '#ffd97a') {
  ctx.fillStyle = lit ? litColor : '#2b3350';
  if (lit) glow(ctx, x + w / 2, y + h / 2, w * 1.15, 'rgba(255,205,110,0.30)');
  roundedRect(ctx, x, y, w, h, 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(12,10,24,0.85)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

/** Simple gabled house with a row of windows; returns window positions. */
export function house(ctx, x, yBase, w, h, wall, roof, seed, darkWindow = -1) {
  ctx.fillStyle = wall;
  ctx.fillRect(x, yBase - h, w, h);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 6, yBase - h);
  ctx.lineTo(x + w / 2, yBase - h - h * 0.42);
  ctx.lineTo(x + w + 6, yBase - h);
  ctx.closePath();
  ctx.fill();
  const rnd = seededRandom(seed);
  const cols = Math.max(2, Math.round(w / 26));
  const rows = Math.max(1, Math.round(h / 34));
  let idx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + 8 + c * ((w - 16) / cols);
      const wy = yBase - h + 10 + r * ((h - 18) / rows);
      const lit = rnd() > 0.32 && idx !== darkWindow;
      windowPane(ctx, wx, wy, 13, 16, lit);
      idx++;
    }
  }
}

/** Pine tree: trunk plus layered triangles, optional snow. */
export function pineTree(ctx, x, yBase, h, color = '#1e5c46', snow = false) {
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(x - 3, yBase - h * 0.14, 6, h * 0.14);
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const w = h * 0.46 * (1 - t * 0.62);
    const yTop = yBase - h * (0.18 + t * 0.72);
    const yBot = yTop + h * 0.3;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, yBot);
    ctx.lineTo(x, yTop);
    ctx.lineTo(x + w / 2, yBot);
    ctx.closePath();
    ctx.fill();
    if (snow) {
      ctx.fillStyle = 'rgba(240,248,255,0.9)';
      ctx.beginPath();
      ctx.moveTo(x - w * 0.22, yTop + h * 0.13);
      ctx.lineTo(x, yTop);
      ctx.lineTo(x + w * 0.22, yTop + h * 0.13);
      ctx.lineTo(x, yTop + h * 0.19);
      ctx.closePath();
      ctx.fill();
    }
  }
}

/** Round leafy tree with fruit dots. */
export function leafyTree(ctx, x, yBase, h, leaf = '#2e7d4f', fruit = '#ff6b81', fruitCount = 7, seed = 5) {
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x, yBase); ctx.quadraticCurveTo(x + 4, yBase - h * 0.4, x, yBase - h * 0.62); ctx.stroke();
  const rnd = seededRandom(seed);
  for (const [dx, dy, r] of [[0, -0.78, 0.34], [-0.24, -0.62, 0.26], [0.24, -0.62, 0.26], [0, -0.55, 0.28]]) {
    disc(ctx, x + dx * h, yBase + dy * h, r * h, leaf);
  }
  for (let i = 0; i < fruitCount; i++) {
    const a = rnd() * Math.PI * 2;
    const d = rnd() * h * 0.3;
    disc(ctx, x + Math.cos(a) * d, yBase - h * 0.68 + Math.sin(a) * d * 0.8, 4, fruit);
  }
}

/** Flower on a stem with petal ring. */
export function flower(ctx, x, yBase, h, petal, centre = '#ffd97a') {
  ctx.strokeStyle = '#2e7d4f';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, yBase); ctx.quadraticCurveTo(x + 3, yBase - h / 2, x, yBase - h); ctx.stroke();
  ellipse(ctx, x + 7, yBase - h * 0.45, 8, 4, '#3a9a63');
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    disc(ctx, x + Math.cos(a) * 8, yBase - h + Math.sin(a) * 8, 6.5, petal);
  }
  disc(ctx, x, yBase - h, 5, centre);
}

/** Terracotta pot, optionally with a plant. */
export function plantPot(ctx, x, yBase, s, potColor = '#c65f3d', leafColor = '#2e9a63', withPlant = true) {
  if (withPlant) {
    for (const a of [-0.7, -0.35, 0, 0.35, 0.7]) {
      ctx.strokeStyle = leafColor;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, yBase - s * 0.8);
      ctx.quadraticCurveTo(x + Math.sin(a) * s * 0.7, yBase - s * 1.5, x + Math.sin(a) * s * 1.15, yBase - s * (1.7 - Math.abs(a) * 0.5));
      ctx.stroke();
      ellipse(ctx, x + Math.sin(a) * s * 1.15, yBase - s * (1.7 - Math.abs(a) * 0.5), s * 0.22, s * 0.13, leafColor);
    }
  }
  ctx.fillStyle = potColor;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.62, yBase - s * 0.85);
  ctx.lineTo(x + s * 0.62, yBase - s * 0.85);
  ctx.lineTo(x + s * 0.44, yBase);
  ctx.lineTo(x - s * 0.44, yBase);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(x - s * 0.68, yBase - s * 1.02, s * 1.36, s * 0.2);
}

/** Bird silhouette: two arcs. */
export function bird(ctx, x, y, s, color = 'rgba(18,16,36,0.9)') {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.6, s * 0.16);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - s * 0.55, y, s * 0.55, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + s * 0.55, y, s * 0.55, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

/** Sitting cat silhouette. */
export function catSilhouette(ctx, x, yBase, s, color = '#141126') {
  ellipse(ctx, x, yBase - s * 0.42, s * 0.42, s * 0.46, color); // body
  disc(ctx, x + s * 0.18, yBase - s * 1.02, s * 0.3, color); // head
  ctx.fillStyle = color;
  for (const dx of [-0.05, 0.38]) { // ears
    ctx.beginPath();
    ctx.moveTo(x + dx * s, yBase - s * 1.22);
    ctx.lineTo(x + (dx + 0.14) * s, yBase - s * 1.52);
    ctx.lineTo(x + (dx + 0.28) * s, yBase - s * 1.2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = color; // tail curl
  ctx.lineWidth = s * 0.16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.36, yBase - s * 0.1);
  ctx.quadraticCurveTo(x - s * 0.95, yBase - s * 0.15, x - s * 0.8, yBase - s * 0.75);
  ctx.stroke();
  disc(ctx, x + s * 0.26, yBase - s * 1.05, s * 0.045, '#ffd97a'); // eye glint
}

/** Wooden sign board with painted text. */
export function signBoard(ctx, x, y, w, h, text, board = '#6b4423', ink = '#ffe9b0') {
  ctx.fillStyle = board;
  roundedRect(ctx, x, y, w, h, 5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = `900 ${Math.round(h * 0.58)}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
}

/** Striped awning over a market stall. */
export function stripedAwning(ctx, x, y, w, h, colorA, colorB, stripes = 7) {
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.beginPath();
    ctx.moveTo(x + i * sw, y + h);
    ctx.lineTo(x + i * sw + sw * 0.35, y);
    ctx.lineTo(x + (i + 1) * sw + sw * 0.35, y);
    ctx.lineTo(x + (i + 1) * sw, y + h);
    ctx.closePath();
    ctx.fill();
    disc(ctx, x + i * sw + sw / 2, y + h, sw / 2, i % 2 === 0 ? colorA : colorB); // scalloped edge
  }
}

/** Wooden barrel with hoops. */
export function barrel(ctx, x, yBase, w, h, wood = '#8a5a33') {
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, yBase - h);
  ctx.quadraticCurveTo(x - w * 0.62, yBase - h / 2, x - w / 2, yBase);
  ctx.lineTo(x + w / 2, yBase);
  ctx.quadraticCurveTo(x + w * 0.62, yBase - h / 2, x + w / 2, yBase - h);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, x, yBase - h, w / 2, w * 0.16, '#a9764a');
  ctx.strokeStyle = 'rgba(40,24,10,0.65)';
  ctx.lineWidth = 3;
  for (const t of [0.18, 0.55, 0.88]) {
    ctx.beginPath();
    ctx.ellipse(x, yBase - h * t, w * (0.52 + Math.sin(t * Math.PI) * 0.07), w * 0.13, 0, 0, Math.PI);
    ctx.stroke();
  }
}

/** Crate piled with round fruit. */
export function fruitCrate(ctx, x, yBase, w, fruitColor, count, seed = 9) {
  const rnd = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const fx = x - w / 2 + 10 + rnd() * (w - 20);
    const fy = yBase - 26 - rnd() * 16;
    disc(ctx, fx, fy, 9, fruitColor);
    disc(ctx, fx - 3, fy - 3, 2.6, 'rgba(255,255,255,0.55)');
  }
  ctx.fillStyle = '#7a4e28';
  ctx.fillRect(x - w / 2, yBase - 24, w, 24);
  ctx.strokeStyle = 'rgba(40,24,10,0.7)';
  ctx.lineWidth = 2;
  for (const dy of [-16, -8]) {
    ctx.beginPath(); ctx.moveTo(x - w / 2, yBase + dy); ctx.lineTo(x + w / 2, yBase + dy); ctx.stroke();
  }
  ctx.strokeRect(x - w / 2, yBase - 24, w, 24);
}

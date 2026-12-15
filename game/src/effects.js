// Transient visual effects drawn over both panels: found rings with a pop,
// sparkle bursts, floating score text, wrong-click crosses, hint pulses and
// the magnifier lens.
import { starShape } from './paint-kit.js';

export function createEffects() {
  return {
    pops: new Map(), // difference id -> start time (ms)
    sparkles: [], // {x, y, born, hue}
    floats: [], // {x, y, text, born, color}
    misses: [], // {x, y, born, side}
    hint: null, // {x, y, born}
  };
}

export function popDifference(fx, difference, nowMs, points) {
  fx.pops.set(difference.id, nowMs);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    fx.sparkles.push({
      x: difference.x, y: difference.y,
      vx: Math.cos(a) * (34 + (i % 3) * 16),
      vy: Math.sin(a) * (34 + (i % 3) * 16) - 14,
      born: nowMs, size: 5 + (i % 3) * 2.4,
    });
  }
  if (points) {
    fx.floats.push({ x: difference.x, y: difference.y - 34, text: `+${points}`, born: nowMs, color: '#ffe29a' });
  }
}

export function missAt(fx, x, y, side, nowMs) {
  fx.misses.push({ x, y, side, born: nowMs });
  fx.floats.push({ x, y: y - 26, text: '−10s ♥', born: nowMs, color: '#ff8fa0' });
}

export function hintAt(fx, difference, nowMs) {
  fx.hint = { x: difference.x, y: difference.y, born: nowMs };
}

/** Draw the found rings on one panel. Rings glow teal with a white core and
 *  breathe gently; a fresh find pops from small to full size. */
export function drawFoundRings(ctx, game, fx, nowMs) {
  for (const d of game.plan.differences) {
    if (!game.found.has(d.id)) continue;
    const born = fx.pops.get(d.id) ?? nowMs - 1000;
    const age = Math.min(1, (nowMs - born) / 340);
    const pop = 1 + Math.sin(age * Math.PI) * 0.45;
    const breathe = 1 + Math.sin(nowMs / 480 + d.x) * 0.035;
    const r = (d.r + 7) * pop * breathe * (0.55 + 0.45 * age);
    ctx.save();
    ctx.shadowColor = 'rgba(63,208,201,0.95)';
    ctx.shadowBlur = 14;
    ctx.strokeStyle = '#3fd0c9';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    // Tick badge at the top of the ring.
    const bx = d.x + r * 0.72, by = d.y - r * 0.72;
    ctx.fillStyle = '#3fd0c9';
    ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#06302c';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx - 4.6, by + 0.4);
    ctx.lineTo(bx - 1.2, by + 3.8);
    ctx.lineTo(bx + 5, by - 3.8);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawSparkles(ctx, fx, nowMs) {
  fx.sparkles = fx.sparkles.filter((s) => nowMs - s.born < 720);
  for (const s of fx.sparkles) {
    const t = (nowMs - s.born) / 1000;
    const x = s.x + s.vx * t;
    const y = s.y + s.vy * t + 60 * t * t;
    ctx.globalAlpha = Math.max(0, 1 - t / 0.72);
    starShape(ctx, x, y, s.size, '#ffe29a', t * 5);
  }
  ctx.globalAlpha = 1;
}

export function drawFloats(ctx, fx, nowMs) {
  fx.floats = fx.floats.filter((f) => nowMs - f.born < 1300);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const f of fx.floats) {
    const t = (nowMs - f.born) / 1300;
    ctx.globalAlpha = 1 - t * t;
    ctx.font = '900 25px "Trebuchet MS", Verdana, sans-serif';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(10,10,26,0.85)';
    const y = f.y - t * 44;
    ctx.strokeText(f.text, f.x, y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, y);
  }
  ctx.globalAlpha = 1;
}

export function drawMisses(ctx, fx, side, nowMs) {
  fx.misses = fx.misses.filter((m) => nowMs - m.born < 650);
  for (const m of fx.misses) {
    if (m.side !== side) continue;
    const t = (nowMs - m.born) / 650;
    const r = 15 + Math.sin(t * Math.PI) * 5;
    ctx.globalAlpha = 1 - t;
    ctx.strokeStyle = '#ff4d6d';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - r, m.y - r); ctx.lineTo(m.x + r, m.y + r);
    ctx.moveTo(m.x + r, m.y - r); ctx.lineTo(m.x - r, m.y + r);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** Hint pulse: expanding dashed rings around the region, not the exact spot. */
export function drawHintPulse(ctx, fx, nowMs) {
  if (!fx.hint) return;
  const age = nowMs - fx.hint.born;
  if (age > 2600) { fx.hint = null; return; }
  const { x, y } = fx.hint;
  for (let i = 0; i < 3; i++) {
    const t = ((age / 900) + i / 3) % 1;
    ctx.globalAlpha = (1 - t) * 0.95;
    ctx.strokeStyle = '#ffc857';
    ctx.lineWidth = 4.5;
    ctx.setLineDash([12, 9]);
    ctx.beginPath();
    ctx.arc(x, y, 26 + t * 74, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
  // A small bulb badge so the hint reads at a glance.
  ctx.font = '30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('💡', x, y - 66 - Math.sin(age / 160) * 4);
}

/** Magnifier lens: circular 2x zoom of the panel under the cursor. */
export function drawMagnifier(ctx, sourceCanvas, x, y) {
  const R = 92;
  const zoom = 2.1;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#10142a';
  ctx.fillRect(x - R, y - R, R * 2, R * 2);
  ctx.drawImage(
    sourceCanvas,
    x - R / zoom, y - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
    x - R, y - R, R * 2, R * 2,
  );
  ctx.restore();
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 16;
  ctx.strokeStyle = '#ffc857';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(x, y, R - 5, 0, Math.PI * 2); ctx.stroke();
  // Handle.
  ctx.strokeStyle = '#8a5c00';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + R * 0.68, y + R * 0.68);
  ctx.lineTo(x + R * 0.68 + 42, y + R * 0.68 + 42);
  ctx.stroke();
  ctx.strokeStyle = '#ffc857';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + R * 0.68, y + R * 0.68);
  ctx.lineTo(x + R * 0.68 + 40, y + R * 0.68 + 40);
  ctx.stroke();
  // Crosshair at the exact click point.
  ctx.strokeStyle = 'rgba(255,77,109,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 11, y); ctx.lineTo(x + 11, y);
  ctx.moveTo(x, y - 11); ctx.lineTo(x, y + 11);
  ctx.stroke();
  ctx.restore();
}

// Tiny synthesized sound effects via WebAudio — no audio files needed.
let context = null;
let muted = false;

function ensureContext() {
  if (typeof window === 'undefined') return null;
  if (!context) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    context = new AC();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, { type = 'sine', dur = 0.16, delay = 0, gain = 0.16, slide = 0 } = {}) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

/** Rising chime; pitch climbs with the streak. */
export function playFind(streak = 1) {
  const base = 620 + Math.min(streak, 8) * 70;
  tone(base, { type: 'triangle', dur: 0.18, gain: 0.2 });
  tone(base * 1.5, { type: 'sine', dur: 0.24, delay: 0.07, gain: 0.16 });
  tone(base * 2, { type: 'sine', dur: 0.3, delay: 0.14, gain: 0.1 });
}

export function playMiss() {
  tone(190, { type: 'square', dur: 0.22, gain: 0.08, slide: -90 });
}

export function playHint() {
  tone(880, { type: 'sine', dur: 0.14, gain: 0.12 });
  tone(1174, { type: 'sine', dur: 0.2, delay: 0.11, gain: 0.12 });
}

export function playComplete() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => {
    tone(f, { type: 'triangle', dur: 0.34, delay: i * 0.11, gain: 0.18 });
  });
}

export function playGameOver() {
  [392, 330, 262, 196].forEach((f, i) => {
    tone(f, { type: 'triangle', dur: 0.36, delay: i * 0.16, gain: 0.16 });
  });
}

export function playTick() {
  tone(1050, { type: 'sine', dur: 0.06, gain: 0.07 });
}

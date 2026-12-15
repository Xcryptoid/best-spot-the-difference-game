// Double Take: Lantern Harbor — a spot-the-difference hunt across four
// hand-painted scenes. Both panels render from one scene description; the
// right panel applies a set of countable mutations (see scenes.js).
import { SCENE_W, SCENE_H } from './paint-kit.js';
import {
  createGame, startRound, pickDifference, registerFind, registerMiss,
  spendHint, tickClock,
} from './state.js';
import {
  createEffects, popDifference, missAt, hintAt, drawFoundRings,
  drawSparkles, drawFloats, drawMisses, drawHintPulse, drawMagnifier,
} from './effects.js';
import { grabHud, syncHud } from './hud.js';
import { bindPanels, bindKeyboard } from './input.js';
import {
  toggleMute, isMuted, playFind, playMiss, playHint, playComplete,
  playGameOver, playTick,
} from './audio.js';
import { shotNameFromUrl, applyShot } from './shot-mode.js';

const leftCanvas = document.getElementById('panel-left');
const rightCanvas = document.getElementById('panel-right');
const hud = grabHud();
const game = createGame();
const fx = createEffects();

let leftScene = null;
let rightScene = null;
let lensOn = false;
let hover = null; // {x, y, side}
let lastTickSecond = -1;

/** Paint both panels offscreen once per round; frames just blit + effects. */
function paintScenes() {
  const mutated = new Set(game.plan.differences.map((d) => d.id));
  leftScene = document.createElement('canvas');
  rightScene = document.createElement('canvas');
  for (const [canvas, set] of [[leftScene, new Set()], [rightScene, mutated]]) {
    canvas.width = SCENE_W;
    canvas.height = SCENE_H;
    game.plan.scene.paint(canvas.getContext('2d'), set);
  }
}

function beginRound(round) {
  startRound(game, round);
  fx.pops.clear();
  fx.sparkles = [];
  fx.floats = [];
  fx.misses = [];
  fx.hint = null;
  paintScenes();
  syncHud(hud, game);
}

function drawPanel(canvas, scene, side, nowMs) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, SCENE_W, SCENE_H);
  ctx.drawImage(scene, 0, 0);
  if (game.phase === 'paused') {
    ctx.fillStyle = 'rgba(10,12,30,0.55)';
    ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  }
  drawHintPulse(ctx, fx, nowMs);
  drawFoundRings(ctx, game, fx, nowMs);
  drawSparkles(ctx, fx, nowMs);
  drawMisses(ctx, fx, side, nowMs);
  drawFloats(ctx, fx, nowMs);
  if (lensOn && hover && hover.side === side && game.phase === 'playing') {
    drawMagnifier(ctx, scene, hover.x, hover.y);
  }
}

let lastFrame = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.1, (nowMs - lastFrame) / 1000);
  lastFrame = nowMs;
  const timedOut = tickClock(game, dt);
  if (timedOut) {
    playGameOver();
    syncHud(hud, game);
  } else if (game.phase === 'playing') {
    // Countdown ticks in the last ten seconds.
    const whole = Math.ceil(game.timeLeft);
    if (whole <= 10 && whole !== lastTickSecond && !game.demo) {
      lastTickSecond = whole;
      playTick();
    }
    syncHud(hud, game);
  }
  drawPanel(leftCanvas, leftScene, 'left', nowMs);
  drawPanel(rightCanvas, rightScene, 'right', nowMs);
  requestAnimationFrame(frame);
}

function shakePanel(side) {
  const wrap = (side === 'left' ? leftCanvas : rightCanvas).parentElement;
  wrap.classList.remove('shake');
  void wrap.offsetWidth; // restart the animation
  wrap.classList.add('shake');
}

function onPick(x, y, side) {
  if (game.phase !== 'playing') return;
  const nowMs = performance.now();
  const hit = pickDifference(game, x, y);
  if (hit && !game.found.has(hit.id)) {
    const result = registerFind(game, hit, nowMs);
    popDifference(fx, hit, nowMs, result.points);
    playFind(game.streak);
    if (result.complete) {
      game.message = `Solved! Time bonus +${result.timeBonus}, hearts +${result.lifeBonus}`;
      playComplete();
    }
  } else if (hit) {
    game.message = 'Already ringed — keep hunting';
  } else {
    const over = registerMiss(game);
    missAt(fx, x, y, side, nowMs);
    shakePanel(side);
    playMiss();
    if (over) playGameOver();
  }
  syncHud(hud, game);
}

function onHint() {
  if (game.phase !== 'playing') return;
  const target = spendHint(game);
  if (!target) {
    game.message = game.hints <= 0 ? 'No hints left — trust your eyes' : game.message;
    syncHud(hud, game);
    return;
  }
  hintAt(fx, target, performance.now());
  playHint();
  syncHud(hud, game);
}

function onLens() {
  lensOn = !lensOn;
  hud.lensButton.setAttribute('aria-pressed', String(lensOn));
  leftCanvas.classList.toggle('lens-on', lensOn);
  rightCanvas.classList.toggle('lens-on', lensOn);
}

function onPause() {
  if (game.phase === 'playing') game.phase = 'paused';
  else if (game.phase === 'paused') game.phase = 'playing';
  else return;
  syncHud(hud, game);
}

function onRestart() {
  beginRound(game.round);
}

function onMute() {
  const muted = toggleMute();
  hud.muteButton.textContent = muted ? '🔇' : '🔊';
  hud.muteButton.setAttribute('aria-pressed', String(muted));
}

function onConfirm() {
  if (game.phase === 'complete') beginRound(game.round + 1);
  else if (game.phase === 'gameover') beginRound(game.round);
  else if (game.phase === 'paused') onPause();
}

hud.hintButton.addEventListener('click', onHint);
hud.lensButton.addEventListener('click', onLens);
hud.pauseButton.addEventListener('click', onPause);
hud.restartButton.addEventListener('click', onRestart);
hud.muteButton.addEventListener('click', onMute);
hud.overlayButton.addEventListener('click', onConfirm);
bindPanels({ left: leftCanvas, right: rightCanvas }, {
  onPick,
  onHover: (x, y, side) => { hover = x === null ? null : { x, y, side }; },
});
bindKeyboard({ onHint, onLens, onPause, onRestart, onMute, onConfirm });

// Boot: staged screenshot state when ?shot= is present, else level one.
beginRound(0);
const shot = shotNameFromUrl();
if (shot) {
  const lens = applyShot(game, fx, shot, performance.now());
  paintScenes();
  if (lens) {
    lensOn = true;
    hover = lens;
    hud.lensButton.setAttribute('aria-pressed', 'true');
    rightCanvas.classList.add('lens-on');
  }
  syncHud(hud, game);
}
requestAnimationFrame(frame);

// Deterministic staging for screenshots: ?shot=cover|greenhouse|hint|complete
// sets up an honest mid-game state (real finds, real HUD) and freezes the
// clock so renders are reproducible. Normal play never passes a shot param.
import { startRound } from './state.js';
import { popDifference, hintAt } from './effects.js';

const STAGES = {
  // Cover: richest scene mid-hunt, four ringed, three still hiding.
  cover: {
    round: 0,
    foundIds: ['h-lighthouse', 'h-sign', 'h-cat', 'h-sail-star'],
    score: 1240, streak: 3, lives: 3, hints: 2, timeLeft: 112,
    message: 'The star is missing from the sail',
    cleared: [],
    freshPop: 'h-sail-star',
  },
  // Second scene, early in the hunt.
  greenhouse: {
    round: 1,
    foundIds: ['g-flower', 'g-sign', 'g-sun'],
    score: 1680, streak: 2, lives: 3, hints: 3, timeLeft: 141,
    message: 'The sun lost some rays',
    cleared: [0],
    freshPop: 'g-sun',
  },
  // Polish moment: hint pulse + magnifier lens over the market jars.
  hint: {
    round: 2,
    foundIds: ['m-awning', 'm-sign', 'm-cat', 'm-umbrella'],
    score: 2960, streak: 4, lives: 2, hints: 1, timeLeft: 74,
    message: 'Hint: watch the pulsing corner…',
    cleared: [0, 1],
    hintId: 'm-lantern',
    lens: { side: 'right', x: 300, y: 392 },
  },
  // Level-complete overlay over the solved observatory pair.
  complete: {
    round: 3,
    foundIds: null, // all of them
    score: 5210, streak: 5, lives: 3, hints: 2, timeLeft: 47,
    message: 'Every difference found!',
    cleared: [0, 1, 2, 3],
    complete: true,
  },
};

export function shotNameFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const name = params.get('shot');
  return name && STAGES[name] ? name : null;
}

export function applyShot(game, fx, name, nowMs) {
  const stage = STAGES[name];
  if (!stage) return null;
  startRound(game, stage.round);
  game.demo = true;
  const ids = stage.foundIds ?? game.plan.differences.map((d) => d.id);
  for (const id of ids) {
    game.found.add(id);
    fx.pops.set(id, nowMs - 4000);
  }
  if (stage.freshPop) {
    const d = game.plan.differences.find((item) => item.id === stage.freshPop);
    if (d) popDifference(fx, d, nowMs - 180, 180);
  }
  if (stage.hintId) {
    const d = game.plan.differences.find((item) => item.id === stage.hintId);
    if (d) hintAt(fx, d, nowMs - 500);
  }
  game.score = stage.score;
  game.streak = stage.streak;
  game.bestStreak = Math.max(stage.streak, 3);
  game.lives = stage.lives;
  game.hints = stage.hints;
  game.timeLeft = stage.timeLeft;
  game.message = stage.message;
  game.cleared = new Set(stage.cleared);
  if (stage.complete) game.phase = 'complete';
  return stage.lens ?? null;
}

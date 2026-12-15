// Game state: one level at a time, with score carried across the run.
import { levelPlan } from './scenes.js';

export const WRONG_TIME_PENALTY = 10;
export const HINT_TIME_PENALTY = 5;
export const START_LIVES = 3;
export const START_HINTS = 3;

export function createGame() {
  return {
    round: 0,
    plan: null,
    found: new Set(),
    lives: START_LIVES,
    hints: START_HINTS,
    score: 0,
    streak: 0,
    bestStreak: 0,
    lastFindAt: 0,
    timeLeft: 0,
    phase: 'playing', // playing | paused | complete | gameover
    cleared: new Set(),
    message: 'Spot what changed…',
    demo: false, // shot-staging mode: timer frozen
  };
}

export function startRound(game, round) {
  game.round = round;
  game.plan = levelPlan(round);
  game.found = new Set();
  game.lives = START_LIVES;
  game.hints = START_HINTS;
  game.streak = 0;
  game.lastFindAt = 0;
  game.timeLeft = game.plan.seconds;
  game.phase = 'playing';
  game.message = `Find ${game.plan.differences.length} differences`;
  return game.plan;
}

export function remaining(game) {
  return game.plan.differences.length - game.found.size;
}

/** Nearest unfound difference to a click, or null. Clicks on already-found
 *  spots return the found difference so they are not punished. */
export function pickDifference(game, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const d of game.plan.differences) {
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r + 14 && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  return best;
}

/** Register a correct find. Returns points earned (streak bonus included). */
export function registerFind(game, difference, nowMs) {
  game.found.add(difference.id);
  const quick = game.lastFindAt > 0 && nowMs - game.lastFindAt < 8000;
  game.streak = quick ? game.streak + 1 : 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  game.lastFindAt = nowMs;
  const points = 100 + (game.streak - 1) * 40;
  game.score += points;
  game.message = difference.label;
  if (remaining(game) === 0) {
    const timeBonus = Math.round(game.timeLeft) * 5;
    const lifeBonus = game.lives * 150;
    game.score += timeBonus + lifeBonus;
    game.cleared.add(game.round);
    game.phase = 'complete';
    return { points, timeBonus, lifeBonus, complete: true };
  }
  return { points, complete: false };
}

/** Register a wrong click: lose a heart, lose time, break the streak. */
export function registerMiss(game) {
  game.lives -= 1;
  game.streak = 0;
  game.timeLeft = Math.max(0, game.timeLeft - WRONG_TIME_PENALTY);
  game.message = game.lives > 0
    ? `Not there! −${WRONG_TIME_PENALTY}s and a heart`
    : 'Out of hearts!';
  if (game.lives <= 0) game.phase = 'gameover';
  return game.phase === 'gameover';
}

/** Spend a hint charge on a random unfound difference. */
export function spendHint(game, rng = Math.random) {
  if (game.hints <= 0 || game.phase !== 'playing') return null;
  const open = game.plan.differences.filter((d) => !game.found.has(d.id));
  if (open.length === 0) return null;
  game.hints -= 1;
  game.timeLeft = Math.max(0, game.timeLeft - HINT_TIME_PENALTY);
  game.message = 'Hint: watch the pulsing corner…';
  return open[Math.floor(rng() * open.length)];
}

export function tickClock(game, dtSeconds) {
  if (game.phase !== 'playing' || game.demo) return false;
  game.timeLeft -= dtSeconds;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.phase = 'gameover';
    game.message = 'The lanterns went out!';
    return true;
  }
  return false;
}

export function starsFor(game) {
  if (game.phase !== 'complete') return 0;
  if (game.lives >= 3 && game.hints >= 2) return 3;
  if (game.lives >= 2) return 2;
  return 1;
}

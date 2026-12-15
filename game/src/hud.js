// HUD synchronisation: counters, pips, timer bar, level strip and overlay.
import { remaining, starsFor } from './state.js';
import { SCENES } from './scenes.js';

export function grabHud() {
  const byId = (id) => document.getElementById(id);
  return {
    levelName: byId('level-name'),
    foundCount: byId('found-count'),
    totalCount: byId('total-count'),
    remainingCount: byId('remaining-count'),
    foundPips: byId('found-pips'),
    score: byId('score'),
    streak: byId('streak'),
    lives: byId('lives'),
    clock: byId('clock'),
    hintButton: byId('btn-hint'),
    hintCharges: byId('hint-charges'),
    lensButton: byId('btn-lens'),
    pauseButton: byId('btn-pause'),
    restartButton: byId('btn-restart'),
    muteButton: byId('btn-mute'),
    timerBar: byId('timer-bar'),
    timerLabel: byId('timer-label'),
    levelStrip: byId('level-strip'),
    message: byId('message'),
    status: byId('status'),
    overlay: byId('overlay'),
    overlayEmoji: byId('overlay-emoji'),
    overlayTitle: byId('overlay-title'),
    overlayText: byId('overlay-text'),
    overlayStars: byId('overlay-stars'),
    overlayButton: byId('overlay-button'),
  };
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function syncHud(hud, game) {
  const total = game.plan.differences.length;
  hud.levelName.textContent = `${game.plan.title} ${game.plan.scene.emoji}`;
  hud.foundCount.textContent = String(game.found.size);
  hud.totalCount.textContent = String(total);
  hud.remainingCount.textContent = String(remaining(game));
  hud.score.textContent = game.score.toLocaleString('en-US');
  hud.streak.textContent = game.streak > 1 ? `🔥 ×${game.streak}` : '—';
  hud.streak.classList.toggle('hot', game.streak > 1);
  hud.lives.textContent = '♥'.repeat(Math.max(0, game.lives)) + '♡'.repeat(Math.max(0, 3 - game.lives));
  hud.clock.textContent = formatClock(game.timeLeft);
  hud.clock.classList.toggle('low', game.timeLeft <= 30 && game.phase === 'playing');
  hud.hintCharges.textContent = `×${game.hints}`;
  hud.hintButton.disabled = game.hints <= 0 || game.phase !== 'playing';
  hud.message.textContent = game.message;
  hud.status.textContent = `${game.message}. ${remaining(game)} differences remaining.`;

  // Found pips: one ring per difference.
  if (hud.foundPips.childElementCount !== total) {
    hud.foundPips.replaceChildren(...Array.from({ length: total }, () => document.createElement('i')));
  }
  [...hud.foundPips.children].forEach((pip, i) => {
    pip.classList.toggle('on', i < game.found.size);
  });

  // Timer bar drains and heats up under pressure.
  const frac = Math.max(0, Math.min(1, game.timeLeft / game.plan.seconds));
  hud.timerBar.style.width = `${frac * 100}%`;
  hud.timerBar.className = frac < 0.18 ? 'danger' : frac < 0.42 ? 'warn' : '';
  hud.timerLabel.textContent = game.phase === 'paused'
    ? 'Paused — press P to keep hunting'
    : `${remaining(game)} of ${total} differences still hiding · ${formatClock(game.timeLeft)} left`;

  syncLevelStrip(hud, game);
  syncOverlay(hud, game);
}

function syncLevelStrip(hud, game) {
  const chips = SCENES.map((scene, i) => {
    const roundInLap = game.round % SCENES.length;
    const lapBase = game.round - roundInLap;
    const chip = document.createElement('div');
    const done = game.cleared.has(lapBase + i) || i < roundInLap;
    chip.className = 'level-chip' + (i === roundInLap ? ' current' : done ? ' done' : '');
    const mark = done && i !== roundInLap ? '✓ ' : '';
    chip.innerHTML = `<span class="dot"></span>${mark}${scene.emoji} ${scene.name} <small>${scene.count} diffs</small>`;
    return chip;
  });
  hud.levelStrip.replaceChildren(...chips);
}

function syncOverlay(hud, game) {
  if (game.phase === 'playing') {
    hud.overlay.hidden = true;
    return;
  }
  hud.overlay.hidden = false;
  const scene = game.plan.scene;
  if (game.phase === 'complete') {
    const stars = starsFor(game);
    hud.overlayEmoji.textContent = scene.emoji;
    hud.overlayTitle.textContent = `${scene.name} — solved!`;
    hud.overlayText.innerHTML =
      `Every difference found with ${formatClock(game.timeLeft)} to spare.<br>` +
      `Score <b>${game.score.toLocaleString('en-US')}</b> · best streak 🔥 ×${Math.max(1, game.bestStreak)}`;
    hud.overlayStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    hud.overlayButton.textContent = 'Next scene →';
  } else if (game.phase === 'gameover') {
    hud.overlayEmoji.textContent = '🌑';
    hud.overlayTitle.textContent = 'The double wins this round';
    hud.overlayText.innerHTML =
      `${remaining(game)} difference${remaining(game) === 1 ? '' : 's'} stayed hidden in ${scene.name}.<br>` +
      `Score <b>${game.score.toLocaleString('en-US')}</b> — the rings show what you caught.`;
    hud.overlayStars.textContent = '';
    hud.overlayButton.textContent = 'Try this scene again ↺';
  } else { // paused
    hud.overlayEmoji.textContent = '⏸';
    hud.overlayTitle.textContent = 'Paused';
    hud.overlayText.textContent = `${scene.blurb} ${remaining(game)} differences still hiding.`;
    hud.overlayStars.textContent = '';
    hud.overlayButton.textContent = 'Keep hunting →';
  }
}

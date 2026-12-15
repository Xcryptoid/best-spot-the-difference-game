// Pointer and keyboard input. Clicks land on either panel in scene
// coordinates; the magnifier lens tracks the cursor when enabled.
import { SCENE_W, SCENE_H } from './paint-kit.js';

export function scenePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * SCENE_W,
    y: ((event.clientY - rect.top) / rect.height) * SCENE_H,
  };
}

export function bindPanels({ left, right }, handlers) {
  for (const [canvas, side] of [[left, 'left'], [right, 'right']]) {
    canvas.addEventListener('pointerdown', (event) => {
      const point = scenePoint(canvas, event);
      handlers.onPick(point.x, point.y, side);
    });
    canvas.addEventListener('pointermove', (event) => {
      const point = scenePoint(canvas, event);
      handlers.onHover(point.x, point.y, side);
    });
    canvas.addEventListener('pointerleave', () => handlers.onHover(null, null, side));
  }
}

export function bindKeyboard(handlers) {
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'h') handlers.onHint();
    else if (key === 'l') handlers.onLens();
    else if (key === 'p' || key === 'escape') handlers.onPause();
    else if (key === 'r') handlers.onRestart();
    else if (key === 'm') handlers.onMute();
    else if (key === 'enter' || key === ' ') handlers.onConfirm();
  });
}

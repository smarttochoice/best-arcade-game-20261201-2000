// Keyboard and mouse, read every frame: arrows/WASD steer the moth, Space or
// click unleashes the flare (and confirms on the title / game-over screens),
// P pauses, M mutes. The mouse steers only while it moves; the keyboard always
// wins while a key is held, so the two never fight each other.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_FLARE = 4;
export const ACTION_MUTE = 8;

const KEY_ACTIONS = {
  Space: ACTION_CONFIRM | ACTION_FLARE,
  Enter: ACTION_CONFIRM,
  KeyP: ACTION_PAUSE,
  Escape: ACTION_PAUSE,
  KeyM: ACTION_MUTE,
};

const KEY_DIRECTIONS = {
  ArrowLeft: [-1, 0],
  KeyA: [-1, 0],
  ArrowRight: [1, 0],
  KeyD: [1, 0],
  ArrowUp: [0, -1],
  KeyW: [0, -1],
  ArrowDown: [0, 1],
  KeyS: [0, 1],
};

export function createInput(canvas) {
  const keys = new Set();
  const queued = { bits: 0 };
  /** The mouse position in canvas CSS pixels, or null before the first move. */
  const mouse = { x: null, y: null, moved: false };

  function onKeyDown(event) {
    if (event.code in KEY_ACTIONS || event.code in KEY_DIRECTIONS) event.preventDefault();
    if (event.repeat) return;
    keys.add(event.code);
    if (event.code in KEY_ACTIONS) queued.bits |= KEY_ACTIONS[event.code];
  }

  function onKeyUp(event) {
    keys.delete(event.code);
  }

  function onMouseMove(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = event.clientX - rect.left;
    mouse.y = event.clientY - rect.top;
    mouse.moved = true;
  }

  function onMouseDown(event) {
    event.preventDefault();
    onMouseMove(event);
    queued.bits |= ACTION_CONFIRM | ACTION_FLARE;
  }

  function onBlur() {
    keys.clear();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);

  function direction() {
    let x = 0;
    let y = 0;
    for (const code of keys) {
      const d = KEY_DIRECTIONS[code];
      if (d) {
        x += d[0];
        y += d[1];
      }
    }
    if (x !== 0 || y !== 0) {
      const length = Math.hypot(x, y);
      return { x: x / length, y: y / length, keyboard: true };
    }
    return { x: 0, y: 0, keyboard: false };
  }

  function takeActions() {
    const bits = queued.bits;
    queued.bits = 0;
    return bits;
  }

  /** The mouse target in field coordinates, or null when the mouse never moved. */
  function mouseTarget(scale) {
    if (mouse.x === null || mouse.y === null) return null;
    return { x: mouse.x / scale, y: mouse.y / scale };
  }

  return { direction, takeActions, mouseTarget };
}

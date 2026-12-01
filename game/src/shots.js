// The screenshot scenes behind ?shot=start|play|flare|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps, steered
// by a simple autopilot (score every way the moth could move: chase the
// nearest pollen, keep clear of wisps, drift close enough to graze), so the
// frame is what a short game really looks like and the same seed always gives
// the same frame.
import { FIELD, PLAYER, STEP, WISP } from './config.js';
import { EVENT_OVER, KIND_POLLEN, KIND_WISP } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 30;
const FLARE_LIMIT_SECONDS = 120;
const END_LIMIT_SECONDS = 600;
/** The play scene's pilot looks well ahead and keeps all its lives. */
const HORIZON_PLAY = 0.7;
/** The end scene's pilot looks only a moment ahead, so it is caught out once the wisps speed up. */
const HORIZON_END = 0.25;
const SAMPLE = 1 / 30;
/** The nine ways the moth can move each step: still, and the eight compass points. */
const DIRECTIONS = [
  [0, 0], [-1, 0], [1, 0], [0, -1], [0, 1],
  [-1, -1], [1, -1], [-1, 1], [1, 1],
];

/** Seconds until moving in `direction` runs the moth into a wisp; Infinity when it never does. */
function timeToHit(state, direction, horizon) {
  const player = state.player;
  for (let t = SAMPLE; t <= horizon; t += SAMPLE) {
    const x = Math.min(
      FIELD.width - player.radius - 6,
      Math.max(player.radius + 6, player.x + direction[0] * PLAYER.speed * t),
    );
    const y = Math.min(
      FIELD.groundY - player.radius - 4,
      Math.max(70, player.y + direction[1] * PLAYER.speed * t),
    );
    for (const item of state.items) {
      if (!item.active || item.kind !== KIND_WISP) continue;
      const iy = item.y + item.vy * t;
      const dx = item.x - x;
      const dy = iy - y;
      if (dx * dx + dy * dy < (player.radius + item.radius) * (player.radius + item.radius)) return t;
    }
  }
  return Infinity;
}

/**
 * Of the safe ways to move, the one toward the nearest pollen (or the centre
 * when there is none); else the one that is hit last. A graze is worth
 * chasing: a direction that passes a wisp at graze distance scores extra.
 */
function autopilot(state, horizon, random) {
  const player = state.player;
  let pollen = null;
  let pollenDistance = Infinity;
  for (const item of state.items) {
    if (!item.active || item.kind !== KIND_POLLEN) continue;
    const d = Math.hypot(item.x - player.x, item.y - player.y);
    if (d < pollenDistance) {
      pollenDistance = d;
      pollen = item;
    }
  }
  const targetX = pollen === null ? FIELD.width / 2 : pollen.x;
  const targetY = pollen === null ? FIELD.groundY - 120 : pollen.y;
  let best = [0, 0];
  let bestScore = -Infinity;
  for (const direction of DIRECTIONS) {
    const hit = timeToHit(state, direction, horizon);
    if (hit < 0.12) continue;
    const nx = player.x + direction[0] * 40;
    const ny = player.y + direction[1] * 40;
    const chase = -Math.hypot(targetX - nx, targetY - ny);
    let graze = 0;
    for (const item of state.items) {
      if (!item.active || item.kind !== KIND_WISP) continue;
      const d = Math.hypot(item.x - nx, item.y - ny);
      if (d > player.radius + item.radius + 4 && d < WISP.grazeDistance + 18) graze += 30;
    }
    const score = chase + graze + Math.min(hit, horizon) * 120;
    if (score > bestScore) {
      bestScore = score;
      best = direction;
    }
  }
  // The end scene's pilot is careless: sometimes it wanders at random.
  if (horizon === HORIZON_END && random() < 0.12) {
    return DIRECTIONS[Math.floor(random() * DIRECTIONS.length)];
  }
  return best;
}

function normalize(direction) {
  const length = Math.hypot(direction[0], direction[1]);
  if (length === 0) return { x: 0, y: 0 };
  return { x: direction[0] / length, y: direction[1] / length };
}

/**
 * Set `world` to the named scene (start, play, flare or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 * `random` is the world's own generator, so the careless pilot stays seeded.
 */
export function stageShot(name, world, random) {
  world.reset();
  if (name !== 'play' && name !== 'flare' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, null, true, false);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'flare') {
    for (let index = 0; index < FLARE_LIMIT_SECONDS / STEP; index += 1) {
      const move = normalize(autopilot(world.state, HORIZON_PLAY, random));
      const events = world.step(STEP, move, false, world.state.flare >= 100);
      if (events & EVENT_OVER) break;
      if (world.state.flareFlash > 0) {
        // Hold the flash frame: step a few frames more so the burst reads.
        for (let extra = 0; extra < 12; extra += 1) world.step(STEP, { x: 0, y: 0 }, false, false);
        break;
      }
    }
    // A quiet night that never filled the meter: fill it by hand and flare.
    if (world.state.flareFlash <= 0) {
      world.state.flare = 100;
      world.step(STEP, { x: 0, y: 0 }, false, true);
      for (let extra = 0; extra < 12; extra += 1) world.step(STEP, { x: 0, y: 0 }, false, false);
    }
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const horizon = name === 'end' ? HORIZON_END : HORIZON_PLAY;
  for (let index = 0; index < limit / STEP; index += 1) {
    const move = normalize(autopilot(world.state, horizon, random));
    if (world.step(STEP, move, false, world.state.flare >= 100) & EVENT_OVER) break;
  }
  const over = world.state.lives === 0;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}

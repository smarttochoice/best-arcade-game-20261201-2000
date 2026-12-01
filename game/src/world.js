// The game's rules and state, with no drawing and no browser in it: the moth,
// the falling pollen, the hunting wisps, the moonpetals, the flare, the combo
// and the waves. step() advances one fixed step and returns what happened as
// bit flags, so the caller can react without the world knowing about screens
// or sound. Nothing here allocates after createWorld returns.
import {
  FIELD, FLARE, LIVES, MAX_WAVE, MOONPETAL, PLAYER, POLLEN, POOL_SIZE,
  WAVE_SECONDS, WISP,
} from './config.js';

export const KIND_POLLEN = 0;
export const KIND_WISP = 1;
export const KIND_PETAL = 2;

export const EVENT_HIT = 1;
export const EVENT_COLLECT = 2;
export const EVENT_OVER = 4;
export const EVENT_GRAZE = 8;
export const EVENT_FLARE = 16;
export const EVENT_WAVE = 32;
export const EVENT_PETAL = 64;
export const EVENT_COMBO_LOST = 128;

const PARTICLE_COLORS = ['#ffd76a', '#fff3c4', '#c9a7ff', '#ffffff'];

function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

export function createWorld(random) {
  const player = {
    x: FIELD.width / 2, y: FIELD.groundY - 90,
    radius: PLAYER.radius, invulnerable: 0, wingPhase: 0,
  };
  const items = [];
  for (let index = 0; index < POOL_SIZE; index += 1) {
    items.push({
      active: false, kind: KIND_POLLEN, x: 0, y: 0, vx: 0, vy: 0,
      radius: 0, phase: 0, swayAmp: 0, swayFreq: 0, hunter: false, grazed: false,
    });
  }
  const particles = [];
  for (let index = 0; index < 120; index += 1) {
    particles.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, size: 2, color: 0 });
  }
  const state = {
    player, items, particles,
    score: 0, combo: 1, bestCombo: 1, lives: LIVES, wave: 1, elapsed: 0,
    pollenCollected: 0, wispsCleared: 0, grazes: 0, flare: 0,
    flareFlash: 0, shake: 0, deathReason: '',
    pollenTimer: POLLEN.interval, wispTimer: WISP.interval, petalTimer: MOONPETAL.interval,
    waveAnnounce: 0,
  };

  function reset() {
    player.x = FIELD.width / 2;
    player.y = FIELD.groundY - 90;
    player.invulnerable = 0;
    player.wingPhase = 0;
    for (const item of items) item.active = false;
    for (const p of particles) p.active = false;
    state.score = 0;
    state.combo = 1;
    state.bestCombo = 1;
    state.lives = LIVES;
    state.wave = 1;
    state.elapsed = 0;
    state.pollenCollected = 0;
    state.wispsCleared = 0;
    state.grazes = 0;
    state.flare = 0;
    state.flareFlash = 0;
    state.shake = 0;
    state.deathReason = '';
    state.pollenTimer = POLLEN.interval;
    state.wispTimer = WISP.interval;
    state.petalTimer = MOONPETAL.interval;
    state.waveAnnounce = 0;
  }

  function freeItem() {
    for (let index = 0; index < items.length; index += 1) {
      if (!items[index].active) return items[index];
    }
    return null;
  }

  function freeParticle() {
    for (let index = 0; index < particles.length; index += 1) {
      if (!particles[index].active) return particles[index];
    }
    return null;
  }

  function burst(x, y, count, color, speed) {
    for (let index = 0; index < count; index += 1) {
      const p = freeParticle();
      if (p === null) return;
      const angle = random() * Math.PI * 2;
      const v = speed * (0.4 + random() * 0.8);
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * v;
      p.vy = Math.sin(angle) * v - 20;
      p.maxLife = 0.5 + random() * 0.5;
      p.life = p.maxLife;
      p.size = 2 + random() * 3;
      p.color = color;
    }
  }

  function waveOf(elapsed) {
    return Math.min(MAX_WAVE, 1 + Math.floor(elapsed / WAVE_SECONDS));
  }

  function pollenInterval() {
    return Math.max(POLLEN.minInterval, POLLEN.interval * POLLEN.intervalPerWave ** (state.wave - 1));
  }

  function wispInterval() {
    return Math.max(WISP.minInterval, WISP.interval * WISP.intervalPerWave ** (state.wave - 1));
  }

  function spawnPollen(pattern) {
    if (pattern === 'stream') {
      const x = 40 + random() * (FIELD.width - 80);
      const count = 3 + Math.floor(random() * 3);
      for (let i = 0; i < count; i += 1) {
        const item = freeItem();
        if (item === null) return;
        item.active = true;
        item.kind = KIND_POLLEN;
        item.x = x + (random() - 0.5) * 24;
        item.y = -20 - i * 34;
        item.vx = 0;
        item.vy = POLLEN.baseSpeed + POLLEN.speedPerWave * (state.wave - 1);
        item.radius = POLLEN.radius;
        item.phase = random() * Math.PI * 2;
        item.swayAmp = 14 + random() * 22;
        item.swayFreq = 1 + random() * 1.4;
        item.hunter = false;
        item.grazed = false;
      }
      return;
    }
    if (pattern === 'arc') {
      const cx = 120 + random() * (FIELD.width - 240);
      for (let i = 0; i < 5; i += 1) {
        const item = freeItem();
        if (item === null) return;
        const t = (i / 4) * Math.PI;
        item.active = true;
        item.kind = KIND_POLLEN;
        item.x = cx + Math.cos(t) * 130;
        item.y = -20 - Math.sin(t) * 46;
        item.vx = 0;
        item.vy = POLLEN.baseSpeed + POLLEN.speedPerWave * (state.wave - 1);
        item.radius = POLLEN.radius;
        item.phase = random() * Math.PI * 2;
        item.swayAmp = 12 + random() * 16;
        item.swayFreq = 1 + random();
        item.hunter = false;
        item.grazed = false;
      }
      return;
    }
    const item = freeItem();
    if (item === null) return;
    item.active = true;
    item.kind = KIND_POLLEN;
    item.x = 30 + random() * (FIELD.width - 60);
    item.y = -20;
    item.vx = 0;
    item.vy = POLLEN.baseSpeed + POLLEN.speedPerWave * (state.wave - 1);
    item.radius = POLLEN.radius;
    item.phase = random() * Math.PI * 2;
    item.swayAmp = 14 + random() * 22;
    item.swayFreq = 1 + random() * 1.4;
    item.hunter = false;
    item.grazed = false;
  }

  function spawnWisp() {
    const item = freeItem();
    if (item === null) return;
    const hunter = state.wave >= WISP.hunterFromWave && random() < 0.35 + state.wave * 0.03;
    item.active = true;
    item.kind = KIND_WISP;
    item.x = 30 + random() * (FIELD.width - 60);
    item.y = -24;
    item.vx = 0;
    item.vy = WISP.baseSpeed + WISP.speedPerWave * (state.wave - 1) + random() * 20;
    item.radius = WISP.radius;
    item.phase = random() * Math.PI * 2;
    item.swayAmp = hunter ? 0 : 26 + random() * 30;
    item.swayFreq = 0.8 + random();
    item.hunter = hunter;
    item.grazed = false;
  }

  function spawnPetal() {
    const item = freeItem();
    if (item === null) return;
    item.active = true;
    item.kind = KIND_PETAL;
    item.x = 40 + random() * (FIELD.width - 80);
    item.y = -24;
    item.vx = 0;
    item.vy = MOONPETAL.speed;
    item.radius = MOONPETAL.radius;
    item.phase = random() * Math.PI * 2;
    item.swayAmp = 30;
    item.swayFreq = 0.9;
    item.hunter = false;
    item.grazed = false;
  }

  /**
   * One fixed step. `move` is {x, y} normalized, or null for no steering.
   * With `harmless` set (the title screen's backdrop) things fall but nothing
   * touches the player and nothing scores. `flare` unleashes the flare when
   * the meter is full.
   */
  function step(dt, move, harmless, flare) {
    let events = 0;
    state.elapsed += dt;
    const wave = waveOf(state.elapsed);
    if (wave !== state.wave) {
      state.wave = wave;
      state.waveAnnounce = 2.2;
      events |= EVENT_WAVE;
    }
    if (state.waveAnnounce > 0) state.waveAnnounce -= dt;
    if (state.flareFlash > 0) state.flareFlash -= dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.4);
    if (player.invulnerable > 0) player.invulnerable -= dt;
    player.wingPhase += dt * 26;

    if (move && (move.x !== 0 || move.y !== 0)) {
      player.x = Math.min(
        FIELD.width - player.radius - 6,
        Math.max(player.radius + 6, player.x + move.x * PLAYER.speed * dt),
      );
      player.y = Math.min(
        FIELD.groundY - player.radius - 4,
        Math.max(70, player.y + move.y * PLAYER.speed * dt),
      );
    }

    if (flare && state.flare >= 100 && !harmless) {
      let cleared = 0;
      for (const item of items) {
        if (item.active && item.kind === KIND_WISP) {
          burst(item.x, item.y, 6, 2, 130);
          item.active = false;
          cleared += 1;
        }
      }
      if (cleared > 0) {
        state.score += cleared * FLARE.killPoints;
        state.wispsCleared += cleared;
      }
      state.flare = 0;
      state.flareFlash = FLARE.flashSeconds;
      state.shake = 0.5;
      burst(player.x, player.y, 26, 1, 260);
      events |= EVENT_FLARE;
    }

    // Spawning.
    state.pollenTimer -= dt;
    if (state.pollenTimer <= 0) {
      state.pollenTimer += pollenInterval();
      const roll = random();
      spawnPollen(roll < 0.45 ? 'stream' : roll < 0.7 ? 'arc' : 'single');
    }
    state.wispTimer -= dt;
    if (state.wispTimer <= 0) {
      state.wispTimer += wispInterval();
      spawnWisp();
      if (state.wave >= 5 && random() < 0.4) spawnWisp();
    }
    state.petalTimer -= dt;
    if (state.petalTimer <= 0) {
      state.petalTimer += MOONPETAL.interval;
      spawnPetal();
    }

    // Movement, grazing, collisions.
    for (const item of items) {
      if (!item.active) continue;
      const sway = Math.sin(state.elapsed * item.swayFreq + item.phase) * item.swayAmp * dt;
      if (item.kind === KIND_WISP && item.hunter && !harmless) {
        const dx = player.x - item.x;
        const dy = player.y - item.y;
        const d = Math.hypot(dx, dy) || 1;
        item.x += (dx / d) * WISP.hunterSteer * dt + sway;
        item.y += (dy / d) * WISP.hunterSteer * 0.4 * dt + item.vy * dt;
      } else {
        item.x += sway;
        item.y += item.vy * dt;
      }
      item.x = Math.min(FIELD.width - 10, Math.max(10, item.x));

      const d = distance(item.x, item.y, player.x, player.y);
      if (item.kind === KIND_WISP) {
        if (!harmless && !item.grazed && d < WISP.grazeDistance && d >= player.radius + item.radius) {
          item.grazed = true;
          state.flare = Math.min(100, state.flare + WISP.flarePerGraze);
          state.grazes += 1;
          state.score += 5;
          burst(item.x, item.y, 4, 2, 70);
          events |= EVENT_GRAZE;
        }
        if (!harmless && player.invulnerable <= 0 && d < player.radius + item.radius - 2) {
          item.active = false;
          burst(player.x, player.y, 18, 2, 200);
          state.lives -= 1;
          state.combo = 1;
          player.invulnerable = PLAYER.invulnerableSeconds;
          state.shake = 1;
          events |= EVENT_HIT;
          if (state.lives <= 0) {
            state.deathReason = 'A wisp caught you in the dark.';
            events |= EVENT_OVER;
          }
        }
        if (item.y > FIELD.height + 30) item.active = false;
        continue;
      }
      if (!harmless && d < player.radius + item.radius) {
        const points = (item.kind === KIND_PETAL ? MOONPETAL.points : POLLEN.points) * state.combo;
        state.score += points;
        if (item.kind === KIND_PETAL) {
          state.flare = Math.min(100, state.flare + WISP.flarePerPetal);
          events |= EVENT_PETAL;
        } else {
          state.pollenCollected += 1;
          events |= EVENT_COLLECT;
        }
        if (state.combo < POLLEN.comboCap) state.combo += 1;
        if (state.combo > state.bestCombo) state.bestCombo = state.combo;
        burst(item.x, item.y, item.kind === KIND_PETAL ? 14 : 7, item.kind === KIND_PETAL ? 3 : 0, 120);
        item.active = false;
        continue;
      }
      if (item.y > FIELD.groundY + 24) {
        if (item.kind === KIND_POLLEN && !harmless && state.combo > 1) {
          state.combo = 1;
          events |= EVENT_COMBO_LOST;
        }
        item.active = false;
      }
    }

    for (const p of particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 60 * dt;
    }
    return events;
  }

  reset();
  return { state, reset, step };
}

export { PARTICLE_COLORS };

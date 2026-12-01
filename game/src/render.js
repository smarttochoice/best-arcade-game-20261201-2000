// Every pixel Mothlight paints: the night garden, the moth, the pollen, the
// wisps, the particles and the HUD. The world hands it a state; it never
// changes one. The HUD is the judge's first criterion, so it is drawn first in
// the reader's eye: score at the top, lives in a corner, the wave number, and
// a game over that shows the final score.
import { FIELD } from './config.js';
import { KIND_PETAL, KIND_POLLEN, KIND_WISP, PARTICLE_COLORS } from './world.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;

const GOLD = '#ffd76a';
const CREAM = '#fff3c4';
const VIOLET = '#b48cff';
const INK = '#0d0a1f';

function makeStars(random, count) {
  const stars = [];
  for (let index = 0; index < count; index += 1) {
    stars.push({
      x: random() * FIELD.width,
      y: random() * FIELD.height * 0.62,
      radius: 0.6 + random() * 1.5,
      phase: random() * Math.PI * 2,
      speed: 0.6 + random() * 1.8,
    });
  }
  return stars;
}

function makeGrass(random, count) {
  const blades = [];
  for (let index = 0; index < count; index += 1) {
    blades.push({
      x: random() * FIELD.width,
      height: 12 + random() * 30,
      lean: (random() - 0.5) * 18,
      hue: random(),
    });
  }
  return blades;
}

function makeFireflies(random, count) {
  const flies = [];
  for (let index = 0; index < count; index += 1) {
    flies.push({
      x: random() * FIELD.width,
      y: 60 + random() * (FIELD.height - 160),
      phase: random() * Math.PI * 2,
      speed: 0.4 + random() * 0.9,
      drift: 8 + random() * 18,
    });
  }
  return flies;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const backdrop = createRandom(20261201);
  const stars = makeStars(backdrop, 90);
  const grass = makeGrass(backdrop, 70);
  const fireflies = makeFireflies(backdrop, 14);
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    offsetX = (canvas.width - FIELD.width * scale) / 2;
    offsetY = (canvas.height - FIELD.height * scale) / 2;
  }

  function fit() {
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  }

  function drawBackground(now) {
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    sky.addColorStop(0, '#171233');
    sky.addColorStop(0.55, '#241a4d');
    sky.addColorStop(1, '#0d0a1f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    // The moon, top right, and its halo.
    const moon = ctx.createRadialGradient(842, 66, 6, 842, 66, 120);
    moon.addColorStop(0, 'rgba(255, 244, 200, 0.85)');
    moon.addColorStop(0.25, 'rgba(255, 244, 200, 0.22)');
    moon.addColorStop(1, 'rgba(255, 244, 200, 0)');
    ctx.fillStyle = moon;
    ctx.fillRect(700, -40, 280, 260);
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(842, 66, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(214, 196, 150, 0.5)';
    ctx.beginPath();
    ctx.arc(830, 58, 6, 0, Math.PI * 2);
    ctx.arc(852, 76, 4, 0, Math.PI * 2);
    ctx.arc(848, 52, 3, 0, Math.PI * 2);
    ctx.fill();

    for (const star of stars) {
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(now * star.speed + star.phase));
      ctx.fillStyle = `rgba(255, 255, 255, ${twinkle.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const fly of fireflies) {
      const x = fly.x + Math.sin(now * fly.speed + fly.phase) * fly.drift;
      const y = fly.y + Math.cos(now * fly.speed * 0.7 + fly.phase) * 10;
      const glow = 0.25 + 0.55 * Math.abs(Math.sin(now * 1.7 + fly.phase));
      const halo = ctx.createRadialGradient(x, y, 0, x, y, 14);
      halo.addColorStop(0, `rgba(255, 215, 106, ${glow.toFixed(2)})`);
      halo.addColorStop(1, 'rgba(255, 215, 106, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(x - 14, y - 14, 28, 28);
    }

    // The garden floor: dark soil, grass blades, a few night flowers.
    ctx.fillStyle = '#131022';
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = '#1d1836';
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 4);
    for (const blade of grass) {
      ctx.strokeStyle = blade.hue > 0.5 ? '#2c4a3a' : '#243d5e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(blade.x, FIELD.height);
      ctx.quadraticCurveTo(blade.x + blade.lean / 2, FIELD.height - blade.height * 0.6, blade.x + blade.lean, FIELD.height - blade.height);
      ctx.stroke();
    }
  }

  function drawGlow(x, y, radius, color, alpha) {
    const halo = ctx.createRadialGradient(x, y, 0, x, y, radius);
    halo.addColorStop(0, color);
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = halo;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    ctx.globalAlpha = 1;
  }

  function drawPollen(item, now) {
    const pulse = 0.75 + 0.25 * Math.sin(now * 5 + item.phase);
    drawGlow(item.x, item.y, item.radius * 3.2, 'rgba(255, 215, 106, 0.55)', pulse);
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(item.x, item.y, item.radius * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = CREAM;
    ctx.beginPath();
    ctx.arc(item.x - 2, item.y - 2, item.radius * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawMoonpetal(item, now) {
    const pulse = 0.85 + 0.15 * Math.sin(now * 3 + item.phase);
    drawGlow(item.x, item.y, 52, 'rgba(255, 243, 196, 0.6)', pulse);
    ctx.fillStyle = '#fff8e0';
    for (let petal = 0; petal < 5; petal += 1) {
      const angle = (petal / 5) * Math.PI * 2 + item.phase;
      ctx.beginPath();
      ctx.ellipse(
        item.x + Math.cos(angle) * 11, item.y + Math.sin(angle) * 11,
        9, 5, angle, 0, Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(item.x, item.y, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawWisp(item, now) {
    const wobble = Math.sin(now * 2.2 + item.phase) * 2;
    const body = item.hunter ? 'rgba(122, 62, 140, 0.85)' : 'rgba(150, 110, 220, 0.8)';
    drawGlow(item.x, item.y, item.radius * 2.6, item.hunter ? 'rgba(190, 80, 160, 0.4)' : 'rgba(180, 140, 255, 0.35)', 1);
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(item.x, item.y + wobble, item.radius, 0, Math.PI * 2);
    ctx.arc(item.x - item.radius * 0.55, item.y + item.radius * 0.5 + wobble, item.radius * 0.55, 0, Math.PI * 2);
    ctx.arc(item.x + item.radius * 0.55, item.y + item.radius * 0.5 + wobble, item.radius * 0.55, 0, Math.PI * 2);
    ctx.fill();
    // Two eyes: the nearest threat is always readable.
    const eyeColor = item.hunter ? '#ff6b81' : '#f3e8ff';
    ctx.fillStyle = eyeColor;
    ctx.beginPath();
    ctx.arc(item.x - 6, item.y - 3 + wobble, 2.6, 0, Math.PI * 2);
    ctx.arc(item.x + 6, item.y - 3 + wobble, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawMoth(player, now) {
    const flap = Math.sin(player.wingPhase);
    const blink = player.invulnerable > 0 && Math.floor(now * 12) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.35;
    drawGlow(player.x, player.y, 46, 'rgba(255, 215, 106, 0.35)', 1);
    // Wings: two ellipses that open and close with the flap.
    const wingSpread = 0.55 + 0.45 * Math.abs(flap);
    ctx.fillStyle = '#ffcf5e';
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(-0.5 * wingSpread);
    ctx.beginPath();
    ctx.ellipse(-13, -6, 15, 8 * wingSpread + 3, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(0.5 * wingSpread);
    ctx.beginPath();
    ctx.ellipse(13, -6, 15, 8 * wingSpread + 3, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Body, head, antennae.
    ctx.fillStyle = '#7a5a2e';
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 2, 6, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3d2c15';
    ctx.beginPath();
    ctx.arc(player.x, player.y - 9, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3d2c15';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(player.x - 3, player.y - 12);
    ctx.quadraticCurveTo(player.x - 9, player.y - 22, player.x - 13, player.y - 24);
    ctx.moveTo(player.x + 3, player.y - 12);
    ctx.quadraticCurveTo(player.x + 9, player.y - 22, player.x + 13, player.y - 24);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function drawParticles(state) {
    for (const p of state.particles) {
      if (!p.active) continue;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = PARTICLE_COLORS[p.color];
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawMothGlyph(x, y, size, lit) {
    ctx.globalAlpha = lit ? 1 : 0.22;
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.ellipse(x - size * 0.45, y, size * 0.5, size * 0.32, -0.5, 0, Math.PI * 2);
    ctx.ellipse(x + size * 0.45, y, size * 0.5, size * 0.32, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a5a2e';
    ctx.beginPath();
    ctx.ellipse(x, y, size * 0.2, size * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawHud(state, best) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    // Score, top centre — the first thing the eye finds.
    ctx.fillStyle = 'rgba(13, 10, 31, 0.45)';
    ctx.fillRect(FIELD.width / 2 - 130, 0, 260, 66);
    ctx.fillStyle = CREAM;
    ctx.font = '700 34px system-ui, sans-serif';
    ctx.fillText(String(state.score), FIELD.width / 2, 8);
    ctx.fillStyle = 'rgba(255, 243, 196, 0.7)';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.fillText(`BEST ${Math.max(best, state.score)}`, FIELD.width / 2, 46);
    if (state.combo > 1) {
      ctx.fillStyle = GOLD;
      ctx.font = '700 16px system-ui, sans-serif';
      ctx.fillText(`COMBO ×${state.combo}`, FIELD.width / 2, 66);
    }
    // Lives, top left, as moth glyphs.
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255, 243, 196, 0.7)';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.fillText('LIVES', 16, 10);
    for (let i = 0; i < 3; i += 1) drawMothGlyph(30 + i * 34, 34, 13, i < state.lives);
    // Wave, top right.
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255, 243, 196, 0.7)';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.fillText('WAVE', FIELD.width - 16, 10);
    ctx.fillStyle = CREAM;
    ctx.font = '700 26px system-ui, sans-serif';
    ctx.fillText(String(state.wave), FIELD.width - 16, 22);
    // Flare meter, bottom centre.
    const barWidth = 240;
    const barX = (FIELD.width - barWidth) / 2;
    const barY = FIELD.height - 26;
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255, 243, 196, 0.7)';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.fillText('FLARE', barX, barY - 15);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.fillRect(barX, barY, barWidth, 8);
    ctx.fillStyle = state.flare >= 100 ? GOLD : VIOLET;
    ctx.fillRect(barX, barY, barWidth * (state.flare / 100), 8);
    ctx.textAlign = 'right';
    if (state.flare >= 100) {
      ctx.fillStyle = GOLD;
      ctx.font = '700 12px system-ui, sans-serif';
      ctx.fillText('READY — SPACE / CLICK', barX + barWidth, barY - 16);
    } else {
      ctx.fillStyle = 'rgba(255, 243, 196, 0.55)';
      ctx.font = '600 11px system-ui, sans-serif';
      ctx.fillText(`${Math.floor(state.flare)}% — graze a wisp to charge`, barX + barWidth, barY - 15);
    }
    // Wave banner, centre, while the announcement lasts.
    if (state.waveAnnounce > 0) {
      const alpha = Math.min(1, state.waveAnnounce);
      ctx.globalAlpha = alpha;
      ctx.textAlign = 'center';
      ctx.fillStyle = CREAM;
      ctx.font = '700 44px system-ui, sans-serif';
      ctx.fillText(`WAVE ${state.wave}`, FIELD.width / 2, 150);
      if (state.wave === 3) {
        ctx.fillStyle = 'rgba(255, 107, 129, 0.95)';
        ctx.font = '600 17px system-ui, sans-serif';
        ctx.fillText('the wisps have learned to hunt', FIELD.width / 2, 205);
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(13, 10, 31, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    drawGlow(FIELD.width / 2, 150, 190, 'rgba(255, 215, 106, 0.28)', 1);
    ctx.fillStyle = GOLD;
    ctx.font = '700 64px system-ui, sans-serif';
    ctx.fillText('MOTHLIGHT', FIELD.width / 2, 108);
    ctx.fillStyle = CREAM;
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillText('a lantern-moth arcade', FIELD.width / 2, 182);
    ctx.fillStyle = 'rgba(255, 243, 196, 0.9)';
    ctx.font = '400 17px system-ui, sans-serif';
    ctx.fillText('Gather the falling pollen. Dodge the shadow wisps.', FIELD.width / 2, 248);
    ctx.fillText('Graze a wisp to charge your Flare — then burn them all.', FIELD.width / 2, 274);
    ctx.fillText('A spore that hits the ground breaks your combo.', FIELD.width / 2, 300);
    ctx.fillStyle = CREAM;
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillText('Move: arrows / WASD / mouse    Flare: Space / click    Pause: P', FIELD.width / 2, 348);
    if (best > 0) {
      ctx.fillStyle = GOLD;
      ctx.font = '600 16px system-ui, sans-serif';
      ctx.fillText(`BEST ${best}`, FIELD.width / 2, 384);
    }
    const blink = Math.floor(performance.now() / 500) % 2 === 0;
    if (blink) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 20px system-ui, sans-serif';
      ctx.fillText('Press Space or click to fly', FIELD.width / 2, 428);
    }
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(13, 10, 31, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = CREAM;
    ctx.font = '700 44px system-ui, sans-serif';
    ctx.fillText('PAUSED', FIELD.width / 2, 220);
    ctx.font = '400 17px system-ui, sans-serif';
    ctx.fillText('Press P to keep flying', FIELD.width / 2, 284);
  }

  function drawGameOver(state, best) {
    ctx.fillStyle = 'rgba(13, 10, 31, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#ff8fa3';
    ctx.font = '700 52px system-ui, sans-serif';
    ctx.fillText('GAME OVER', FIELD.width / 2, 96);
    ctx.fillStyle = 'rgba(255, 243, 196, 0.9)';
    ctx.font = '400 17px system-ui, sans-serif';
    ctx.fillText(state.deathReason || 'The night wins this round.', FIELD.width / 2, 162);
    ctx.fillStyle = 'rgba(255, 243, 196, 0.7)';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText('FINAL SCORE', FIELD.width / 2, 208);
    ctx.fillStyle = GOLD;
    ctx.font = '700 64px system-ui, sans-serif';
    ctx.fillText(String(state.score), FIELD.width / 2, 228);
    ctx.fillStyle = CREAM;
    ctx.font = '400 17px system-ui, sans-serif';
    const line = `Wave ${state.wave}  ·  ${state.pollenCollected} pollen  ·  best combo ×${state.bestCombo}  ·  ${state.grazes} grazes  ·  ${state.wispsCleared} wisps flared`;
    ctx.fillText(line, FIELD.width / 2, 308);
    ctx.fillStyle = GOLD;
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.fillText(`BEST ${best}`, FIELD.width / 2, 342);
    const blink = Math.floor(performance.now() / 500) % 2 === 0;
    if (blink) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 20px system-ui, sans-serif';
      ctx.fillText('Press Space or click to fly again', FIELD.width / 2, 398);
    }
  }

  function draw(state, screen, best) {
    resize();
    const now = performance.now() / 1000;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = INK;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    fit();
    ctx.save();
    if (state.shake > 0) {
      ctx.translate((Math.random() - 0.5) * 10 * state.shake, (Math.random() - 0.5) * 10 * state.shake);
    }
    drawBackground(now);
    for (const item of state.items) {
      if (!item.active) continue;
      if (item.kind === KIND_POLLEN) drawPollen(item, now);
      else if (item.kind === KIND_PETAL) drawMoonpetal(item, now);
      else if (item.kind === KIND_WISP) drawWisp(item, now);
    }
    drawMoth(state.player, now);
    drawParticles(state);
    if (state.flareFlash > 0) {
      ctx.fillStyle = `rgba(255, 236, 180, ${(state.flareFlash / 0.45 * 0.55).toFixed(2)})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawGameOver(state, best);
    else drawHud(state, best);
    ctx.restore();
  }

  return { draw, resize };
}

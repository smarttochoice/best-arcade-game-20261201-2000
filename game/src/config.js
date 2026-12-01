// Mothlight's numbers: the field, the moth, the pollen, the wisps, the waves.
// One place for every tunable, so a tuning round edits this file and nothing else.
export const FIELD = {
  width: 960,
  height: 540,
  groundY: 508, // the garden floor the moth never crosses
};

export const STEP = 1 / 60;
export const LIVES = 3;
export const BEST_KEY = 'mothlight.best';

/** A wave lasts this long; wave n starts at (n - 1) * WAVE_SECONDS. */
export const WAVE_SECONDS = 20;
/** Highest wave the spawn tables describe; beyond it the tables stay at max. */
export const MAX_WAVE = 12;

export const PLAYER = {
  radius: 15,
  speed: 360, // px/s, keyboard
  mouseSpeed: 520, // px/s, easing toward the mouse
  invulnerableSeconds: 2,
};

export const POLLEN = {
  radius: 8,
  baseSpeed: 70,
  speedPerWave: 6,
  /** Seconds between spawns at wave 1; shrinks per wave to the floor. */
  interval: 0.55,
  intervalPerWave: 0.92,
  minInterval: 0.22,
  points: 10,
  /** A spore that falls past the floor breaks the combo. */
  comboCap: 8,
};

export const MOONPETAL = {
  radius: 14,
  points: 50,
  /** Seconds between moonpetal appearances. */
  interval: 16,
  speed: 55,
};

export const WISP = {
  radius: 16,
  baseSpeed: 62,
  speedPerWave: 7,
  interval: 1.5,
  intervalPerWave: 0.9,
  minInterval: 0.55,
  /** Hunters (wave 3+) steer toward the moth this fast, px/s. */
  hunterSteer: 55,
  hunterFromWave: 3,
  /** A graze is a pass inside this distance that never touches. */
  grazeDistance: 52,
  flarePerGraze: 25,
  flarePerPetal: 20,
  flarePerKill: 25,
};

export const FLARE = {
  /** Points per wisp a flare clears. */
  killPoints: 25,
  /** How long the flare flash lingers on screen, seconds. */
  flashSeconds: 0.45,
};

export const POOL_SIZE = 220;

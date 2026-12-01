// Synthesized sound effects, no assets: a tiny WebAudio helper. The first user
// gesture creates the context (browsers demand one); before that every call is
// a no-op. M toggles mute.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context !== null) return context;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      return null;
    }
    return context;
  }

  function tone(frequency, duration, type, volume, slideTo) {
    const ctx = ensure();
    if (ctx === null || muted) return;
    try {
      if (ctx.state === 'suspended') void ctx.resume();
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
      if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start();
      oscillator.stop(ctx.currentTime + duration + 0.02);
    } catch {
      // Sound is garnish: a failure here never breaks the game.
    }
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    /** Pitch climbs with the combo, so a streak sounds like a streak. */
    collect(combo) {
      const base = 520 + Math.min(combo, 8) * 55;
      tone(base, 0.09, 'sine', 0.12, base * 1.5);
    },
    petal() {
      tone(660, 0.12, 'sine', 0.12, 990);
      tone(990, 0.16, 'sine', 0.08, 1320);
    },
    graze() {
      tone(1400, 0.08, 'triangle', 0.05, 1900);
    },
    hit() {
      tone(160, 0.28, 'sawtooth', 0.16, 55);
    },
    flare() {
      tone(392, 0.18, 'sine', 0.14, 784);
      tone(523, 0.18, 'sine', 0.12, 1046);
      tone(784, 0.3, 'sine', 0.1, 1568);
    },
    wave() {
      tone(587, 0.14, 'triangle', 0.1, 880);
    },
    over() {
      tone(330, 0.3, 'triangle', 0.12, 220);
      tone(220, 0.5, 'triangle', 0.1, 110);
    },
  };
}

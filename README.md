# Mothlight — a lantern-moth arcade

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/smarttochoice/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/smarttochoice/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

A complete, original arcade game that plays offline in a desktop browser from static files. You are a lantern-moth in a night garden: gather the golden pollen drifting down, dodge the shadow wisps that hunt in the dark, and graze a wisp — skim past it without touching — to charge your Flare, then burn every wisp on screen. A spore that hits the ground breaks your combo; a moonpetal is worth fifty times it.

- **World**: a night garden under a full moon — twinkling stars, drifting fireflies, grass and night flowers, all drawn in code.
- **Risk pays**: pollen scores ×combo (up to ×8); grazing a wisp charges the Flare meter and pays 5 points; a full Flare clears every wisp for 25 points each. Chasing pollen near a wisp is how big scores happen.
- **Escalation**: a new wave every 20 seconds — faster falls, tighter spawns, and from wave 3 the wisps learn to hunt you; from wave 5 they come in streams.
- **Win / lose**: there is no final wave — survive as long as you can. Three lives; a hit costs one and two seconds of shimmering invulnerability; the game over screen shows the final score, the wave reached, pollen gathered, best combo, grazes and wisps flared.
- **Presentation**: title screen with a living backdrop, pause, game-over and instant restart, floating particles, screen shake, synthesized sound effects (M to mute), and a best score kept in the browser. All art is drawn in code and all sound is synthesized — no assets, no network requests.

## Run it

```sh
node serve.ts            # serves game/ on http://localhost:8080
```

Open http://localhost:8080, press Space (or click) to fly.

## How to play

| Action | Key / mouse |
|---|---|
| Move | Arrow keys / WASD, or steer with the mouse |
| Flare (when the meter is full) | Space or click |
| Pause / mute | P / M |

- Pollen: 10 points × combo. Combo climbs with every spore in a row, up to ×8 — and resets to ×1 when a spore hits the ground.
- Wisps: touching one costs a life. Skimming past one (a graze) charges the Flare by 25 and pays 5 points.
- Moonpetal: a rare white flower worth 50 × combo, and it charges the Flare by 20.
- Flare: at 100%, Space or click clears every wisp on screen for 25 points each.
- Waves: every 20 seconds the garden gets faster and meaner. Hunters arrive at wave 3.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=smarttochoice&utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>

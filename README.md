[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/afox63375-maker/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/afox63375-maker/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — the bedtime puzzle that dims you to sleep

An original, playable web game built for the make.fun bounty
[u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).
Referral code: `1hh4a8y6`.

One slow rotating puzzle: turn the Moon Dial — a ring of soft stars
around a warm moon — with the arrow keys or by dragging, and settle
three constellations (the Cradle, the Lantern, the Lullaby Bird) onto
their guide marks, one after another. Each settled constellation dims
the night one step and quiets the soft WebAudio pad one step. After
the third, a short breathing cue closes the session: the moon slowly
expands and contracts for three slow breaths, then a quiet
"good night". No score, no timer, no fail state, no fast action —
just a calm wind-down.

## Run it

Serve `game/` with any static server and open `game/index.html` in
desktop Chrome. For example:

```sh
node serve.ts
# then open http://localhost:8080
```

No install, no network, no external assets: every script, sound and
image is a file under `game/` (sounds are generated with WebAudio).

## Layout

- `game/index.html` — the page and canvas
- `game/src/config.js` — palette, timings, puzzle definition
- `game/src/random.js` — seeded RNG (deterministic night sky)
- `game/src/input.js` — keyboard + mouse drag rotation
- `game/src/world.js` — puzzle state: rotation, alignments, dim progress
- `game/src/audio.js` — WebAudio pad + settle chime, fades with progress
- `game/src/render.js` — canvas drawing: moon dial, stars, dim overlay, breathing cue
- `game/src/shots.js` — `?shot=` scenes for the screenshots
- `game/src/main.js` — boot + game loop
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to
  `/output` and writes `/output/dossier.json` via `vendor/makefun-game.ts`

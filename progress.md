# Lullock — progress

**Bounty:** u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95 ($2, deadline 2026-11-30T15:00Z)
**Status:** BUILD COMPLETE, verified locally. Ready for the parent to do git/GitHub/bundle/check/submit. Nothing submitted.

## Kit
- RULES.txt (342 lines) + competition.yaml read in full. Program/v1, judged-artifact template, gate = house best-game-01 caps.
- Opens 2026-11-28T22:49:07Z; this session began after the opening.

## The game — "Lullock"
Original 2D-canvas bedtime puzzle, all code written in this session, no library, no network requests, no external assets. Static files under `game/` (36,179 bytes, 9 files).

- One slow rotating puzzle: a "Moon Dial" — a ring of soft stars around a warm moon. The player turns the dial with ←/→ (gentle eased pace, max 0.45 rad/s) or by dragging the ring, to settle 3 constellations onto their gold guide marks, one after another: the Cradle (top), the Lantern (low right), the Lullaby Bird (low left). A chevron on the dial shows which way to turn.
- Each constellation settles only when it sits within 0.055 rad of its guides and the dial is nearly still, held for 0.8 s — then it glides from the ring into the sky in gold, a soft chime sounds, and the scene dims one step (0 → 0.22 → 0.42 → 0.60 overlay) while the pad volume fades (1.0 → 0.72 → 0.5 → 0.32). Both glide smoothly, never jump.
- After the 3rd: a 1.5 s quiet pause, then the breathing cue — the moon slowly expands/contracts for 3 slow breaths (4 s in, 4 s out each), with "breathe in…" / "breathe out…" and a breathing ring — then a quiet "good night" screen. R restarts.
- No score, no timer, no fail state, no fast action, nothing flashing. Deep indigo/dusk palette with warm moon gold, readable as it darkens.
- Sound: WebAudio only — low sine/triangle pad through a low-pass filter + a soft two-note chime per settle. Starts on first gesture. No audio files.
- Deterministic: seeded mulberry32 (seed 20261130) for all sky stars and fireflies; no Date.now()/Math.random() in game state.

### Source layout (one clear job per file)
| File | Job |
|---|---|
| `game/index.html` | Page + canvas (912 B) |
| `game/src/config.js` | Palette, timings, puzzle definition (3 constellations) |
| `game/src/random.js` | Seeded RNG (mulberry32) |
| `game/src/input.js` | Keyboard + mouse drag rotation, eased dial |
| `game/src/world.js` | Puzzle state: rotation, alignments, dim progress, breathing cue |
| `game/src/audio.js` | WebAudio pad + settle chime, fades with progress |
| `game/src/render.js` | Canvas drawing: moon dial, stars, dim overlay, breathing cue |
| `game/src/shots.js` | `?shot=` scenes: real-rules state for screenshots |
| `game/src/main.js` | Boot + game loop |

### Bugs found and fixed during verification
1. Steering sign backwards in the play-test driver (and a wrong doc comment in world.js): a positive alignment error needs the dial turned LEFT, not right — the ring ran away from its target and wrapped. Fixed the driver and the comment; the in-game chevron was already correct.
2. Favicon 404 logged as a resource error on load — added `<link rel="icon" href="data:,">`; loads clean now.
3. shots.js first duplicated the DIM/VOLUME step tables inline instead of importing them from config.js — fixed to import from the single source of truth.

## Full-session simulation (Node, real puzzle logic)
Sky deterministic across two worlds (identical JSON). Scripted driver: the Cradle settled at 4.9 s, the Lantern at 5.7 s, the Lullaby Bird at 6.5 s → phase `breathing`, dimLevel 3; breathing finished after 25.5 s (1.5 s pause + 3×8 s breaths) → phase `goodnight`, dimAmount 0.600.

## Live play test (headless Chrome via CDP, real ArrowLeft/ArrowRight key events)
Steered the dial to each guide mark and held it still until it settled: all 3 constellations settled, breathing cue ran, phase reached `goodnight`, dimAmount 0.60, ringVelocity 0. **Zero console errors, zero exceptions** (clean re-run after the favicon fix).

## Screenshots (real renders, Playwright headless Chromium, `?shot=` scenes, 1280×800)
| File | Size | Shows |
|---|---|---|
| `screenshots/1-cover.jpg` | 36,596 B | Bright start: moon dial, Cradle near its guides, "settle the Cradle, 1 of 3" |
| `screenshots/2-mid.jpg` | 34,607 B | Cradle settled in gold at top, one step dimmer, Lantern's guides at right, dot 1 gold |
| `screenshots/3-late.jpg` | 32,904 B | Two settled, dimmer still, Bird's guides at left, dots 1–2 gold |
| `screenshots/4-breathe.jpg` | 30,963 B | Dimmest, all three constellations in the sky, breathing ring, "breathe in… · slow breath 1 of 3" |

All JPEG, each ≤ 256 KiB, 1280×800. No console errors on load (checked with `--enable-logging=stderr`). Note: the system Chromium at /opt/meta-chromium refuses to start in this VM ("Hatch WebGL domain policy is required"); the Playwright Chromium in ~/.cache/ms-playwright was used instead.

## Hand-in files
- `main.ts` — written in this session in 2 messages (full write, then a revision adding a success summary), Node 22 stdlib only, copies `game/` + `screenshots/` and writes `dossier.json` via `vendor/makefun-game.ts` (kit copy, sha256-verified unchanged: dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129).
- `vendor/makefun-game.ts` — copied from the kit unchanged (same sha256).
- `LICENSE` — MIT from the kit (SPDX first line).
- `README.md` — 3 make.fun badge lines at top (owner afox63375-maker, repo u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95), referral 1hh4a8y6.
- `prompt.txt` — exactly: `Selesaikan 1persatu`
- `shots.json` — the 4 shot queries.

## Local verification of main.ts
- `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` → exit 0; `out/` holds `dossier.json` (218,616 B, < 1.5 MiB), `game/`, `screenshots/`.
- Dossier text 36,836 B (< 163,840 cap); 4 images, cover index 0.
- Deterministic: two runs → identical dossier sha256 `4cbc98b59b3d34f2bd805dd3619c75614031d4d272ee1d75c4c69187269b6f54`.
- No network references anywhere in `game/` (no http/https/fetch/WebSocket).
- `game/index.html` 912 B (< 1 MiB); `game/` 9 files / 11 entries, 36,179 B (< 48 MiB).

## Notes for the parent (git/GitHub/bundle/check/submit)
- **Do NOT commit `kit/`** (unpacked kit) **or `out/`** (regenerate with main.ts if needed). Commit: `LICENSE`, `README.md`, `game/`, `main.ts`, `prompt.txt`, `screenshots/`, `shots.json`, `vendor/`.
- Repo name for GitHub: `u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95`, owner `afox63375-maker`; About: homepage `https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95`, topic `makefun`, description naming make.fun.
- No git init/commit/push/bundle/check/submit was done in this session, as instructed.
- This session's file: the builder session (see parent's session records).

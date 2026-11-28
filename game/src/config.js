// Lullock configuration: the palette, timings and puzzle definition.
// One slow rotating puzzle: a Moon Dial of soft stars around a moon.
// Three constellations settle, one after another; each one dims the
// scene a step and quiets the sound a step, then a breathing cue ends
// the session. No score, no timer, no fail state, no fast action.

export const LULLOCK_SEED = 20261130;

// Soft, low-contrast dusk palette: deep indigo and warm moon gold.
// It stays readable as the scene darkens because the dim is a smooth
// overlay, never a sudden jump.
export const PALETTE = {
  skyTop: '#232c52',
  skyMid: '#171d3a',
  skyBottom: '#0c1024',
  horizonGlow: '#3a4470',
  hillFar: '#141a33',
  hillNear: '#0e1330',
  moon: '#f2d492',
  moonCore: '#fbf3d3',
  moonHalo: 'rgba(242, 212, 146, 0.20)',
  star: '#e8ecff',
  starWarm: '#ffe9bd',
  firefly: '#ffd9a0',
  ringTrack: 'rgba(232, 236, 255, 0.16)',
  guide: 'rgba(242, 212, 146, 0.55)',
  guideDim: 'rgba(232, 236, 255, 0.22)',
  line: 'rgba(232, 236, 255, 0.35)',
  text: '#e9e4d6',
  textSoft: 'rgba(233, 228, 214, 0.62)',
  textFaint: 'rgba(233, 228, 214, 0.38)',
  dimColour: 'rgba(4, 7, 18, 1)',
};

// How dark the scene gets after each settled constellation (0..1 of
// the dim overlay). The steps are small and even: nothing jumps.
export const DIM_STEPS = [0.0, 0.22, 0.42, 0.60];

// How loud the pad is after each settled constellation (1 = opening).
export const VOLUME_STEPS = [1.0, 0.72, 0.5, 0.32];

// The dial turns gently: this is the fastest it ever spins.
export const MAX_TURN_SPEED = 0.45; // radians per second
export const TURN_ACCEL = 1.1; // radians per second squared
export const TURN_DAMPING = 2.2; // drag settles the dial back to rest

// A constellation settles when it sits close to its guide marks and
// the dial is nearly still, held there for this long.
export const ALIGN_TOLERANCE = 0.055; // radians
export const ALIGN_STILL_SPEED = 0.10; // radians per second
export const ALIGN_DWELL_SECONDS = 0.8;

// The breathing cue: three slow breaths, in and out, then good night.
export const BREATH_IN_SECONDS = 4.0;
export const BREATH_OUT_SECONDS = 4.0;
export const BREATH_COUNT = 3;
export const BREATH_PAUSE_SECONDS = 1.5; // quiet pause before the cue

// The three constellations, in the order they settle. Each one lives
// on the ring at `ringOffset` (its angle on the dial) and must be
// turned until it matches `targetAngle` on the sky. `stars` are the
// constellation's own points, as small offsets (angle, radius) from
// its centre, so the shape travels with the dial and reads as one
// figure when it settles.
export const CONSTELLATIONS = [
  {
    name: 'the Cradle',
    ringOffset: 0.0,
    targetAngle: -Math.PI / 2, // top of the sky
    stars: [
      { da: -0.30, dr: -14 },
      { da: -0.15, dr: 10 },
      { da: 0.0, dr: 22 },
      { da: 0.15, dr: 10 },
      { da: 0.30, dr: -14 },
    ],
  },
  {
    name: 'the Lantern',
    ringOffset: 2.1,
    targetAngle: Math.PI / 6, // low on the right
    stars: [
      { da: 0.0, dr: -26 },
      { da: -0.16, dr: -6 },
      { da: 0.16, dr: -6 },
      { da: -0.10, dr: 16 },
      { da: 0.10, dr: 16 },
      { da: 0.0, dr: 30 },
    ],
  },
  {
    name: 'the Lullaby Bird',
    ringOffset: 4.2,
    targetAngle: (5 * Math.PI) / 6, // low on the left
    stars: [
      { da: -0.34, dr: 6 },
      { da: -0.17, dr: -12 },
      { da: 0.0, dr: 4 },
      { da: 0.17, dr: -12 },
      { da: 0.34, dr: 6 },
      { da: 0.0, dr: 20 },
      { da: 0.0, dr: -22 },
    ],
  },
];

export const RING_RADIUS = 250; // pixels from the moon, at 1280x800
export const MOON_RADIUS = 74;
export const SKY_STAR_COUNT = 64;
export const FIREFLY_COUNT = 14;

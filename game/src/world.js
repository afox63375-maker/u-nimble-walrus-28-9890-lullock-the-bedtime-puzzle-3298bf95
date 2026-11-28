// The puzzle state of Lullock: the dial's rotation, which
// constellations have settled, how far the scene has dimmed, and the
// closing breathing cue. This file holds no drawing and no sound —
// only the rules of the session.

import {
  ALIGN_DWELL_SECONDS,
  ALIGN_STILL_SPEED,
  ALIGN_TOLERANCE,
  BREATH_COUNT,
  BREATH_IN_SECONDS,
  BREATH_OUT_SECONDS,
  BREATH_PAUSE_SECONDS,
  CONSTELLATIONS,
  DIM_STEPS,
  FIREFLY_COUNT,
  LULLOCK_SEED,
  SKY_STAR_COUNT,
  VOLUME_STEPS,
} from './config.js';
import { createSeededRandom, randomRange } from './random.js';

/** Wrap an angle into [-PI, PI). */
export function wrapAngle(angle) {
  let wrapped = angle % (2 * Math.PI);
  if (wrapped >= Math.PI) wrapped -= 2 * Math.PI;
  if (wrapped < -Math.PI) wrapped += 2 * Math.PI;
  return wrapped;
}

/** Build the night sky once, from the seed: sky stars and fireflies. */
export function buildSky() {
  const rng = createSeededRandom(LULLOCK_SEED);
  const skyStars = [];
  for (let i = 0; i < SKY_STAR_COUNT; i++) {
    skyStars.push({
      x: randomRange(rng, 0.02, 0.98),
      y: randomRange(rng, 0.03, 0.72),
      radius: randomRange(rng, 0.7, 2.0),
      twinklePhase: randomRange(rng, 0, 2 * Math.PI),
      twinkleSpeed: randomRange(rng, 0.25, 0.7),
      warm: rng() < 0.3,
    });
  }
  const fireflies = [];
  for (let i = 0; i < FIREFLY_COUNT; i++) {
    fireflies.push({
      x: randomRange(rng, 0.05, 0.95),
      y: randomRange(rng, 0.55, 0.92),
      radius: randomRange(rng, 1.2, 2.4),
      driftPhase: randomRange(rng, 0, 2 * Math.PI),
      driftSpeed: randomRange(rng, 0.10, 0.28),
      driftAmp: randomRange(rng, 6, 18),
    });
  }
  return { skyStars, fireflies };
}

/** A fresh session: dial at rest, nothing settled, night at its brightest. */
export function createWorld() {
  return {
    phase: 'puzzle', // 'puzzle' | 'breathing' | 'goodnight'
    ringAngle: 0,
    ringVelocity: 0,
    settled: [false, false, false],
    settleAnim: [0, 0, 0], // 0 = on the ring, 1 = settled in the sky
    settleFrom: [0, 0, 0], // the dial's angle when each one settled
    activeIndex: 0, // the constellation the guides point at next
    alignDwell: 0,
    dimLevel: 0, // 0..3 settled constellations
    dimAmount: DIM_STEPS[0], // lerped toward the step for dimLevel
    volumeLevel: VOLUME_STEPS[0], // lerped toward the step for dimLevel
    breathTime: 0, // seconds inside the breathing cue
    breathPause: 0,
    sky: buildSky(),
  };
}

/** How far the active constellation is from its guide marks, signed: turning the dial left (negative) shrinks a positive error. */
export function signedAlignmentError(world) {
  const def = CONSTELLATIONS[world.activeIndex];
  if (!def) return null;
  return wrapAngle(world.ringAngle + def.ringOffset - def.targetAngle);
}

/** How far the active constellation is from its guide marks, in radians. */
export function alignmentError(world) {
  const signed = signedAlignmentError(world);
  return signed === null ? null : Math.abs(signed);
}

/** The constellation's stars, in sky angles, at the dial's current turn. */
export function constellationAngles(world, index) {
  const def = CONSTELLATIONS[index];
  return def.stars.map((star) => world.ringAngle + def.ringOffset + star.da);
}

/**
 * Settle a constellation into the sky. `instant` skips the glide (used
 * by the screenshot scenes, which show a real settled state).
 */
export function settleConstellation(world, index, instant) {
  world.settled[index] = true;
  world.settleFrom[index] = world.ringAngle;
  world.settleAnim[index] = instant ? 1 : 0.001;
  world.dimLevel = Math.min(3, world.settled.filter(Boolean).length);
  world.alignDwell = 0;
  const next = world.settled.findIndex((done) => !done);
  world.activeIndex = next === -1 ? world.settled.length - 1 : next;
  if (world.settled.every(Boolean)) {
    world.phase = 'breathing';
    world.breathPause = BREATH_PAUSE_SECONDS;
    world.breathTime = 0;
  }
}

/** Which breath the cue is on (0-based), and whether it is breathing in. */
export function breathState(world) {
  const cycle = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
  const total = BREATH_COUNT * cycle;
  const t = Math.min(world.breathTime, total);
  const breath = Math.floor(t / cycle);
  const inCycle = t - breath * cycle;
  const breathingIn = inCycle < BREATH_IN_SECONDS;
  const phaseT = breathingIn
    ? inCycle / BREATH_IN_SECONDS
    : (inCycle - BREATH_IN_SECONDS) / BREATH_OUT_SECONDS;
  return { breath, breathingIn, phaseT, done: world.breathTime >= total };
}

/**
 * Advance the session by `dt` seconds. `ringDelta` is how far the
 * dial turned this frame and `ringVelocity` how fast it is moving.
 * Returns the name of a constellation that settled this frame, or null.
 */
export function stepWorld(world, ringDelta, ringVelocity, dt) {
  world.ringAngle = wrapAngle(world.ringAngle + ringDelta);
  world.ringVelocity = ringVelocity;

  // The dim and the volume glide toward their step, never jump.
  const dimTarget = DIM_STEPS[world.dimLevel];
  const volumeTarget = VOLUME_STEPS[world.dimLevel];
  const glide = Math.min(1, dt * 0.5);
  world.dimAmount += (dimTarget - world.dimAmount) * glide;
  world.volumeLevel += (volumeTarget - world.volumeLevel) * glide;

  // Settled constellations glide from the ring into the sky.
  for (let i = 0; i < world.settleAnim.length; i++) {
    if (world.settled[i] && world.settleAnim[i] < 1) {
      world.settleAnim[i] = Math.min(1, world.settleAnim[i] + dt / 1.4);
    }
  }

  if (world.phase === 'puzzle') {
    const error = alignmentError(world);
    if (
      error !== null &&
      error < ALIGN_TOLERANCE &&
      Math.abs(ringVelocity) < ALIGN_STILL_SPEED
    ) {
      world.alignDwell += dt;
      if (world.alignDwell >= ALIGN_DWELL_SECONDS) {
        const settledIndex = world.activeIndex;
        settleConstellation(world, settledIndex, false);
        return CONSTELLATIONS[settledIndex].name;
      }
    } else {
      world.alignDwell = 0;
    }
    return null;
  }

  if (world.phase === 'breathing') {
    if (world.breathPause > 0) {
      world.breathPause = Math.max(0, world.breathPause - dt);
      return null;
    }
    world.breathTime += dt;
    if (breathState(world).done) world.phase = 'goodnight';
  }
  return null;
}

/** Start a fresh session, keeping the same night sky. */
export function restartWorld(world) {
  const fresh = createWorld();
  fresh.sky = world.sky;
  Object.assign(world, fresh);
}

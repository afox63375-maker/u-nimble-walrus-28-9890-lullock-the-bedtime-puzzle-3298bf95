// Screenshot scenes for Lullock: each `?shot=` value sets a real
// game state through the same code paths the player uses, so the
// screenshots are honest renders of the session at each stage.
//
//   ?shot=start    — the dial bright, nothing settled yet
//   ?shot=mid      — one constellation settled, the scene one step dimmer
//   ?shot=late     — two settled, the scene two steps dimmer
//   ?shot=breathe  — all three settled, the breathing cue mid-breath

import { CONSTELLATIONS, DIM_STEPS, VOLUME_STEPS } from './config.js';
import { settleConstellation } from './world.js';

/** The shot scenes, in the order shots.json lists them. */
export const SHOT_SCENES = {
  start: { settled: 0, phase: 'puzzle' },
  mid: { settled: 1, phase: 'puzzle' },
  late: { settled: 2, phase: 'puzzle' },
  breathe: { settled: 3, phase: 'breathing' },
};

/**
 * Apply a shot scene to a fresh world. Settled constellations are
 * placed with the same settle call the game uses, and the dim glides
 * straight to its step so the picture shows the real dimmed state.
 */
export function applyShotScene(world, sceneName) {
  const scene = SHOT_SCENES[sceneName];
  if (!scene) return false;
  for (let i = 0; i < scene.settled; i++) {
    settleConstellation(world, i, true);
  }
  if (scene.phase === 'breathing') {
    world.phase = 'breathing';
    world.breathPause = 0;
    // Midway through the first slow breath in, the moon half-grown.
    world.breathTime = 2.0;
  }
  // The dim and volume sit at their step at once: the screenshot is
  // the settled state, not a frame mid-glide.
  world.dimAmount = DIM_STEPS[world.dimLevel];
  world.volumeLevel = VOLUME_STEPS[world.dimLevel];
  return true;
}

/** The constellation names, for the shot scenes' captions. */
export function shotCaption(sceneName) {
  const scene = SHOT_SCENES[sceneName];
  if (!scene) return '';
  if (scene.phase === 'breathing') return 'the breathing cue';
  if (scene.settled === 0) return 'the dial at first light';
  return `${CONSTELLATIONS[scene.settled - 1].name} settled`;
}

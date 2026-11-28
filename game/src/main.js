// Lullock's boot and game loop: wire the canvas, the input, the
// sound and the world together, then turn the dial, frame by frame,
// until the night is quiet and the breathing cue has closed it.

import { createAudio, playSettleChime, setAudioVolume, startAudio } from './audio.js';
import { createInput, stepDialRotation } from './input.js';
import { renderWorld } from './render.js';
import { applyShotScene } from './shots.js';
import { alignmentError, createWorld, restartWorld, signedAlignmentError, stepWorld } from './world.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const ctx = canvas.getContext('2d');

const world = createWorld();
const audio = createAudio();
const input = createInput(canvas, () => {
  const rect = canvas.getBoundingClientRect();
  return { x: rect.width / 2, y: rect.height * 0.52 };
});

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.round(rect.width * dpr));
  canvas.height = Math.max(1, Math.round(rect.height * dpr));
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// A screenshot scene (?shot=start|mid|late|breathe) sets a real game
// state through the same code paths the player uses.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) applyShotScene(world, shot);

// Sound starts on the first gesture, as browsers require.
function wakeAudio() {
  startAudio(audio);
  setAudioVolume(audio, world.volumeLevel);
}
window.addEventListener('keydown', wakeAudio, { once: true });
canvas.addEventListener('pointerdown', wakeAudio, { once: true });

// R begins a fresh session, once the good night has arrived.
window.addEventListener('keydown', (event) => {
  if ((event.key === 'r' || event.key === 'R') && world.phase === 'goodnight') {
    restartWorld(world);
  }
});

let lastTime = performance.now();
let lastVolumeLevel = world.volumeLevel;

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;
  const time = now / 1000;

  const ringDelta = stepDialRotation(input, dt);
  const settledName = stepWorld(world, ringDelta, input.velocity, dt);
  if (settledName) {
    playSettleChime(audio, world.dimLevel - 1);
    statusLine.textContent = `${settledName} settled. The night grows quieter.`;
  }
  if (Math.abs(world.volumeLevel - lastVolumeLevel) > 0.01) {
    setAudioVolume(audio, world.volumeLevel);
    lastVolumeLevel = world.volumeLevel;
  }
  if (world.phase === 'goodnight' && statusLine.textContent !== 'Good night.') {
    statusLine.textContent = 'Good night.';
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const rect = canvas.getBoundingClientRect();
  renderWorld(ctx, world, rect.width, rect.height, time);
  requestAnimationFrame(frame);
}

// A small handle for automated checks: the live state, read-only.
window.__lullock = {
  world,
  state() {
    return {
      phase: world.phase,
      ringAngle: world.ringAngle,
      ringVelocity: world.ringVelocity,
      activeIndex: world.activeIndex,
      alignError: alignmentError(world),
      alignSigned: signedAlignmentError(world),
      alignDwell: world.alignDwell,
      settled: [...world.settled],
      dimLevel: world.dimLevel,
      dimAmount: world.dimAmount,
    };
  },
};

requestAnimationFrame(frame);

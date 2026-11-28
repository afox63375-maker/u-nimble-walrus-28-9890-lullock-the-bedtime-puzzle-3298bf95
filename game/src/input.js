// Keyboard and mouse input for the Moon Dial.
// Arrow keys turn the dial slowly; dragging the ring turns it
// directly. Everything is eased: the dial never jumps, and it always
// settles back to rest on its own.

import { MAX_TURN_SPEED, TURN_ACCEL, TURN_DAMPING } from './config.js';

/**
 * Create the input state for a canvas. `centre` returns the dial's
 * centre in canvas pixels, so drag angles are measured around the moon.
 */
export function createInput(canvas, centre) {
  const input = {
    leftHeld: false,
    rightHeld: false,
    dragging: false,
    dragLastAngle: 0,
    dragVelocity: 0,
    // The dial's own angular velocity, eased every frame.
    velocity: 0,
  };

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left - centre().x;
    const y = event.clientY - rect.top - centre().y;
    return Math.atan2(y, x);
  }

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      input.leftHeld = true;
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      input.rightHeld = true;
      event.preventDefault();
    }
  });

  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft') input.leftHeld = false;
    else if (event.key === 'ArrowRight') input.rightHeld = false;
  });

  canvas.addEventListener('pointerdown', (event) => {
    input.dragging = true;
    input.dragLastAngle = pointerAngle(event);
    input.dragVelocity = 0;
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!input.dragging) return;
    const angle = pointerAngle(event);
    let delta = angle - input.dragLastAngle;
    while (delta > Math.PI) delta -= 2 * Math.PI;
    while (delta < -Math.PI) delta += 2 * Math.PI;
    input.dragLastAngle = angle;
    input.dragVelocity = delta * 60; // per-second, from one frame's turn
  });

  function endDrag() {
    input.dragging = false;
    input.dragVelocity = 0;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  return input;
}

/**
 * Advance the dial's rotation by `dt` seconds and return how far the
 * ring turned. Keyboard input accelerates gently toward the cap;
 * dragging turns the ring by hand; otherwise the dial eases to rest.
 */
export function stepDialRotation(input, dt) {
  if (input.dragging) {
    const delta = input.dragVelocity * dt;
    input.dragVelocity *= Math.max(0, 1 - 6 * dt);
    input.velocity = input.dragVelocity;
    return delta;
  }
  let target = 0;
  if (input.leftHeld && !input.rightHeld) target = -MAX_TURN_SPEED;
  if (input.rightHeld && !input.leftHeld) target = MAX_TURN_SPEED;
  const diff = target - input.velocity;
  const step = TURN_ACCEL * dt;
  input.velocity += Math.abs(diff) <= step ? diff : Math.sign(diff) * step;
  if (target === 0) {
    input.velocity *= Math.max(0, 1 - TURN_DAMPING * dt);
    if (Math.abs(input.velocity) < 0.002) input.velocity = 0;
  }
  return input.velocity * dt;
}

// Lullock's drawing: the night sky, the moon, the dial of stars,
// the guide marks, the slow dim and the breathing cue. Everything is
// drawn on one canvas with soft shapes and a low-contrast palette.

import {
  BREATH_COUNT,
  CONSTELLATIONS,
  MOON_RADIUS,
  PALETTE,
  RING_RADIUS,
} from './config.js';
import { breathState, wrapAngle } from './world.js';

function smoothstep(t) {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

function lerpAngle(from, to, t) {
  return from + wrapAngle(to - from) * t;
}

/** The dial's centre and scale for this canvas size. */
export function dialGeometry(width, height) {
  const scale = Math.min(width / 1280, height / 800);
  return {
    cx: width / 2,
    cy: height * 0.52,
    scale,
    ringRadius: RING_RADIUS * scale,
    moonRadius: MOON_RADIUS * scale,
  };
}

function drawSky(ctx, width, height, dim) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, PALETTE.skyTop);
  gradient.addColorStop(0.55, PALETTE.skyMid);
  gradient.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // A soft glow on the horizon, like the last light of the day.
  const horizon = ctx.createRadialGradient(
    width / 2, height * 0.98, 10,
    width / 2, height * 0.98, width * 0.55,
  );
  horizon.addColorStop(0, PALETTE.horizonGlow);
  horizon.addColorStop(1, 'rgba(58, 68, 112, 0)');
  ctx.fillStyle = horizon;
  ctx.fillRect(0, 0, width, height);

  // Two low, quiet hills along the bottom.
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(0, height * 0.86);
  ctx.quadraticCurveTo(width * 0.3, height * 0.78, width * 0.62, height * 0.87);
  ctx.quadraticCurveTo(width * 0.85, height * 0.93, width, height * 0.84);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(0, height * 0.94);
  ctx.quadraticCurveTo(width * 0.4, height * 0.88, width * 0.75, height * 0.95);
  ctx.quadraticCurveTo(width * 0.9, height * 0.98, width, height * 0.93);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();
}

function drawSkyStars(ctx, world, width, height, time) {
  for (const star of world.sky.skyStars) {
    const twinkle = 0.45 + 0.55 * Math.sin(time * star.twinkleSpeed + star.twinklePhase);
    ctx.globalAlpha = 0.25 + 0.55 * twinkle;
    ctx.fillStyle = star.warm ? PALETTE.starWarm : PALETTE.star;
    ctx.beginPath();
    ctx.arc(star.x * width, star.y * height, star.radius, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFireflies(ctx, world, width, height, time) {
  for (const fly of world.sky.fireflies) {
    const x = fly.x * width + Math.sin(time * fly.driftSpeed + fly.driftPhase) * fly.driftAmp;
    const y = fly.y * height + Math.cos(time * fly.driftSpeed * 0.8 + fly.driftPhase) * fly.driftAmp * 0.5;
    const glow = 0.35 + 0.3 * Math.sin(time * 0.5 + fly.driftPhase * 2);
    ctx.globalAlpha = Math.max(0.08, glow);
    ctx.fillStyle = PALETTE.firefly;
    ctx.beginPath();
    ctx.arc(x, y, fly.radius, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, geometry, breathScale) {
  const { cx, cy, moonRadius } = geometry;
  const radius = moonRadius * (1 + 0.14 * breathScale);
  const halo = ctx.createRadialGradient(cx, cy, radius * 0.6, cx, cy, radius * 3.2);
  halo.addColorStop(0, PALETTE.moonHalo);
  halo.addColorStop(1, 'rgba(242, 212, 146, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 3.2, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
  ctx.fill();
  // Two soft craters, so the moon is a face of its own, not a flat disc.
  ctx.fillStyle = 'rgba(214, 178, 110, 0.5)';
  ctx.beginPath();
  ctx.arc(cx - radius * 0.28, cy - radius * 0.18, radius * 0.16, 0, 2 * Math.PI);
  ctx.arc(cx + radius * 0.22, cy + radius * 0.3, radius * 0.11, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillStyle = PALETTE.moonCore;
  ctx.beginPath();
  ctx.arc(cx - radius * 0.1, cy - radius * 0.08, radius * 0.62, 0, 2 * Math.PI);
  ctx.fill();
}

function starPoint(geometry, angle, radiusOffset) {
  return {
    x: geometry.cx + Math.cos(angle) * (geometry.ringRadius + radiusOffset * geometry.scale),
    y: geometry.cy + Math.sin(angle) * (geometry.ringRadius + radiusOffset * geometry.scale),
  };
}

function drawConstellation(ctx, world, geometry, index, time) {
  const def = CONSTELLATIONS[index];
  const settled = world.settled[index];
  const anim = smoothstep(world.settleAnim[index]);
  const points = def.stars.map((star) => {
    const from = world.settleFrom[index] + def.ringOffset + star.da;
    const to = def.targetAngle + star.da;
    const angle = settled ? lerpAngle(from, to, anim) : world.ringAngle + def.ringOffset + star.da;
    return starPoint(geometry, angle, star.dr);
  });
  // The faint lines that make the stars one figure.
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = Math.max(1, 1.2 * geometry.scale);
  ctx.beginPath();
  points.forEach((point, i) => {
    if (i === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.stroke();
  for (const point of points) {
    const pulse = settled ? 0.85 + 0.15 * Math.sin(time * 0.8) : 1;
    ctx.globalAlpha = settled ? 0.95 * pulse : 0.9;
    ctx.fillStyle = settled ? PALETTE.starWarm : PALETTE.star;
    ctx.shadowColor = settled ? PALETTE.moon : PALETTE.star;
    ctx.shadowBlur = settled ? 14 : 8;
    ctx.beginPath();
    ctx.arc(point.x, point.y, (settled ? 4.2 : 3.4) * geometry.scale, 0, 2 * Math.PI);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.globalAlpha = 1;
}

function drawGuides(ctx, world, geometry, time) {
  if (world.phase !== 'puzzle') return;
  const def = CONSTELLATIONS[world.activeIndex];
  const error = wrapAngle(world.ringAngle + def.ringOffset - def.targetAngle);
  const near = Math.abs(error) < 0.25;
  for (const star of def.stars) {
    const point = starPoint(geometry, def.targetAngle + star.da, star.dr);
    const pulse = near ? 0.75 + 0.25 * Math.sin(time * 2.2) : 0.5;
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = near ? PALETTE.guide : PALETTE.guideDim;
    ctx.lineWidth = Math.max(1, 1.4 * geometry.scale);
    ctx.beginPath();
    ctx.arc(point.x, point.y, 9 * geometry.scale, 0, 2 * Math.PI);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // A small chevron on the dial shows which way to turn, gently.
  const direction = error > 0 ? -1 : 1;
  const chevronAngle = world.ringAngle + def.ringOffset;
  const chevron = starPoint(geometry, chevronAngle, 0);
  const outward = { x: Math.cos(chevronAngle), y: Math.sin(chevronAngle) };
  const tangent = { x: -outward.y * direction, y: outward.x * direction };
  const size = 12 * geometry.scale;
  ctx.strokeStyle = PALETTE.guide;
  ctx.lineWidth = Math.max(1.5, 2 * geometry.scale);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(chevron.x - tangent.x * size - outward.x * size * 0.4, chevron.y - tangent.y * size - outward.y * size * 0.4);
  ctx.lineTo(chevron.x, chevron.y);
  ctx.lineTo(chevron.x - tangent.x * size + outward.x * size * 0.4, chevron.y - tangent.y * size + outward.y * size * 0.4);
  ctx.stroke();
}

function drawDial(ctx, world, geometry, time) {
  const { cx, cy, ringRadius } = geometry;
  ctx.strokeStyle = PALETTE.ringTrack;
  ctx.lineWidth = Math.max(1, 1.5 * geometry.scale);
  ctx.beginPath();
  ctx.arc(cx, cy, ringRadius, 0, 2 * Math.PI);
  ctx.stroke();
  for (let i = 0; i < CONSTELLATIONS.length; i++) {
    if (!world.settled[i]) drawConstellation(ctx, world, geometry, i, time);
  }
  for (let i = 0; i < CONSTELLATIONS.length; i++) {
    if (world.settled[i]) drawConstellation(ctx, world, geometry, i, time);
  }
}

function drawText(ctx, world, width, height, time) {
  const settledCount = world.settled.filter(Boolean).length;
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `300 ${Math.round(44 * Math.min(width / 1280, 1.4))}px Georgia, 'Times New Roman', serif`;
  ctx.fillText('Lullock', width / 2, 64);
  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = `italic 400 ${Math.round(17 * Math.min(width / 1280, 1.3))}px Georgia, serif`;
  if (world.phase === 'puzzle') {
    const def = CONSTELLATIONS[world.activeIndex];
    const near = world.alignDwell > 0;
    ctx.fillText(
      near ? 'hold it there… let it settle' : `turn the dial — settle ${def.name}, ${settledCount + 1} of 3`,
      width / 2, 96,
    );
    ctx.fillStyle = PALETTE.textFaint;
    ctx.font = `400 15px Georgia, serif`;
    ctx.fillText('← → arrow keys or drag the ring · slow is the whole point', width / 2, height - 28);
    // Three small dots mark the constellations settled so far.
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = world.settled[i] ? PALETTE.moon : PALETTE.textFaint;
      ctx.beginPath();
      ctx.arc(width / 2 + (i - 1) * 26, height - 56, 4.5, 0, 2 * Math.PI);
      ctx.fill();
    }
  } else if (world.phase === 'breathing') {
    if (world.breathPause > 0) {
      ctx.fillText('all three settled — the night is quiet now', width / 2, 96);
    } else {
      const breath = breathState(world);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `300 ${Math.round(34 * Math.min(width / 1280, 1.4))}px Georgia, 'Times New Roman', serif`;
      ctx.fillText(breath.breathingIn ? 'breathe in…' : 'breathe out…', width / 2, height * 0.86);
      ctx.fillStyle = PALETTE.textFaint;
      ctx.font = '400 15px Georgia, serif';
      ctx.fillText(`slow breath ${Math.min(breath.breath + 1, BREATH_COUNT)} of ${BREATH_COUNT}`, width / 2, height * 0.86 + 28);
    }
  } else {
    ctx.fillStyle = PALETTE.text;
    ctx.font = `300 ${Math.round(52 * Math.min(width / 1280, 1.4))}px Georgia, 'Times New Roman', serif`;
    ctx.fillText('good night', width / 2, height * 0.86);
    ctx.fillStyle = PALETTE.textSoft;
    ctx.font = 'italic 400 17px Georgia, serif';
    ctx.fillText('the moon will keep watch — press R to begin again', width / 2, height * 0.86 + 32);
  }
}

/** Draw one frame of the session. `time` is seconds, for twinkle and drift. */
export function renderWorld(ctx, world, width, height, time) {
  const geometry = dialGeometry(width, height);
  let breathScale = 0;
  if (world.phase === 'breathing' && world.breathPause <= 0) {
    const breath = breathState(world);
    breathScale = breath.breathingIn ? smoothstep(breath.phaseT) : 1 - smoothstep(breath.phaseT);
  } else if (world.phase === 'goodnight') {
    breathScale = 0.25 + 0.05 * Math.sin(time * 0.4);
  }

  drawSky(ctx, width, height, world.dimAmount);
  drawSkyStars(ctx, world, width, height, time);
  drawFireflies(ctx, world, width, height, time);
  drawMoon(ctx, geometry, breathScale);
  drawDial(ctx, world, geometry, time);
  drawGuides(ctx, world, geometry, time);

  // The slow dim: a smooth veil over the scene, never a jump.
  if (world.dimAmount > 0.001) {
    ctx.fillStyle = PALETTE.dimColour;
    ctx.globalAlpha = world.dimAmount;
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 1;
  }

  // The breathing ring: a circle that grows as you breathe in.
  if (world.phase === 'breathing' && world.breathPause <= 0) {
    const radius = geometry.moonRadius * (1.5 + 0.9 * breathScale);
    ctx.strokeStyle = 'rgba(242, 212, 146, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(geometry.cx, geometry.cy, radius, 0, 2 * Math.PI);
    ctx.stroke();
  }

  drawText(ctx, world, width, height, time);
}

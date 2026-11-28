// Lullock's sound: only WebAudio, only generated tones, nothing
// fetched and no audio files. A soft low pad hums underneath the
// session and a gentle chime marks each settled constellation. The
// volume fades with the session's progress, smoothly, never in a jump.

/** Create the sound engine. It stays silent until the player first interacts. */
export function createAudio() {
  return {
    context: null,
    padGain: null,
    masterGain: null,
    started: false,
  };
}

/** Ease a gain toward a value over a few seconds, never in a jump. */
function glideGain(context, gainNode, value, seconds) {
  gainNode.gain.cancelScheduledValues(context.currentTime);
  gainNode.gain.setValueAtTime(gainNode.gain.value, context.currentTime);
  gainNode.gain.linearRampToValueAtTime(value, context.currentTime + seconds);
}

/**
 * Start the pad. Browsers only allow sound after a gesture, so call
 * this from the first key press or pointer press.
 */
export function startAudio(audio) {
  if (audio.started) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  const context = new AudioContextClass();
  audio.context = context;

  audio.masterGain = context.createGain();
  audio.masterGain.gain.value = 0.9;
  audio.masterGain.connect(context.destination);

  // The pad: two low sines a fifth apart, plus a soft triangle an
  // octave up, all through a low-pass filter so nothing is bright.
  audio.padGain = context.createGain();
  audio.padGain.gain.value = 0.0;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  audio.padGain.connect(filter);
  filter.connect(audio.masterGain);

  const voices = [
    { type: 'sine', frequency: 110.0, gain: 0.5 },
    { type: 'sine', frequency: 164.81, gain: 0.32 },
    { type: 'triangle', frequency: 220.0, gain: 0.10 },
  ];
  for (const voice of voices) {
    const oscillator = context.createOscillator();
    oscillator.type = voice.type;
    oscillator.frequency.value = voice.frequency;
    const voiceGain = context.createGain();
    voiceGain.gain.value = voice.gain;
    oscillator.connect(voiceGain);
    voiceGain.connect(audio.padGain);
    oscillator.start();
  }

  // A slow swell, like a breath, on the pad's level.
  const swell = context.createOscillator();
  swell.type = 'sine';
  swell.frequency.value = 0.07;
  const swellGain = context.createGain();
  swellGain.gain.value = 0.008;
  swell.connect(swellGain);
  swellGain.connect(audio.padGain.gain);
  swell.start();

  glideGain(context, audio.padGain, 0.05, 4);
  audio.started = true;
}

/** Follow the session's quieting: the pad fades as the scene dims. */
export function setAudioVolume(audio, level) {
  if (!audio.started || !audio.padGain) return;
  glideGain(audio.context, audio.padGain, 0.05 * level, 3);
}

/** A soft chime when a constellation settles: two slow sine notes. */
export function playSettleChime(audio, index) {
  if (!audio.started || !audio.context) return;
  const context = audio.context;
  const base = [523.25, 587.33, 659.25][index] || 523.25;
  const notes = [
    { frequency: base, at: 0, length: 2.6 },
    { frequency: base * 1.5, at: 0.35, length: 3.0 },
  ];
  for (const note of notes) {
    const oscillator = context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = note.frequency;
    const gain = context.createGain();
    const start = context.currentTime + note.at;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.055, start + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + note.length);
    oscillator.connect(gain);
    gain.connect(audio.masterGain);
    oscillator.start(start);
    oscillator.stop(start + note.length + 0.1);
  }
}

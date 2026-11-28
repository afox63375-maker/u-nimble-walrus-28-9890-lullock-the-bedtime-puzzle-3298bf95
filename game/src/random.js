// Seeded random numbers for Lullock: every star, firefly and drift
// in the sky comes from this one generator, so the same seed always
// builds the same night. No Date.now() and no Math.random() anywhere
// in the game state or the output.

/** mulberry32: a small, fast, deterministic generator. */
export function createSeededRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** A number in [min, max) from the given generator. */
export function randomRange(rng, min, max) {
  return min + rng() * (max - min);
}

/** Pick one item from an array, deterministically. */
export function randomPick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

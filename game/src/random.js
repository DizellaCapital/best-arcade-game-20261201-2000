// Seeded randomness for GLOWMOTH: one tiny generator, so a screenshot state
// built from a fixed seed renders byte-identical every time it is opened.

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

export function randomInRange(random, min, max) {
  return min + random() * (max - min);
}

export function randomInteger(random, min, max) {
  return Math.floor(randomInRange(random, min, max + 1));
}

export function pickRandom(random, items) {
  return items[Math.floor(random() * items.length)];
}

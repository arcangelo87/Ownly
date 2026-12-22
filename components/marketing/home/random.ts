// Deterministic pseudo-random number in [0, 1). Integer maths only, so the
// server and every browser draw identical threads.
export function seeded(i: number, salt: number): number {
  let h = Math.imul(i + 1, 374761393) ^ Math.imul(salt + 1, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function between(i: number, salt: number, min: number, max: number): number {
  return Math.round(min + seeded(i, salt) * (max - min));
}

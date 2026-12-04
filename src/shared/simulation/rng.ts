// Dialogue variation ONLY. Never import this in triggers, interactions or chain.
export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const pick = <T>(rng: () => number, arr: readonly T[]): T =>
  arr[Math.floor(rng() * arr.length)]!;

// Same challenge id always gives the same seed
export function seedFor(challengeId: string): number {
  let h = 5381;
  for (const c of challengeId) h = (Math.imul(h, 33) + c.charCodeAt(0)) >>> 0;
  return h;
}
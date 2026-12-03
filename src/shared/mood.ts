import type { Seating } from './placement';
import { evaluate } from './rules';
import { GUESTS } from './data/guests';

export const MOOD_MIN = 0;
export const MOOD_MAX = 100;

export const clampMood = (n: number) => Math.max(MOOD_MIN, Math.min(MOOD_MAX, n));

// Mood is derived from the seating, never stored: start mood + rule changes, clamped.
export function computeMoods(s: Seating): Record<string, number> {
    const { moodChanges } = evaluate(s);
    const out: Record<string, number> = {};
    for (const g of GUESTS) out[g.id] = clampMood(g.startMood + (moodChanges[g.id] ?? 0));
    return out;
}
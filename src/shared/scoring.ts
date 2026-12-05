import { GUESTS } from './data/guests';
import type { Seating } from './placement';
import { evaluate } from './rules';
import type { SimState } from './simulation/types';
import type { Guest } from './types';

export const SCORE_MAX = 1000;
export const MAX_SERVINGS = 3;

// Illustrative maximums from the Day 5 plan. They add up to 1,000.
export const WEIGHTS = { hard: 600, happiness: 200, harmony: 100, perfect: 100 } as const;

// Serving 1 keeps full points. Reseating costs a little each time.
export const SERVING_MULTIPLIER: readonly number[] = [1, 0.85, 0.7];

export type ScoreBreakdown = {
    serving: number;       // 1..3
    hardMet: number;
    hardTotal: number;
    softMet: number;
    softTotal: number;
    avgMood: number;       // 0-100, taken after the dinner
    hard: number;          // points, max 600
    happiness: number;     // points, max 200
    harmony: number;       // points, max 100
    perfect: number;       // points, 0 or 100
    base: number;          // sum before the serving multiplier
    multiplier: number;
    total: number;         // 0..1000
};

const clampServing = (n: number) => Math.min(MAX_SERVINGS, Math.max(1, Math.floor(n) || 1));

// Hard rules = the seating must work. Harmony = soft preferences met, so a chaotic but
// well-seated dinner is not punished twice. Happiness = guest moods after the dinner.
export function scoreDinner(seating: Seating, sim: SimState, serving: number, guests: readonly Guest[] = GUESTS): ScoreBreakdown {
    const n = clampServing(serving);
    const results = evaluate(seating, guests).results;
    const hardRules = results.filter((r) => r.hard);
    const softRules = results.filter((r) => !r.hard);
    const hardMet = hardRules.filter((r) => r.satisfied).length;
    const softMet = softRules.filter((r) => r.satisfied).length;

    const moods = GUESTS.map((g) => sim.moods[g.id] ?? g.startMood);
    const avgMood = moods.reduce((a, b) => a + b, 0) / Math.max(moods.length, 1);

    const hard = hardRules.length ? Math.round((WEIGHTS.hard * hardMet) / hardRules.length) : WEIGHTS.hard;
    const happiness = Math.round((WEIGHTS.happiness * avgMood) / 100);
    const harmony = softRules.length ? Math.round((WEIGHTS.harmony * softMet) / softRules.length) : WEIGHTS.harmony;
    const perfect = results.length > 0 && results.every((r) => r.satisfied) ? WEIGHTS.perfect : 0;

    const base = hard + happiness + harmony + perfect;
    const multiplier = SERVING_MULTIPLIER[n - 1] ?? 1;
    const total = Math.min(SCORE_MAX, Math.max(0, Math.round(base * multiplier)));

    return {
        serving: n,
        hardMet,
        hardTotal: hardRules.length,
        softMet,
        softTotal: softRules.length,
        avgMood: Math.round(avgMood),
        hard,
        happiness,
        harmony,
        perfect,
        base,
        multiplier,
        total,
    };
}

import type { Seating } from './placement';
import { evaluate } from './rules';
import { GUESTS } from './data/guests';
import type { Expression, Guest } from './types';

export const MOOD_MIN = 0;
export const MOOD_MAX = 100;

export const clampMood = (n: number) => Math.max(MOOD_MIN, Math.min(MOOD_MAX, n));

// Mood is derived from the seating, never stored: start mood + rule changes, clamped.
export function computeMoods(s: Seating, guests: readonly Guest[] = GUESTS): Record<string, number> {
    const { moodChanges } = evaluate(s, guests);
    const out: Record<string, number> = {};
    for (const g of guests) out[g.id] = clampMood(g.startMood + (moodChanges[g.id] ?? 0));
    return out;
}

export const MOOD_BANDS = [
    { id: 'miserable', label: 'Miserable', max: 20 },
    { id: 'uncomfortable', label: 'Uncomfortable', max: 40 },
    { id: 'neutral', label: 'Neutral', max: 60 },
    { id: 'happy', label: 'Happy', max: 80 },
    { id: 'delighted', label: 'Delighted', max: 100 },
] as const;

export type MoodBandId = (typeof MOOD_BANDS)[number]['id'];

export function moodBand(m: number) {
    const v = clampMood(m);
    return MOOD_BANDS.find((b) => v <= b.max)!;
}

// Resting face for a mood. Neutral keeps the guest's own default look.
export function moodExpression(m: number, base: Expression): Expression {
    switch (moodBand(m).id) {
        case 'miserable':
            return 'angry';
        case 'uncomfortable':
            return 'confused';
        case 'neutral':
            return base;
        default:
            return 'happy';
    }
}
import { describe, it, expect } from 'vitest';
import { clampMood, moodBand, moodExpression, computeMoods } from './mood';
import { GUESTS } from './data/guests';

describe('mood', () => {
    it('clamps to 0-100', () => {
        expect(clampMood(-30)).toBe(0);
        expect(clampMood(140)).toBe(100);
        expect(clampMood(55)).toBe(55);
    });

    it('maps values to the checklist bands', () => {
        expect(moodBand(0).id).toBe('miserable');
        expect(moodBand(20).id).toBe('miserable');
        expect(moodBand(21).id).toBe('uncomfortable');
        expect(moodBand(40).id).toBe('uncomfortable');
        expect(moodBand(41).id).toBe('neutral');
        expect(moodBand(60).id).toBe('neutral');
        expect(moodBand(61).id).toBe('happy');
        expect(moodBand(80).id).toBe('happy');
        expect(moodBand(81).id).toBe('delighted');
        expect(moodBand(100).id).toBe('delighted');
        expect(moodBand(250).id).toBe('delighted');
    });

    it('picks the resting expression', () => {
        expect(moodExpression(10, 'neutral')).toBe('angry');
        expect(moodExpression(30, 'neutral')).toBe('confused');
        expect(moodExpression(50, 'surprised')).toBe('surprised');
        expect(moodExpression(90, 'neutral')).toBe('happy');
    });
        it('computeMoods always stays within 0-100 for any seating', () => {
        const ids = GUESTS.map((g) => g.id);
        const rotate = (n: number) => ids.map((_, i) => ids[(i + n) % ids.length]!);
        const seatings = [
            [null, null, null, null, null, null],
            ids,
            [...ids].reverse(),
            rotate(1),
            rotate(2),
            rotate(3),
        ];
        for (const s of seatings) {
            const moods = computeMoods(s);
            for (const g of GUESTS) {
                expect(moods[g.id]).toBeGreaterThanOrEqual(0);
                expect(moods[g.id]).toBeLessThanOrEqual(100);
            }
        }
    });
});
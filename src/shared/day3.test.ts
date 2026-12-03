import { describe, it, expect } from 'vitest';
import { GUESTS } from './data/guests';
import { emptySeating, placeGuest, unseatGuest, isValid, hasDuplicates } from './placement';
import { computeMoods } from './mood';

describe('day 3 flows', () => {
    it('guest ids are unique and there are six', () => {
        const ids = GUESTS.map((g) => g.id);
        expect(new Set(ids).size).toBe(6);
    });

    it('placing guests one by one never creates duplicates', () => {
        let s = emptySeating();
        GUESTS.forEach((g, i) => {
            s = placeGuest(s, g.id, i);
            expect(hasDuplicates(s)).toBe(false);
        });
        expect(isValid(s)).toBe(true);
    });

    it('many random moves keep the table valid-or-incomplete, moods in range', () => {
        let s = emptySeating();
        for (let n = 0; n < 200; n++) {
            const g = GUESTS[n % 6]!.id;
            s = n % 7 === 0 ? unseatGuest(s, g) : placeGuest(s, g, (n * 5) % 6);
            expect(hasDuplicates(s)).toBe(false);
            for (const m of Object.values(computeMoods(s))) {
                expect(m).toBeGreaterThanOrEqual(0);
                expect(m).toBeLessThanOrEqual(100);
            }
        }
    });

    it('reset is an empty table with start moods', () => {
        const moods = computeMoods(emptySeating());
        for (const g of GUESTS) expect(moods[g.id]).toBe(g.startMood);
    });
});
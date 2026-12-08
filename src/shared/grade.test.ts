import { describe, expect, it } from 'vitest';
import { fraction, gradeFor } from './grade';

describe('end screen grade', () => {
    it('gives better names and more stars as the score rises', () => {
        const scores = [0, 100, 249, 250, 449, 450, 649, 650, 849, 850, 1000];
        let stars = 0;
        for (const s of scores) {
            const g = gradeFor(s, false);
            expect(g.stars).toBeGreaterThanOrEqual(stars);
            expect(g.title.length).toBeGreaterThan(3);
            stars = g.stars;
        }
        expect(gradeFor(0, false).id).toBe('disaster');
        expect(gradeFor(300, false).id).toBe('awkward');
        expect(gradeFor(500, false).id).toBe('bumpy');
        expect(gradeFor(700, false).id).toBe('charming');
        expect(gradeFor(900, false).id).toBe('royalty');
    });
    it('a perfect table is always flawless', () => {
        expect(gradeFor(700, true)).toMatchObject({ id: 'flawless', stars: 5 });
    });
    it('keeps bar fractions between 0 and 1', () => {
        expect(fraction(300, 600)).toBe(0.5);
        expect(fraction(-5, 100)).toBe(0);
        expect(fraction(900, 600)).toBe(1);
        expect(fraction(5, 0)).toBe(0);
    });
});

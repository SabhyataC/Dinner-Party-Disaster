import { describe, it, expect } from 'vitest';
import { SEAT_COUNT, neighbours, opposite, seatPosition, tableDistance } from './table';

describe('table geometry', () => {
    it('seat 0 touches 1 and 5', () => {
        expect(neighbours(0)).toEqual([1, 5]);
    });

    it('seat 5 wraps around to touch 0 and 4', () => {
        expect(neighbours(5)).toEqual([0, 4]);
    });

    it('opposite pairs are 0-3, 1-4, 2-5', () => {
        expect(opposite(0)).toBe(3);
        expect(opposite(1)).toBe(4);
        expect(opposite(2)).toBe(5);
    });

    it('works for all six seats', () => {
        for (let i = 0; i < SEAT_COUNT; i++) {
            const [a, b] = neighbours(i);
            expect(neighbours(a)).toContain(i);
            expect(neighbours(b)).toContain(i);
            expect(opposite(opposite(i))).toBe(i);
        }
    });
    it('seat positions: 0 top, 3 bottom, 1 upper-right', () => {
        expect(seatPosition(0).x).toBeCloseTo(0);
        expect(seatPosition(0).y).toBeCloseTo(-1);
        expect(seatPosition(3).y).toBeCloseTo(1);
        expect(seatPosition(1).x).toBeGreaterThan(0);
        expect(seatPosition(1).y).toBeLessThan(0);
    });
});

describe('tableDistance', () => {
    it('same, next to, wraparound, opposite', () => {
        expect(tableDistance(2, 2)).toBe(0);
        expect(tableDistance(0, 1)).toBe(1);
        expect(tableDistance(0, 5)).toBe(1);
        expect(tableDistance(0, 2)).toBe(2);
        expect(tableDistance(0, 3)).toBe(3);
        expect(tableDistance(5, 2)).toBe(3);
    });
});
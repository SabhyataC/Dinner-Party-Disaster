import { describe, expect, it } from 'vitest';
import { GUESTS } from './data/guests';
import { PUZZLE_COUNT, puzzleAt, puzzleFor } from './puzzles';
import { solve } from './solver';

const all = Array.from({ length: PUZZLE_COUNT }, (_, i) => puzzleAt(i, `p${i}`));

describe('daily puzzles', () => {
    it('has seven puzzles with different titles', () => {
        expect(PUZZLE_COUNT).toBe(7);
        expect(new Set(all.map((p) => p.title)).size).toBe(PUZZLE_COUNT);
    });

    it.each(all.map((p) => [p.title, p] as const))('%s can be solved, and is not too easy', (_title, p) => {
        const r = solve(p.guests);
        expect(r.status).toBe('ok');
        expect(r.perfect.length).toBeGreaterThan(0);
        expect(r.validCount).toBeLessThanOrEqual(16);
    });

    it.each(all.map((p) => [p.title, p] as const))('%s keeps the same guests and a clean rule set', (_title, p) => {
        expect(p.guests.map((g) => g.id)).toEqual(GUESTS.map((g) => g.id));
        const rules = p.guests.flatMap((g) => g.rules);
        expect(rules).toHaveLength(12);
        expect(rules.filter((r) => r.hard)).toHaveLength(6);
        expect(new Set(rules.map((r) => r.id)).size).toBe(12);
        // New puzzles use one rule per pair of guests, so the relationship lines never hide a rule.
        // (The original wedding table predates this and shares one pair, Benny and Roxie.)
        if (p.index !== 0) expect(new Set(rules.map((r) => [r.owner, r.target].sort().join('|'))).size).toBe(12);
        for (const r of rules) {
            expect(r.owner).not.toBe(r.target);
            expect(r.description.length).toBeGreaterThan(5);
            expect(r.description).not.toContain('{');
            expect(r.hint).not.toContain('{');
        }
    });

    it('gives the same puzzle for the same day and cycles through a week', () => {
        expect(puzzleFor('2026-12-05').index).toBe(puzzleFor('2026-12-05').index);
        const week = ['2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'];
        expect(new Set(week.map((d) => puzzleFor(d).index)).size).toBe(PUZZLE_COUNT);
        expect(puzzleFor('2026-12-12').index).toBe(puzzleFor('2026-12-05').index);
    });
});

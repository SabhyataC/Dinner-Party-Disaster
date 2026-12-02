import { describe, it, expect } from 'vitest';
import { solve } from './solver';
import { evaluate } from './rules';

describe('solver', () => {
    const r = solve();
    it('puzzle is solvable and not trivial', () => {
        expect(r.status).toBe('ok');
        expect(r.perfect.length).toBeGreaterThan(0);
    });
    it('every returned solution really satisfies all rules', () => {
        for (const s of r.perfect) expect(evaluate(s.seating).allMet).toBe(true);
    });
    it('a wrong arrangement is not among the solutions', () => {
        const bad = ['marigold', 'victor', 'unit7', 'benny', 'roxie', 'pip'];
        expect(r.perfect.some((s) => s.seating.join() === bad.join())).toBe(false);
        expect(evaluate(bad).broken.length).toBeGreaterThan(0);
    });
});
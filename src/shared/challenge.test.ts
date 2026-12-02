import { describe, it, expect } from 'vitest';
import { generateChallenge } from './challenge';
import { evaluate } from './rules';
import { isValid } from './placement';

describe('challenge', () => {
    const c = generateChallenge();
    it('has six guests and a valid, perfect solution', () => {
        expect(c.guests).toHaveLength(6);
        expect(isValid(c.solution)).toBe(true);
        expect(evaluate(c.solution).allMet).toBe(true);
    });
    it('has metadata', () => {
        expect(c.solutionCount).toBeGreaterThan(0);
        expect(['easy', 'medium', 'hard']).toContain(c.difficulty);
    });
});
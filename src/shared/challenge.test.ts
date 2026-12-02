import { describe, it, expect } from 'vitest';
import { evaluate } from './rules';
import { isValid } from './placement';
import { generateChallenge, saveChallenge, loadChallenge } from './challenge';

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
        it('save/load round trip, rejects garbage', () => {
        const back = loadChallenge(saveChallenge(c));
        expect(back?.solution).toEqual(c.solution);
        expect(loadChallenge('nope')).toBeNull();
    });
});
import { describe, it, expect } from 'vitest';
import { GUESTS } from './data/guests';
import { checkRule, evaluate } from './rules';
import type { GuestRule } from './types';

const rules = GUESTS.flatMap((g) => g.rules);
const rule = (id: string) => rules.find((r) => r.id === id)!;
const good = ['marigold', 'unit7', 'victor', 'benny', 'roxie', 'pip'];

describe('checkRule', () => {
    it('every rule is satisfied in the perfect seating', () => {
        for (const r of rules) expect(checkRule(good, r)).toBe(true);
    });
    it('detects a broken must-not-next-to', () => {
        // Victor swapped next to Marigold
        const bad = ['marigold', 'victor', 'unit7', 'benny', 'roxie', 'pip'];
        expect(checkRule(bad, rule('marigold-1'))).toBe(false);
    });
    it('detects a broken must-opposite', () => {
        const bad = ['marigold', 'benny', 'victor', 'unit7', 'roxie', 'pip'];
        expect(checkRule(bad, rule('benny-1'))).toBe(false);
    });
    it('returns null when someone is unseated', () => {
        expect(checkRule([null, null, null, null, null, null], rule('pip-1'))).toBeNull();
    });
});

describe('evaluate', () => {
    it('perfect seating: nothing broken', () => {
        const e = evaluate(good);
        expect(e.broken).toEqual([]);
        expect(e.allMet).toBe(true);
        expect(e.results).toHaveLength(12);
    });
    it('bad seating lists broken rules with severity', () => {
        const bad = ['marigold', 'victor', 'unit7', 'benny', 'roxie', 'pip'];
        const e = evaluate(bad);
        expect(e.broken).toContain('marigold-1');
        expect(e.allHardMet).toBe(false);
        expect(e.results.find((r) => r.ruleId === 'marigold-1')!.severity).toBe('major');
    });
    it('empty table: no results', () => {
        expect(evaluate([null, null, null, null, null, null]).results).toEqual([]);
    });
        it('broken hard rule is furious with a reaction line', () => {
        const bad = ['marigold', 'victor', 'unit7', 'benny', 'roxie', 'pip'];
        const r = evaluate(bad).results.find((x) => x.ruleId === 'marigold-1')!;
        expect(r.outcome).toBe('furious');
        expect(r.reactionLine).toBeTruthy();
    });
});

describe('checkRule: every rule type', () => {
    const mk = (type: GuestRule['type']): GuestRule => ({
        id: 't', owner: 'a', type, target: 'b', hard: true, weight: 10, description: '', hint: '',
    });
    const next = ['a', 'b', 'x', 'y', 'z', 'w'];   // a next to b
    const far = ['a', 'x', 'y', 'b', 'z', 'w'];    // a opposite b
    const gap = ['a', 'x', 'b', 'y', 'z', 'w'];    // neither

    it('mustNextTo', () => {
        expect(checkRule(next, mk('mustNextTo'))).toBe(true);
        expect(checkRule(far, mk('mustNextTo'))).toBe(false);
    });
    it('prefersNextTo (soft)', () => {
        expect(checkRule(next, mk('prefersNextTo'))).toBe(true);
        expect(checkRule(gap, mk('prefersNextTo'))).toBe(false);
    });
    it('mustNotNextTo', () => {
        expect(checkRule(gap, mk('mustNotNextTo'))).toBe(true);
        expect(checkRule(next, mk('mustNotNextTo'))).toBe(false);
    });
    it('mustOpposite and prefersOpposite', () => {
        expect(checkRule(far, mk('mustOpposite'))).toBe(true);
        expect(checkRule(far, mk('prefersOpposite'))).toBe(true);
        expect(checkRule(gap, mk('mustOpposite'))).toBe(false);
        expect(checkRule(next, mk('prefersOpposite'))).toBe(false);
    });
});
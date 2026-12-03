import { describe, it, expect } from 'vitest';
import { nextHint, MAX_HINTS } from './hints';
import { GUESTS } from './data/guests';

const mentions = (hint: string, guestId: string) =>
    GUESTS.find((g) => g.id === guestId)!.name.split(' ').some((w) => hint.includes(w));

describe('hints', () => {
    it('gives a hard rule first', () => {
        expect(nextHint([], 0)!.hard).toBe(true);
    });

    it('skips already discovered rules', () => {
        const first = nextHint([], 0)!;
        expect(nextHint([first.id], 1)!.id).not.toBe(first.id);
    });

    it('stops at the hint limit', () => {
        expect(nextHint([], MAX_HINTS)).toBeNull();
    });

    it('returns null when everything is discovered', () => {
        const all = GUESTS.flatMap((g) => g.rules.map((r) => r.id));
        expect(nextHint(all, 0)).toBeNull();
    });

    it('every hint names both guests and matches its rule type', () => {
        for (const r of GUESTS.flatMap((g) => g.rules)) {
            expect(r.hint.length).toBeGreaterThan(0);
            expect(mentions(r.hint, r.owner)).toBe(true);
            expect(mentions(r.hint, r.target)).toBe(true);
            if (r.type === 'mustNotNextTo') expect(r.hint).toMatch(/away|avoid|far/i);
            if (r.type === 'mustOpposite') expect(r.hint).toMatch(/across|opposite/i);
        }
    });
});
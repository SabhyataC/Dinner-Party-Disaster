import { describe, it, expect } from 'vitest';
import { reactionsFor } from './reactions';
import { computeMoods } from './mood';
import { emptySeating } from './placement';

const e = emptySeating();

describe('reactionsFor', () => {
    it('no change, no reaction', () => {
        expect(reactionsFor(e, e)).toEqual([]);
    });
    it('Marigold is furious when Victor sits next to her', () => {
        const prev = ['marigold', null, null, null, null, null];
        const next = ['marigold', 'victor', null, null, null, null];
        const r = reactionsFor(prev, next);
        expect(r).toHaveLength(1);
        expect(r[0]).toMatchObject({
            guestId: 'marigold',
            expression: 'angry',
            outcome: 'furious',
            line: 'Not HIM. Anyone but him!',
            moodDelta: -30,
        });
    });
    it('Marigold is relieved when Victor moves away', () => {
        const prev = ['marigold', 'victor', null, null, null, null];
        const next = ['marigold', null, null, 'victor', null, null];
        const r = reactionsFor(prev, next);
        expect(r[0]).toMatchObject({ guestId: 'marigold', expression: 'happy', line: 'Darling, perfect!' });
    });
    it('unrelated guests stay quiet', () => {
        // Pip and Unit-7 have no rule about each other
        const prev = ['pip', null, null, null, null, null];
        const next = ['pip', null, null, null, null, 'unit7'];
        expect(reactionsFor(prev, next)).toEqual([]);
    });
});

describe('computeMoods', () => {
    it('stays in 0-100', () => {
        const m = computeMoods(['marigold', 'victor', 'unit7', 'benny', 'roxie', 'pip']);
        for (const v of Object.values(m)) {
            expect(v).toBeGreaterThanOrEqual(0);
            expect(v).toBeLessThanOrEqual(100);
        }
    });
    it('broken hard rule lowers mood', () => {
        const m = computeMoods(['marigold', 'victor', null, null, null, null]);
        expect(m.marigold).toBe(20);
    });
});
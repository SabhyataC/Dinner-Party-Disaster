import { describe, expect, it } from 'vitest';
import { GUESTS } from './data/guests';
import { EVENT_PHRASES, captionFor } from './captions';
import { emptySeating } from './placement';
import { MAX_SERVINGS, SCORE_MAX, scoreDinner } from './scoring';
import { solve } from './solver';
import { runDinner } from './simulation/simulate';
import { snapshotRules } from './simulation/snapshot';
import { featuredChain } from './simulation/chain';
import { EVENT_TEMPLATES } from './simulation/templates';
import { seedFor } from './simulation/rng';
import { buildResults, canServeAgain, shareText, shareInfo } from './results';

const nameOf = (id: string) => GUESTS.find((g) => g.id === id)?.name ?? id;

describe('day 5', () => {
    const best = solve().best;
    const seating = best ? best.seating : emptySeating();
    const sim = runDinner(GUESTS, seating, snapshotRules(seating), seedFor('t'));

    it('scores within 0..1000 and decreases per serving', () => {
        const a = scoreDinner(seating, sim, 1);
        const b = scoreDinner(seating, sim, 3);
        expect(a.total).toBeLessThanOrEqual(SCORE_MAX);
        expect(b.total).toBeLessThan(a.total);
        expect(scoreDinner(seating, sim, 99).serving).toBe(MAX_SERVINGS);
    });

    it('has a phrase for every template', () => {
        for (const id of Object.keys(EVENT_TEMPLATES)) expect(EVENT_PHRASES[id]).toBeDefined();
    });

    it('caption mentions real events', () => {
        const c = featuredChain(sim);
        if (c) expect(captionFor(c, sim, nameOf).length).toBeGreaterThan(5);
    });

    it('builds results with secrets and share text', () => {
        const r = buildResults(seating, sim, 1);
        expect(r.score.total).toBeLessThanOrEqual(SCORE_MAX);
        expect(r.guestMoods).toHaveLength(GUESTS.length);
        expect(r.perfect ? r.secrets.length : 0).toBe(r.perfect ? GUESTS.length : 0);
        const featured = new Set(r.featuredIds);
        if (!r.perfect) for (const id of r.secrets) expect(featured.has(id)).toBe(true);
        expect(shareText(shareInfo(r), 'T', 'day-1')).toContain(String(r.score.total));
        expect(r.servingsLeft).toBe(2);
    });

    it('every guest has a secret', () => {
        for (const g of GUESTS) expect(g.secret.length).toBeGreaterThan(0);
    });

    it('allows three servings and prevents a fourth', () => {
        expect(canServeAgain(2)).toBe(true);
        expect(canServeAgain(3)).toBe(false);
    });

    it('is deterministic for the same seating', () => {
        const again = runDinner(GUESTS, seating, snapshotRules(seating), seedFor('t'));
        expect(buildResults(seating, again, 1)).toEqual(buildResults(seating, sim, 1));
    });
});

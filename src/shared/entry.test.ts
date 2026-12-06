import { describe, expect, it } from 'vitest';
import { dayStatus, formatCountdown, msUntilNextDay, playLabel, statusLine } from './entry';
import { EVENT_PROPS, PROP_EVENT_TYPES, propFor } from './props';
import { EVENT_TEMPLATES } from './simulation/templates';
import { restoreServing } from './restore';
import { runDinner } from './simulation/simulate';
import { snapshotRules } from './simulation/snapshot';
import { seedFor } from './simulation/rng';
import { buildResults, shareInfo, shareText } from './results';
import { puzzleFor } from './puzzles';
import { solve } from './solver';

describe('daily status', () => {
    it('is new, playing, then done', () => {
        expect(dayStatus([]).state).toBe('new');
        expect(dayStatus([{ total: 400 }])).toEqual({ state: 'playing', used: 1, left: 2, best: 400 });
        expect(dayStatus([{ total: 400 }, { total: 700 }, { total: 500 }])).toEqual({ state: 'done', used: 3, left: 0, best: 700 });
    });
    it('writes the status and button text', () => {
        expect(statusLine(dayStatus([]))).toContain('Not played');
        expect(statusLine(dayStatus([{ total: 400 }]))).toContain('Served 1 of 3');
        expect(statusLine(dayStatus([{ total: 1 }, { total: 2 }, { total: 3 }]))).toContain('Done for today');
        expect(playLabel('new')).toBe('Take your seat');
        expect(playLabel('playing')).toBe('Keep playing');
        expect(playLabel('done')).toBe('See your results');
    });
});

describe('countdown', () => {
    it('counts to the next UTC midnight', () => {
        expect(msUntilNextDay(new Date('2026-12-06T23:00:00Z'))).toBe(3600_000);
        expect(msUntilNextDay(new Date('2026-12-31T12:00:00Z'))).toBe(12 * 3600_000);
    });
    it('formats hours, minutes and seconds', () => {
        expect(formatCountdown(3 * 3600_000 + 5 * 60_000)).toBe('3h 5m');
        expect(formatCountdown(65_000)).toBe('1m 5s');
        expect(formatCountdown(-5)).toBe('0m 0s');
    });
});

describe('props', () => {
    it('every food or climax event has a prop and every prop names a real template', () => {
        for (const t of Object.values(EVENT_TEMPLATES)) {
            if (PROP_EVENT_TYPES.includes(t.type)) expect(propFor(t.id), t.id).not.toBeNull();
        }
        for (const id of Object.keys(EVENT_PROPS)) expect(EVENT_TEMPLATES[id], id).toBeDefined();
    });
});

describe('restoring a finished serving', () => {
    const day = '2026-12-06';
    const { guests } = puzzleFor(day);
    const seating = solve(guests).best?.seating ?? [];
    it('rebuilds the same results the server produced', () => {
        const sim = runDinner(guests, seating, snapshotRules(seating, guests), seedFor(day));
        const live = buildResults(seating, sim, 2, guests);
        const back = restoreServing(day, { serving: 2, total: live.score.total, caption: live.caption, seating, secrets: live.secrets });
        expect(back?.results).toEqual(live);
        expect(back?.seating).toEqual(seating);
    });
    it('returns null for a damaged saved table', () => {
        expect(restoreServing(day, { serving: 1, total: 1, caption: '', seating: [null], secrets: [] })).toBeNull();
    });
});

describe('share text', () => {
    it('uses the checklist wording with the puzzle title', () => {
        const t = shareText({ total: 840, serving: 1, caption: 'Bread was thrown.', perfect: true }, 'The Reception Line', '2026-12-06');
        expect(t).toContain("I scored 840 in Dinner Party Disaster! Today's party: The Reception Line. Bread was thrown. Can you do better?");
        expect(t).toContain('Perfect table');
    });
    it('can be built from live results', () => {
        const day = '2026-12-06';
        const { guests } = puzzleFor(day);
        const seating = solve(guests).best?.seating ?? [];
        const sim = runDinner(guests, seating, snapshotRules(seating, guests), seedFor(day));
        const r = buildResults(seating, sim, 1, guests);
        expect(shareText(shareInfo(r), 'T', day)).toContain(String(r.score.total));
    });
});

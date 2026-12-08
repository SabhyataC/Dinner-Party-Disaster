import { describe, expect, it } from 'vitest';
import { PUZZLE_COUNT, puzzleAt } from './puzzles';
import { evaluate } from './rules';
import { buildResults, shareText, shareInfo } from './results';
import { MAX_SERVINGS, SCORE_MAX, scoreDinner } from './scoring';
import { checkRule } from './rules';
import { runDinner, signature } from './simulation/simulate';
import { seedFor } from './simulation/rng';
import { snapshotRules } from './simulation/snapshot';
import { DINNER_MS, buildSchedule } from './simulation/timeline';
import { EVENT_TEMPLATES } from './simulation/templates';
import { solve } from './solver';
import { STEPS } from './tutorial';
import { eventPhrase } from './captions';
import type { Seating } from './placement';

const puzzles = Array.from({ length: PUZZLE_COUNT }, (_, i) => puzzleAt(i, `qa-${i}`));

// A small deterministic shuffle so the test is repeatable.
function shuffled(ids: readonly string[], seed: number): Seating {
    const a = [...ids];
    let x = seed * 2654435761 + 1;
    for (let i = a.length - 1; i > 0; i--) {
        x = (x * 1103515245 + 12345) >>> 0;
        const j = x % (i + 1);
        [a[i], a[j]] = [a[j]!, a[i]!];
    }
    return a;
}

describe('7.2/7.3/7.5 stress: every puzzle, many seatings', () => {
    it.each(puzzles.map((p) => [p.title, p] as const))('%s: sim, score and results stay sane', (_t, p) => {
        const ids = p.guests.map((g) => g.id);
        const names = new Set(p.guests.map((g) => g.name));
        for (let k = 1; k <= 60; k++) {
            const seating = shuffled(ids, k);
            const seed = seedFor(`${p.id}-${k}`);
            const rules = snapshotRules(seating, p.guests);
            const a = runDinner(p.guests, seating, rules, seed);
            const b = runDinner(p.guests, seating, rules, seed);
            // same inputs give the same dinner
            expect(signature(a)).toBe(signature(b));
            // it ends, and playback fits every event on the 20 second clock without overlaps
            expect(a.phase).toBe('FINISHED');
            const items = buildSchedule(a).sort((x, y) => x.start - y.start);
            for (const [i, it] of items.entries()) {
                expect(it.start).toBeGreaterThanOrEqual(0);
                expect(it.end).toBeLessThanOrEqual(DINNER_MS);
                expect(it.end).toBeGreaterThan(it.start);
                if (i > 0) expect(it.start).toBeGreaterThanOrEqual(items[i - 1]!.end);
            }
            expect(new Set(items.map((it) => it.eventId)).size).toBe(items.length);
            // moods stay in range
            for (const g of p.guests) {
                const m = a.moods[g.id];
                expect(m).toBeGreaterThanOrEqual(0);
                expect(m).toBeLessThanOrEqual(100);
            }
            for (let serving = 1; serving <= MAX_SERVINGS; serving++) {
                const sc = scoreDinner(seating, a, serving, p.guests);
                expect(Number.isInteger(sc.total)).toBe(true);
                expect(sc.total).toBeGreaterThanOrEqual(0);
                expect(sc.total).toBeLessThanOrEqual(SCORE_MAX);
                expect(sc.hard).toBeLessThanOrEqual(600);
                expect(sc.happiness).toBeLessThanOrEqual(200);
                expect(sc.harmony).toBeLessThanOrEqual(100);
            }
            const r = buildResults(seating, a, 1, p.guests);
            expect(r.caption.length).toBeGreaterThan(5);
            expect(r.caption).not.toMatch(/undefined|NaN|\{|\}/);
            expect(r.rules).toHaveLength(12);
            expect(shareText(shareInfo(r), p.title, 'x')).not.toMatch(/undefined|NaN/);
            // revealed secrets belong to real guests, each at most once
            for (const id of r.secrets) expect(ids).toContain(id);
            expect(new Set(r.secrets).size).toBe(r.secrets.length);
            expect(names.size).toBe(6);
        }
    });

    it.each(puzzles.map((p) => [p.title, p] as const))('%s: the best table scores high and a perfect table gets the bonus', (_t, p) => {
        const best = solve(p.guests).perfect[0]!;
        const seating = best.seating;
        expect(evaluate(seating, p.guests).results.every((r) => r.satisfied)).toBe(true);
        const sim = runDinner(p.guests, seating, snapshotRules(seating, p.guests), seedFor(p.id));
        const sc = scoreDinner(seating, sim, 1, p.guests);
        expect(sc.perfect).toBe(100);
        expect(sc.hard).toBe(600);
        expect(sc.total).toBeGreaterThan(700);
        expect(scoreDinner(seating, sim, 2, p.guests).total).toBeLessThan(sc.total);
        expect(scoreDinner(seating, sim, 3, p.guests).total).toBeLessThan(scoreDinner(seating, sim, 2, p.guests).total);
    });

    it.each(puzzles.map((p) => [p.title, p] as const))('%s: rotating the table does not change which rules are kept', (_t, p) => {
        const best = solve(p.guests).perfect[0]!.seating;
        for (let r = 0; r < 6; r++) {
            const rot = best.map((_, i) => best[(i + r) % 6] ?? null);
            expect(evaluate(rot, p.guests).results.every((x) => x.satisfied), `rotation ${r}`).toBe(true);
        }
    });

    it('rules wrap around the table and an empty seat satisfies nothing', () => {
        const p = puzzles[1]!;
        const rule = p.guests.flatMap((g) => g.rules).find((r) => r.type === 'mustNextTo');
        if (rule) {
            const seating: Seating = [rule.owner, 'x1', 'x2', 'x3', 'x4', rule.target];
            expect(checkRule(seating, rule)).toBe(true);
            expect(checkRule([rule.owner, null, null, null, null, null], rule)).not.toBe(true);
        }
    });
});

describe('7.10 content audit', () => {
    const BAD = /todo|tbd|lorem|placeholder|undefined|null|NaN|\{|\}|xxx|fixme/i;
    const clean = (what: string, text: string) => expect(text, `${what}: "${text}"`).not.toMatch(BAD);

    it('puzzle, guest, rule, hint and secret text is finished and tidy', () => {
        for (const p of puzzles) {
            clean(`title ${p.index}`, p.title);
            for (const g of p.guests) {
                for (const [k, v] of Object.entries({ name: g.name, archetype: g.archetype, bio: g.bio, secret: g.secret })) {
                    clean(`${p.title}/${g.id}.${k}`, v);
                    expect(v.trim(), `${g.id}.${k}`).toBe(v);
                    expect(v.length).toBeGreaterThan(2);
                    expect(v, `${g.id}.${k} double space`).not.toMatch(/ {2}/);
                }
                for (const t of g.traits) clean(`${g.id} trait`, t);
                for (const r of g.rules) {
                    clean(`${p.title}/${r.id}.description`, r.description);
                    clean(`${p.title}/${r.id}.hint`, r.hint);
                    expect(r.hint).toMatch(/[.!?"”]$/);
                    expect(r.description).toMatch(/[.!?"”]$/);
                }
                for (const lines of Object.values(g.dialogue)) for (const l of lines ?? []) clean(`${g.id} dialogue`, l);
                for (const l of Object.values(g.ruleReactions)) clean(`${g.id} reaction`, l);
            }
        }
    });

    it('is family friendly', () => {
        const NOT_OK = /\b(fuck|shit|bitch|bastard|damn|crap|sex|kill|murder|drunk|drug|nazi|suicide)\b/i;
        const all: string[] = [];
        for (const p of puzzles) {
            all.push(p.title);
            for (const g of p.guests) {
                all.push(g.name, g.bio, g.secret, ...g.rules.flatMap((r) => [r.description, r.hint]));
                for (const lines of Object.values(g.dialogue)) all.push(...(lines ?? []));
                all.push(...Object.values(g.ruleReactions));
            }
        }
        for (const s of STEPS) all.push(s.title, s.text);
        const flagged = all.filter((t) => NOT_OK.test(t));
        expect(flagged).toEqual([]);
    });

    it('every event template reads as a sentence with and without a second guest', () => {
        for (const id of Object.keys(EVENT_TEMPLATES)) {
            for (const withB of [true, false]) {
                const ev = { id: 'e', templateId: id, guestIds: withB ? ['a', 'b'] : ['a'] } as never;
                const t = eventPhrase(ev, (g) => (g === 'a' ? 'Ann' : 'Bo'));
                expect(t, id).toMatch(/^[A-Z]/);
                clean(`event ${id}`, t);
                expect(t).toContain('Ann');
            }
        }
    });

    it('the tutorial has clear text for every step', () => {
        for (const s of STEPS) {
            clean(`tutorial ${s.id}`, s.text);
            expect(s.title.length).toBeGreaterThan(3);
            expect(s.text.length).toBeGreaterThan(20);
        }
    });
});

describe('reaction bubbles', () => {
    it('only the strongest reactions speak after one move', async () => {
        const { strongestReactions, MAX_BUBBLES } = await import('./reactions');
        const mk = (id: string, d: number) => ({ guestId: id, ruleId: id, other: 'x', expression: 'happy' as const, line: 'hi', outcome: 'satisfied' as never, moodDelta: d });
        const out = strongestReactions([mk('a', 3), mk('b', -20), mk('c', 10), mk('d', -1)]);
        expect(out).toHaveLength(MAX_BUBBLES);
        expect(out.map((r) => r.guestId)).toEqual(['b', 'c']);
        expect(strongestReactions([])).toEqual([]);
    });
});

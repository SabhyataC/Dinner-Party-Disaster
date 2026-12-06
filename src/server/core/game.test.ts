import { describe, expect, it } from 'vitest';
import { solve } from '../../shared/solver';
import { MAX_SERVINGS } from '../../shared/scoring';
import { loadBoard, loadDay, loadStats, saveHints, loadCommunity, serveDinner, shareServing, hasShared, type Store } from './game';

// A tiny in-memory Redis, enough for these tests.
function fakeStore(): Store {
    const kv = new Map<string, string>();
    const z = new Map<string, Map<string, number>>();
    const sorted = (k: string) => [...(z.get(k) ?? new Map<string, number>())].sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]));
    return {
        get: async (k) => kv.get(k),
        set: async (k, v) => { kv.set(k, v); return 'OK'; },
        incrBy: async (k, n) => { const v = Number(kv.get(k) ?? 0) + n; kv.set(k, String(v)); return v; },
        expire: async () => undefined,
        zAdd: async (k, ...ms) => { const m = z.get(k) ?? new Map<string, number>(); ms.forEach((x) => m.set(x.member, x.score)); z.set(k, m); return ms.length; },
        zScore: async (k, m) => z.get(k)?.get(m),
        zRank: async (k, m) => { const i = sorted(k).findIndex((e) => e[0] === m); return i < 0 ? undefined : i; },
        zCard: async (k) => z.get(k)?.size ?? 0,
        zRange: async (k, start, stop, o) => {
            const rows = sorted(k).map(([member, score]) => ({ member, score }));
            if (o?.reverse) rows.reverse();
            return rows.slice(Number(start), Number(stop) + 1);
        },
    };
}

const good = solve().best?.seating ?? [];
const DAY = '2026-12-05';

describe('server game logic', () => {
    it('serves a dinner, saves it and puts the player on the board', async () => {
        const s = fakeStore();
        const out = await serveDinner(s, DAY, 'amy', good);
        expect(out.ok).toBe(true);
        if (!out.ok) return;
        expect(out.results.score.serving).toBe(1);
        expect(out.stats.streak).toBe(1);
        expect(out.board.me?.rank).toBe(1);
        expect((await loadDay(s, DAY, 'amy')).servings).toHaveLength(1);
    });

    it('blocks a fourth serving even when taps are sent together', async () => {
        const s = fakeStore();
        const outs = await Promise.all([1, 2, 3, 4, 5].map(() => serveDinner(s, DAY, 'amy', good)));
        expect(outs.filter((o) => o.ok)).toHaveLength(MAX_SERVINGS);
        expect(outs.filter((o) => !o.ok && o.reason === 'no_servings')).toHaveLength(2);
    });

    it('rejects tables that cannot be served', async () => {
        const s = fakeStore();
        expect(await serveDinner(s, DAY, 'amy', [null, null, null, null, null, null])).toEqual({ ok: false, reason: 'bad_seating' });
        expect(await serveDinner(s, DAY, 'amy', 'nope')).toEqual({ ok: false, reason: 'bad_seating' });
        expect(await serveDinner(s, DAY, 'amy', ['x', 'x', 'x', 'x', 'x', 'x'])).toEqual({ ok: false, reason: 'bad_seating' });
        // a rejected table must not use up a serving
        expect((await loadDay(s, DAY, 'amy')).servings).toHaveLength(0);
        expect((await serveDinner(s, DAY, 'amy', good)).ok).toBe(true);
    });

    it('keeps each player\'s best serving on the board', async () => {
        const s = fakeStore();
        const bad = [...good].reverse();
        await serveDinner(s, DAY, 'amy', good);
        const first = (await loadBoard(s, DAY, 'amy')).me?.score ?? 0;
        await serveDinner(s, DAY, 'amy', bad);
        expect((await loadBoard(s, DAY, 'amy')).me?.score).toBeGreaterThanOrEqual(first);
        await serveDinner(s, DAY, 'bob', good);
        const board = await loadBoard(s, DAY, 'bob');
        expect(board.top.map((e) => e.username).sort()).toEqual(['amy', 'bob']);
    });

    it('stores hints only in the expected shape', async () => {
        const s = fakeStore();
        expect(await saveHints(s, DAY, 'amy', { discovered: ['a'], hintsUsed: 1 })).toBe(true);
        expect(await saveHints(s, DAY, 'amy', { discovered: ['a'], hintsUsed: 99 })).toBe(false);
        expect(await saveHints(s, DAY, 'amy', 'x')).toBe(false);
        expect((await loadDay(s, DAY, 'amy')).hintsUsed).toBe(1);
    });

    it('counts a streak across days and resets after a gap', async () => {
        const s = fakeStore();
        await serveDinner(s, '2026-12-03', 'amy', good);
        await serveDinner(s, '2026-12-04', 'amy', good);
        expect((await loadStats(s, 'amy')).streak).toBe(2);
        await serveDinner(s, '2026-12-07', 'amy', good);
        const st = await loadStats(s, 'amy');
        expect(st.streak).toBe(1);
        expect(st.bestStreak).toBe(2);
        expect(st.played).toBe(3);
    });

    it('gives the serving back when saving fails', async () => {
        const s = fakeStore();
        const broken: Store = { ...s, zAdd: async () => { throw new Error('redis down'); } };
        await expect(serveDinner(broken, DAY, 'amy', good)).rejects.toThrow('redis down');
        // the failed attempt did not use up a serving
        const outs = await Promise.all([1, 2, 3].map(() => serveDinner(s, DAY, 'amy', good)));
        expect(outs.every((o) => o.ok)).toBe(true);
    });

    describe('sharing', () => {
        it('posts the comment built from the saved serving, once a day', async () => {
            const s = fakeStore();
            await serveDinner(s, DAY, 'amy', good);
            const posted: string[] = [];
            const post = async (t: string) => { posted.push(t); };
            const first = await shareServing(s, DAY, 'amy', 1, post);
            expect(first.ok).toBe(true);
            expect(posted[0]).toContain('Dinner Party Disaster');
            expect(posted[0]).toContain('The Reception Line');
            expect(await hasShared(s, DAY, 'amy')).toBe(true);
            expect(await shareServing(s, DAY, 'amy', 1, post)).toEqual({ ok: false, reason: 'already_shared' });
            expect(posted).toHaveLength(1);
        });

        it('refuses a serving that was never saved', async () => {
            const s = fakeStore();
            const post = async () => { throw new Error('should not post'); };
            expect(await shareServing(s, DAY, 'amy', 1, post)).toEqual({ ok: false, reason: 'no_serving' });
            expect(await shareServing(s, DAY, 'amy', 'x', post)).toEqual({ ok: false, reason: 'no_serving' });
            expect(await shareServing(s, DAY, 'amy', 9, post)).toEqual({ ok: false, reason: 'no_serving' });
        });

        it('lets the player try again when Reddit rejects the comment', async () => {
            const s = fakeStore();
            await serveDinner(s, DAY, 'amy', good);
            await expect(shareServing(s, DAY, 'amy', 1, async () => { throw new Error('reddit down'); })).rejects.toThrow('reddit down');
            expect(await hasShared(s, DAY, 'amy')).toBe(false);
            expect((await shareServing(s, DAY, 'amy', 1, async () => undefined)).ok).toBe(true);
        });

        it('does not let one player share another player\'s dinner', async () => {
            const s = fakeStore();
            await serveDinner(s, DAY, 'amy', good);
            expect(await shareServing(s, DAY, 'bob', 1, async () => undefined)).toEqual({ ok: false, reason: 'no_serving' });
        });
    });

    describe('community stats', () => {
        it('starts empty', async () => {
            expect(await loadCommunity(fakeStore(), DAY)).toEqual({ players: 0, servings: 0, averageScore: 0, perfect: 0 });
        });

        it('counts each player once and every serving', async () => {
            const s = fakeStore();
            const a1 = await serveDinner(s, DAY, 'amy', good);
            const a2 = await serveDinner(s, DAY, 'amy', good);
            const b1 = await serveDinner(s, DAY, 'bob', good);
            if (!a1.ok || !a2.ok || !b1.ok) throw new Error('serve failed');
            const c = await loadCommunity(s, DAY);
            expect(c.players).toBe(2);
            expect(c.servings).toBe(3);
            const expected = Math.round((a1.results.score.total + a2.results.score.total + b1.results.score.total) / 3);
            expect(c.averageScore).toBe(expected);
            expect(b1.community).toEqual(c);
        });

        it('counts perfect tables and keeps days apart', async () => {
            const s = fakeStore();
            const out = await serveDinner(s, DAY, 'amy', good);
            if (!out.ok) throw new Error('serve failed');
            expect((await loadCommunity(s, DAY)).perfect).toBe(out.results.perfect ? 1 : 0);
            expect((await loadCommunity(s, '2026-12-06')).servings).toBe(0);
        });

        it('does not count a rejected table or a blocked fourth serving', async () => {
            const s = fakeStore();
            await serveDinner(s, DAY, 'amy', [null, null, null, null, null, null]);
            expect((await loadCommunity(s, DAY)).servings).toBe(0);
            for (let i = 0; i < 5; i++) await serveDinner(s, DAY, 'amy', good);
            expect((await loadCommunity(s, DAY)).servings).toBe(3);
        });
    });
});

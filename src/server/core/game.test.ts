import { describe, expect, it } from 'vitest';
import { solve } from '../../shared/solver';
import { MAX_SERVINGS } from '../../shared/scoring';
import { loadBoard, loadDay, loadStats, saveHints, serveDinner, type Store } from './game';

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
});

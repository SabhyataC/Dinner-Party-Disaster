import { puzzleFor } from '../../shared/puzzles';
import { buildResults, shareText, type DinnerResults } from '../../shared/results';
import { MAX_SERVINGS } from '../../shared/scoring';
import { runDinner } from '../../shared/simulation/simulate';
import { seedFor } from '../../shared/simulation/rng';
import { snapshotRules } from '../../shared/simulation/snapshot';
import {
    nextStats,
    parseHints,
    parseSeating,
    parseServing,
    parseStats,
    EMPTY_COMMUNITY,
    type Board,
    type CommunityStats,
    type BoardEntry,
    type DayProgress,
    type PlayerStats,
    type StoredServing,
} from '../../shared/progress';

// The part of Redis we use. The real client fits it, and tests pass a fake one.
export type Store = {
    get(key: string): Promise<string | undefined>;
    set(key: string, value: string): Promise<unknown>;
    incrBy(key: string, value: number): Promise<number>;
    expire(key: string, seconds: number): Promise<void>;
    zAdd(key: string, ...members: { member: string; score: number }[]): Promise<number>;
    zScore(key: string, member: string): Promise<number | undefined>;
    zRank(key: string, member: string): Promise<number | undefined>;
    zCard(key: string): Promise<number>;
    zRange(
        key: string,
        start: number | string,
        stop: number | string,
        options?: { reverse?: boolean; by: 'rank' | 'score' | 'lex' },
    ): Promise<{ member: string; score: number }[]>;
};

const TTL_SECONDS = 60 * 60 * 24 * 14;
const BOARD_SIZE = 10;

const base = (day: string, user: string) => `dpd:day:${day}:${user}`;
const slotKey = (day: string, user: string) => `${base(day, user)}:slots`;
const servingKey = (day: string, user: string, n: number) => `${base(day, user)}:s:${n}`;
const hintsKey = (day: string, user: string) => `${base(day, user)}:hints`;
const statsKey = (user: string) => `dpd:stats:${user}`;
const boardKey = (day: string) => `dpd:board:${day}`;
const communityKey = (day: string, field: string) => `dpd:community:${day}:${field}`;

export async function loadDay(store: Store, day: string, user: string): Promise<DayProgress> {
    const raws = await Promise.all(
        Array.from({ length: MAX_SERVINGS }, (_, i) => store.get(servingKey(day, user, i + 1))),
    );
    const servings = raws.map(parseServing).filter((s): s is StoredServing => s !== null);
    const hints = parseHints(safeJson(await store.get(hintsKey(day, user))));
    return { servings, discovered: hints?.discovered ?? [], hintsUsed: hints?.hintsUsed ?? 0 };
}

function safeJson(raw: string | undefined): unknown {
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

export const loadStats = async (store: Store, user: string): Promise<PlayerStats> =>
    parseStats(await store.get(statsKey(user)));

export async function saveHints(store: Store, day: string, user: string, body: unknown): Promise<boolean> {
    const hints = parseHints(body);
    if (!hints) return false;
    await store.set(hintsKey(day, user), JSON.stringify(hints));
    await store.expire(hintsKey(day, user), TTL_SECONDS);
    return true;
}

export async function loadBoard(store: Store, day: string, user: string | null): Promise<Board> {
    const rows = await store.zRange(boardKey(day), 0, BOARD_SIZE - 1, { reverse: true, by: 'rank' });
    const top: BoardEntry[] = rows.map((r, i) => ({ rank: i + 1, username: r.member, score: r.score }));
    if (!user) return { top, me: null };
    const score = await store.zScore(boardKey(day), user);
    const asc = await store.zRank(boardKey(day), user);
    if (score === undefined || asc === undefined) return { top, me: null };
    const total = await store.zCard(boardKey(day));
    return { top, me: { rank: total - asc, username: user, score } };
}

export async function loadCommunity(store: Store, day: string): Promise<CommunityStats> {
    const [players, servings, sum, perfect] = await Promise.all(
        ['players', 'servings', 'scoreSum', 'perfect'].map(async (f) => Number((await store.get(communityKey(day, f))) ?? 0) || 0),
    );
    if (!servings) return { ...EMPTY_COMMUNITY, players: players ?? 0 };
    return { players: players ?? 0, servings, averageScore: Math.round((sum ?? 0) / servings), perfect: perfect ?? 0 };
}

// Counts one serving. A player counts once a day, on their first serving.
async function recordCommunity(store: Store, day: string, firstServing: boolean, total: number, perfect: boolean): Promise<void> {
    const bump = async (field: string, by: number) => {
        await store.incrBy(communityKey(day, field), by);
        await store.expire(communityKey(day, field), TTL_SECONDS);
    };
    if (firstServing) await bump('players', 1);
    await bump('servings', 1);
    await bump('scoreSum', total);
    if (perfect) await bump('perfect', 1);
}

export type ServeOutcome =
    | { ok: true; results: DinnerResults; stats: PlayerStats; board: Board; community: CommunityStats }
    | { ok: false; reason: 'bad_seating' | 'no_servings' };

// The server runs the dinner and scores it, so the client cannot send its own score.
export async function serveDinner(store: Store, day: string, user: string, rawSeating: unknown): Promise<ServeOutcome> {
    const seating = parseSeating(rawSeating);
    if (!seating) return { ok: false, reason: 'bad_seating' };

    // incrBy is atomic, so two quick taps cannot both take the same serving
    const n = await store.incrBy(slotKey(day, user), 1);
    await store.expire(slotKey(day, user), TTL_SECONDS);
    if (n > MAX_SERVINGS) return { ok: false, reason: 'no_servings' };

    // If anything fails after the slot was taken, give the slot back so a server error never costs a serving.
    try {
        const { guests } = puzzleFor(day);
        const sim = runDinner(guests, seating, snapshotRules(seating, guests), seedFor(day));
        const results = buildResults(seating, sim, n, guests);
        const record: StoredServing = {
            serving: n,
            total: results.score.total,
            caption: results.caption,
            seating,
            secrets: results.secrets,
        };
        await store.set(servingKey(day, user, n), JSON.stringify(record));
        await store.expire(servingKey(day, user, n), TTL_SECONDS);

        const stats = nextStats(await loadStats(store, user), day, results.score.total);
        await store.set(statsKey(user), JSON.stringify(stats));

        // the board keeps each player's best serving of the day
        const prev = await store.zScore(boardKey(day), user);
        if (prev === undefined || results.score.total > prev) {
            await store.zAdd(boardKey(day), { member: user, score: results.score.total });
            await store.expire(boardKey(day), TTL_SECONDS);
        }

        await recordCommunity(store, day, n === 1, results.score.total, results.perfect);
        return { ok: true, results, stats, board: await loadBoard(store, day, user), community: await loadCommunity(store, day) };
    } catch (error) {
        await store.incrBy(slotKey(day, user), -1);
        throw error;
    }
}


export type ShareOutcome =
    | { ok: true; text: string }
    | { ok: false; reason: 'no_serving' | 'already_shared' };

const shareKey = (day: string, user: string) => `${base(day, user)}:shared`;

// Builds the comment from the saved serving (never from client text), once per player per day.
// `post` sends it to Reddit. If posting fails the guard is released so the player can try again.
export async function shareServing(
    store: Store,
    day: string,
    user: string,
    serving: unknown,
    post: (text: string) => Promise<void>,
): Promise<ShareOutcome> {
    const n = typeof serving === 'number' ? serving : NaN;
    const raw = Number.isInteger(n) && n >= 1 && n <= MAX_SERVINGS ? await store.get(servingKey(day, user, n)) : undefined;
    const stored = parseServing(raw);
    if (!stored) return { ok: false, reason: 'no_serving' };

    const taken = await store.incrBy(shareKey(day, user), 1);
    await store.expire(shareKey(day, user), TTL_SECONDS);
    if (taken > 1) return { ok: false, reason: 'already_shared' };

    try {
        const text = shareText({ total: stored.total, serving: stored.serving, caption: stored.caption }, puzzleFor(day).title, day);
        await post(text);
        return { ok: true, text };
    } catch (error) {
        await store.incrBy(shareKey(day, user), -1);
        throw error;
    }
}

export async function hasShared(store: Store, day: string, user: string): Promise<boolean> {
    return Number((await store.get(shareKey(day, user))) ?? 0) > 0;
}

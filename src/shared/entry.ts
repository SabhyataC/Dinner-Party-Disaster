import { MAX_SERVINGS } from './scoring';

export type DayState = 'new' | 'playing' | 'done';

export type DayStatus = {
    state: DayState;
    used: number;
    left: number;
    best: number | null;     // best score among today's servings
};

// Where the player is today: not started, part way through the three servings, or finished.
export function dayStatus(servings: readonly { total: number }[]): DayStatus {
    const used = Math.min(servings.length, MAX_SERVINGS);
    const best = servings.length ? Math.max(...servings.map((s) => s.total)) : null;
    return { state: used === 0 ? 'new' : used >= MAX_SERVINGS ? 'done' : 'playing', used, left: MAX_SERVINGS - used, best };
}

export function statusLine(s: DayStatus): string {
    if (s.state === 'new') return 'Not played yet · 3 servings';
    if (s.state === 'done') return `Done for today · best ${s.best}`;
    return `Served ${s.used} of ${MAX_SERVINGS} · best ${s.best} · ${s.left} left`;
}

export const playLabel = (s: DayState): string =>
    s === 'new' ? 'Take your seat' : s === 'playing' ? 'Keep playing' : 'See your results';

// The next dinner is served at 00:00 UTC.
export function msUntilNextDay(now: Date = new Date()): number {
    const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
    return next - now.getTime();
}

export function formatCountdown(ms: number): string {
    const total = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m ${total % 60}s`;
}

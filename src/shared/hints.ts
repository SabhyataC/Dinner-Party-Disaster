import { GUESTS } from './data/guests';
import type { Guest, GuestRule } from './types';

export const MAX_HINTS = 3;

// Next rule to reveal: hard rules first, then soft, in guest order.
// Returns null when the hint limit is reached or everything is already known.
export function nextHint(discovered: string[], used: number, guests: readonly Guest[] = GUESTS): GuestRule | null {
    if (used >= MAX_HINTS) return null;
    const pool = guests.flatMap((g) => g.rules).filter((r) => !discovered.includes(r.id));
    pool.sort((a, b) => Number(b.hard) - Number(a.hard));
    return pool[0] ?? null;
}
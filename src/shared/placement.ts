import { SEAT_COUNT, neighbours, opposite  } from './table';

// One entry per seat: the guest id sitting there, or null if empty.
export type Seating = (string | null)[];

export function emptySeating(): Seating {
    return Array.from({ length: SEAT_COUNT }, () => null);
}

// Puts a guest in a seat.
// - Already seated elsewhere: moves them (and swaps if the target is taken).
// - Not seated yet: whoever was in the target seat becomes unseated.
export function placeGuest(s: Seating, guestId: string, seat: number): Seating {
    const next = [...s];
    const from = next.indexOf(guestId);
    const displaced = next[seat] ?? null;
    next[seat] = guestId;
    if (from !== -1 && from !== seat) next[from] = displaced;
    return next;
}

// Removes a guest from the table (no-op if not seated).
export function unseatGuest(s: Seating, guestId: string): Seating {
    return s.map((g) => (g === guestId ? null : g));
}

export function isComplete(s: Seating): boolean {
    return s.every((g) => g !== null);
}

export function seatOf(s: Seating, guestId: string): number {
    return s.indexOf(guestId);
}

export function hasDuplicates(s: Seating): boolean {
    const ids = s.filter((g): g is string => g !== null);
    return new Set(ids).size !== ids.length;
}

// Complete table, six different guests, nothing else.
export function isValid(s: Seating): boolean {
    return s.length === SEAT_COUNT && isComplete(s) && !hasDuplicates(s);
}

export function neighbourIds(s: Seating, guestId: string): string[] {
    const i = seatOf(s, guestId);
    if (i === -1) return [];
    return neighbours(i).map((n) => s[n]).filter((g): g is string => g !== null);
}

export function oppositeId(s: Seating, guestId: string): string | null {
    const i = seatOf(s, guestId);
    return i === -1 ? null : s[opposite(i)] ?? null;
}

export const serialize = (s: Seating): string => JSON.stringify(s);

export function deserialize(raw: string): Seating {
    try {
        const v = JSON.parse(raw);
        if (Array.isArray(v) && v.length === SEAT_COUNT) return v;
    } catch { /* fall through */ }
    return emptySeating();
}
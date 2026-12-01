import { SEAT_COUNT } from './table';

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

export function isComplete(s: Seating): boolean {
    return s.every((g) => g !== null);
}
import { GUESTS } from './data/guests';
import { SEAT_COUNT } from './table';
import { hasDuplicates, type Seating } from './placement';

export type SeatingStatus = {
    state: 'incomplete' | 'invalid' | 'ready';
    canServe: boolean;
    seated: number;
    message: string;
};

export function seatingStatus(s: Seating): SeatingStatus {
    const ids = s.filter((g): g is string => g !== null);
    const known = new Set(GUESTS.map((g) => g.id));

    if (s.length !== SEAT_COUNT || hasDuplicates(s) || ids.some((id) => !known.has(id))) {
        return {
            state: 'invalid',
            canServe: false,
            seated: ids.length,
            message: 'Something is wrong with the table. Press Reset.',
        };
    }
    if (ids.length < SEAT_COUNT) {
        const left = SEAT_COUNT - ids.length;
        return {
            state: 'incomplete',
            canServe: false,
            seated: ids.length,
            message: `${left} ${left === 1 ? 'guest' : 'guests'} still need a seat.`,
        };
    }
    return {
        state: 'ready',
        canServe: true,
        seated: ids.length,
        message: 'Everyone is seated. Ready to serve!',
    };
}
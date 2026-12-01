export const SEAT_COUNT = 6;

export function neighbours(i: number): [number, number] {
    return [(i + 1) % SEAT_COUNT, (i + SEAT_COUNT - 1) % SEAT_COUNT];
}

export function opposite(i: number): number {
    return (i + SEAT_COUNT / 2) % SEAT_COUNT;
}
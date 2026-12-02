export const SEAT_COUNT = 6;

export function neighbours(i: number): [number, number] {
    return [(i + 1) % SEAT_COUNT, (i + SEAT_COUNT - 1) % SEAT_COUNT];
}

export function opposite(i: number): number {
    return (i + SEAT_COUNT / 2) % SEAT_COUNT;
}

export type Point = { x: number; y: number };

// Table center is (0, 0), table radius is 1.
// Seat 0 is at the top, then clockwise. The client scales these to pixels.
export function seatPosition(i: number): Point {
    const angle = (i * 2 * Math.PI) / SEAT_COUNT;
    return { x: Math.sin(angle), y: -Math.cos(angle) };
}

// Seats between two seats around the table: 0 = same, 1 = next to, 3 = opposite.
export function tableDistance(a: number, b: number): number {
    const d = Math.abs(a - b) % SEAT_COUNT;
    return Math.min(d, SEAT_COUNT - d);
}
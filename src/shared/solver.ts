import { GUESTS } from './data/guests';
import { evaluate } from './rules';
import type { Seating } from './placement';
import type { Guest } from './types';

export type Solution = { seating: Seating; softMet: number; softTotal: number; perfect: boolean };

export type SolveResult = {
    status: 'ok' | 'impossible' | 'trivial';
    perfect: Solution[];   // all hard + soft met
    best: Solution | null; // best hard-valid seating (for debugging)
    validCount: number;    // seatings that meet all hard rules
};

const MAX_PERFECT = 4; // more than this = too easy

function permutations<T>(items: T[]): T[][] {
    if (items.length <= 1) return [items];
    return items.flatMap((x, i) =>
        permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((p) => [x, ...p]),
    );
}

export function solve(guests: readonly Guest[] = GUESTS): SolveResult {
    const ids = guests.map((g) => g.id);
    const [first, ...rest] = ids;
    const valid: Solution[] = [];

    // First guest fixed at seat 0: removes the 6 rotations (120 checks, not 720).
    for (const p of permutations(rest)) {
        const seating: Seating = [first!, ...p];
        const e = evaluate(seating, guests);
        if (!e.allHardMet) continue;
        const soft = e.results.filter((r) => !r.hard);
        const softMet = soft.filter((r) => r.satisfied).length;
        valid.push({ seating, softMet, softTotal: soft.length, perfect: e.allMet });
    }

    valid.sort((a, b) => b.softMet - a.softMet);
    const perfect = valid.filter((s) => s.perfect);
    const status = perfect.length === 0 ? 'impossible' : perfect.length > MAX_PERFECT ? 'trivial' : 'ok';
    return { status, perfect, best: valid[0] ?? null, validCount: valid.length };
}
import { GUESTS } from './data/guests';
import { buildRelationships, type Relationship } from './relationships';
import { solve } from './solver';
import type { Guest } from './types';
import type { Seating } from './placement';

export type Challenge = {
    id: string;
    guests: Guest[];
    relationships: Relationship[];
    solution: Seating;
    solutionCount: number;
    difficulty: 'easy' | 'medium' | 'hard';
};

// Fewer hard-valid seatings (out of 120) = harder to stumble into.
function rate(validCount: number): Challenge['difficulty'] {
    if (validCount <= 6) return 'hard';
    if (validCount <= 15) return 'medium';
    return 'easy';
}

// Throws if the puzzle is impossible or too easy, so a bad puzzle never ships.
export function generateChallenge(id = 'wedding-from-hell'): Challenge {
    const r = solve();
    if (r.status !== 'ok' || !r.perfect[0]) {
        throw new Error(`Invalid challenge "${id}": solver says ${r.status}`);
    }
    return {
        id,
        guests: GUESTS,
        relationships: buildRelationships(),
        solution: r.perfect[0].seating,
        solutionCount: r.perfect.length,
        difficulty: rate(r.validCount),
    };
}
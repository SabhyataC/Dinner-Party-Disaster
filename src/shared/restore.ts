import { puzzleFor } from './puzzles';
import { parseSeating, type StoredServing } from './progress';
import { buildResults, type DinnerResults } from './results';
import type { Seating } from './placement';
import { runDinner } from './simulation/simulate';
import { seedFor } from './simulation/rng';
import { snapshotRules } from './simulation/snapshot';
import type { SimState } from './simulation/types';

export type Restored = { seating: Seating; sim: SimState; results: DinnerResults };

// The dinner is deterministic, so a finished serving can be rebuilt from its saved table.
// This is what lets replay and share keep working after the player closes the post and comes back.
export function restoreServing(day: string, stored: StoredServing): Restored | null {
    const seating = parseSeating(stored.seating);
    if (!seating) return null;
    const { guests } = puzzleFor(day);
    const sim = runDinner(guests, seating, snapshotRules(seating, guests), seedFor(day));
    return { seating, sim, results: buildResults(seating, sim, stored.serving, guests) };
}

import { GUESTS } from './data/guests';
import { captionFor, eventPhrase, type NameOf } from './captions';
import type { Seating } from './placement';
import { evaluate } from './rules';
import { MAX_SERVINGS, scoreDinner, type ScoreBreakdown } from './scoring';
import { featuredChain, type Escalation } from './simulation/chain';
import type { SimEvent, SimState } from './simulation/types';
import type { Guest } from './types';

export type RuleLine = { id: string; description: string; satisfied: boolean; hard: boolean };

export type ServingRecord = { serving: number; total: number; caption: string };

export type DinnerResults = {
    score: ScoreBreakdown;
    perfect: boolean;
    caption: string;
    chainLength: number;
    level: Escalation | null;
    featuredIds: string[];        // guests in the featured disaster
    funniest: string;             // the highest-severity event that really happened
    secrets: string[];            // guests whose secret is revealed
    guestMoods: { id: string; name: string; mood: number }[];
    rules: RuleLine[];
    servingsLeft: number;
};

export const nameOf: NameOf = (id) => GUESTS.find((g) => g.id === id)?.name ?? id;

const completed = (sim: SimState): SimEvent[] =>
    Object.values(sim.events).filter((e) => e.status === 'completed').sort((a, b) => a.seq - b.seq);

// Highest severity wins, the earliest breaks ties. Built from recorded events only.
export function funniestMoment(sim: SimState): string {
    const best = completed(sim).reduce<SimEvent | undefined>(
        (m, e) => (!m || e.severity > m.severity ? e : m),
        undefined,
    );
    return best ? eventPhrase(best, nameOf) : 'Nothing happened. Suspicious.';
}

// A secret comes out when its guest was part of the featured disaster.
// A perfect table reveals everyone's.
export function revealedSecrets(sim: SimState, perfect: boolean): string[] {
    if (perfect) return GUESTS.map((g) => g.id);
    const c = featuredChain(sim);
    if (!c) return [];
    const ids = new Set(c.eventIds.flatMap((id) => sim.events[id]?.guestIds ?? []));
    return GUESTS.filter((g) => ids.has(g.id)).map((g) => g.id);
}

export function buildResults(seating: Seating, sim: SimState, serving: number, guests: readonly Guest[] = GUESTS): DinnerResults {
    const score = scoreDinner(seating, sim, serving, guests);
    const perfect = score.perfect > 0;
    const chain = featuredChain(sim);
    const featured = chain ? chain.eventIds.flatMap((id) => sim.events[id]?.guestIds ?? []) : [];
    return {
        score,
        perfect,
        caption: chain ? captionFor(chain, sim, nameOf) : 'A peaceful dinner. Nothing to report.',
        chainLength: chain?.eventIds.length ?? 0,
        level: chain?.level ?? null,
        featuredIds: [...new Set(featured)],
        funniest: funniestMoment(sim),
        secrets: revealedSecrets(sim, perfect),
        guestMoods: GUESTS.map((g) => ({ id: g.id, name: g.name, mood: Math.round(sim.moods[g.id] ?? g.startMood) })),
        rules: evaluate(seating, guests).results.map((r) => ({
            id: r.ruleId,
            description: `${nameOf(r.owner)}: ${guests.flatMap((g) => g.rules).find((x) => x.id === r.ruleId)?.description ?? r.explanation}`,
            satisfied: r.satisfied,
            hard: r.hard,
        })),
        servingsLeft: Math.max(0, MAX_SERVINGS - score.serving),
    };
}

// What a shared result needs. Both the live results and a stored serving can fill it.
export type ShareInfo = { total: number; serving: number; caption: string; perfect?: boolean };

export const shareInfo = (r: DinnerResults): ShareInfo => ({
    total: r.score.total,
    serving: r.score.serving,
    caption: r.caption,
    perfect: r.perfect,
});

// Used for the copy button and for the comment posted to the Reddit thread.
export function shareText(info: ShareInfo, puzzleTitle: string, challengeId: string): string {
    return [
        `I scored ${info.total} in Dinner Party Disaster! Today's party: ${puzzleTitle}. ${info.caption} Can you do better?`,
        `Serving ${info.serving}/${MAX_SERVINGS}${info.perfect ? ' · Perfect table ✨' : ''} · ${challengeId}`,
    ].join('\n');
}

export function canServeAgain(attemptsUsed: number): boolean {
    return attemptsUsed < MAX_SERVINGS;
}

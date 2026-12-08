import type { Expression, Guest } from './types';
import type { Seating } from './placement';
import { evaluate, type RuleResult } from './rules';
import { GUESTS } from './data/guests';

export type Reaction = {
    guestId: string;
    ruleId: string;
    other: string;        // the other guest in the rule (for the web flash)
    expression: Expression;
    line: string;
    outcome: RuleResult['outcome'];
    moodDelta: number;    // change in this guest's mood caused by this move
};

const GENERIC: Partial<Record<Expression, string>> = {
    happy: 'Lovely!',
    angry: 'Absolutely not.',
    confused: 'Hmm. Not quite what I hoped for.',
};

function lineFor(r: RuleResult, guests: readonly Guest[]): string {
    const g = guests.find((x) => x.id === r.owner)!;
    const rule = g.rules.find((x) => x.id === r.ruleId)!;
    const authored = g.ruleReactions[rule.type] ?? null;

    // Authored lines: 'mustNotNextTo' lines are the complaint, the rest are the delight.
    if (authored && (rule.type === 'mustNotNextTo') !== r.satisfied) return authored;

    const pool = r.satisfied
        ? g.dialogue.happy
        : r.hard
          ? (g.dialogue.angry ?? g.dialogue.confused)
          : g.dialogue.confused;
    return pool?.[0] ?? GENERIC[r.reaction] ?? '...';
}

// Higher = more worth reacting to. One reaction per guest per move.
const weight = (r: RuleResult) => (r.satisfied ? (r.hard ? 2 : 1) : r.hard ? 4 : 3);

// Compares two seatings and returns who reacts to the change.
// Only rules whose status changed count, so unrelated guests stay quiet.
export function reactionsFor(prev: Seating, next: Seating, guests: readonly Guest[] = GUESTS): Reaction[] {
    const before = new Map(evaluate(prev, guests).results.map((r) => [r.ruleId, r]));
    const best = new Map<string, RuleResult>();
    const totals = new Map<string, number>();

    for (const r of evaluate(next, guests).results) {
        const old = before.get(r.ruleId);
        if (old && old.satisfied === r.satisfied) continue;
        totals.set(r.owner, (totals.get(r.owner) ?? 0) + r.moodChange - (old?.moodChange ?? 0));
        const cur = best.get(r.owner);
        if (!cur || weight(r) > weight(cur)) best.set(r.owner, r);
    }

    return [...best.values()].map((r) => ({
        guestId: r.owner,
        ruleId: r.ruleId,
        other: r.target,
        expression: r.reaction,
        line: lineFor(r, guests),
        outcome: r.outcome,
        moodDelta: totals.get(r.owner) ?? 0,
    }));
}

// One move can change many guests at once. Showing every bubble buries the table, so only the strongest few speak.
export const MAX_BUBBLES = 2;
export function strongestReactions(rs: readonly Reaction[], n: number = MAX_BUBBLES): Reaction[] {
    return [...rs].sort((a, b) => Math.abs(b.moodDelta) - Math.abs(a.moodDelta)).slice(0, n);
}

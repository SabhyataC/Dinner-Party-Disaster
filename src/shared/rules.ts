import type { GuestRule } from './types';
import type { Seating } from './placement';
import { seatOf } from './placement';
import { neighbours, opposite } from './table';
import { GUESTS } from './data/guests';
import type { Expression, Guest } from './types';

// true = satisfied, false = broken, null = owner or target not seated yet.
export function checkRule(s: Seating, rule: GuestRule): boolean | null {
    const a = seatOf(s, rule.owner);
    const b = seatOf(s, rule.target);
    if (a === -1 || b === -1) return null;

    const next = neighbours(a).includes(b);
    const opp = opposite(a) === b;

    switch (rule.type) {
        case 'mustNextTo':
        case 'prefersNextTo':
            return next;
        case 'mustNotNextTo':
            return !next;
        case 'mustOpposite':
        case 'prefersOpposite':
            return opp;
    }
}

export type Severity = 'none' | 'minor' | 'major';

export type RuleResult = {
    ruleId: string;
    owner: string;
    target: string;
    hard: boolean;
    satisfied: boolean;
    severity: Severity;
    moodChange: number;
    reaction: Expression;
    explanation: string;
    outcome: 'pleased' | 'upset' | 'furious';
    reactionLine: string | null;
};

export type Evaluation = {
    results: RuleResult[];
    satisfied: string[];   // rule ids
    broken: string[];      // rule ids
    allHardMet: boolean;
    allMet: boolean;
    moodChanges: Record<string, number>; // guest id -> total change
};

const nameOf = (id: string) => GUESTS.find((g) => g.id === id)?.name ?? id; // names are the same in every puzzle

export function evaluate(s: Seating, guests: readonly Guest[] = GUESTS): Evaluation {
    const results: RuleResult[] = [];
    const moodChanges: Record<string, number> = {};

    for (const g of guests) {
        for (const rule of g.rules) {
            const ok = checkRule(s, rule);
            if (ok === null) continue; // not seated yet, skip

            const severity: Severity = ok ? 'none' : rule.hard ? 'major' : 'minor';
            const moodChange = ok ? Math.round(rule.weight / 2) : -rule.weight;
            const reaction: Expression = ok ? 'happy' : rule.hard ? 'angry' : 'confused';

            results.push({
                ruleId: rule.id,
                owner: rule.owner,
                target: rule.target,
                hard: rule.hard,
                satisfied: ok,
                severity,
                moodChange,
                reaction,
                outcome: ok ? 'pleased' : rule.hard ? 'furious' : 'upset',
                reactionLine: g.ruleReactions[rule.type] ?? null,
                explanation: ok
                    ? `${nameOf(rule.owner)} is content: ${rule.description}`
                    : `${nameOf(rule.owner)} is upset: ${rule.description}`,
                
            });
            moodChanges[rule.owner] = (moodChanges[rule.owner] ?? 0) + moodChange;
        }
    }

    return {
        results,
        satisfied: results.filter((r) => r.satisfied).map((r) => r.ruleId),
        broken: results.filter((r) => !r.satisfied).map((r) => r.ruleId),
        allHardMet: results.every((r) => r.satisfied || !r.hard),
        allMet: results.every((r) => r.satisfied),
        moodChanges,
    };
}
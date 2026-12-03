import { GUESTS } from './data/guests';
import type { GuestRule } from './types';

export type RelType = 'friend' | 'hostile' | 'neutral' | 'unknown';

export type Relationship = {
    a: string;
    b: string;
    type: RelType;
    strength: number;       // 0..1
    ruleId: string | null;  // rule that created it (null = unknown pair)
};

// Plain data. The web component maps these to real colors/dashes.
export const REL_STYLE: Record<RelType, { token: string; dashed: boolean }> = {
    friend: { token: 'good', dashed: false },
    hostile: { token: 'bad', dashed: false },
    neutral: { token: 'muted', dashed: false },
    unknown: { token: 'muted', dashed: true },
};

const key = (a: string, b: string) => [a, b].sort().join('|');

function typeOf(rule: GuestRule): RelType {
    if (rule.type === 'mustNotNextTo') return 'hostile';
    if (rule.type === 'mustNextTo' || rule.type === 'prefersNextTo') return 'friend';
    return 'neutral'; // opposite rules
}

export function buildRelationships(): Relationship[] {
    const found = new Map<string, Relationship>();

    for (const g of GUESTS) {
        for (const r of g.rules) {
            const k = key(r.owner, r.target);
            const strength = Math.min(1, r.weight / 30);
            const prev = found.get(k);
            if (!prev || strength > prev.strength) {
                found.set(k, { a: r.owner, b: r.target, type: typeOf(r), strength, ruleId: r.id });
            }
        }
    }

    const all: Relationship[] = [];
    for (let i = 0; i < GUESTS.length; i++) {
        for (let j = i + 1; j < GUESTS.length; j++) {
            const a = GUESTS[i]!.id;
            const b = GUESTS[j]!.id;
            all.push(found.get(key(a, b)) ?? { a, b, type: 'unknown', strength: 0, ruleId: null });
        }
    }
    return all;
}

// What the player sees: undiscovered relationships show as 'unknown'.
export function visibleRelationships(discoveredRuleIds: Set<string>): Relationship[] {
    return buildRelationships().map((r) =>
        r.ruleId && discoveredRuleIds.has(r.ruleId)
            ? r
            : { ...r, type: 'unknown', strength: 0 },
    );
}

export const relKey = (r: Relationship) => [r.a, r.b].sort().join('|');
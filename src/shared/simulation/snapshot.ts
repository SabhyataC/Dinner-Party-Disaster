import { GUESTS } from '../data/guests';
import { evaluate } from '../rules';
import type { Guest } from '../types';
import type { Seating } from '../placement';
import type { RuleSnapshot } from './types';

export const snapshotRules = (s: Seating, guests: readonly Guest[] = GUESTS): RuleSnapshot[] =>
  evaluate(s, guests).results.map((r) => ({
    guestId: r.owner,
    ruleId: r.ruleId,
    satisfied: r.satisfied,
  }));
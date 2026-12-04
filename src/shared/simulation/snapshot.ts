import { evaluate } from '../rules';
import type { Seating } from '../placement';
import type { RuleSnapshot } from './types';

export const snapshotRules = (s: Seating): RuleSnapshot[] =>
  evaluate(s).results.map((r) => ({
    guestId: r.owner,
    ruleId: r.ruleId,
    satisfied: r.satisfied,
  }));
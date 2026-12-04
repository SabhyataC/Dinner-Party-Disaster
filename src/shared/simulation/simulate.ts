import type { Guest } from '../types';
import { startChain } from './chain';
import { createState } from './queue';
import { LIMITS } from './triggers';
import type { GuestId, RuleSnapshot, SimState } from './types';

// Runs the whole dinner logic. Same inputs always give the same state.
export function runDinner(
  guests: readonly Guest[],
  seating: readonly (GuestId | null)[],
  rules: RuleSnapshot[],
  seed: number,
): SimState {
  let s = createState(guests, seating, rules, seed);
  let at = 5000;
  let end = 0;
  for (let i = 0; i < 3; i++) {
    const r = startChain(s, guests, at);
    if (!r) break;
    s = r.state;
    end = Object.values(s.events).reduce((m, e) => Math.max(m, e.startAt + e.duration), 0);
    at = end + LIMITS.chainGap;
  }
  return { ...s, phase: 'FINISHED', time: end };
}

// Compact fingerprint of the core outcome: events, order, timing, moods
export function signature(s: SimState): string {
  const ev = Object.values(s.events)
    .sort((a, b) => a.seq - b.seq)
    .map((e) => `${e.templateId}:${e.guestIds.join('+')}@${e.startAt}<${e.causedBy ?? '-'}`)
    .join('|');
  const moods = Object.keys(s.moods)
    .sort()
    .map((k) => `${k}=${s.moods[k as GuestId]}`)
    .join(',');
  return `${ev}#${moods}`;
}
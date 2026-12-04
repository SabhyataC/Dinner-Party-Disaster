import type { Guest } from '../types';
import { EVENT_TEMPLATES } from './templates';
import { enqueueFromTemplate, finishEvent } from './events';
import { start } from './queue';
import { findCandidates } from './triggers';
import type { Candidate, GuestId, SimEvent, SimState } from './types';

export type Pair = { a: GuestId; b: GuestId; kind: 'neighbour' | 'opposite' };

// Every neighbour and opposite pair at the table, in fixed seat order
export function pairsOf(s: SimState): Pair[] {
  const out: Pair[] = [];
  const n = s.seating.length;
  for (let i = 0; i < n; i++) {
    const a = s.seating[i];
    const nb = s.seating[(i + 1) % n];
    if (a && nb) out.push({ a, b: nb, kind: 'neighbour' });
    if (i < n / 2) {
      const op = s.seating[(i + n / 2) % n];
      if (a && op) out.push({ a, b: op, kind: 'opposite' });
    }
  }
  return out;
}

// Higher = they get along. Rules count 10 each, mood adds up to +/-50.
// Assumes mood range 0-100 (midpoint 50). Tune the numbers later.
export function compatibility(s: SimState, a: GuestId, b: GuestId): number {
  const rules = s.rules.filter((r) => r.guestId === a || r.guestId === b);
  const ruleScore = rules.reduce((n, r) => n + (r.satisfied ? 1 : -1), 0) * 10;
  const moodScore = ((s.moods[a] ?? 0) + (s.moods[b] ?? 0)) / 2 - 50;
  return ruleScore + moodScore;
}

function scoreOf(s: SimState, c: Candidate): number {
  const t = EVENT_TEMPLATES[c.templateId]!;
  const [a, b] = c.guestIds;
  const compat = a && b ? compatibility(s, a, b) : 0;
  // bad chemistry pushes conflict up, good chemistry pushes positive up
  const bias = t.type === 'conflict' ? -compat : t.type === 'positive' ? compat : 0;
  return c.priority * 10 + t.severity * 2 + bias * 0.5;
}

// Same candidates always rank the same (sort is stable, input is ordered)
export function rank(s: SimState, list: Candidate[]): Candidate[] {
  return list
    .map((c) => ({ c, score: scoreOf(s, c) }))
    .sort((x, y) => y.score - x.score)
    .map((x) => x.c);
}

export function selectNext(
  s: SimState,
  guests: readonly Guest[],
  at: number,
  prev?: SimEvent,
): Candidate | undefined {
  const allOk = s.rules.every((r) => r.satisfied);
  const list = findCandidates(s, guests, at, prev).filter((c) => {
    if (!allOk) return true;
    const t = EVENT_TEMPLATES[c.templateId]!;
    return t.type !== 'conflict' && t.severity < 3;
  });
  return rank(s, list)[0];
}

// Pick the best candidate, create the event, apply moods and faces
export function stepInteraction(
  s: SimState,
  guests: readonly Guest[],
  at: number,
  prev?: SimEvent,
): { state: SimState; event: SimEvent } | null {
  const c = selectNext(s, guests, at, prev);
  if (!c) return null;

  const id = `e${s.nextSeq}`;
  let next = enqueueFromTemplate(s, c.templateId, c.guestIds, c.startAt, c.causedBy);
  next = start(next, id);
  next = finishEvent(next, id);
  return { state: next, event: next.events[id]! };
}
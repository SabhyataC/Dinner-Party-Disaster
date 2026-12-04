import type { Guest } from '../types';
import type { GuestId, RuleSnapshot, SimEvent, SimState } from './types';

export function createState(
  guests: readonly Guest[],
  seating: readonly (GuestId | null)[],
  rules: RuleSnapshot[],
  seed: number,
): SimState {
  return {
    seed,
    phase: 'IDLE',
    time: 0,
    seating,
    moods: Object.fromEntries(guests.map((g) => [g.id, g.startMood])),
    guestStates: Object.fromEntries(guests.map((g) => [g.id, 'idle'])),
    rules,
    events: {},
    nextSeq: 1,
    chain: { eventIds: [], depth: 0, peakSeverity: 0, active: false },
    timeline: [],
  } as SimState;
}

export function enqueue(
    s: SimState,
    e: Pick<SimEvent, 'templateId' | 'guestIds' | 'severity' | 'startAt' | 'duration' | 'causedBy' | 'reason'>,
): SimState {
  const seq = s.nextSeq;
  const ev: SimEvent = { ...e, id: `e${seq}`, seq, status: 'queued' };
  return { ...s, nextSeq: seq + 1, events: { ...s.events, [ev.id]: ev } };
}

// Deterministic order: earliest startAt, then creation order
export function nextDue(s: SimState): SimEvent | undefined {
  return Object.values(s.events)
    .filter((e) => e.status === 'queued')
    .sort((a, b) => a.startAt - b.startAt || a.seq - b.seq)[0];
}

function setStatus(s: SimState, id: string, status: SimEvent['status']): SimState {
  const e = s.events[id];
  if (!e) return s;
  return { ...s, events: { ...s.events, [id]: { ...e, status } } };
}

export const start = (s: SimState, id: string) => setStatus(s, id, 'active');
export const complete = (s: SimState, id: string) => setStatus(s, id, 'completed');
export const cancel = (s: SimState, id: string) => setStatus(s, id, 'cancelled');
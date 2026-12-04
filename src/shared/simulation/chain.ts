import type { Guest } from '../types';
import { stepInteraction } from './interactions';
import { LIMITS, depthOf } from './triggers';
import type { ChainState, SimEvent, SimState, TriggerKind } from './types';

export type Escalation = 'mild' | 'heated' | 'chaos';
export type EndReason = 'no_followup' | 'max_depth' | 'max_events';
export type Chain = ChainState & { rootId: string; impact: number; level: Escalation };

export const escalationOf = (peak: number): Escalation =>
  peak >= 4 ? 'chaos' : peak >= 3 ? 'heated' : 'mild';

// Chains are derived from events (root = event with no cause)
export function buildChains(s: SimState): Chain[] {
  const done = Object.values(s.events)
    .filter((e) => e.status === 'completed')
    .sort((a, b) => a.seq - b.seq);

  const rootOf = (e: SimEvent): string => {
    let cur = e;
    while (cur.causedBy && s.events[cur.causedBy]) cur = s.events[cur.causedBy]!;
    return cur.id;
  };

  const groups = new Map<string, SimEvent[]>();
  for (const e of done) {
    const r = rootOf(e);
    groups.set(r, [...(groups.get(r) ?? []), e]);
  }

  return [...groups.entries()].map(([rootId, evs]) => {
    const peak = Math.max(...evs.map((e) => e.severity));
    return {
      rootId,
      eventIds: evs.map((e) => e.id),
      depth: Math.max(...evs.map((e) => depthOf(s, e))),
      peakSeverity: peak,
      active: false,
      impact: evs.reduce((n, e) => n + e.severity, 0),
      level: escalationOf(peak),
    };
  });
}

// Most impact wins, then longer chain, then earlier
export function featuredChain(s: SimState): Chain | undefined {
  return buildChains(s).sort(
    (a, b) => b.impact - a.impact || b.eventIds.length - a.eventIds.length,
  )[0];
}

// Follow-ups until nothing fits. Always ends (maxDepth, maxEvents, repeat limits).
export function runChain(
  s: SimState,
  guests: readonly Guest[],
  root: SimEvent,
): { state: SimState; end: EndReason } {
  let state = s;
  let last = root;
  for (;;) {
    const at = last.startAt + last.duration + LIMITS.chainGap;
    const step = stepInteraction(state, guests, at, last);
    if (!step) break;
    state = step.state;
    last = step.event;
  }

  const count = Object.values(state.events).filter((e) => e.status !== 'cancelled').length;
  const end: EndReason =
    depthOf(state, last) >= LIMITS.maxDepth ? 'max_depth'
    : count >= LIMITS.maxEvents ? 'max_events'
    : 'no_followup';

  const c = buildChains(state).find((x) => x.rootId === root.id);
  if (c) {
    state = {
      ...state,
      chain: { eventIds: c.eventIds, depth: c.depth, peakSeverity: c.peakSeverity, active: false },
    };
  }
  return { state, end };
}

// Fire one root event, then let it chain
export function startChain(s: SimState, guests: readonly Guest[], at: number) {
  const first = stepInteraction(s, guests, at);
  return first ? runChain(first.state, guests, first.event) : null;
}

const REASON: Record<TriggerKind, string> = {
  seating: 'where they were seated',
  rule_broken: 'a broken rule',
  rule_ok: 'a happy seating',
  mood: 'a bad mood',
  trait: 'clashing personalities',
  topic: 'a touchy topic',
  previous_event: 'the previous event',
};

// Cause trail, root first: "why did this happen?"
export function explain(s: SimState, guests: readonly Guest[], id: string): string[] {
  const names = new Map(guests.map((g) => [g.id, g.name]));
  const path: SimEvent[] = [];
  let cur: SimEvent | undefined = s.events[id];
  while (cur) {
    path.unshift(cur);
    cur = cur.causedBy ? s.events[cur.causedBy] : undefined;
  }
  return path.map((e) => {
    const who = e.guestIds.map((g) => names.get(g) ?? g).join(' & ');
    const why = e.causedBy ? REASON.previous_event : REASON[e.reason ?? 'seating'];
    return `${who}: ${e.templateId.replace(/_/g, ' ')} (because of ${why})`;
  });
}

// Replay data for the featured chain (used in 5.5)
export function replayOf(s: SimState, c: Chain) {
  return {
    events: c.eventIds.map((i) => s.events[i]!),
    timeline: s.timeline.filter((t) => c.eventIds.includes(t.eventId)),
  };
}
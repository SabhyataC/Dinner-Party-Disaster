import { buildChains } from './chain';
import type { SimPhase, SimState } from './types';

export const DINNER_MS = 20000;
export const SKIP_TO = DINNER_MS; // fast-forward = jump the clock here

export type WindowKey =
  | 'opening' | 'initial' | 'first' | 'secondary' | 'chain' | 'climax' | 'ending';

export const WINDOWS: readonly {
  key: WindowKey; label: string; start: number; end: number; phase: SimPhase;
}[] = [
  { key: 'opening',   label: 'Guests settle',        start: 0,     end: 2000,  phase: 'OPENING' },
  { key: 'initial',   label: 'Initial conversation', start: 2000,  end: 5000,  phase: 'INTERACTIONS' },
  { key: 'first',     label: 'First trigger',        start: 5000,  end: 8000,  phase: 'INTERACTIONS' },
  { key: 'secondary', label: 'Secondary reactions',  start: 8000,  end: 12000, phase: 'ESCALATION' },
  { key: 'chain',     label: 'Chain reaction',       start: 12000, end: 16000, phase: 'ESCALATION' },
  { key: 'climax',    label: 'Climax',               start: 16000, end: 18000, phase: 'CLIMAX' },
  { key: 'ending',    label: 'Freeze and transition', start: 18000, end: 20000, phase: 'FINISHED' },
];

export type PlayItem = {
  eventId: string;
  start: number;   // ms on the 20s playback clock
  end: number;
  window: WindowKey;
  phase: SimPhase;
};

const win = (k: WindowKey) => WINDOWS.find((w) => w.key === k)!;
const BODY: WindowKey[] = ['initial', 'first', 'secondary', 'chain'];
const CAP = [3, 3, 5, 5];

// Maps the finished dinner onto the 20s clock. Events never overlap.
export function buildSchedule(s: SimState): PlayItem[] {
  // Chains in order of impact, the featured chain last
  const chains = buildChains(s).sort(
    (a, b) =>
      a.impact - b.impact ||
      a.eventIds.length - b.eventIds.length ||
      s.events[b.rootId]!.seq - s.events[a.rootId]!.seq,
  );
  const order = chains.flatMap((c) => c.eventIds);
  if (order.length === 0) return []; // no events: dinner still runs 20s, UI just uses phaseAt()

  const last = s.events[order[order.length - 1]!]!;
  const hasClimax = last.severity >= 3;
  const body = hasClimax ? order.slice(0, -1) : order;

  const groups: string[][] = [[], [], [], []];
  const n = body.length;
  body.forEach((id, i) => {
    let w = Math.floor((i * 4) / n);
    while (w < 3 && groups[w]!.length >= CAP[w]!) w++;
    groups[w]!.push(id);
  });

  const items: PlayItem[] = [];
  groups.forEach((ids, w) => {
    const W = win(BODY[w]!);
    const slot = (W.end - W.start) / Math.max(ids.length, 1);
    ids.forEach((eventId, k) => {
      items.push({
        eventId,
        start: Math.round(W.start + k * slot),
        end: Math.round(W.start + (k + 1) * slot),
        window: W.key,
        phase: W.phase,
      });
    });
  });

  if (hasClimax) {
    const W = win('climax');
    items.push({ eventId: last.id, start: W.start, end: W.end, window: 'climax', phase: W.phase });
  }
  return items;
}

// Which phase is playing at time t? Works even with zero events.
export function phaseAt(t: number): { key: WindowKey; label: string; phase: SimPhase } {
  const w = WINDOWS.find((x) => t >= x.start && t < x.end) ?? WINDOWS[WINDOWS.length - 1]!;
  return { key: w.key, label: w.label, phase: w.phase };
}

// Event playing at time t (undefined between events)
export const activeAt = (items: PlayItem[], t: number) =>
  items.find((i) => t >= i.start && t < i.end);

export const isFinished = (t: number) => t >= DINNER_MS;
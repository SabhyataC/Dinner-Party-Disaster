import { buildChains } from './chain';
import { EVENT_TEMPLATES } from './templates';
import {
  DINNER_MS, activeAt, buildSchedule, phaseAt,
  type PlayItem, type WindowKey,
} from './timeline';
import type { GuestId, GuestSimState, SimPhase, SimState } from './types';

export const HOLD_MS = 1200; // a guest keeps their reaction this long, then returns to idle

export type Playback = {
  state: SimState;
  durationMs: number;
  items: PlayItem[];
  chainOf: Record<string, { rootId: string; ids: string[] }>;
};

export function makePlayback(state: SimState): Playback {
  const chainOf: Playback['chainOf'] = {};
  for (const c of buildChains(state)) {
    for (const id of c.eventIds) chainOf[id] = { rootId: c.rootId, ids: c.eventIds };
  }
  return { state, durationMs: DINNER_MS, items: buildSchedule(state), chainOf };
}

export type Frame = {
  t: number;
  phase: SimPhase;
  windowKey: WindowKey;
  windowLabel: string;
  guests: Record<GuestId, GuestSimState>;       // face / pose per guest
  activeEventId: string | null;
  highlight: GuestId[];                          // guests in the active event
  tableAnim: string | null;                      // food / table animation key
  bubble: { guestId: GuestId; dialogueKey: string; stage: 'in' | 'hold' | 'out' } | null;
  camera: { seats: number[]; zoom: number };     // seats to focus, 1 = full table
  chain: { rootId: string; step: number; total: number; eventIds: string[] } | null;
  finished: boolean;
};

export function frameAt(pb: Playback, t: number): Frame {
  const { state, items } = pb;
  const w = phaseAt(t);
  const ending = w.key === 'ending';

  const guests = Object.fromEntries(
    Object.keys(state.guestStates).map((k) => [k, 'idle']),
  ) as Record<GuestId, GuestSimState>;

  // Later events override earlier ones. In the ending window everyone freezes.
  for (const it of items) {
    if (it.start > t) break;
    const ev = state.events[it.eventId]!;
    const tpl = EVENT_TEMPLATES[ev.templateId]!;
    if (!ending && t >= it.end + HOLD_MS) continue;
    const split = it.start + (it.end - it.start) * 0.4;
    const [a, b] = ev.guestIds;
    if (t < split) {
      if (a) guests[a] = 'speaking';
    } else {
      for (const fx of tpl.effects) {
        const g = fx.who === 'a' ? a : b;
        if (g) guests[g] = fx.state;
      }
    }
  }

  const act = ending ? undefined : activeAt(items, t);
  const base: Frame = {
    t, phase: w.phase, windowKey: w.key, windowLabel: w.label, guests,
    activeEventId: null, highlight: [], tableAnim: null, bubble: null,
    camera: { seats: [], zoom: 1 }, chain: null, finished: t >= DINNER_MS,
  };
  if (!act) return base;

  const ev = state.events[act.eventId]!;
  const tpl = EVENT_TEMPLATES[ev.templateId]!;
  const p = (t - act.start) / (act.end - act.start);
  const c = pb.chainOf[act.eventId];
  const step = c ? c.ids.indexOf(act.eventId) + 1 : 0;

  return {
    ...base,
    activeEventId: ev.id,
    highlight: ev.guestIds,
    tableAnim: tpl.type === 'food' || tpl.type === 'climax' ? tpl.animation : null,
    bubble: ev.guestIds[0]
      ? { guestId: ev.guestIds[0], dialogueKey: tpl.dialogueKey, stage: p < 0.15 ? 'in' : p > 0.85 ? 'out' : 'hold' }
      : null,
    camera: {
      seats: ev.guestIds.map((g) => state.seating.indexOf(g)).filter((n) => n >= 0),
      zoom: w.key === 'climax' ? 1.3 : ev.severity >= 3 ? 1.15 : 1.08,
    },
    chain: c ? { rootId: c.rootId, step, total: c.ids.length, eventIds: c.ids.slice(0, step) } : null,
  };
}
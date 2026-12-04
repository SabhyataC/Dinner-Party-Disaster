import { complete, enqueue } from './queue';
import { EVENT_TEMPLATES } from './templates';
import type { GuestId, SimState, TriggerKind } from './types';

const MOOD_MIN = 0;
const MOOD_MAX = 100; // change if your mood meter uses another range
const clamp = (n: number) => Math.max(MOOD_MIN, Math.min(MOOD_MAX, n));

// guestIds[0] = a (actor), guestIds[1] = b (target)
export function enqueueFromTemplate(
  s: SimState,
  templateId: string,
  guestIds: GuestId[],
  startAt: number,
  causedBy: string | null = null,
  reason?: TriggerKind,
): SimState {
  const t = EVENT_TEMPLATES[templateId];
  if (!t) throw new Error(`Unknown event template: ${templateId}`);
  return enqueue(s, {
    templateId,
    guestIds,
    severity: t.severity,
    startAt,
    duration: t.duration,
    causedBy,
    reason,
  });
}

// Complete an event: apply mood and face effects, then log it
export function finishEvent(s: SimState, id: string): SimState {
  const ev = s.events[id];
  if (!ev) return s;
  const t = EVENT_TEMPLATES[ev.templateId];
  if (!t) return s;

  const moods = { ...s.moods };
  const guestStates = { ...s.guestStates };
  for (const fx of t.effects) {
    const gid = fx.who === 'a' ? ev.guestIds[0] : ev.guestIds[1];
    if (!gid) continue;
    moods[gid] = clamp((moods[gid] ?? 0) + fx.mood);
    guestStates[gid] = fx.state;
  }

  const done = complete({ ...s, moods, guestStates }, id);
  return {
    ...done,
    timeline: [
      ...done.timeline,
      { eventId: id, at: ev.startAt + ev.duration, phase: s.phase, moods },
    ],
  };
}
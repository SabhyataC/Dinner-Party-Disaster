import type { Guest } from '../types';
import { EVENT_TEMPLATES } from './templates';
import type { Candidate, EventTrigger, GuestId, SimEvent, SimState } from './types';

export const LIMITS = {
  maxEvents: 14,
  maxDepth: 4,
  templateRepeat: 2,
  cooldown: 500,  // ms a guest rests between events
  chainGap: 300,  // ms between chain steps
};

// Sample triggers. The full set comes with 4.6.
export const TRIGGERS: EventTrigger[] = [
  {
    id: 'tr_interrupt',
    templateId: 'interrupt_story',
    kind: 'trait',
    priority: 5,
    actorTrait: 'talkative',
    targetTrait: 'dramatic',
  },
  {
    id: 'tr_soup',
    templateId: 'soup_spills',
    kind: 'previous_event',
    priority: 9,
    afterTemplate: 'interrupt_story',
  },
  { id: 'tr_compliment', 
    templateId: 'compliment', 
    kind: 'rule_ok', 
    priority: 3,
    actorRuleBroken: false, 
    moodAbove: 55 
  },
  { id: 'tr_ex', 
    templateId: 'mention_ex', 
    kind: 'trait', 
    priority: 6,
    actorTrait: 'talkative', 
    targetTrait: 'sentimental' 
  },
  { id: 'tr_steal', 
    templateId: 'steal_bite', 
    kind: 'trait', 
    priority: 4,
    actorTrait: 'loud eater', 
    targetTrait: 'competitive' 
  },
  { id: 'tr_sarcasm', 
    templateId: 'robot_sarcasm', 
    kind: 'trait', 
    priority: 5,
    actorTrait: 'smug', 
    targetTrait: 'literal' 
  },
  { id: 'tr_toast', 
    templateId: 'awkward_toast',
    kind: 'trait', 
    priority: 3,
    actorTrait: 'nervous' 
  },
  { id: 'tr_glass', 
    templateId: 'knock_glass', 
    kind: 'mood', 
    priority: 4,
    moodBelow: 35 
  },
  { id: 'tr_dessert', 
    templateId: 'refuse_dessert', 
    kind: 'rule_broken',
    priority: 4,
    actorRuleBroken: true, 
    actorTrait: 'competitive' 
  },
    { id: 'tr_chew', templateId: 'loud_chewing', kind: 'trait', priority: 4,
    actorTrait: 'loud eater' },
  { id: 'tr_gossip', templateId: 'gossip_secret', kind: 'trait', priority: 5,
    actorTrait: 'talkative', targetTrait: 'quiet' },
  { id: 'tr_joke', templateId: 'terrible_joke', kind: 'trait', priority: 3,
    actorTrait: 'competitive' },
  { id: 'tr_question', templateId: 'awkward_question', kind: 'trait', priority: 4,
    actorTrait: 'curious', targetTrait: 'nervous' },
  { id: 'tr_sigh', templateId: 'dramatic_sigh', kind: 'mood', priority: 2,
    actorTrait: 'dramatic', moodBelow: 45 },
  { id: 'tr_misread', templateId: 'misread_compliment', kind: 'trait', priority: 4,
    actorTrait: 'friendly', targetTrait: 'literal' },
  { id: 'tr_hobby', templateId: 'shared_hobby', kind: 'rule_ok', priority: 3,
    actorRuleBroken: false, moodAbove: 55 },
      { id: 'ch_debate', templateId: 'robot_debate', kind: 'previous_event', priority: 8,
    afterTemplate: 'robot_sarcasm' },
  { id: 'ch_sigh', templateId: 'dramatic_sigh', kind: 'previous_event', priority: 6,
    afterTemplate: 'mention_ex' },
  { id: 'ch_joke', templateId: 'terrible_joke', kind: 'previous_event', priority: 5,
    afterTemplate: 'awkward_toast' },
  { id: 'ch_hobby', templateId: 'shared_hobby', kind: 'previous_event', priority: 5,
    afterTemplate: 'compliment' },
      { id: 'tr_praise', templateId: 'praise_food', kind: 'trait', priority: 2,
    actorTrait: 'friendly', moodAbove: 50 },
  { id: 'tr_polite', templateId: 'unexpected_politeness', kind: 'trait', priority: 3,
    actorTrait: 'literal', moodAbove: 50 },
  { id: 'tr_pun', templateId: 'terrible_pun', kind: 'trait', priority: 3,
    actorTrait: 'smug' },
  { id: 'tr_train', templateId: 'train_talk', kind: 'topic', priority: 5,
    topic: 'trains' },
  { id: 'tr_wedding', templateId: 'wedding_talk', kind: 'topic', priority: 5,
    topic: 'wedding' },
  { id: 'tr_ghost', templateId: 'ghost_gravy', kind: 'trait', priority: 4,
    actorTrait: 'ghost' },
  // chains
  { id: 'ch_challenge_steal', templateId: 'challenge', kind: 'previous_event', priority: 7,
    afterTemplate: 'steal_bite' },
  { id: 'ch_challenge_dessert', templateId: 'challenge', kind: 'previous_event', priority: 7,
    afterTemplate: 'refuse_dessert' },
  { id: 'ch_soup_challenge', templateId: 'soup_spills', kind: 'previous_event', priority: 9,
    afterTemplate: 'challenge' },
  { id: 'ch_soup_glass', templateId: 'soup_spills', kind: 'previous_event', priority: 8,
    afterTemplate: 'knock_glass' },
  { id: 'ch_climax', templateId: 'bread_roll_climax', kind: 'previous_event', priority: 10,
    afterTemplate: 'soup_spills' },
];

const traitsOf = (g?: Guest): string[] =>
  ((g?.traits as string[] | undefined) ?? []).map((t) => t.toLowerCase());

const seatOf = (s: SimState, id: GuestId) => s.seating.indexOf(id);

function seatsRelated(scope: string, sa: number, sb: number): boolean {
  const n = 6;
  if (scope === 'any') return true;
  if (scope === 'neighbour') return (sa + 1) % n === sb || (sb + 1) % n === sa;
  if (scope === 'opposite') return (sa + 3) % n === sb;
  return false;
}

export function depthOf(s: SimState, ev?: SimEvent): number {
  let d = 0;
  let cur = ev;
  while (cur) {
    d++;
    cur = cur.causedBy ? s.events[cur.causedBy] : undefined;
  }
  return d;
}

// Blocks impossible combinations, repeat loops and runaway recursion
export function isLegal(
  s: SimState,
  templateId: string,
  ids: GuestId[],
  startAt: number,
  prev?: SimEvent,
): boolean {
  const t = EVENT_TEMPLATES[templateId];
  if (!t) return false;
  const [a, b] = ids;
  if (!a) return false;
  const sa = seatOf(s, a);
  if (sa < 0) return false;
  if (t.scope !== 'solo') {
    if (!b || a === b) return false;
    const sb = seatOf(s, b);
    if (sb < 0 || !seatsRelated(t.scope, sa, sb)) return false;
  }

  const live = Object.values(s.events).filter((e) => e.status !== 'cancelled');
  if (live.length >= LIMITS.maxEvents) return false;
  if (depthOf(s, prev) >= LIMITS.maxDepth) return false;
  if (live.filter((e) => e.templateId === templateId).length >= LIMITS.templateRepeat) return false;
  if (live.some((e) => e.templateId === templateId && e.guestIds.join() === ids.join())) return false;

  const end = startAt + t.duration;
  const busy = live.some(
    (e) =>
      e.guestIds.some((g) => ids.includes(g)) &&
      e.startAt - LIMITS.cooldown < end &&
      startAt < e.startAt + e.duration + LIMITS.cooldown &&
      e.id !== prev?.id,
  );
  return !busy;
}

function matches(
  tr: EventTrigger,
  s: SimState,
  ga: Guest | undefined,
  gb: Guest | undefined,
): boolean {
  if (!ga) return false;
  const ta = traitsOf(ga);
  const tb = traitsOf(gb);
  const mood = s.moods[ga.id] ?? 0;
  const mine = s.rules.filter((r) => r.guestId === ga.id);

  if (tr.actorTrait && !ta.includes(tr.actorTrait)) return false;
  if (tr.targetTrait && !tb.includes(tr.targetTrait)) return false;
  if (tr.topic && !ta.includes(tr.topic) && !tb.includes(tr.topic)) return false;
  if (tr.moodBelow !== undefined && !(mood < tr.moodBelow)) return false;
  if (tr.moodAbove !== undefined && !(mood > tr.moodAbove)) return false;
  if (tr.actorRuleBroken === true && !mine.some((r) => !r.satisfied)) return false;
  if (tr.actorRuleBroken === false && mine.some((r) => !r.satisfied)) return false;
  return true;
}

// No randomness: same state in, same candidates out, same order
export function findCandidates(
  s: SimState,
  guests: readonly Guest[],
  at: number,
  prev?: SimEvent,
  triggers: EventTrigger[] = TRIGGERS,
): Candidate[] {
  const byId = new Map(guests.map((g) => [g.id as GuestId, g]));
  const out: Candidate[] = [];

  if (prev) {
    for (const tr of triggers.filter((x) => x.afterTemplate === prev.templateId)) {
      const [a, b] = prev.guestIds;
      if (!matches(tr, s, byId.get(a!), byId.get(b!))) continue;
      if (!isLegal(s, tr.templateId, prev.guestIds, at, prev)) continue;
      out.push({
        triggerId: tr.id, templateId: tr.templateId, guestIds: prev.guestIds,
        priority: tr.priority, reason: tr.kind, startAt: at, causedBy: prev.id,
      });
    }
  } else {
    const seated = s.seating
      .map((id, seat) => ({ id, seat }))
      .filter((x): x is { id: GuestId; seat: number } => x.id !== null);

    for (const tr of triggers.filter((x) => !x.afterTemplate)) {
      const solo = EVENT_TEMPLATES[tr.templateId]?.scope === 'solo';
      for (const A of seated) {
        const others = solo ? [undefined] : seated.filter((x) => x.id !== A.id);
        for (const B of others) {
          const ids = B ? [A.id, B.id] : [A.id];
          if (!matches(tr, s, byId.get(A.id), B ? byId.get(B.id) : undefined)) continue;
          if (!isLegal(s, tr.templateId, ids, at)) continue;
          out.push({
            triggerId: tr.id, templateId: tr.templateId, guestIds: ids,
            priority: tr.priority, reason: tr.kind, startAt: at, causedBy: null,
          });
        }
      }
    }
  }

  return out.sort(
    (x, y) =>
      y.priority - x.priority ||
      x.templateId.localeCompare(y.templateId) ||
      s.seating.indexOf(x.guestIds[0]!) - s.seating.indexOf(y.guestIds[0]!),
  );
}
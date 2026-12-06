import { eventPhrase, type NameOf } from './captions';
import type { Guest } from './types';
import { featuredChain } from './simulation/chain';
import { makePlayback, frameAt, type Frame, type Playback } from './simulation/playback';
import { buildSchedule, type PlayItem } from './simulation/timeline';
import type { SimEvent, SimState } from './simulation/types';

// What the replay stores about each event that really happened.
export type ReplayEvent = {
    id: string;
    templateId: string;
    guestIds: string[];
    severity: number;
    causedBy: string | null;         // the event that led to this one
    atMs: number;                    // when it played in the dinner
    text: string;                    // "Roxie launched a bread roll at Victor"
    moodDelta: Record<string, number>;
    featured: boolean;
};

export type ReplayRecord = {
    seed: number;
    events: ReplayEvent[];
    featuredIds: string[];           // the featured chain, in order
    finalMoods: Record<string, number>;
};

const completed = (s: SimState): SimEvent[] =>
    Object.values(s.events).filter((e) => e.status === 'completed').sort((a, b) => a.seq - b.seq);

// Built only from the finished dinner: its events, their causes, timing and mood changes.
export function buildReplay(s: SimState, guests: readonly Guest[], nameOf: NameOf): ReplayRecord {
    const featured = new Set(featuredChain(s)?.eventIds ?? []);
    const at = new Map(buildSchedule(s).map((it) => [it.eventId, it.start]));
    const moodAfter = new Map(s.timeline.map((t) => [t.eventId, t.moods]));
    let prev: Record<string, number> = Object.fromEntries(guests.map((g) => [g.id, g.startMood]));

    const events = completed(s).map((e): ReplayEvent => {
        const now = moodAfter.get(e.id) ?? prev;
        const moodDelta: Record<string, number> = {};
        for (const g of guests) {
            const d = Math.round((now[g.id] ?? 0) - (prev[g.id] ?? 0));
            if (d !== 0) moodDelta[g.id] = d;
        }
        prev = now;
        return {
            id: e.id,
            templateId: e.templateId,
            guestIds: [...e.guestIds],
            severity: e.severity,
            causedBy: e.causedBy ?? null,
            atMs: at.get(e.id) ?? 0,
            text: eventPhrase(e, nameOf),
            moodDelta,
            featured: featured.has(e.id),
        };
    });

    return {
        seed: s.seed,
        events,
        featuredIds: events.filter((e) => e.featured).map((e) => e.id),
        finalMoods: { ...s.moods },
    };
}

// ---- Slow-motion replay of the featured disaster ----

const LEAD_IN_MS = 1000;
const FREEZE_MS = 1500;
const MAX_SLOT_MS = 3000;
const BUDGET_MS = 15000;

// The featured chain's own events, spread out slowly. Nothing here is invented:
// the items point at the events that were recorded in the dinner.
export function makeFeaturedPlayback(s: SimState): Playback {
    const chain = featuredChain(s);
    const ids = chain ? chain.eventIds : [];
    const base = makePlayback(s);
    if (ids.length === 0) return { ...base, items: [], durationMs: LEAD_IN_MS + FREEZE_MS };

    const slot = Math.min(MAX_SLOT_MS, Math.floor(BUDGET_MS / ids.length));
    const items: PlayItem[] = ids.map((eventId, k) => {
        const ev = s.events[eventId]!;
        const last = k === ids.length - 1;
        return {
            eventId,
            start: LEAD_IN_MS + k * slot,
            end: LEAD_IN_MS + (k + 1) * slot - 200,
            window: last && ev.severity >= 3 ? 'climax' : 'chain',
            phase: last && ev.severity >= 3 ? 'CLIMAX' : 'ESCALATION',
        };
    });
    return { ...base, items, durationMs: LEAD_IN_MS + ids.length * slot + FREEZE_MS };
}

export function frameAtFeatured(pb: Playback, t: number): Frame {
    const f = frameAt(pb, t);
    const total = pb.items.length;
    const step = f.chain?.step ?? 0;
    const label = t < LEAD_IN_MS ? 'Replay: the featured disaster' : step > 0 ? `Replay: step ${step} of ${total}` : 'Replay';
    return { ...f, windowLabel: label, finished: t >= pb.durationMs };
}

// The mode a playback runs in: the whole dinner, or just the featured disaster.
export type PlaybackMode = 'dinner' | 'featured';

import type { Expression } from './types';
import type { EventType } from './simulation/types';

// Sound is built from small recipes so nothing needs to be downloaded, and so the design can be tested.
export type Wave = 'sine' | 'triangle' | 'square' | 'sawtooth';
export type Note = {
    at: number;          // seconds after the cue starts
    dur: number;
    freq: number;
    to?: number;         // slide to this frequency
    wave: Wave;
    gain: number;        // 0..1 before the master volume
};
export type Burst = { at: number; dur: number; gain: number; lo: number; hi: number }; // filtered noise
export type Cue = { notes: Note[]; bursts: Burst[] };

export const CUE_IDS = [
    'button', 'select', 'seat', 'unseat', 'hint', 'serve',
    'happy', 'angry', 'confused',
    'laugh', 'food', 'conflict', 'gossip', 'robot', 'talk',
    'chain', 'climax', 'results', 'perfect',
] as const;
export type CueId = (typeof CUE_IDS)[number];

const n = (at: number, freq: number, dur: number, wave: Wave = 'sine', gain = 0.5, to?: number): Note =>
    to === undefined ? { at, dur, freq, wave, gain } : { at, dur, freq, wave, gain, to };
const b = (at: number, dur: number, gain: number, lo: number, hi: number): Burst => ({ at, dur, gain, lo, hi });

export const CUES: Record<CueId, Cue> = {
    button: { notes: [n(0, 520, 0.06, 'triangle', 0.25)], bursts: [] },
    select: { notes: [n(0, 660, 0.07, 'sine', 0.3), n(0.05, 880, 0.08, 'sine', 0.25)], bursts: [] },
    seat: { notes: [n(0, 180, 0.12, 'sine', 0.55, 110)], bursts: [b(0, 0.05, 0.2, 300, 1200)] },
    unseat: { notes: [n(0, 300, 0.1, 'triangle', 0.3, 200)], bursts: [] },
    hint: { notes: [n(0, 784, 0.1, 'sine', 0.3), n(0.09, 1047, 0.18, 'sine', 0.3)], bursts: [] },
    serve: { notes: [n(0, 880, 0.5, 'sine', 0.35), n(0, 1318, 0.5, 'sine', 0.15)], bursts: [] }, // a glass being tapped
    happy: { notes: [n(0, 523, 0.1, 'triangle', 0.3), n(0.08, 659, 0.12, 'triangle', 0.3)], bursts: [] },
    angry: { notes: [n(0, 150, 0.22, 'sawtooth', 0.28, 95)], bursts: [] },
    confused: { notes: [n(0, 392, 0.14, 'triangle', 0.28, 330), n(0.14, 392, 0.14, 'triangle', 0.25, 311)], bursts: [] },
    laugh: { notes: [n(0, 587, 0.07, 'triangle', 0.3), n(0.08, 698, 0.07, 'triangle', 0.3), n(0.16, 880, 0.12, 'triangle', 0.3)], bursts: [] },
    food: { notes: [n(0, 220, 0.18, 'sine', 0.4, 90)], bursts: [b(0, 0.14, 0.35, 200, 2500)] }, // splat
    conflict: { notes: [n(0, 110, 0.3, 'square', 0.22, 70), n(0.02, 117, 0.3, 'square', 0.18, 74)], bursts: [b(0, 0.08, 0.25, 400, 3000)] },
    gossip: { notes: [n(0, 1175, 0.06, 'sine', 0.2), n(0.07, 1397, 0.06, 'sine', 0.2), n(0.14, 1175, 0.08, 'sine', 0.2)], bursts: [] },
    robot: { notes: [n(0, 440, 0.06, 'square', 0.18), n(0.08, 330, 0.06, 'square', 0.18), n(0.16, 494, 0.08, 'square', 0.18)], bursts: [] },
    talk: { notes: [n(0, 300, 0.05, 'sine', 0.14, 340)], bursts: [] },
    chain: { notes: [n(0, 330, 0.12, 'triangle', 0.3, 440), n(0.1, 440, 0.12, 'triangle', 0.3, 587), n(0.2, 587, 0.16, 'triangle', 0.3, 784)], bursts: [] },
    climax: {
        notes: [n(0, 98, 0.9, 'sawtooth', 0.35, 55), n(0.05, 147, 0.8, 'square', 0.18, 73), n(0.3, 880, 0.3, 'triangle', 0.2, 220)],
        bursts: [b(0, 0.35, 0.5, 150, 4000), b(0.35, 0.4, 0.25, 200, 2000)],
    },
    results: { notes: [n(0, 523, 0.14, 'triangle', 0.3), n(0.14, 659, 0.14, 'triangle', 0.3), n(0.28, 784, 0.3, 'triangle', 0.3)], bursts: [] },
    perfect: {
        notes: [n(0, 523, 0.12, 'triangle', 0.3), n(0.1, 659, 0.12, 'triangle', 0.3), n(0.2, 784, 0.12, 'triangle', 0.3), n(0.3, 1047, 0.5, 'triangle', 0.35), n(0.3, 1319, 0.5, 'sine', 0.15)],
        bursts: [],
    },
};

export const cueDuration = (id: CueId): number => {
    const c = CUES[id];
    return Math.max(0, ...c.notes.map((x) => x.at + x.dur), ...c.bursts.map((x) => x.at + x.dur));
};

export const cueForReaction = (e: Expression): CueId | null =>
    e === 'happy' ? 'happy' : e === 'angry' ? 'angry' : e === 'confused' || e === 'surprised' ? 'confused' : null;

// Which sound goes with a dinner event. Climax and long chains override the event's own type.
export function cueForEvent(type: EventType | null, chainStep: number, climax: boolean): CueId | null {
    if (climax) return 'climax';
    if (chainStep >= 3) return 'chain';
    switch (type) {
        case 'positive': return 'laugh';
        case 'food': return 'food';
        case 'conflict': return 'conflict';
        case 'gossip': return 'gossip';
        case 'robot': return 'robot';
        case 'conversation': return 'talk';
        case 'climax': return 'climax';
        default: return null;
    }
}

// Keeps a busy moment from turning into noise: a limit on cues at once, and a gap before the same cue repeats.
export const MAX_VOICES = 4;
export const MIN_GAP_MS: Partial<Record<CueId, number>> = { talk: 700, happy: 250, angry: 250, confused: 250, button: 80, select: 80 };
const DEFAULT_GAP_MS = 120;
const NEVER_DROPPED: readonly CueId[] = ['climax', 'results', 'perfect', 'serve'];

export type Gate = { allow: (id: CueId, nowMs: number) => boolean };

export function createGate(): Gate {
    const lastAt = new Map<CueId, number>();
    const endsAt: number[] = [];
    return {
        allow(id, nowMs) {
            const last = lastAt.get(id);
            if (last !== undefined && nowMs - last < (MIN_GAP_MS[id] ?? DEFAULT_GAP_MS)) return false;
            while (endsAt.length && endsAt[0]! <= nowMs) endsAt.shift();
            if (endsAt.length >= MAX_VOICES && !NEVER_DROPPED.includes(id)) return false;
            lastAt.set(id, nowMs);
            endsAt.push(nowMs + cueDuration(id) * 1000);
            endsAt.sort((x, y) => x - y);
            return true;
        },
    };
}

export type SoundPrefs = { sfx: boolean; music: boolean };
export const DEFAULT_PREFS: SoundPrefs = { sfx: true, music: true };

// Stored text → prefs. Anything unreadable gives the defaults.
export function parsePrefs(raw: string | null): SoundPrefs {
    if (!raw) return DEFAULT_PREFS;
    try {
        const v: unknown = JSON.parse(raw);
        if (typeof v === 'object' && v !== null && 'sfx' in v && 'music' in v && typeof v.sfx === 'boolean' && typeof v.music === 'boolean') {
            return { sfx: v.sfx, music: v.music };
        }
    } catch {
        // fall through
    }
    return DEFAULT_PREFS;
}

// A calm looping tune: a slow chord progression with a soft melody. Each bar is [chord notes, melody notes].
export const MUSIC_BEAT = 0.55;        // seconds per beat
export const MUSIC_BARS: readonly { chord: readonly number[]; melody: readonly number[] }[] = [
    { chord: [196.0, 246.94, 293.66], melody: [587.33, 659.25, 783.99, 659.25] },   // G
    { chord: [220.0, 261.63, 329.63], melody: [659.25, 783.99, 880.0, 783.99] },    // Am
    { chord: [174.61, 220.0, 261.63], melody: [698.46, 659.25, 587.33, 523.25] },   // F
    { chord: [196.0, 246.94, 293.66], melody: [587.33, 523.25, 493.88, 587.33] },   // G
];
export const musicLoopSeconds = (): number => MUSIC_BARS.length * 4 * MUSIC_BEAT;

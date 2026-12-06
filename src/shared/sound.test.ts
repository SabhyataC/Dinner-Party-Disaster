import { describe, expect, it } from 'vitest';
import {
    CUES, CUE_IDS, DEFAULT_PREFS, MAX_VOICES, MUSIC_BARS, createGate, cueDuration, cueForEvent, cueForReaction, musicLoopSeconds, parsePrefs,
} from './sound';
import { EVENT_TEMPLATES } from './simulation/templates';
import { EXPRESSIONS } from './types';

describe('cue recipes', () => {
    it('every cue makes some sound, is short, and stays in a safe range', () => {
        for (const id of CUE_IDS) {
            const c = CUES[id];
            expect(c.notes.length + c.bursts.length, id).toBeGreaterThan(0);
            expect(cueDuration(id), id).toBeLessThan(1.5);
            for (const note of c.notes) {
                expect(note.freq).toBeGreaterThan(40);
                expect(note.freq).toBeLessThan(5000);
                expect(note.gain).toBeGreaterThan(0);
                expect(note.gain).toBeLessThanOrEqual(0.6);
                if (note.to !== undefined) expect(note.to).toBeGreaterThan(0);
            }
            for (const burst of c.bursts) expect(burst.hi).toBeGreaterThan(burst.lo);
        }
    });
});

describe('which sound goes with what', () => {
    it('every event type has a sound, and climax and chains override it', () => {
        for (const t of Object.values(EVENT_TEMPLATES)) {
            expect(cueForEvent(t.type, 0, false), t.id).not.toBeNull();
        }
        expect(cueForEvent('positive', 0, true)).toBe('climax');
        expect(cueForEvent('positive', 3, false)).toBe('chain');
        expect(cueForEvent(null, 0, false)).toBeNull();
    });
    it('reactions sound out for the feelings that matter', () => {
        expect(cueForReaction('happy')).toBe('happy');
        expect(cueForReaction('angry')).toBe('angry');
        expect(cueForReaction('neutral')).toBeNull();
        for (const e of EXPRESSIONS) { const c = cueForReaction(e); if (c) expect(CUES[c]).toBeDefined(); }
    });
});

describe('overlap gate', () => {
    it('stops the same cue repeating too fast', () => {
        const g = createGate();
        expect(g.allow('talk', 0)).toBe(true);
        expect(g.allow('talk', 300)).toBe(false);
        expect(g.allow('talk', 800)).toBe(true);
    });
    it('limits cues at once but never drops the big moments', () => {
        const g = createGate();
        const ids = ['laugh', 'food', 'conflict', 'gossip', 'robot'] as const;
        const allowed = ids.filter((id, i) => g.allow(id, i * 10));
        expect(allowed).toHaveLength(MAX_VOICES);
        expect(g.allow('climax', 60)).toBe(true);
        expect(g.allow('results', 70)).toBe(true);
    });
    it('frees a slot once a cue has finished', () => {
        const g = createGate();
        for (const [i, id] of (['laugh', 'food', 'conflict', 'gossip'] as const).entries()) g.allow(id, i * 10);
        expect(g.allow('robot', 50)).toBe(false);
        expect(g.allow('robot', 5000)).toBe(true);
    });
});

describe('sound settings', () => {
    it('reads stored settings and falls back to the defaults', () => {
        expect(parsePrefs('{"sfx":false,"music":true}')).toEqual({ sfx: false, music: true });
        expect(parsePrefs(null)).toEqual(DEFAULT_PREFS);
        expect(parsePrefs('nonsense')).toEqual(DEFAULT_PREFS);
        expect(parsePrefs('{"sfx":"no"}')).toEqual(DEFAULT_PREFS);
    });
});

describe('music', () => {
    it('loops a few bars of notes in a sensible range', () => {
        expect(MUSIC_BARS.length).toBeGreaterThanOrEqual(4);
        expect(musicLoopSeconds()).toBeGreaterThan(8);
        for (const bar of MUSIC_BARS) {
            expect(bar.chord.length).toBeGreaterThan(0);
            expect(bar.melody).toHaveLength(4);
            for (const f of [...bar.chord, ...bar.melody]) { expect(f).toBeGreaterThan(100); expect(f).toBeLessThan(1500); }
        }
    });
});

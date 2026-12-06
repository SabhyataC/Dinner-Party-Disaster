import { describe, expect, it } from 'vitest';
import { GUESTS } from './data/guests';
import { nameOf } from './results';
import { solve } from './solver';
import { runDinner } from './simulation/simulate';
import { snapshotRules } from './simulation/snapshot';
import { seedFor } from './simulation/rng';
import { featuredChain } from './simulation/chain';
import { frameAt, makePlayback } from './simulation/playback';
import { CAMERA_IDENTITY, MAX_SHIFT, MAX_ZOOM, cameraTransform, cameraView } from './camera';
import { IDLE_ANIM, REACTION_ANIMS, SPECIAL_ANIMS, animFor, momentFor, pickAnim } from './animation';
import { buildReplay, frameAtFeatured, makeFeaturedPlayback } from './replay';

const good = solve().best?.seating ?? [];
const bad = [...good].reverse();
const dinners = [good, bad, [...good.slice(2), ...good.slice(0, 2)]].map((s) =>
    runDinner(GUESTS, s, snapshotRules(s), seedFor('2026-12-05')),
);

describe('camera (5.4)', () => {
    it('stays at full table with nothing to focus or no zoom', () => {
        expect(cameraView([], 1.3)).toEqual(CAMERA_IDENTITY);
        expect(cameraView([1, 2], 1)).toEqual(CAMERA_IDENTITY);
    });

    it('zooms in on guests, but never too far', () => {
        const v = cameraView([1], 9);
        expect(v.scale).toBe(MAX_ZOOM);
        for (let seat = 0; seat < 6; seat++) {
            const c = cameraView([seat], MAX_ZOOM);
            expect(Math.abs(c.x)).toBeLessThanOrEqual(MAX_SHIFT);
            expect(Math.abs(c.y)).toBeLessThanOrEqual(MAX_SHIFT);
        }
    });

    it('pans toward the guests involved', () => {
        expect(cameraView([1], 1.2).x).toBeLessThan(0);   // seat 1 is on the right, so the table slides left
        expect(cameraView([5], 1.2).x).toBeGreaterThan(0);
        expect(cameraView([0, 3], 1.2).x).toBe(0);        // opposite seats cancel out
    });

    it('produces a CSS transform', () => {
        expect(cameraTransform({ x: -2, y: 3, scale: 1.2 })).toBe('translate(-2%, 3%) scale(1.2)');
    });

    it('follows the playback and resets for the final freeze frame', () => {
        for (const sim of dinners) {
            const pb = makePlayback(sim);
            for (const it of pb.items) {
                const f = frameAt(pb, (it.start + it.end) / 2);
                expect(f.camera.zoom).toBeLessThanOrEqual(MAX_ZOOM);
            }
            expect(frameAt(pb, 19000).camera).toEqual({ seats: [], zoom: 1 });
        }
    });
});

describe('animation system (5.1, 5.2)', () => {
    it('returns to idle when nothing is happening', () => {
        expect(animFor({ state: 'idle' })).toBe(IDLE_ANIM);
        expect(pickAnim([])).toBe(IDLE_ANIM);
    });

    it('has a reaction for every face', () => {
        for (const state of ['idle', 'speaking', 'happy', 'angry', 'confused', 'surprised', 'embarrassed'] as const) {
            expect(REACTION_ANIMS[state]).toBeDefined();
        }
    });

    it('lets the higher layer win, so animations never conflict', () => {
        expect(animFor({ state: 'happy', moving: true }).key).toBe('laugh');      // reaction beats movement
        expect(animFor({ state: 'angry', inEvent: true, climax: true }).key).toBe('uproar'); // climax beats reaction
        expect(animFor({ state: 'idle', moving: true }).key).toBe('move');
    });

    it('gives every guest a signature move for big moments only', () => {
        for (const g of GUESTS) {
            expect(SPECIAL_ANIMS[g.id]).toBeDefined();
            expect(animFor({ state: 'angry', inEvent: true, severity: 4, guestId: g.id }).key).toBe(SPECIAL_ANIMS[g.id]!.key);
            expect(animFor({ state: 'angry', inEvent: true, severity: 1, guestId: g.id }).key).toBe('rage');
        }
    });

    it('picks a table moment for laughter, food, conflict and chains', () => {
        expect(momentFor('positive', 1, false)).toBe('laugh');
        expect(momentFor('food', 1, false)).toBe('food');
        expect(momentFor('conflict', 1, false)).toBe('conflict');
        expect(momentFor('conversation', 3, false)).toBe('chain');
        expect(momentFor('food', 1, true)).toBe('climax');
        expect(momentFor('conversation', 1, false)).toBeNull();
    });
});

describe('replay (5.5)', () => {
    it('records the real events with causes, timing and mood changes', () => {
        for (const sim of dinners) {
            const r = buildReplay(sim, GUESTS, nameOf);
            const real = Object.values(sim.events).filter((e) => e.status === 'completed');
            expect(r.events).toHaveLength(real.length);
            for (const e of r.events) {
                const src = sim.events[e.id]!;
                expect(e.templateId).toBe(src.templateId);
                expect(e.guestIds).toEqual(src.guestIds);
                expect(e.causedBy).toBe(src.causedBy ?? null);
                expect(e.text.length).toBeGreaterThan(3);
                expect(e.atMs).toBeGreaterThanOrEqual(0);
            }
            expect(r.finalMoods).toEqual(sim.moods);
        }
    });

    it('marks the featured chain, and it matches the featured disaster', () => {
        for (const sim of dinners) {
            const r = buildReplay(sim, GUESTS, nameOf);
            expect(r.featuredIds).toEqual(r.events.filter((e) => e.featured).map((e) => e.id));
            expect(new Set(r.featuredIds)).toEqual(new Set(featuredChain(sim)?.eventIds ?? []));
        }
    });

    it('plays only the featured chain, slowly, ending before the dinner length', () => {
        for (const sim of dinners) {
            const chain = featuredChain(sim);
            const pb = makeFeaturedPlayback(sim);
            expect(pb.items.map((i) => i.eventId)).toEqual(chain?.eventIds ?? []);
            expect(pb.durationMs).toBeLessThanOrEqual(18000);
            for (let k = 1; k < pb.items.length; k++) {
                expect(pb.items[k]!.start).toBeGreaterThanOrEqual(pb.items[k - 1]!.end);
            }
            const mid = pb.items[0] ? (pb.items[0].start + pb.items[0].end) / 2 : 0;
            const f = frameAtFeatured(pb, mid);
            if (pb.items[0]) expect(f.activeEventId).toBe(pb.items[0].eventId);
            expect(frameAtFeatured(pb, pb.durationMs).finished).toBe(true);
        }
    });

    it('replays exactly the same dinner every time', () => {
        const a = makeFeaturedPlayback(dinners[0]!);
        const b = makeFeaturedPlayback(dinners[0]!);
        expect(a.items).toEqual(b.items);
    });
});

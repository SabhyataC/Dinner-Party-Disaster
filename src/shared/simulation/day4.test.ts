import { describe, expect, it } from 'vitest';
import { GUESTS } from '../data/guests'; // <- same import as simulate.test.ts
import { buildChains, explain } from './chain';
import { buildDialogue } from './dialogue';
import { frameAt, makePlayback } from './playback';
import { runDinner, signature } from './simulate';
import { DINNER_MS, buildSchedule, phaseAt } from './timeline';
import { EVENT_TEMPLATES } from './templates';
import { LIMITS } from './triggers';
import type { GuestId, RuleSnapshot } from './types';

const base = GUESTS.map((g) => g.id as GuestId);
const rotate = (k: number) => base.map((_, i) => base[(i + k) % base.length]!);
const rules = (f: (i: number) => boolean): RuleSnapshot[] =>
  GUESTS.map((g, i) => ({ guestId: g.id as GuestId, ruleId: 'r1', satisfied: f(i) }));

const SCENARIOS = {
  valid: { seating: base, rules: rules(() => true) },
  invalid: { seating: base, rules: rules(() => false) },
  neutral: { seating: rotate(2), rules: rules((i) => i % 2 === 0) },
  highConflict: { seating: [...base].reverse(), rules: rules(() => false) },
  chaotic: { seating: rotate(3), rules: rules((i) => i % 3 === 0) },
};

describe.each(Object.entries(SCENARIOS))('%s seating', (_name, sc) => {
  const run = () => runDinner(GUESTS, sc.seating, sc.rules, 7);

  it('finishes within limits, no infinite loop', () => {
    const s = run();
    expect(s.phase).toBe('FINISHED');
    expect(Object.keys(s.events).length).toBeLessThanOrEqual(LIMITS.maxEvents);
    for (const c of buildChains(s)) expect(c.depth).toBeLessThanOrEqual(LIMITS.maxDepth);
  });

  it('is reproducible', () => {
    expect(signature(run())).toBe(signature(run()));
  });

  it('keeps moods in range', () => {
    for (const m of Object.values(run().moods)) {
      expect(m).toBeGreaterThanOrEqual(0);
      expect(m).toBeLessThanOrEqual(100);
    }
  });

  it('every event has a cause trail ending at a root', () => {
    const s = run();
    for (const e of Object.values(s.events).filter((x) => x.status === 'completed')) {
      const trail = explain(s, GUESTS, e.id);
      expect(trail.length).toBeGreaterThan(0);
      expect(trail.every((l) => l.length > 0)).toBe(true);
    }
  });

  it('schedule fits 20s with no overlap', () => {
    const items = buildSchedule(run()).sort((a, b) => a.start - b.start);
    items.forEach((it, i) => {
      expect(it.start).toBeGreaterThanOrEqual(0);
      expect(it.end).toBeLessThanOrEqual(DINNER_MS);
      if (i > 0) expect(it.start).toBeGreaterThanOrEqual(items[i - 1]!.end);
    });
  });

  it('plays every frame and ends frozen at 20s', () => {
    const pb = makePlayback(run());
    for (let t = 0; t <= DINNER_MS; t += 250) frameAt(pb, t);
    const end = frameAt(pb, DINNER_MS);
    expect(end.finished).toBe(true);
    expect(end.activeEventId).toBeNull();
    expect(phaseAt(DINNER_MS - 1).key).toBe('ending');
  });

  it('dialogue: one clean line per event', () => {
    const s = run();
    const lines = buildDialogue(s, GUESTS);
    for (const e of Object.values(s.events).filter((x) => x.status === 'completed')) {
      expect(lines[e.id]).toBeTruthy();
      expect(lines[e.id]).not.toMatch(/[{}]/);
    }
  });
});

describe('behaviour', () => {
  it('valid table has no conflicts or big disasters', () => {
    const s = runDinner(GUESTS, SCENARIOS.valid.seating, SCENARIOS.valid.rules, 7);
    for (const e of Object.values(s.events)) {
      const t = EVENT_TEMPLATES[e.templateId]!;
      expect(t.type).not.toBe('conflict');
      expect(e.severity).toBeLessThan(3);
    }
  });

  it('a conflict table makes more drama than a valid one', () => {
    const peak = (sc: (typeof SCENARIOS)['valid']) => {
      const s = runDinner(GUESTS, sc.seating, sc.rules, 7);
      return Math.max(0, ...Object.values(s.events).map((e) => e.severity));
    };
    expect(peak(SCENARIOS.highConflict)).toBeGreaterThanOrEqual(peak(SCENARIOS.valid));
  });
});
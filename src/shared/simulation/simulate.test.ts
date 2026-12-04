import { describe, expect, it } from 'vitest';
import { GUESTS } from '../data/guests'; // <- change to your real guests import
import { LIMITS } from './triggers';
import { EVENT_TEMPLATES } from './templates';
import { runDinner, signature } from './simulate';
import type { RuleSnapshot } from './types';
import { DINNER_MS, buildSchedule } from './timeline';

const seating = GUESTS.map((g) => g.id);
const broken: RuleSnapshot[] = GUESTS.map((g) => ({ guestId: g.id, ruleId: 'r1', satisfied: false }));
const happy: RuleSnapshot[] = GUESTS.map((g) => ({ guestId: g.id, ruleId: 'r1', satisfied: true }));

describe('deterministic dinner', () => {
  it('same input gives the same result', () => {
    const a = signature(runDinner(GUESTS, seating, broken, 42));
    const b = signature(runDinner(GUESTS, seating, broken, 42));
    expect(a).toBe(b);
  });

  it('always finishes within limits', () => {
    const s = runDinner(GUESTS, seating, broken, 1);
    expect(s.phase).toBe('FINISHED');
    expect(Object.keys(s.events).length).toBeLessThanOrEqual(LIMITS.maxEvents);
  });

  it('happy table has no conflicts', () => {
    const s = runDinner(GUESTS, seating, happy, 1);
    const bad = Object.values(s.events).filter(
      (e) => EVENT_TEMPLATES[e.templateId]!.type === 'conflict',
    );
    expect(bad).toHaveLength(0);
  });
  it('schedule fits 20s with no overlap', () => {
    const items = buildSchedule(runDinner(GUESTS, seating, broken, 42));
    for (const it of items) {
      expect(it.start).toBeGreaterThanOrEqual(0);
      expect(it.end).toBeLessThanOrEqual(DINNER_MS);
    }
    const sorted = [...items].sort((a, b) => a.start - b.start);
    sorted.forEach((it, i) => {
      if (i > 0) expect(it.start).toBeGreaterThanOrEqual(sorted[i - 1]!.end);
    });
  });
});
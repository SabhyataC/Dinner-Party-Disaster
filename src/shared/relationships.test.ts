import { describe, it, expect } from 'vitest';
import { buildRelationships, visibleRelationships } from './relationships';

describe('relationships', () => {
    const all = buildRelationships();
    it('covers all 15 pairs once', () => {
        expect(all).toHaveLength(15);
    });
    it('marigold-victor is hostile', () => {
        const r = all.find((x) => [x.a, x.b].sort().join() === 'marigold,victor')!;
        expect(r.type).toBe('hostile');
    });
    it('hides undiscovered, shows discovered', () => {
        expect(visibleRelationships(new Set()).every((r) => r.type === 'unknown')).toBe(true);
        const v = visibleRelationships(new Set(['marigold-1']));
        expect(v.filter((r) => r.type !== 'unknown')).toHaveLength(1);
    });
});
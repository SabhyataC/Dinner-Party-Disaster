import { describe, expect, it } from 'vitest';
import { dailyId } from './daily';

describe('dailyId', () => {
    it('uses the UTC date', () => {
        expect(dailyId(new Date('2026-12-05T23:59:59Z'))).toBe('2026-12-05');
        expect(dailyId(new Date('2026-12-06T00:00:00Z'))).toBe('2026-12-06');
    });
});
